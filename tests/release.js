// Release checks for the compliance items: consent, minimal data, the draft
// label on everything that leaves the page, a source on every legal result,
// the hand-off to a person, erase, the policy pages, rules that change on a
// date, no estimate of winning, and no request leaving the page.
// Exits non-zero if any check fails or the page logs an error. While who runs
// LexAI (OPERATOR) or a written review (REVIEWS) is still blank it prints a
// NOTE line instead: those need facts only the operator can supply.
const {chromium}=require('playwright');
const path=require('path');
const APP='file://'+path.resolve(__dirname,'..','index.html');
const DRAFT='Draft for review — not legal advice or a final legal filing.';
const DRAFT_HI='समीक्षा हेतु प्रारूप — यह कानूनी सलाह या अंतिम कानूनी दाख़िला नहीं है।';
const ago=d=>new Date(Date.now()-d*86400000).toISOString().slice(0,10);
let fails=0;
const ok=(n,c,x)=>{if(!c)fails++;console.log((c?'  PASS  ':'  FAIL  ')+n+(x!==undefined&&x!==''?'   → '+x:''));};
(async()=>{
  const b=await chromium.launch();
  const errs=[],outside=[];
  const page=async(o={})=>{const ctx=await b.newContext({viewport:{width:1280,height:900},timezoneId:'Asia/Kolkata',...o});
    const p=await ctx.newPage();
    p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
    p.on('pageerror',e=>errs.push('PAGEERROR: '+e.message));
    p.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))outside.push(r.url());});
    return p;};
  let p=await page();
  await p.goto(APP); await p.waitForTimeout(500);
  // put the page straight into a case file, the way the intake would
  const file=(cat,o={},tab=0)=>p.evaluate(([cat,o,tab])=>{Object.assign(S,blank(),{cat,desc:'test',view:'file',tab,ok:true},o);render();},[cat,o,tab]);

  console.log('\n── consent and the least data ───────────────────');
  await p.click('.cat[data-cat="tenant"]'); await p.waitForTimeout(120);
  ok('the notice explains storage, AI providers and training', /not sent to LexAI, to an AI provider/.test(await p.textContent('.okbox'))&&/not used to train any model/.test(await p.textContent('.okbox')));
  ok('  and links the Privacy Policy and Terms of Use', JSON.stringify(await p.$$eval('.okbox a',ns=>ns.map(a=>a.getAttribute('href'))))==='["#privacy","#terms"]');
  await p.fill('#desc','The landlord kept my deposit.');
  await p.click('#go'); await p.waitForTimeout(200);
  ok('nothing is built before the notice is ticked', await p.locator('#go').count()===1&&/tick/i.test(await p.textContent('#toast')));
  ok('name, other party and city are optional and folded away', !(await p.$eval('#opt',d=>d.open))&&(await p.$$('#opt #you, #opt #them, #opt #city')).length===3);
  await p.check('#ok'); await p.click('#go'); await p.waitForTimeout(300);
  ok('a case file builds from a short account alone', (await p.$$('.tab')).length===7);
  await p.click('.tab[data-tab="2"]'); await p.waitForTimeout(200);
  if(await p.$('#showN')){await p.click('#showN');await p.waitForTimeout(200);}
  const blankNotice=await p.textContent('#noticeText');
  ok('  the letter leaves blanks for what was not given', /_{5,}|\[[^\]]+\]/.test(blankNotice)&&!/undefined|null/.test(blankNotice));

  console.log('\n── the draft label on everything that leaves the page ──');
  await p.evaluate(()=>{window.__out=[];copyText=async t=>{__out.push(t);};saveFile=async(n,t)=>{if(!/\.ics$/.test(n))__out.push(t);};});
  const ids=await p.evaluate(()=>CATS.map(c=>c.id));
  const take=()=>p.evaluate(()=>{const o=__out;window.__out=[];return o;});
  const clickAll=async sel=>{for(const h of await p.$$(sel)){await h.click();await p.waitForTimeout(60);}};
  const unlabelled=[];let exported=0;
  for(const id of ids){
    await file(id,{desc:'test',date:ago(20),amount:'600000',urg:{court:true}},2);
    if(await p.$('#showN')){await p.click('#showN');await p.waitForTimeout(100);}
    await clickAll('#copyN, #dlN');
    await p.evaluate(()=>{S.tab=1;renderFile();});
    if(await p.$('[data-gen]')){await p.click('[data-gen]');await p.waitForTimeout(100);await clickAll('#panel [data-copy], #panel [data-dl]');}
    if(await p.$('#genAll')){await p.click('#genAll');await p.waitForTimeout(100);await clickAll('#panel [data-copy], #panel [data-dl]');}
    await p.evaluate(()=>{S.tab=6;S.aidDoc=true;renderFile();});
    await clickAll('#aidCopy, #aidDl');
    if(await p.$('#hoBrief')){await p.evaluate(()=>{S.brief=true;renderFile();});await clickAll('#handoff [data-copy], #handoff [data-dl]');}
    for(const t of await take()){exported++;
      const parts=t.split(/^═══ .* ═══$/m).filter(x=>x.trim());
      if(!parts.every(x=>x.trim().startsWith(DRAFT)))unlabelled.push(id+': '+t.slice(0,50).replace(/\n/g,' '));}
  }
  ok('every copied or downloaded draft starts with the label', exported>=60&&unlabelled.length===0, exported+' exports'+(unlabelled.length?'; missing: '+unlabelled.slice(0,3).join(' | '):''));
  await p.selectOption('#langsel','h'); await p.waitForTimeout(300);
  await file('consumer',{date:ago(20)},2);
  if(await p.$('#showN')){await p.click('#showN');await p.waitForTimeout(100);}
  await clickAll('#copyN');
  const hiOut=await take();
  ok('  and in Hindi', hiOut.length===1&&hiOut[0].startsWith(DRAFT_HI));
  await p.selectOption('#langsel','e'); await p.waitForTimeout(300);
  const onPage=await p.evaluate(()=>{const out=[];for(const c of CATS){Object.assign(S,blank(),{cat:c.id,desc:'test',view:'file',tab:2,ok:true,showDraft:true});render();
      const n=document.querySelector('#noticeText');if(n&&!n.textContent.startsWith(DRAFT.e))out.push(c.id);}return out;});
  ok('every letter shown on the page starts with the label', onPage.length===0, onPage.join(' ')||'all 10');

  console.log('\n── a source on every legal result ───────────────');
  const data=await p.evaluate(()=>{
    const bad=[],seen=new Set(),ids=s=>s.split(';').map(x=>x.split('|')[0]);
    let used=0;
    const walk=(o,at)=>{if(!o||typeof o!=='object'||seen.has(o))return;seen.add(o);
      if(typeof o.src==='string'&&o.src!=='tip'){used++;ids(o.src).forEach(id=>{if(!SRC[id])bad.push(at+': no source called '+id);});}
      for(const k in o)walk(o[k],at+'.'+k);};
    walk({CATS,MS,PAPERS,HELP,AID,AIDCAP,AIDHOW,AIDFORM,CHECKS,LATER},'');
    Object.values(LN_SRC).forEach(s=>ids(s).forEach(id=>{if(!SRC[id])bad.push('number: no source called '+id);}));
    // the records a person reads as law must each carry one
    const need=[];CATS.forEach(c=>{c.rights.forEach((r,i)=>need.push([c.id+' right '+i,r]));c.laws.forEach((r,i)=>need.push([c.id+' law '+i,r]));
      c.flags.forEach((r,i)=>need.push([c.id+' flag '+i,r]));c.steps.forEach((r,i)=>need.push([c.id+' step '+i,r]));need.push([c.id+' limit',c.limit]);
      MS[c.id].m.forEach((r,i)=>need.push([c.id+' date '+i,r]));PAPERS[c.id].forEach((r,i)=>need.push([c.id+' paper '+i,r]));
      (HELP[c.id].cases||[]).forEach((r,i)=>need.push([c.id+' decision '+i,r]));});
    need.forEach(([n,r])=>{if(!r||!r.src)bad.push(n+' has no source');});
    for(const[id,s]of Object.entries(SRC)){
      if(!(s.n&&s.n.e&&s.n.h&&s.jur&&s.jur.e&&s.jur.h&&s.ver&&s.ver.e&&s.ver.h&&/^https:\/\//.test(s.url)&&/^2026-\d\d-\d\d$/.test(s.on)))bad.push('source '+id+' lacks a name, jurisdiction, version, link or check date');}
    return{bad,used,records:need.length,sources:Object.keys(SRC).length};});
  ok('every source named on a record exists, with name, jurisdiction, version, link and check date', data.bad.length===0,
    data.bad.slice(0,4).join(' | ')||data.used+' references, '+data.sources+' sources');
  ok('  and every right, law, flag, step, limit, date, paper and decision has one', data.bad.length===0, data.records+' records');
  const shown=await p.evaluate(()=>{const out=[];for(const c of CATS)for(const tab of[0,1,3,4]){Object.assign(S,blank(),{cat:c.id,desc:'test',date:'2026-12-01',view:'file',tab,ok:true});render();
      const lines=[...document.querySelectorAll('#panel .src')].map(n=>n.textContent);
      if(!lines.length)out.push(c.id+'/'+tab+': no source lines');
      lines.forEach(t=>{if(!/LexAI/.test(t)&&!/checked \d{1,2} \w{3} 2026/.test(t))out.push(c.id+'/'+tab+': '+t.slice(0,50));});}return out;});
  ok('every source line on the rights, papers, plan and dates tabs shows its check date', shown.length===0, shown.slice(0,3).join(' | ')||'40 screens');
  const line=await p.evaluate(()=>lawLine());
  ok('the page says when the sources were last checked', /Legal sources last checked on 19 Dec 2026/.test(line), line);
  const stale=await p.evaluate(()=>{const out=[];for(const c of CATS)for(let tab=0;tab<7;tab++){Object.assign(S,blank(),{cat:c.id,desc:'test',view:'file',tab,ok:true});render();
      if(/checked (to|until|up to|in) August 2026|reviewed[^.]{0,60}August 2026|as of August 2026/i.test(document.body.innerText))out.push(c.id+'/'+tab);}return out;});
  ok('no "checked to August 2026" claim anywhere', stale.length===0, stale.join(' '));

  console.log('\n── hand-off to a person ─────────────────────────');
  const ho=async(cat,o)=>{await file(cat,{desc:'test',...o});await p.waitForTimeout(80);
    return p.evaluate(()=>{const d=document.querySelector('#handoff');
      return d?{open:d.open,tel:[...d.querySelectorAll('.dial a')].map(a=>a.getAttribute('href').slice(4)),items:d.querySelectorAll('li').length,text:d.innerText}:null;});};
  let h=await ho('tenant',{desc:'The landlord kept my deposit.',date:ago(10),amount:'20000'});
  ok('a small deposit dispute, in time: no hand-off', h===null);
  h=await ho('tenant',{date:ago(10),urg:{danger:true}});
  ok('danger ticked: hand-off open, with 112 and 181', h&&h.open&&h.tel.includes('112')&&h.tel.includes('181')&&h.tel.includes('15100'), h&&h.tel.join(' '));
  h=await ho('family',{date:ago(10)});
  ok('domestic matters: hand-off with 181', h&&h.tel.includes('181'));
  h=await ho('police',{date:ago(10)});
  ok('criminal matters: hand-off', !!h&&h.items>=1);
  h=await ho('consumer',{date:ago(10),urg:{child:true}});
  ok('a child involved: hand-off with 1098', h&&h.tel.includes('1098'));
  h=await ho('consumer',{date:ago(10),urg:{court:true}});
  ok('a court date: hand-off', !!h);
  h=await ho('tenant',{desc:'The landlord kept my deposit.',date:ago(1300),amount:'20000'});
  ok('a time limit already passed: hand-off', !!h&&/ended|passed|over/i.test(h.text), h&&h.text.split('\n')[2]);
  h=await ho('consumer',{date:ago(10),amount:'600000'});
  ok('₹5 lakh or more: hand-off', !!h);
  h=await ho('cyber',{date:ago(2)});
  ok('cyber fraud: hand-off with 1930', h&&h.tel.includes('1930'));
  await p.click('#hoAid'); await p.waitForTimeout(250);
  ok('"How to get a free lawyer" opens the legal aid part of Get help', await p.evaluate(()=>S.tab===6&&!!document.activeElement.closest('#h-aid')));

  console.log('\n── erase, and nothing kept ──────────────────────');
  await p.evaluate(()=>{S.view='intake';render();});
  await p.click('.cat[data-cat="tenant"]'); await p.waitForTimeout(100);
  await p.fill('#desc','The landlord kept my deposit.');
  if(!(await p.isChecked('#ok')))await p.check('#ok');
  await p.click('#go'); await p.waitForTimeout(200);
  await p.click('#wipe'); await p.waitForTimeout(80);
  ok('erase asks once more', /again/i.test(await p.textContent('#wipe')));
  await p.click('#wipe'); await p.waitForTimeout(250);
  const gone=await p.evaluate(()=>JSON.stringify(S)===JSON.stringify(blank())&&document.querySelector('#desc').value==='');
  ok('erase empties every field the page holds', gone);
  const kept=await p.evaluate(async()=>({ls:localStorage.length,ss:sessionStorage.length,ck:document.cookie,
    idb:indexedDB.databases?(await indexedDB.databases()).length:0}));
  ok('no cookies, saved storage or databases', kept.ls===0&&kept.ss===0&&kept.ck===''&&kept.idb===0, JSON.stringify(kept));

  console.log('\n── the policy pages ─────────────────────────────');
  const foot=await p.$$eval('footer .legal a',ns=>ns.map(a=>a.getAttribute('href')));
  ok('footer links all four pages', ['#privacy','#terms','#contact','#sources'].every(x=>foot.includes(x)), foot.join(' '));
  const bad=/DPDP[- ]compliant|we collect nothing|nothing leaves your device|guarantee[ds]? (a |the )?(result|outcome)/i;
  // The contact page names the operator once OPERATOR is filled in, and says plainly that it is not published until then.
  const op=await p.evaluate(()=>({set:operatorSet(),name:OPERATOR.name,officer:OPERATOR.officer,reviews:REVIEWS.length}));
  const sp=s=>s.replace(/\s+/g,' ').trim();
  const contact={test:t=>op.set?t.includes(sp(op.name))&&t.includes(sp(op.officer))&&!/Not published yet/.test(t):/Not published yet/.test(t)};
  for(const [hsh,want] of [['privacy',/Is it used to train AI\?No/],['terms',/does not give legal advice/],['contact',contact],['sources',/Court decisions/]]){
    await p.evaluate(h=>location.hash=h,hsh); await p.waitForTimeout(250);
    const t=(await p.textContent('.page')).replace(/\s+/g,' ');
    ok(hsh+' page shows', want.test(t)&&/Last updated: \d{1,2} \w{3} 20\d\d/.test(t)&&!bad.test(t), t.slice(7,60));
  }
  if(!op.set)console.log('  NOTE  who runs LexAI is not filled in (OPERATOR in index.html), so the contact page says "Not published yet". Fill it in before public use.');
  if(!op.reviews)console.log('  NOTE  no written review by an advocate or a privacy lawyer is recorded yet (REVIEWS in index.html).');
  const groups=await p.$$eval('.srcgrp',ns=>ns.map(n=>[n.querySelector('h3').textContent,n.querySelectorAll('.law').length]));
  ok('  sources come in three groups and every source is listed', groups.length===3&&groups.reduce((a,g)=>a+g[1],0)===data.sources, groups.map(g=>g.join(': ')).join(' · '));
  await p.evaluate(()=>location.hash='nothing-here'); await p.waitForTimeout(200);
  ok('an unknown page address shows the start', !(await p.$('.page')));
  await p.close();

  console.log('\n── rules that change on 1 January 2027 ──────────');
  const at=async(now,cat,date)=>{const q=await page();await q.clock.install({time:new Date(now)});await q.goto(APP);await q.waitForTimeout(300);
    const r=await q.evaluate(([cat,date])=>{Object.assign(S,blank(),{cat,date,desc:'test'});const c=catOf(cat);return{days:c.limit.days,later:!!laterOf(cat)};},[cat,date]);
    await q.context().close();return r;};
  let r=await at('2026-12-21T10:00:00+05:30','cyber','2026-12-15');
  ok('cyber, December 2026 fraud: the 2025 rule', !r.later&&r.days!==5, JSON.stringify(r));
  r=await at('2027-01-10T10:00:00+05:30','cyber','2026-12-28');
  ok('cyber, December fraud asked about in January: still the 2025 rule', !r.later, JSON.stringify(r));
  r=await at('2027-01-10T10:00:00+05:30','cyber','2027-01-05');
  ok('cyber, January 2027 fraud: five calendar days', r.later&&r.days===5, JSON.stringify(r));
  r=await at('2026-12-21T10:00:00+05:30','consumer','2026-11-01');
  ok('consumer, before 2027: the 2020 rules', !r.later);
  r=await at('2027-01-10T10:00:00+05:30','consumer','2026-11-01');
  ok('consumer, from 2027: the new rules, whatever the purchase date', r.later);
  {const q=await page();await q.clock.install({time:new Date('2027-04-01T10:00:00+05:30')});await q.goto(APP);await q.waitForTimeout(300);
   const l=await q.evaluate(()=>lawLine());
   ok('after 90 days the page warns that its sources are old', /days ago/.test(l), l);await q.context().close();}

  console.log('\n── no estimate of winning ───────────────────────');
  p=await page(); await p.goto(APP); await p.waitForTimeout(300);
  const odds=await p.evaluate(()=>{const out=[];const re=/\d+\s?%\s*(chance|probab|likel|success|win)|(chance|probability|likelihood) of (success|winning) (is|of)|odds of|you will (win|succeed)|strong case|weak case/i;
    for(const lg of['e','h'])for(const c of CATS)for(let tab=0;tab<7;tab++){setLang(lg);Object.assign(S,blank(),{cat:c.id,desc:'test',date:'2026-12-01',amount:'50000',view:'file',tab,ok:true});render();
      const t=document.body.innerText;if(re.test(t))out.push(lg+'/'+c.id+'/'+tab+': '+t.match(re)[0]);}
    setLang('e');return out;});
  ok('no percentage chance, odds or "strong case" on any screen, English or Hindi', odds.length===0, odds.slice(0,3).join(' | ')||'140 screens');
  const said=await p.evaluate(()=>CATS.every(c=>{Object.assign(S,blank(),{cat:c.id,desc:'test',view:'file',tab:3,ok:true});render();return /does not estimate your chance of winning/.test(document.body.innerText);}));
  ok('every plan says LexAI does not estimate a chance of winning', said);

  ok('no request leaves the page', outside.length===0, outside.slice(0,3).join(' '));
  console.log('\nCONSOLE ERRORS:', errs.length?errs.slice(0,8):'none');
  await b.close();
  process.exit(fails||errs.length?1:0);
})();
