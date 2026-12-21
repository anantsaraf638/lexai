// Main path: intake → rights → notice → plan → practice, Hindi, then every
// category and tab. Exits non-zero if any check fails or the page logs an error.
const {chromium}=require('playwright');
const path=require('path');
const APP='file://'+path.resolve(__dirname,'..','index.html');
const DRAFT='Draft for review — not legal advice or a final legal filing.';
let fails=0;
const ok=(n,c,x)=>{if(!c)fails++;console.log((c?'  PASS  ':'  FAIL  ')+n+(x!==undefined&&x!==''?'   → '+x:''));};
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1280,height:900}});
  const errs=[];
  p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
  p.on('pageerror',e=>errs.push('PAGEERROR: '+e.message));
  await p.goto(APP);
  await p.waitForTimeout(700);

  const cats=await p.$$('.cat');
  ok('ten categories', cats.length===10, cats.length);

  // Cyber: use an example, a recent date, the optional details, two papers held
  await p.click('.cat[data-cat="cyber"]'); await p.waitForTimeout(200);
  await p.click('.ex'); await p.waitForTimeout(150);
  const d=new Date(Date.now()-2*86400000).toISOString().slice(0,10);
  await p.fill('#date', d);
  await p.fill('#amount','85000');
  await p.evaluate(()=>{document.getElementById('opt').open=true;});
  await p.fill('#you','Meera Sharma');
  await p.fill('#them','ABC Bank Ltd.');
  await p.fill('#city','Jaipur');
  await p.check('[data-ev="ev3"]');
  await p.check('[data-ev="ev2"]');
  await p.click('#go'); await p.waitForTimeout(200);
  ok('nothing happens before the notice is ticked', await p.locator('#go').count()===1);
  await p.check('#ok');
  await p.click('#go'); await p.waitForTimeout(400);

  const clock=(await p.textContent('.clock-n')||'').replace(/\s+/g,' ').trim();
  ok('a time limit is shown', /\d/.test(clock), clock);
  ok('a severity is shown', ((await p.textContent('.sev'))||'').trim().length>0);
  const rights=await p.textContent('#panel');
  ok('the rights carry sources and check dates', /Source/.test(rights)&&/checked \d{1,2} \w{3} 20\d\d/.test(rights));
  await p.screenshot({path:path.resolve(__dirname,'..','screenshots','shot-rights.png'),fullPage:false});

  // notice (tab 03)
  await p.click('.tab[data-tab="2"]'); await p.waitForTimeout(250);
  const n=await p.textContent('.notice');
  ok('the notice is a draft for review', n.includes(DRAFT)||(await p.textContent('#panel')).includes(DRAFT));
  ok('  carries the name given', n.includes('Meera Sharma'));
  ok('  gives the RBI time limits for a bank', /ten working days/.test(n)&&/paragraph 72/.test(n)&&/ninety days/.test(n));
  await p.screenshot({path:path.resolve(__dirname,'..','screenshots','shot-notice.png')});

  // plan (tab 04): steps and costs, no chance of winning
  await p.click('.tab[data-tab="3"]'); await p.waitForTimeout(250);
  const steps=(await p.$$('ol.steps li')).length, plan=await p.textContent('#panel');
  ok('the plan has steps', steps>0, steps+' steps');
  ok('  says it does not estimate a chance of winning', /does not estimate your chance of winning/.test(plan));
  ok('  and shows no percentage', !/\d+\s?%/.test(plan));
  await p.screenshot({path:path.resolve(__dirname,'..','screenshots','shot-plan.png')});

  // practice hearing (tab 06)
  await p.click('.tab[data-tab="5"]'); await p.waitForTimeout(250);
  await p.click('#startM'); await p.waitForTimeout(250);
  for(let i=0;i<3;i++){
    const t=await p.$('#ans'); if(!t)break;
    await p.fill('#ans','I reported it on 12 August 2026 to the bank in writing and I have the bank statement and the cybercrime acknowledgement. The OTP was obtained by a third party impersonating the bank, so under the RBI framework and section 66D of the IT Act my liability is nil.');
    await p.click('#sendM'); await p.waitForTimeout(250);
  }
  const v=await p.textContent('.verdict-n').catch(()=>null);
  ok('the practice ends with a summary', !!v&&v.trim().length>10, (v||'').trim().slice(0,70));
  ok('  which predicts no result', !/win|lose|\d+\s?%/i.test(v||''));
  await p.screenshot({path:path.resolve(__dirname,'..','screenshots','shot-moot.png'),fullPage:false});

  // Hindi
  await p.selectOption('#langsel','h'); await p.waitForTimeout(400);
  const hiTab=(await p.textContent('.tab[data-tab="0"]')||'').trim();
  ok('tabs switch to Hindi', /[ऀ-ॿ]/.test(hiTab), hiTab);
  await p.screenshot({path:path.resolve(__dirname,'..','screenshots','shot-hindi.png')});

  // every category and every tab
  await p.selectOption('#langsel','e'); await p.waitForTimeout(200);
  await p.click('#back'); await p.waitForTimeout(300);
  const ids=await p.$$eval('.cat',ns=>ns.map(n=>n.dataset.cat));
  const leftovers=[];
  for(const id of ids){
    await p.click(`.cat[data-cat="${id}"]`); await p.waitForTimeout(120);
    await p.fill('#desc','test description with lock and refuse and otp and builder and dowry keywords');
    if(!(await p.isChecked('#ok')))await p.check('#ok');
    await p.click('#go'); await p.waitForTimeout(200);
    for(let t=0;t<7;t++){await p.click(`.tab[data-tab="${t}"]`); await p.waitForTimeout(90);
      const tx=await p.textContent('#main');if(/undefined|NaN|\[object/.test(tx))leftovers.push(id+'/'+t);}
    await p.click('#back'); await p.waitForTimeout(150);
  }
  ok('all 10 categories × 7 tabs render cleanly', leftovers.length===0, leftovers.join(' ')||'70 screens');
  console.log('\nCONSOLE ERRORS:', errs.length?errs.slice(0,8):'none');
  await b.close();
  process.exit(fails||errs.length?1:0);
})();
