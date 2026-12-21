// Papers: every generator in every category, the bundle, Hindi, and the draft
// label on everything that can leave the page. Exits non-zero on any failure.
const {chromium}=require('playwright');
const path=require('path');
const APP='file://'+path.resolve(__dirname,'..','index.html');
const DRAFT='Draft for review — not legal advice or a final legal filing.';
const ago=d=>new Date(Date.now()-d*86400000).toISOString().slice(0,10);
let fails=0;
const ok=(n,c,x)=>{if(!c)fails++;console.log((c?'  PASS  ':'  FAIL  ')+n+(x!==undefined&&x!==''?'   → '+x:''));};
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1360,height:940},deviceScaleFactor:2});
  const errs=[]; p.on('pageerror',e=>errs.push('PAGEERROR: '+e.message));
  const tickAll=async()=>{const n=await p.locator('[data-have]').count();
    for(let i=0;i<n;i++){await p.locator('[data-have]').nth(i).check();await p.waitForTimeout(70);}};
  const start=async(cat,desc,date,more)=>{
    await p.click(`.cat[data-cat="${cat}"]`); await p.waitForTimeout(90);
    await p.fill('#desc',desc); await p.fill('#date',date);
    if(more){await p.evaluate(()=>{document.getElementById('opt').open=true;});
      for(const[k,v]of Object.entries(more))await p.fill('#'+k,v);}
    if(!(await p.isChecked('#ok')))await p.check('#ok');
    await p.click('#go'); await p.waitForTimeout(180);
  };
  await p.goto(APP); await p.waitForTimeout(600);
  console.log('body background:',await p.evaluate(()=>getComputedStyle(document.body).backgroundColor));

  const ids=await p.$$eval('.cat',n=>n.map(x=>x.dataset.cat));
  let totalPapers=0,totalGens=0;const bad=[],noDraft=[];
  for(const id of ids){
    await start(id,'test case description for '+id,ago(15),{you:'Ramesh Kumar',them:'Opposite Party',city:'Jaipur'});
    await p.click('.tab[data-tab="1"]'); await p.waitForTimeout(180);
    totalPapers+=await p.locator('.paper').count();
    const g=await p.locator('[data-gen]').count();
    for(let i=0;i<g;i++){
      await p.locator('[data-gen]').nth(i).click(); await p.waitForTimeout(110);
      const t=await p.locator('.doc-b').first().textContent().catch(()=>'');
      totalGens++;
      if(!t||t.length<420) bad.push(id+'#'+i+' len='+(t?t.length:0));
      if(!t||!t.startsWith(DRAFT)) noDraft.push(id+'#'+i);
      const cl=p.locator('[data-close]').first();
      if(await cl.count()){await cl.click();await p.waitForTimeout(70);}
    }
    await p.click('#back'); await p.waitForTimeout(110);
  }
  ok('papers render in every category', totalPapers>=40, totalPapers+' papers');
  ok('every generator gives a full draft', totalGens>=20&&bad.length===0, totalGens+' generated'+(bad.length?'; short: '+bad.join(' '):''));
  ok('every generated paper starts with the draft label', noDraft.length===0, noDraft.join(' ')||'all');

  // ticking papers moves the count of papers in hand, and nothing claims a chance of winning
  await start('consumer','defective phone, seller refuses refund',ago(20));
  await p.click('.tab[data-tab="1"]'); await p.waitForTimeout(160);
  const before=(await p.textContent('.ready-n')).replace(/\s+/g,' ').trim();
  await tickAll();
  const after=(await p.textContent('.ready-n')).replace(/\s+/g,' ').trim();
  ok('papers in hand are counted', before!==after, before+' → '+after);
  await p.click('.tab[data-tab="3"]'); await p.waitForTimeout(180);
  const plan=await p.textContent('#panel');
  ok('the plan says it does not estimate a chance of winning, and shows no percentage', /does not estimate your chance of winning/.test(plan)&&!/\d+\s?%/.test(plan));

  await p.click('#back'); await p.waitForTimeout(150);
  await start('accident','a truck hit my father on the highway and the driver drove off',ago(10),
    {you:'Sita Devi',them:'Owner of truck RJ14 AB 1234',city:'Patna'});
  await p.click('.tab[data-tab="1"]'); await p.waitForTimeout(200);
  await p.click('#genAll'); await p.waitForTimeout(300);
  const bundle=await p.locator('.doc-b').first().textContent();
  ok('the bundle of all drafts generates', bundle.length>2000, bundle.length+' chars');
  ok('  each draft in it carries the label', (bundle.match(new RegExp(DRAFT.replace(/[.—]/g,'.'),'g'))||[]).length>=2);
  await p.screenshot({path:path.resolve(__dirname,'..','screenshots','dark-papers.png')});
  await p.selectOption('#langsel','h'); await p.waitForTimeout(450);
  const hi=await p.locator('.doc-b').first().textContent();
  ok('the Hindi bundle generates', hi.includes('सेवा में'), hi.length+' chars');
  await p.screenshot({path:path.resolve(__dirname,'..','screenshots','dark-papers-hi.png')});
  await p.selectOption('#langsel','e'); await p.waitForTimeout(300);
  await p.click('.tab[data-tab="0"]'); await p.waitForTimeout(250); await p.screenshot({path:path.resolve(__dirname,'..','screenshots','dark-rights.png')});
  await p.click('.tab[data-tab="5"]'); await p.waitForTimeout(200);
  await p.click('#startM'); await p.waitForTimeout(250); await p.screenshot({path:path.resolve(__dirname,'..','screenshots','dark-moot.png')});
  await p.click('#back'); await p.waitForTimeout(300); await p.screenshot({path:path.resolve(__dirname,'..','screenshots','dark-home.png')});
  console.log('\nPAGE ERRORS:',errs.length?errs:'none');
  await b.close();
  process.exit(fails||errs.length?1:0);
})();
