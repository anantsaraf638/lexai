const {chromium}=require('playwright');
const path=require('path');
const APP='file://'+path.resolve(__dirname,'..','index.html');
const ago=d=>new Date(Date.now()-d*86400000).toISOString().slice(0,10);
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1360,height:1020},deviceScaleFactor:2,permissions:[]});
  const errs=[]; p.on('pageerror',e=>errs.push('PAGEERROR: '+e.message));
  const pass=(n,ok,x)=>console.log((ok?'PASS':'FAIL')+'  '+n+(x!==undefined?'  — '+x:''));
  await p.goto(APP); await p.waitForTimeout(600);

  // A · voice affordance present and degrades gracefully
  pass('mic button on the intake form', await p.locator('[data-mic="desc"]').count()===1);
  await p.click('[data-mic="desc"]'); await p.waitForTimeout(250);
  const toastTxt=await p.locator('#toast').textContent();
  pass('unsupported browser is handled, not broken', toastTxt.length>10, toastTxt.slice(0,60));

  // B · deadlines across all ten categories
  const ids=await p.$$eval('.cat',n=>n.map(x=>x.dataset.cat));
  let totalMs=0, badIcs=[];
  for(const id of ids){
    await p.click(`.cat[data-cat="${id}"]`); await p.waitForTimeout(90);
    await p.fill('#desc','test '+id); await p.fill('#date',ago(20));
    await p.fill('#you','Ramesh Kumar'); await p.fill('#them','Opposite Party'); await p.fill('#city','Jaipur');
    await p.fill('#amount','120000');
    await p.click('#go'); await p.waitForTimeout(180);
    await p.click('.tab[data-tab="4"]'); await p.waitForTimeout(180);
    const n=await p.locator('.tl li').count(); totalMs+=n;
    const ics=await p.evaluate(()=>{const c=CATS.find(x=>x.id===S.cat);return buildICS(c,milestonesOf(c));});
    const ok=ics.startsWith('BEGIN:VCALENDAR')&&ics.trim().endsWith('END:VCALENDAR')
      &&(ics.match(/BEGIN:VEVENT/g)||[]).length===n&&(ics.match(/BEGIN:VALARM/g)||[]).length===n
      &&/DTSTART;VALUE=DATE:\d{8}/.test(ics);
    if(!ok)badIcs.push(id);
    await p.click('.tab[data-tab="3"]'); await p.waitForTimeout(160);
    const bill=await p.locator('.bill').count();
    if(!bill)badIcs.push(id+':nocost');
    await p.click('#back'); await p.waitForTimeout(110);
  }
  pass('milestones render for all ten categories', totalMs>=40, totalMs+' dates');
  pass('every .ics is well-formed with alarms', badIcs.length===0, badIcs.length?badIcs.join(','):'all 10 valid');

  // C · notice-sent date recomputes the chain
  await p.click('.cat[data-cat="consumer"]'); await p.waitForTimeout(100);
  await p.fill('#desc','defective phone, seller refuses refund'); await p.fill('#date',ago(20));
  await p.fill('#amount','42000'); await p.click('#go'); await p.waitForTimeout(200);
  await p.click('.tab[data-tab="4"]'); await p.waitForTimeout(200);
  const before=(await p.locator('.tl-d').allTextContents()).join('|');
  await p.fill('#nsent',ago(2)); await p.waitForTimeout(350);
  const after=(await p.locator('.tl-d').allTextContents()).join('|');
  pass('recording the notice date recomputes later dates', before!==after);

  // D · cost engine responds to the day rate
  await p.click('.tab[data-tab="3"]'); await p.waitForTimeout(220);
  const t1=(await p.locator('.card .sev').allTextContents()).find(t=>t.includes('₹'));
  await p.fill('#rate','5000'); await p.dispatchEvent('#rate','change'); await p.waitForTimeout(300);
  const t2=(await p.locator('.card .sev').allTextContents()).find(t=>t.includes('₹'));
  pass('cost total tracks your own daily earning', t1!==t2, t1+' → '+t2);
  pass('free alternatives shown', await p.locator('.freebox div').count()>=2);

  // E · settlement calculator
  await p.fill('#set-claim','42000'); await p.waitForTimeout(120);
  await p.fill('#set-offer','5000'); await p.waitForTimeout(700);
  let v=await p.locator('.verdict-box b').first().textContent();
  pass('a low offer is called out', /well below/i.test(v), v.trim());
  await p.fill('#set-offer','40000'); await p.waitForTimeout(700);
  v=await p.locator('.verdict-box b').first().textContent();
  pass('a strong offer is called out', /at or above/i.test(v), v.trim());
  await p.screenshot({path:path.resolve(__dirname,'..','screenshots','dark-plan-cost.png')});

  // F · refuses to price a non-money case
  await p.click('#back'); await p.waitForTimeout(160);
  await p.click('.cat[data-cat="family"]'); await p.waitForTimeout(100);
  await p.fill('#desc','my husband stopped paying anything for me and the children');
  await p.fill('#date',ago(20)); await p.click('#go'); await p.waitForTimeout(200);
  await p.click('.tab[data-tab="3"]'); await p.waitForTimeout(220);
  const nm=await p.locator('.verdict-box b').first().textContent();
  pass('refuses to price a non-money case', /not really about a sum/i.test(nm), nm.trim());
  pass('no claim inputs offered there', await p.locator('#set-claim').count()===0);

  // G · Hindi
  await p.selectOption('#langsel','h'); await p.waitForTimeout(450);
  await p.click('.tab[data-tab="4"]'); await p.waitForTimeout(250);
  const hi=await p.locator('.tl-n').first().textContent();
  pass('deadlines render in Hindi', /[ऀ-ॿ]/.test(hi), hi.slice(0,40));
  const hiIcs=await p.evaluate(()=>{const c=CATS.find(x=>x.id===S.cat);return buildICS(c,milestonesOf(c));});
  pass('Hindi calendar file is well-formed', hiIcs.startsWith('BEGIN:VCALENDAR')&&/[ऀ-ॿ]/.test(hiIcs));
  await p.screenshot({path:path.resolve(__dirname,'..','screenshots','dark-dates-hi.png')});
  await p.selectOption('#langsel','e'); await p.waitForTimeout(300);
  await p.click('.tab[data-tab="4"]'); await p.waitForTimeout(250);
  await p.screenshot({path:path.resolve(__dirname,'..','screenshots','dark-dates.png')});

  console.log('PAGE ERRORS:', errs.length?errs:'none');
  await b.close();
})();
