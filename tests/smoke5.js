const {chromium}=require('playwright');
const path=require('path');
const APP='file://'+path.resolve(__dirname,'..','index.html');
const ok=(n,c,x)=>console.log((c?'  PASS  ':'  FAIL  ')+n+(x?'   → '+x:''));
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1360,height:1000}});
  const errs=[];
  p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
  p.on('pageerror',e=>errs.push('PAGEERROR: '+e.message));
  await p.goto(APP); await p.waitForTimeout(600);

  console.log('\n── tab 07 · get help ─────────────────────────────');
  await p.click('.cat[data-cat="police"]'); await p.waitForTimeout(150);
  await p.fill('#desc','the station refused to register my FIR about a theft on 2 August');
  await p.fill('#date','2026-08-02'); await p.fill('#you','Anant Saraf');
  await p.fill('#them','SHO, Vaishali Nagar'); await p.fill('#city','Jaipur');
  await p.click('#go'); await p.waitForTimeout(300);

  const tabs=await p.$$('.tab');
  ok('seven tabs render', tabs.length===7, tabs.length+' tabs');
  ok('tab 07 is labelled', (await p.textContent('.tab[data-tab="6"]')||'').includes('Get help'));

  await p.click('.tab[data-tab="6"]'); await p.waitForTimeout(300);

  const aidBoxes=await p.$$('[data-aid]');
  ok('eight s.12 clauses shown', aidBoxes.length===7, aidBoxes.length+' clauses (a)-(g)');

  // default state: income route
  let vb=(await p.textContent('.verdict-box')||'');
  ok('defaults to the income route', /income ceiling/i.test(vb), vb.slice(0,60).replace(/\s+/g,' '));

  // no hardcoded ceiling
  const capVal=await p.inputValue('#aidCap');
  ok('ceiling field is NOT prefilled', capVal==='', 'value="'+capVal+'"');
  const warn=await p.textContent('.warnbox');
  ok('states the 1987 floors as stale', /9,000/.test(warn)&&/5,00,000/.test(warn));
  ok('carries a checked-on date', /August 2026/.test(warn));

  // income test arithmetic
  await p.fill('#aidInc','180000'); await p.fill('#aidCap','300000');
  await p.dispatchEvent('#aidCap','change'); await p.waitForTimeout(250);
  vb=await p.textContent('.verdict-box');
  ok('inside ceiling → qualifies', /inside the ceiling/i.test(vb));
  await p.fill('#aidInc','900000'); await p.dispatchEvent('#aidInc','change'); await p.waitForTimeout(250);
  vb=await p.textContent('.verdict-box');
  ok('above ceiling → does not slam the door', /Above the ceiling/i.test(vb)&&/14454/.test(await p.textContent('.verdict-box p')));

  // standing category overrides income
  await p.check('[data-aid="wc"]'); await p.waitForTimeout(280);
  vb=await p.textContent('.verdict-box');
  ok('woman/child qualifies regardless of income', /entitled to free legal services/i.test(vb));
  ok('income inputs hidden once a clause is ticked', (await p.$('#aidInc'))===null);

  // helplines
  const dl=await p.textContent('.card');
  ok('NALSA 15100 present', /15100/.test(await p.textContent('.panel')));
  ok('Tele-Law 14454 present', /14454/.test(await p.textContent('.panel')));

  // generated application
  await p.click('#aidBtn'); await p.waitForTimeout(300);
  const doc=await p.textContent('#aidBody');
  ok('legal aid application generated', doc.length>700, doc.length+' chars');
  ok('  names the applicant', doc.includes('Anant Saraf'));
  ok('  cites the ticked clause', doc.includes('(c)'));
  ok('  addressed to the DLSA', /District Legal Services Authority/.test(doc));
  ok('  does not promise an outcome', !/will win|guarantee/i.test(doc));

  // lawyer guidance
  const advs=await p.$$('.adv');
  ok('do-you-need-a-lawyer has both columns', advs.length===2);

  // checks
  const chks=await p.$$('.chk');
  ok('four verification blocks', chks.length===4, chks.length);
  const panel=await p.textContent('.panel');
  ok('no national-portal claim', /no single national portal/i.test(panel));
  ok('Rule 20 contingent-fee bar cited', /Rule 20/.test(panel));
  ok('tout provision cited', /Legal Practitioners Act, 1879/.test(panel)&&/Section 36/.test(panel));
  const asks=await p.$$('ol.ask li');
  ok('five questions to ask', asks.length===5, asks.length);

  // judgments
  const cases=await p.$$('.case');
  ok('police judgments render', cases.length===3, cases.length+' cases');
  ok('Lalita Kumari present', /Lalita Kumari/.test(panel));
  ok('  qualified by BNSS 173(3)', /173\(3\)/.test(panel)&&/Imran Pratapgadhi/.test(panel));
  ok('Arnesh Kumar mapped to BNSS 35(3)', /35\(3\)/.test(panel));
  ok('D.K. Basu decision date is 1996 not 1997', /18 December 1996/.test(panel));

  await p.screenshot({path:path.resolve(__dirname,'..','screenshots','dark-help.png'),fullPage:false});
  await p.evaluate(()=>window.scrollTo(0,1400)); await p.waitForTimeout(200);
  await p.screenshot({path:path.resolve(__dirname,'..','screenshots','dark-help-cases.png')});

  console.log('\n── forbidden content sweep (all 10 categories) ───');
  const bad=[];
  const seenCases=new Set();
  await p.click('#back'); await p.waitForTimeout(200);
  const ids=await p.$$eval('.cat',ns=>ns.map(n=>n.dataset.cat));
  for(const id of ids){
    await p.click(`.cat[data-cat="${id}"]`); await p.waitForTimeout(110);
    await p.fill('#desc','test'); await p.fill('#date','2026-07-01');
    await p.click('#go'); await p.waitForTimeout(160);
    await p.click('.tab[data-tab="6"]'); await p.waitForTimeout(200);
    const t=await p.textContent('.panel');
    // ranking claims must be absent; the sentence that DISAVOWS them is allowed and checked separately
    const claim=/(best|top|leading|recommended|highest[- ]rated)\s+(lawyer|advocate)|win (rate|record) of|\d+% (win|success)/i;
    if(claim.test(t))bad.push(id+': ranking language');
    if(!/does not name or rank lawyers/i.test(t))bad.push(id+': missing the no-ranking disclaimer');
    if(!/no referral fee|takes no referral fee/i.test(t))bad.push(id+': missing the no-referral-fee statement');
    if(/Shanti Devi Sharma v\. Union/i.test(t))bad.push(id+': fabricated citation');
    if(/S\.R\. Batra/.test(t)&&!/overrule/i.test(t))bad.push(id+': overruled case cited as good law');
    if(/Hare Ram Singh/i.test(t))bad.push(id+': set-aside judgment cited');
    if(/Bombay Hospital/i.test(t))bad.push(id+': wrong reference attribution');
    const n=(await p.$$('.case')).length;
    (await p.$$eval('.case-n',ns=>ns.map(x=>x.textContent))).forEach(x=>seenCases.add(x));
    if(n<2)bad.push(id+': only '+n+' judgment(s)');
    const links=await p.$$eval('.case > a',ns=>ns.map(x=>x.href));
    links.forEach(h=>{if(!/^https:\/\//.test(h))bad.push(id+': bad link '+h);});
    await p.click('#back'); await p.waitForTimeout(120);
  }
  ok('no ranking / no bad citations across all 10', bad.length===0, bad.join(' | ')||'clean');
  console.log('  distinct judgments cited:', seenCases.size);

  console.log('\n── hindi ────────────────────────────────────────');
  await p.click('.cat[data-cat="family"]'); await p.waitForTimeout(120);
  await p.fill('#desc','ghar se nikal diya'); await p.fill('#date','2026-07-20');
  await p.click('#go'); await p.waitForTimeout(200);
  await p.click('.tab[data-tab="6"]'); await p.waitForTimeout(200);
  await p.selectOption('#langsel','h'); await p.waitForTimeout(450);
  const hi=await p.textContent('.panel');
  const dev=(hi.match(/[ऀ-ॿ]/g)||[]).length;
  ok('panel translates to Hindi', dev>1500, dev+' devanagari chars');
  ok('citations stay in Latin script', /\(2021\) 1 SCC 414/.test(hi));
  await p.check('[data-aid="wc"]'); await p.waitForTimeout(250);
  if(await p.getAttribute('#aidBtn','aria-pressed')!=='true'){await p.click('#aidBtn');await p.waitForTimeout(300);}
  const hdoc=await p.textContent('#aidBody');
  ok('Hindi legal aid application generates', /निःशुल्क विधिक सेवा हेतु आवेदन/.test(hdoc), hdoc.length+' chars');
  await p.screenshot({path:path.resolve(__dirname,'..','screenshots','dark-help-hi.png')});

  console.log('\nCONSOLE ERRORS:', errs.length?errs.slice(0,8):'none');
  await b.close();
})();
