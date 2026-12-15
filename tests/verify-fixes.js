const {chromium}=require('playwright');
const path=require('path');
const APP='file://'+path.resolve(__dirname,'..','index.html');
const ago=d=>new Date(Date.now()-d*86400000).toISOString().slice(0,10);
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1280,height:900}});
  const errs=[]; p.on('pageerror',e=>errs.push('PAGEERROR: '+e.message));
  const pass=(n,ok,extra)=>console.log((ok?'PASS':'FAIL')+'  '+n+(extra?'  — '+extra:''));
  const build=async(cat,desc,days)=>{
    await p.click(`.cat[data-cat="${cat}"]`); await p.waitForTimeout(150);
    await p.fill('#desc',desc); await p.fill('#date',ago(days));
    await p.click('#go'); await p.waitForTimeout(350);
  };
  await p.goto(APP); await p.waitForTimeout(500);

  await build('accident','A truck hit my father on the highway and the driver ran away',200);
  let cite=await p.textContent('.clock-cite'); let body=await p.textContent('body');
  pass('b) accident clock cites Bhagirathi Dash', cite.includes('Bhagirathi Dash'));
  pass('b) accident clock cites 7 November 2025', cite.includes('7 November 2025'));
  await p.click('.tab[data-tab="0"]'); await p.waitForTimeout(250);
  body=await p.textContent('body');
  pass('c) accident laws say Motor Vehicle Accident Fund', body.includes('Motor Vehicle Accident Fund'));
  pass('c) "Solatium" is gone', !body.includes('Solatium'));
  pass('c) hit-and-run flag names the 2022 scheme', body.includes('2022 hit-and-run scheme'));

  await p.click('#back'); await p.waitForTimeout(250);
  await build('cyber','I lost 85000 after sharing an OTP',1);
  cite=await p.textContent('.clock-cite');
  pass('d) cyber clock cites 1 January 2027', cite.includes('1 January 2027'));
  pass('d) cyber clock cites the 6 July 2017 circular', cite.includes('6 July 2017'));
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
  pass('f) tenant BNS card carries section numbers', body.includes('329–334'));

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
  pass('i) hindi accident clock cites भागीरथी दाश', cite.includes('भागीरथी'));

  console.log('PAGE ERRORS:', errs.length?errs:'none');
  await b.close();
})();
