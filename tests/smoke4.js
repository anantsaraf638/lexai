const {chromium}=require('playwright');
const path=require('path');
const APP='file://'+path.resolve(__dirname,'..','index.html');
const ago=d=>new Date(Date.now()-d*86400000).toISOString().slice(0,10);
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1360,height:1020},deviceScaleFactor:2,permissions:[]});
  const errs=[]; p.on('pageerror',e=>errs.push('PAGEERROR: '+e.message));
  let fails=0;
  const pass=(n,ok,x)=>{if(!ok)fails++;console.log((ok?'  PASS  ':'  FAIL  ')+n+(x!==undefined&&x!==''?'   → '+x:''));};
  // the intake asks for consent; name, other side and place sit in an optional section
  const go=async more=>{if(more){await p.evaluate(()=>{document.getElementById('opt').open=true;});
      for(const[k,v]of Object.entries(more))await p.fill('#'+k,v);}
    if(!(await p.isChecked('#ok')))await p.check('#ok');
    await p.click('#go'); await p.waitForTimeout(180);};
  await p.goto(APP); await p.waitForTimeout(600);

  // A · voice affordance present and degrades gracefully
  pass('mic button on the intake form', await p.locator('[data-mic="desc"]').count()===1);
  await p.click('[data-mic="desc"]'); await p.waitForTimeout(250);
  const dlg=await p.evaluate(()=>{const d=document.querySelector('dialog.ask');return d&&d.open?d.innerText:'';});
  pass('the microphone asks first and says where the sound goes', /Before you use the microphone/.test(dlg)&&/LexAI does not receive or keep the sound/.test(dlg));
  await p.click('#voxNo'); await p.waitForTimeout(150);
  pass('  "I will type instead" closes it', await p.evaluate(()=>!document.querySelector('dialog.ask[open]')));
  await p.click('[data-mic="desc"]'); await p.waitForTimeout(200); await p.click('#voxYes'); await p.waitForTimeout(400);
  const toastTxt=await p.locator('#toast').textContent();
  pass('  with no microphone allowed, it says so and does not break', toastTxt.length>10, toastTxt.slice(0,60));
  await p.evaluate(()=>{const d=document.querySelector('dialog.ask[open]');if(d)d.close();});

  // B · deadlines across all ten categories
  const ids=await p.$$eval('.cat',n=>n.map(x=>x.dataset.cat));
  let totalMs=0, badIcs=[];
  for(const id of ids){
    await p.click(`.cat[data-cat="${id}"]`); await p.waitForTimeout(90);
    await p.fill('#desc','test '+id); await p.fill('#date',ago(20));
    await p.fill('#amount','120000');
    await go({you:'Ramesh Kumar',them:'Opposite Party',city:'Jaipur'});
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
  await p.fill('#amount','42000'); await go();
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

  // E · settlement: the figures side by side and questions to ask, never a verdict on the offer
  await p.fill('#set-claim','42000'); await p.waitForTimeout(120);
  await p.fill('#set-offer','5000'); await p.waitForTimeout(700);
  let tb=(await p.textContent('#setTable')||'').replace(/\s+/g,' ');
  pass('an offer is set against the claim and the costs', /₹42,000/.test(tb)&&/₹5,000/.test(tb)&&/₹37,000/.test(tb)&&/12% of what you are claiming/.test(tb), tb.slice(0,90));
  const card=await p.textContent('#panel');
  pass('  with no verdict on whether to accept', !/well below|at or above|you should (accept|reject)|good offer|bad offer/i.test(card));
  pass('  and questions to ask before answering', (await p.locator('ol.ask li').count())===4);
  await p.fill('#set-offer','40000'); await p.waitForTimeout(700);
  tb=(await p.textContent('#setTable')||'').replace(/\s+/g,' ');
  pass('  the figures follow a new offer', /₹40,000/.test(tb)&&/₹2,000/.test(tb));
  await p.screenshot({path:path.resolve(__dirname,'..','screenshots','dark-plan-cost.png')});

  // F · refuses to price a non-money case
  await p.click('#back'); await p.waitForTimeout(160);
  await p.click('.cat[data-cat="family"]'); await p.waitForTimeout(100);
  await p.fill('#desc','my husband stopped paying anything for me and the children');
  await p.fill('#date',ago(20)); await go();
  await p.click('.tab[data-tab="3"]'); await p.waitForTimeout(220);
  const nm=await p.locator('.verdict-box b').first().textContent();
  pass('does not price a case that is not about money', /not mainly about money/i.test(nm), nm.trim());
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

  console.log('\nPAGE ERRORS:', errs.length?errs:'none');
  await b.close();
  process.exit(fails||errs.length?1:0);
})();
