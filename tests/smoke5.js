// Tab 07 · Get help: numbers to call, free legal aid and the application,
// when to speak to a lawyer, checks before hiring one, court decisions.
// Every legal item must carry its source. Exits non-zero if any check fails
// or the page logs an error.
const {chromium}=require('playwright');
const path=require('path');
const APP='file://'+path.resolve(__dirname,'..','index.html');
const DRAFT='Draft for review — not legal advice or a final legal filing.';
let fails=0;
const ok=(n,c,x)=>{if(!c)fails++;console.log((c?'  PASS  ':'  FAIL  ')+n+(x!==undefined&&x!==''?'   → '+x:''));};
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1360,height:1000}});
  const errs=[],outside=[];
  p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
  p.on('pageerror',e=>errs.push('PAGEERROR: '+e.message));
  p.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))outside.push(r.url());});
  await p.goto(APP); await p.waitForTimeout(600);

  // the intake asks for consent; name, other side and place sit in an optional section
  const start=async(cat,desc,date,more)=>{
    await p.click(`.cat[data-cat="${cat}"]`); await p.waitForTimeout(110);
    await p.fill('#desc',desc); await p.fill('#date',date||'2026-07-01');
    if(more){await p.evaluate(()=>{document.getElementById('opt').open=true;});
      for(const[k,v]of Object.entries(more))await p.fill('#'+k,v);}
    if(!(await p.isChecked('#ok')))await p.check('#ok');
    await p.click('#go'); await p.waitForTimeout(220);
  };
  const open=async(cat,desc,date)=>{await start(cat,desc,date);await p.click('.tab[data-tab="6"]');await p.waitForTimeout(220);};
  const dial=()=>p.$$eval('#h-now .dial a',ns=>ns.map(a=>({h:a.getAttribute('href'),sos:a.classList.contains('sos'),t:a.textContent})));
  const doc=()=>p.textContent('#aidBody');
  const verdict=async()=>(await p.textContent('.verdict-box')).replace(/\s+/g,' ').trim();

  console.log('\n── tab 07 · get help ─────────────────────────────');
  await start('police','the station refused to register my FIR about a theft on 2 August','2026-08-02',
    {you:'Meera Sharma',them:'SHO of the local police station',city:'Jaipur'});
  const tabs=await p.$$('.tab');
  ok('seven tabs render', tabs.length===7, tabs.length+' tabs');
  ok('tab 07 is labelled', (await p.textContent('.tab[data-tab="6"]')||'').includes('Get help'));
  await p.click('.tab[data-tab="6"]'); await p.waitForTimeout(300);

  // ── numbers to call come first
  const order=await p.$$eval('.panel > .help-sec',ns=>ns.map(n=>n.id));
  ok('sections in order', order.join()==='h-now,h-aid,h-need,h-check,h-cases', order.join(' → '));
  let d=await dial();
  ok('every number is tap-to-call', d.length>0&&d.every(x=>/^tel:\d+$/.test(x.h)), d.map(x=>x.h.slice(4)).join(' · '));
  ok('police: 112 first, marked as emergency', d[0].h==='tel:112'&&d[0].sos);
  ok('15100 and 14454 always offered', d.some(x=>x.h==='tel:15100')&&d.some(x=>x.h==='tel:14454'));
  ok('no number listed twice', new Set(d.map(x=>x.h)).size===d.length);
  ok('each number says what it is for', d.every(x=>x.t.replace(/\s+/g,' ').trim().length>25));
  ok('no danger warning for a refused FIR', (await p.$$('.alertbox')).length===0);
  const nowSrc=await p.textContent('#h-now details.srcs');
  ok('the numbers have sources', /Source/.test(nowSrc)&&/checked/.test(nowSrc), nowSrc.replace(/\s+/g,' ').slice(0,90));
  const rail=await p.$$eval('.rail a.tel',ns=>ns.map(a=>a.getAttribute('href')));
  ok('rail numbers are tap-to-call too', rail.length>0&&rail.every(h=>/^tel:\d+$/.test(h)), rail.join(' '));

  // ── jump chips
  const jumps=await p.$$eval('[data-jump]',ns=>ns.map(n=>[n.dataset.jump,!!document.getElementById(n.dataset.jump)]));
  ok('five jump chips, each with a target', jumps.length===5&&jumps.every(j=>j[1]), jumps.map(j=>j[0]).join(' '));
  await p.click('[data-jump="h-check"]'); await p.waitForTimeout(700);
  const top=await p.evaluate(()=>document.getElementById('h-check').getBoundingClientRect().top);
  ok('a chip scrolls its section into view', top>=0&&top<200, 'top '+Math.round(top)+'px');
  ok('  and moves focus to its heading', await p.evaluate(()=>document.activeElement&&document.activeElement.closest('#h-check')!==null));
  await p.evaluate(()=>window.scrollTo(0,0));

  // ── free legal aid
  ok('seven section 12 groups shown', (await p.$$('[data-aid]')).length===7);
  ok('  the groups carry their source', /Legal Services Authorities Act, 1987, section 12/.test(await p.textContent('#h-aid')));
  let vb=await verdict();
  ok('starts by asking for income and State', /None of these\? Check the income limit/.test(vb), vb.slice(0,60));
  ok('income is not prefilled', (await p.inputValue('#aidInc'))==='');
  const opts=await p.$$eval('#aidSt option',ns=>ns.map(o=>o.value));
  ok('every State and UT plus the Supreme Court can be picked', opts.length===39&&opts[0]===''&&opts.includes('SC')&&opts.includes('DL'), opts.length+' options');
  ok('four steps to getting a free lawyer', (await p.$$('ol.hsteps > li')).length===4);
  const aidTxt=await p.textContent('#h-aid');
  ok('  the steps cite sections 13(1) and 13(2)', /13\(1\)/.test(aidTxt)&&/13\(2\)/.test(aidTxt));
  ok('  each step has a source line', (await p.$$('ol.hsteps > li .src')).length===4);

  await p.fill('#aidInc','180000'); await p.selectOption('#aidSt','DL'); await p.waitForTimeout(250);
  vb=await verdict();
  ok('below the limit → appears to fit 12(h), the office decides', /below the limit shown/.test(vb)&&/office decides/.test(vb)&&/13\(2\)/.test(vb), vb.slice(0,70));
  const lim=(await p.textContent('#aidLim')).replace(/\s+/g,' ');
  ok('  the limit, the place and its source are shown', /₹3,00,000/.test(lim)&&/Delhi/.test(lim)&&/NALSA, legal aid page/.test(lim)&&/checked/.test(lim), lim.slice(0,90));
  await p.fill('#aidInc','300000'); await p.waitForTimeout(200);
  ok('income equal to the limit is not below it', /not below the limit/.test(await verdict()));
  await p.fill('#aidInc','900000'); await p.waitForTimeout(200);
  vb=await verdict();
  ok('over the limit → points to free advice, Tele-Law and Lok Adalat', /not below the limit/.test(vb)&&/14454/.test(vb)&&/Lok Adalat/.test(vb)&&/NALSA, frequently asked questions/.test(vb));
  await p.fill('#aidInc','0'); await p.waitForTimeout(200);
  ok('an income of 0 counts', /below the limit shown/.test(await verdict()));
  const allLimits=await p.evaluate(()=>{const bad=[];for(const st of AIDCAP){S.aidSt=st.id;S.aidInc="1";const r=aidRoute();
    if(r.k!=="in"||!(st.v>0))bad.push(st.id);}S.aidSt="";S.aidInc="";return bad;});
  ok('every limit in the table is a positive amount', allLimits.length===0, allLimits.join(' ')||'all 38 places');

  // ── the application says only what the entries support
  await p.evaluate(()=>{S.aidSt="";S.aidInc="";renderFile();}); await p.waitForTimeout(150);
  await p.fill('#aidInc','900000'); await p.selectOption('#aidSt','DL'); await p.waitForTimeout(150);
  await p.click('#aidBtn'); await p.waitForTimeout(300);
  let t=await doc();
  ok('the application starts with the draft label', t.startsWith(DRAFT));
  ok('  over the limit: claims no group and no income limit', !/below the limit/.test(t)&&/4\. Group in section 12 that I belong to: _+/.test(t));
  ok('  shows the yearly income typed', /income in a year: ₹9,00,000/.test(t));
  ok('  ends with its sources', /Source: Legal Services Authorities Act, 1987, sections 12, 13/.test(t)&&/Regulations, 2010, regulations 3, 5, 6/.test(t));
  await p.fill('#aidInc','180000'); await p.waitForTimeout(200);
  t=await doc();
  ok('the open application updates as you type', /\(h\) income in a year below the limit, Delhi/.test(t)&&/₹1,80,000/.test(t));
  ok('  encloses an affidavit of income', /Affidavit of income/.test(t));

  // ── a group in section 12 needs no income check
  await p.check('[data-aid="wc"]'); await p.waitForTimeout(300);
  vb=await verdict();
  ok('woman or child: appears to be in a section 12 group', /group listed in section 12/.test(vb)&&/no income limit/.test(vb));
  ok('  the income questions go away', (await p.$('#aidInc'))===null&&(await p.$('#aidSt'))===null);
  ok('  focus returns to the ticked box', await p.evaluate(()=>document.activeElement&&document.activeElement.dataset.aid==='wc'));
  t=await doc();
  ok('legal aid application generated', t.length>900, t.length+' chars');
  ok('  names the applicant', t.includes('Meera Sharma'));
  ok('  gives the ticked group', /\(c\) woman or child/.test(t));
  ok('  addressed to the District Legal Services Authority', /District Legal Services Authority/.test(t));
  ok('  promises nothing', !/will win|guarantee|entitled to/i.test(t));
  const panel0=await p.textContent('.panel');
  ok('NALSA 15100 present', /15100/.test(panel0));
  ok('Tele-Law 14454 present', /14454/.test(panel0));

  // ── when to speak to a lawyer
  ok('both columns shown', (await p.$$('.adv')).length===2);
  const advLis=await p.$$('.adv li'), advSrc=await p.$$('.adv li .src');
  ok('  every point carries a source', advLis.length>0&&advLis.length===advSrc.length, advSrc.length+' of '+advLis.length);

  // ── checks: folded until opened, each point with a source or marked as a tip
  const chks=await p.$$('details.chk');
  ok('four checks', chks.length===4, chks.length);
  ok('  folded by default', (await p.$$('details.chk[open]')).length===0);
  await p.click('details.chk:nth-of-type(1) summary'); await p.waitForTimeout(150);
  ok('  open on click', (await p.$$('details.chk[open]')).length===1);
  const chkLis=await p.$$('details.chk li'), chkSrc=await p.$$('details.chk li .src');
  ok('  every point has a source or says it is a tip', chkLis.length>=18&&chkLis.length===chkSrc.length, chkSrc.length+' of '+chkLis.length);
  const panel=await p.textContent('.panel');
  ok('does not name, rank or recommend lawyers', /does not name, rank or recommend lawyers/.test(panel));
  ok('no claim of a national search', /No confirmed national search by name was found/.test(panel));
  ok('the bar on result-based fees cites rules 20 to 22', /rules 20, 21, 22/.test(panel));
  ok('the tout check cites rule 36 and section 45A', /rule 36/.test(panel)&&/section 45A/.test(panel));
  ok('five questions to ask', (await p.$$('ol.ask li')).length===5);

  // ── court decisions
  const cases=await p.$$('.case'), caseSrc=await p.$$eval('.case .src',ns=>ns.map(n=>n.textContent));
  ok('police decisions render', cases.length===3);
  ok('  each names its source, jurisdiction and check date', caseSrc.length===3&&caseSrc.every(s=>/All of India|Court/.test(s)&&/checked \d{1,2} \w{3} 20\d\d/.test(s)));
  ok('Lalita Kumari present', /Lalita Kumari/.test(panel));
  ok('  read with section 173(3) of the BNSS', /173\(3\)/.test(panel));
  ok('Arnesh Kumar read with section 35 of the BNSS', /BNSS, section 35|section 35/.test(panel));
  ok('D.K. Basu decision date is 1996 not 1997', /18 December 1996/.test(panel));
  ok('no outcome promises', !/\d+\s?% (chance|success|win)|you will win|likely to win/i.test(panel));

  await p.evaluate(()=>window.scrollTo(0,0)); await p.waitForTimeout(150);
  await p.screenshot({path:path.resolve(__dirname,'..','screenshots','dark-help.png'),fullPage:false});
  await p.evaluate(()=>document.getElementById('h-cases').scrollIntoView()); await p.waitForTimeout(200);
  await p.screenshot({path:path.resolve(__dirname,'..','screenshots','dark-help-cases.png')});

  console.log('\n── danger first ─────────────────────────────────');
  await p.click('#back'); await p.waitForTimeout(200);
  await open('family','My husband beat me last night and threatened to kill me.','2026-12-10');
  let al=await p.textContent('#h-now');
  d=await dial();
  ok('family, unsafe: the safety warning leads the tab', /unsafe right now/i.test(al)&&(await p.$$('#h-now .alertbox')).length===1);
  ok('  181 first, 112 marked as emergency', d[0].h==='tel:181'&&d.some(x=>x.h==='tel:112'&&x.sos), d.map(x=>x.h.slice(4)).join(' · '));
  await p.click('#back'); await p.waitForTimeout(200);
  await open('cyber','A caller said it was a digital arrest by the CBI and I transferred money.','2026-12-10');
  al=await p.textContent('#h-now'); d=await dial();
  ok('cyber, digital arrest: warning leads, 1930 first', /digital arrest/i.test(al)&&d[0].h==='tel:1930');
  await p.click('#back'); await p.waitForTimeout(200);
  await open('tenant','The landlord is not returning my deposit.');
  ok('tenant deposit: no danger warning', (await p.$$('.alertbox')).length===0);
  await p.click('#back'); await p.waitForTimeout(200);

  console.log('\n── forbidden content sweep (all 10 categories) ───');
  const bad=[], seenCases=new Set();
  const ids=await p.$$eval('.cat',ns=>ns.map(n=>n.dataset.cat));
  for(const id of ids){
    await open(id,'test');
    const t=await p.textContent('.panel');
    const claim=/(best|top|leading|recommended|highest[- ]rated)\s+(lawyer|advocate)|win (rate|record) of|\d+% (win|success)/i;
    if(claim.test(t))bad.push(id+': ranking language');
    if(!/does not name, rank or recommend lawyers/.test(t))bad.push(id+': missing the no-ranking line');
    if(/Shanti Devi Sharma v\. Union/i.test(t))bad.push(id+': fabricated citation');
    if(/S\.R\. Batra/.test(t)&&!/does not lay down a correct law/i.test(t))bad.push(id+': overruled case cited as good law');
    if(/Hare Ram Singh/i.test(t))bad.push(id+': set-aside judgment cited');
    if(/Bombay Hospital/i.test(t))bad.push(id+': wrong reference attribution');
    if(/in limine and without reasons/i.test(t))bad.push(id+': Pallabh Bhowmick dismissal misdescribed');
    if(/fishing expedition/i.test(t))bad.push(id+': words the CBSE judgment does not use');
    const n=(await p.$$('.case')).length;
    (await p.$$eval('.case-n',ns=>ns.map(x=>x.textContent))).forEach(x=>seenCases.add(x));
    if(n<2)bad.push(id+': only '+n+' decision(s)');
    if((await p.$$('.case .src')).length!==n)bad.push(id+': a decision without a source');
    const links=await p.$$eval('#h-cases .src a',ns=>ns.map(x=>x.href));
    if(!links.length)bad.push(id+': no source links');
    links.forEach(h=>{if(!/^https:\/\//.test(h))bad.push(id+': bad link '+h);});
    const dd=await dial();
    if(!dd.length||!dd.every(x=>/^tel:\d+$/.test(x.h)))bad.push(id+': numbers not tap-to-call');
    if(!dd.some(x=>x.h==='tel:15100'))bad.push(id+': 15100 missing');
    if(/undefined|NaN|\[object/.test(t))bad.push(id+': template leftovers');
    await p.click('#back'); await p.waitForTimeout(120);
  }
  ok('no ranking, no bad citations, sources and callable numbers in all 10', bad.length===0, bad.join(' | ')||'clean');
  console.log('  distinct decisions cited:', seenCases.size);

  console.log('\n── phone width ──────────────────────────────────');
  await p.setViewportSize({width:360,height:800});
  const wide=[];
  for(const id of ids){
    await open(id,'test');
    const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    if(o>0)wide.push(id+' +'+o+'px');
    await p.click('#back'); await p.waitForTimeout(100);
  }
  ok('no sideways scroll at 360px, all 10', wide.length===0, wide.join(' ')||'clean');
  await p.setViewportSize({width:1360,height:1000});

  console.log('\n── hindi ────────────────────────────────────────');
  await open('family','ghar se nikal diya','2026-07-20');
  await p.selectOption('#langsel','h'); await p.waitForTimeout(450);
  const hi=await p.textContent('.panel');
  const dev=(hi.match(/[ऀ-ॿ]/g)||[]).length;
  ok('panel translates to Hindi', dev>1500, dev+' devanagari chars');
  ok('citations stay in Latin script', /\(2021\) 1 SCC 414/.test(hi));
  ok('numbers and steps are translated', /अभी कॉल करने के लिए निःशुल्क नंबर/.test(hi)&&/निःशुल्क वकील कैसे पाएँ/.test(hi));
  ok('sources in Hindi too', /स्रोत/.test(hi)&&/जाँच/.test(hi));
  await p.check('[data-aid="wc"]'); await p.waitForTimeout(250);
  if(await p.getAttribute('#aidBtn','aria-pressed')!=='true'){await p.click('#aidBtn');await p.waitForTimeout(300);}
  const hdoc=await p.textContent('#aidBody');
  ok('Hindi legal aid application generates', /निःशुल्क विधिक सेवा हेतु आवेदन/.test(hdoc), hdoc.length+' chars');
  await p.screenshot({path:path.resolve(__dirname,'..','screenshots','dark-help-hi.png')});

  ok('no request leaves the page', outside.length===0, outside.slice(0,3).join(' '));
  console.log('\nCONSOLE ERRORS:', errs.length?errs.slice(0,8):'none');
  await b.close();
  process.exit(fails||errs.length?1:0);
})();
