const {chromium}=require('playwright');
const path=require('path');
const APP='file://'+path.resolve(__dirname,'..','index.html');
const ago=d=>new Date(Date.now()-d*86400000).toISOString().slice(0,10);
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1360,height:940},deviceScaleFactor:2});
  const errs=[]; p.on('pageerror',e=>errs.push('PAGEERROR: '+e.message));
  const tickAll=async()=>{const n=await p.locator('[data-have]').count();
    for(let i=0;i<n;i++){await p.locator('[data-have]').nth(i).check();await p.waitForTimeout(70);}};
  await p.goto(APP); await p.waitForTimeout(600);
  console.log('body background:',await p.evaluate(()=>getComputedStyle(document.body).backgroundColor));
  console.log('surface:',await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--surface').trim()));

  const ids=await p.$$eval('.cat',n=>n.map(x=>x.dataset.cat));
  let totalPapers=0,totalGens=0,bad=[];
  for(const id of ids){
    await p.click(`.cat[data-cat="${id}"]`); await p.waitForTimeout(90);
    await p.fill('#desc','test case description for '+id);
    await p.fill('#date',ago(15)); await p.fill('#you','Ramesh Kumar');
    await p.fill('#them','Opposite Party'); await p.fill('#city','Jaipur');
    await p.click('#go'); await p.waitForTimeout(180);
    await p.click('.tab[data-tab="1"]'); await p.waitForTimeout(180);
    totalPapers+=await p.locator('.paper').count();
    const g=await p.locator('[data-gen]').count();
    for(let i=0;i<g;i++){
      await p.locator('[data-gen]').nth(i).click(); await p.waitForTimeout(110);
      const t=await p.locator('.doc-b').first().textContent().catch(()=>'');
      totalGens++;
      if(!t||t.length<420) bad.push(id+'#'+i+' len='+(t?t.length:0));
      const cl=p.locator('[data-close]').first();
      if(await cl.count()){await cl.click();await p.waitForTimeout(70);}
    }
    await p.click('#back'); await p.waitForTimeout(110);
  }
  console.log('papers rendered:',totalPapers,'| generators exercised:',totalGens,'| short docs:',bad.length?bad:'none');

  const odds=async()=>{await p.click('.tab[data-tab="3"]');await p.waitForTimeout(180);
    return (await p.locator('.card .sev').allTextContents()).find(t=>t.includes('%'));};
  await p.click('.cat[data-cat="consumer"]'); await p.waitForTimeout(90);
  await p.fill('#desc','defective phone, seller refuses refund'); await p.fill('#date',ago(20));
  await p.click('#go'); await p.waitForTimeout(180);
  const before=await odds();
  await p.click('.tab[data-tab="1"]'); await p.waitForTimeout(160); await tickAll();
  const after=await odds();
  const drivers=await p.locator('.kv dt').allTextContents();
  console.log('odds without papers:',before,'→ with every paper:',after);
  console.log('papers driver in breakdown:',drivers.some(d=>d.includes('Essential papers')));

  await p.click('#back'); await p.waitForTimeout(150);
  await p.click('.cat[data-cat="accident"]'); await p.waitForTimeout(90);
  await p.fill('#desc','a truck hit my father on the highway and the driver drove off');
  await p.fill('#date',ago(10)); await p.fill('#you','Sita Devi'); await p.fill('#them','Owner of truck RJ14 AB 1234');
  await p.fill('#city','Patna'); await p.click('#go'); await p.waitForTimeout(180);
  await p.click('.tab[data-tab="1"]'); await p.waitForTimeout(200);
  await p.click('#genAll'); await p.waitForTimeout(300);
  console.log('bundle length:',(await p.locator('.doc-b').first().textContent()).length);
  await p.screenshot({path:path.resolve(__dirname,'..','screenshots','dark-papers.png')});
  await p.selectOption('#langsel','h'); await p.waitForTimeout(450);
  const hi=await p.locator('.doc-b').first().textContent();
  console.log('hindi bundle:',hi.includes('सेवा में'),'| len',hi.length);
  await p.screenshot({path:path.resolve(__dirname,'..','screenshots','dark-papers-hi.png')});
  await p.selectOption('#langsel','e'); await p.waitForTimeout(300);
  await p.click('.tab[data-tab="0"]'); await p.waitForTimeout(250); await p.screenshot({path:path.resolve(__dirname,'..','screenshots','dark-rights.png')});
  await p.click('.tab[data-tab="5"]'); await p.waitForTimeout(200);
  await p.click('#startM'); await p.waitForTimeout(250); await p.screenshot({path:path.resolve(__dirname,'..','screenshots','dark-moot.png')});
  await p.click('#back'); await p.waitForTimeout(300); await p.screenshot({path:path.resolve(__dirname,'..','screenshots','dark-home.png')});
  console.log('PAGE ERRORS:',errs.length?errs:'none');
  await b.close();
})();
