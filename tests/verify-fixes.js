const {chromium}=require('playwright');
const path=require('path');
const APP='file://'+path.resolve(__dirname,'..','index.html');
const ago=d=>new Date(Date.now()-d*86400000).toISOString().slice(0,10);
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1280,height:900}});
  const errs=[]; p.on('pageerror',e=>errs.push('PAGEERROR: '+e.message));
  let fails=0;
  const pass=(n,ok,extra)=>{if(!ok)fails++;console.log((ok?'  PASS  ':'  FAIL  ')+n+(extra?'   → '+extra:''));};
  const build=async(cat,desc,days)=>{
    await p.click(`.cat[data-cat="${cat}"]`); await p.waitForTimeout(150);
    await p.fill('#desc',desc); await p.fill('#date',ago(days));
    if(!(await p.isChecked('#ok')))await p.check('#ok');
    await p.click('#go'); await p.waitForTimeout(350);
  };
  await p.goto(APP); await p.waitForTimeout(500);

  await build('accident','A truck hit my father on the highway and the driver ran away',200);
  let cite=await p.textContent('.clock-cite'); let body=await p.textContent('body');
  pass('b) accident clock gives the six-month limit and the 2026 extension', cite.includes('six months')&&cite.includes('15 August 2026'));
  pass('b) accident clock gives the Supreme Court order of 4 November 2025', cite.includes('4 November 2025')&&cite.includes('17 February 2026'));
  pass('b) its source names Bhagirathi Dash v. Union of India', body.includes('Bhagirathi Dash v. Union of India'));
  await p.click('.tab[data-tab="0"]'); await p.waitForTimeout(250);
  body=await p.textContent('body');
  pass('c) "Solatium" is gone', !body.includes('Solatium'));
  pass('c) hit-and-run: the 2022 scheme and its amount', body.includes('the 2022 scheme pays ₹2 lakh'));

  await p.click('#back'); await p.waitForTimeout(250);
  await build('cyber','I lost 85000 after sharing an OTP',1);
  cite=await p.textContent('.clock-cite');
  pass('d) cyber clock cites 1 January 2027', cite.includes('1 January 2027'));
  pass('d) cyber clock cites paragraphs 67 to 69', cite.includes('paragraphs 67 to 69'));
  pass('d) cyber clock names the live 2025 Directions', /Responsible Business Conduct Directions, 2025/.test(cite));

  await p.click('#back'); await p.waitForTimeout(250);
  await build('police','the station refuses to register my FIR',10);
  body=await p.textContent('body');
  pass('e) police rights cite Lalita Kumari', body.includes('Lalita Kumari'));
  pass('e) police rights carry the 173(3) carve-out', body.includes('173(3)'));

  await p.click('#back'); await p.waitForTimeout(250);
  await build('tenant','the landlord changed the lock while I was at work',30);
  cite=await p.textContent('.clock-cite');
  pass('f) tenant lockout override cites s.6(2)(a)', cite.includes('6(2)(a)'));
  await p.click('.tab[data-tab="0"]'); await p.waitForTimeout(250);
  body=await p.textContent('body');
  pass('f) tenant BNS card carries section numbers', body.includes('sections 126, 329, 351'));

  await p.click('#back'); await p.waitForTimeout(250);
  await build('labour','my employer has not paid three months salary',60);
  cite=await p.textContent('.clock-cite');
  pass('g) wages clock cites s.45(6)', cite.includes('45(6)'));
  await p.click('.tab[data-tab="0"]'); await p.waitForTimeout(250);
  body=await p.textContent('body');
  pass('g) wages card mentions ten times compensation', body.includes('ten times'));

  await p.click('#back'); await p.waitForTimeout(250);
  await build('family','my husband stopped paying anything for me and the children',20);
  await p.click('.tab[data-tab="0"]'); await p.waitForTimeout(250);
  body=await p.textContent('body');
  pass('h) PWDVA rights cite 12(4)/12(5)', body.includes('12(4)')&&body.includes('12(5)'));

  // hindi pass over the same corrections
  await p.selectOption('#langsel','h'); await p.waitForTimeout(400);
  body=await p.textContent('body');
  pass('i) hindi renders after all edits', body.includes('अधिकार विश्लेषण'));
  await p.click('#back'); await p.waitForTimeout(250);
  await build('accident','ट्रक ने टक्कर मारी',200);
  cite=await p.textContent('.clock-cite');
  pass('i) hindi accident clock gives the 4 November 2025 order', cite.includes('4 नवंबर 2025'));
  pass('i) hindi source names भागीरथी दाश', (await p.textContent('body')).includes('भागीरथी दाश'));

  console.log('\nPAGE ERRORS:', errs.length?errs:'none');
  await b.close();
  process.exit(fails||errs.length?1:0);
})();
