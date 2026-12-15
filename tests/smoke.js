const {chromium}=require('playwright');
const path=require('path');
const APP='file://'+path.resolve(__dirname,'..','index.html');
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1280,height:900}});
  const errs=[];
  p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
  p.on('pageerror',e=>errs.push('PAGEERROR: '+e.message));
  await p.goto(APP);
  await p.waitForTimeout(700);

  const cats=await p.$$('.cat');
  console.log('categories rendered:',cats.length);

  // pick Cyber (05), use an example, set a recent date, tick evidence
  await p.click('.cat[data-cat="cyber"]');
  await p.waitForTimeout(200);
  await p.click('.ex');
  await p.waitForTimeout(150);
  const d=new Date(Date.now()-2*86400000).toISOString().slice(0,10);
  await p.fill('#date', d);
  await p.fill('#amount','85000');
  await p.fill('#you','Anant Saraf');
  await p.fill('#them','ABC Bank Ltd.');
  await p.fill('#city','Jaipur');
  await p.check('[data-ev="ev3"]');
  await p.check('[data-ev="ev2"]');
  await p.click('#go');
  await p.waitForTimeout(400);

  console.log('clock:', (await p.textContent('.clock-n')||'').replace(/\s+/g,' ').trim());
  console.log('severity:', (await p.textContent('.sev')||'').trim());
  await p.screenshot({path:path.resolve(__dirname,'..','screenshots','shot-rights.png'),fullPage:false});

  // notice tab (now 03)
  await p.click('.tab[data-tab="2"]'); await p.waitForTimeout(250);
  const n=await p.textContent('.notice');
  console.log('notice chars:', n.length, '| has name:', n.includes('Anant Saraf'), '| has demand:', /fifteen \(15\) days/.test(n));
  await p.screenshot({path:path.resolve(__dirname,'..','screenshots','shot-notice.png')});

  // plan tab (now 04)
  await p.click('.tab[data-tab="3"]'); await p.waitForTimeout(250);
  console.log('steps:', (await p.$$('ol.steps li')).length, '| odds:', (await p.textContent('.card-h .sev')||'').trim());
  await p.screenshot({path:path.resolve(__dirname,'..','screenshots','shot-plan.png')});

  // moot tab (now 06)
  await p.click('.tab[data-tab="5"]'); await p.waitForTimeout(250);
  await p.click('#startM'); await p.waitForTimeout(250);
  for(let i=0;i<3;i++){
    const t=await p.$('#ans'); if(!t)break;
    await p.fill('#ans','I reported it on 12 August 2026 to the bank in writing and I have the bank statement and the cybercrime acknowledgement. The OTP was obtained by a third party impersonating the bank, so under the RBI framework and section 66D of the IT Act my liability is nil.');
    await p.click('#sendM'); await p.waitForTimeout(250);
  }
  const v=await p.textContent('.verdict-n').catch(()=>null);
  console.log('verdict:', v);
  await p.screenshot({path:path.resolve(__dirname,'..','screenshots','shot-moot.png'),fullPage:false});

  // hindi toggle
  await p.selectOption('#langsel','h'); await p.waitForTimeout(400);
  console.log('hindi tab label:', (await p.textContent('.tab[data-tab="0"]')||'').trim());
  await p.screenshot({path:path.resolve(__dirname,'..','screenshots','shot-hindi.png')});

  // back + all categories smoke
  await p.selectOption('#langsel','e'); await p.waitForTimeout(200);
  await p.click('#back'); await p.waitForTimeout(300);
  const ids=await p.$$eval('.cat',ns=>ns.map(n=>n.dataset.cat));
  for(const id of ids){
    await p.click(`.cat[data-cat="${id}"]`); await p.waitForTimeout(120);
    await p.fill('#desc','test description with lock and refuse and otp and builder and dowry keywords');
    await p.click('#go'); await p.waitForTimeout(200);
    for(let t=0;t<7;t++){await p.click(`.tab[data-tab="${t}"]`); await p.waitForTimeout(90);}
    await p.click('#back'); await p.waitForTimeout(150);
  }
  console.log('all 10 categories x 7 tabs rendered');
  console.log('CONSOLE ERRORS:', errs.length?errs.slice(0,8):'none');
  await b.close();
})();
