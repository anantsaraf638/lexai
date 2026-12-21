// Regression checks for two fixed bugs:
//  1. Dates were built with toISOString() (UTC), so in IST every deadline,
//     calendar entry, "today" and date-picker limit came out one day early.
//  2. Keywords were matched as substrings, so "cut" fired on "Cuttack",
//     "ed" on "received", "मार" on "मार्च", "act" on "contract", and so on.
// Exits non-zero on any failure.
const {chromium}=require('playwright');
const path=require('path');
const APP='file://'+path.resolve(__dirname,'..','index.html');
const fails=[]; let checks=0;
const ok=(cond,msg)=>{checks++;if(!cond)fails.push(msg);};
// pure-UTC day arithmetic, independent of the app and the machine's zone
const plus=(iso,n)=>new Date(Date.parse(iso+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);

(async()=>{
  const b=await chromium.launch();
  const errs=[];

  // ── 1. dates, in three time zones ──────────────────────────────────
  for(const tz of ['Asia/Kolkata','UTC','America/Los_Angeles']){
    const ctx=await b.newContext({timezoneId:tz});
    const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(tz+': '+e.message));
    await p.goto(APP); await p.waitForTimeout(400);
    const INC='2026-03-10', NOT='2026-03-20';
    const rows=await p.evaluate(([inc,not])=>{
      S.date=inc;S.noticeSent=not;S.desc='test';
      return CATS.map(c=>{const ms=milestonesOf(c),ics=buildICS(c,ms);
        return{id:c.id,ms:ms.map(m=>({a:m.a,off:m.off,iso:m.iso})),ics};});
    },[INC,NOT]);
    for(const r of rows){
      for(const m of r.ms){
        const want=plus(m.a==='not'?NOT:INC,m.off);
        ok(m.iso===want,`${tz} ${r.id}: milestone ${m.a}+${m.off} is ${m.iso}, expected ${want}`);
        const d=want.replace(/-/g,''), e=plus(want,1).replace(/-/g,'');
        ok(r.ics.includes('DTSTART;VALUE=DATE:'+d+'\r\nDTEND;VALUE=DATE:'+e),
          `${tz} ${r.id}: ICS has no DTSTART ${d} / DTEND ${e}`);
      }
    }
    // the Deadlines tab shows the same dates
    const ui=await p.evaluate(()=>{S.cat='tenant';S.view='file';S.tab=4;render();
      return{shown:[...document.querySelectorAll('.tl-d')].map(n=>n.textContent),
        want:milestonesOf(CATS.find(c=>c.id==='tenant')).map(m=>fmtDate(m.iso))};});
    const wantTenant=rows.find(r=>r.id==='tenant').ms.map(m=>plus(m.a==='not'?NOT:INC,m.off));
    const wantShown=await p.evaluate(a=>a.map(x=>fmtDate(x)),wantTenant);
    ok(JSON.stringify(ui.shown)===JSON.stringify(wantShown),
      `${tz}: Deadlines tab shows ${ui.shown.join(', ')}, expected ${wantShown.join(', ')}`);
    await ctx.close();
  }

  // ── 2. "today" just after midnight IST (00:30 IST = 19:00 UTC the day before) ─
  {
    const ctx=await b.newContext({timezoneId:'Asia/Kolkata'});
    const p=await ctx.newPage(); p.on('pageerror',e=>errs.push('clock: '+e.message));
    await p.clock.install({time:new Date('2026-12-14T00:30:00+05:30')});
    await p.goto(APP); await p.waitForTimeout(400);
    const r=await p.evaluate(()=>{
      const max=document.querySelector('#date').getAttribute('max');
      S.date='2026-12-13';const c=CATS.find(x=>x.id==='tenant');
      return{max,today:docFields().today,want:fmtDate('2026-12-14'),used:clockOf(c,[]).used};});
    ok(r.max==='2026-12-14',`00:30 IST: date picker max is ${r.max}, expected 2026-12-14`);
    ok(r.today===r.want,`00:30 IST: documents are dated ${r.today}, expected ${r.want}`);
    ok(r.used===1,`00:30 IST: incident yesterday counts as ${r.used} day(s) used, expected 1`);
    await ctx.close();
  }

  // ── 3. keyword flags ───────────────────────────────────────────────
  const p=await (await b.newContext({timezoneId:'Asia/Kolkata'})).newPage();
  p.on('pageerror',e=>errs.push('kw: '+e.message));
  await p.goto(APP); await p.waitForTimeout(400);
  const run=(cat,desc,city)=>p.evaluate(([cat,desc,city])=>{
    S.desc=desc;S.city=city||'';S.date='2026-10-01';
    const c=CATS.find(x=>x.id===cat),fl=matchFlags(c);
    return{flags:fl.map(f=>f.t.e),days:limitOf(c,fl).days,base:c.limit.days};
  },[cat,desc,city]);
  const has=(r,start)=>r.flags.some(t=>t.startsWith(start));
  // [category, description, city, flag title prefix, should fire?]
  const KW=[
    ['tenant','My landlord blocked my number and is keeping my deposit.','Pune','You may have been put out',false],
    ['tenant','Landlord is not returning my deposit.','Cuttack','Cutting water or power',false],
    ['tenant','The landlord padlocked the flat while I was away.','','You may have been put out',true],
    ['tenant','He changed the locks yesterday.','','You may have been put out',true],
    ['tenant','मकान मालिक ने कमरे पर ताला लगा दिया।','','You may have been put out',true],
    ['tenant','I was evicted without any notice.','','You may have been put out',true],
    ['tenant','They cut the electricity on Monday.','','Cutting water or power',true],
    ['cyber','I received a call and they asked for my details.','','This looks like the \'digital arrest\'',false],
    ['cyber','Someone claiming to be from the ED and CBI kept me on video call.','','This looks like the \'digital arrest\'',true],
    ['cyber','I clicked a link and shared the OTP.','','Shared an OTP',true],
    ['rti','I want to apply again; nothing has happened for 50 years.','','A late office may not charge a fee',false],
    ['rti','They asked me to pay a fee of ₹500 for photocopies.','','A late office may not charge a fee',true],
    ['family','हमारी शादी 15 मार्च को हुई थी।','','If you are unsafe',false],
    ['family','उसने मुझे मारा और धमकी दी।','','If you are unsafe',true],
    ['family','रोज़ मारपीट होती है।','','If you are unsafe',true],
    ['accident','मुझे वहाँ जाना था।','','Hit-and-run',false],
    ['accident','मुझे वहाँ जाना था।','','A fixed sum can end',false],
    ['accident','The insurer repudiated the claim.','','The insurer may raise the driver\'s licence',true],
    ['police','त्योहार मनाने गए थे।','','If the station refuses',false],
    ['police','थाने ने एफआईआर लिखने से मना कर दिया।','','If the station refuses',true],
    ['police','The officer said it was the first time.','','Any police station can take',false],
    ['labour','My manager touched me inappropriately.','','A POSH complaint',true],
    ['labour','ऑफिस में छेड़छाड़ हुई।','','A POSH complaint',true],
    ['labour','I was fired last week.','','Losing the job has its own deadline',true],
  ];
  for(const [cat,desc,city,flag,want] of KW){
    // a flag that no longer exists would make a "should not fire" check pass for nothing
    const exists=await p.evaluate(([cat,flag])=>CATS.find(x=>x.id===cat).flags.some(f=>f.t.e.startsWith(flag)),[cat,flag]);
    ok(exists,`${cat}: no flag starts with "${flag}"`);
    const r=await run(cat,desc,city);
    ok(has(r,flag)===want,`${cat}: "${desc}"${city?' ['+city+']':''} — flag "${flag}…" ${want?'did not fire':'fired wrongly'} (fired: ${r.flags.join(' | ')||'none'})`);
  }
  // overrides follow only from real hits
  let r=await run('tenant','My landlord blocked my number.');
  ok(r.days===r.base,`tenant: "blocked my number" changed the clock to ${r.days} days`);
  r=await run('tenant','The landlord padlocked my room.');
  ok(r.days===180,`tenant: padlocked → ${r.days} days, expected 180`);
  r=await run('labour','ऑफिस में छेड़छाड़ हुई।');
  ok(r.days===90,`labour: छेड़छाड़ → ${r.days} days, expected 90`);

  // ── 4. moot-court scorer ───────────────────────────────────────────
  const sc=(txt,kw)=>p.evaluate(([t,k])=>scoreReply(t,{kw:k}),[txt,kw||[]]);
  let s=await sc('The contract states the facts of the matter clearly.');
  ok(s.law===0,'moot: "contract … facts" scored as citing law');
  s=await sc('Under Section 6 of the Specific Relief Act I may sue.');
  ok(s.law===1,'moot: "Section 6 … Act" not scored as citing law');
  s=await sc('यह अधिनियम मेरे पक्ष में स्पष्ट है।');
  ok(s.law===1,'moot: "अधिनियम" not scored as citing law');
  s=await sc('I may have decided to leave after that.');
  ok(s.dates===0,'moot: "may … decided" scored as giving a date');
  s=await sc('I paid him on 12 May 2026 by cheque.');
  ok(s.dates===1,'moot: "12 May 2026" not scored as a date');
  s=await sc('He was the first to arrive at the office.',['fir','station']);
  ok(s.answer===0,'moot: "first" counted as the keyword "fir"');
  s=await sc('The fraudster was impersonating a bank officer.',['impersonat*','fraudster','bank officer']);
  ok(s.answer===1,'moot: stem "impersonat*" and "fraudster" not counted');

  console.log(fails.length?('REGRESSIONS FAILED ('+fails.length+' of '+checks+'):\n  '+fails.join('\n  '))
    :'REGRESSIONS: all '+checks+' checks pass (dates in 3 time zones, midnight IST, keywords, moot scorer)');
  console.log('PAGE ERRORS:',errs.length?errs:'none');
  await b.close();
  process.exit(fails.length||errs.length?1:0);
})();
