const {chromium}=require('playwright');
const path=require('path');
const APP='file://'+path.resolve(__dirname,'..','index.html');
let fails=0;
const ok=(n,c,x)=>{if(!c)fails++;console.log((c?'  PASS  ':'  FAIL  ')+n+(x!==undefined&&x!==''?'   → '+x:''));};
const RANGE={h:[0x0900,0x097F],mr:[0x0900,0x097F],bn:[0x0980,0x09FF],gu:[0x0A80,0x0AFF],
             ta:[0x0B80,0x0BFF],te:[0x0C00,0x0C7F],kn:[0x0C80,0x0CFF]};
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1360,height:1000}});
  const errs=[];
  p.on('pageerror',e=>errs.push('PAGEERROR: '+e.message));
  await p.goto(APP); await p.waitForTimeout(600);

  console.log('\n── the picker ────────────────────────────────────');
  const opts=await p.$$eval('#langsel option',ns=>ns.map(n=>n.value+':'+n.textContent));
  ok('eight languages offered', opts.length===8, opts.join(' '));
  ok('each is named in its own script', /বাংলা/.test(opts.join())&&/தமிழ்/.test(opts.join())&&/ಕನ್ನಡ/.test(opts.join()));

  console.log('\n── every language renders ────────────────────────');
  for(const code of ['h','mr','bn','gu','ta','te','kn']){
    await p.selectOption('#langsel',code); await p.waitForTimeout(350);
    const r=await p.evaluate(()=>({
      lang:document.documentElement.getAttribute('lang'),
      script:document.documentElement.getAttribute('data-script'),
      face:getComputedStyle(document.body).fontFamily.split(',')[0].replace(/"/g,''),
      txt:document.body.innerText,
      overflow:document.documentElement.scrollWidth-innerWidth}));
    const [lo,hi]=RANGE[code];
    const n=[...r.txt].filter(ch=>{const c=ch.codePointAt(0);return c>=lo&&c<=hi;}).length;
    ok(code+'  '+r.lang+' / '+r.script+' / '+r.face, n>400&&r.overflow<=0,
       n+' chars in script, overflow '+r.overflow);
  }

  console.log('\n── the coverage banner ───────────────────────────');
  await p.selectOption('#langsel','ta'); await p.waitForTimeout(300);
  const bn=await p.$('#langnote:not([hidden])');
  ok('shown for Tamil', !!bn);
  const btxt=await p.textContent('#langnote');
  ok('  names the language', /தமிழ்/.test(btxt));
  ok('  says documents stay English', /ஆங்கில/.test(btxt));
  ok('  gives the Tele-Law route', /14454/.test(btxt));
  await p.selectOption('#langsel','h'); await p.waitForTimeout(300);
  ok('hidden for Hindi (documents are Hindi there)', await p.evaluate(()=>$('#langnote').hidden));
  await p.selectOption('#langsel','e'); await p.waitForTimeout(300);
  ok('hidden for English', await p.evaluate(()=>$('#langnote').hidden));

  console.log('\n── a full case in Bengali ────────────────────────');
  await p.selectOption('#langsel','bn'); await p.waitForTimeout(300);
  const cats=await p.$$eval('.cat-t',ns=>ns.map(n=>n.textContent));
  ok('category names translate', /ভাড়াটে/.test(cats.join()), cats[0]);
  await p.click('.cat[data-cat="consumer"]'); await p.waitForTimeout(150);
  await p.fill('#desc','ত্রুটিপূর্ণ ফ্রিজ, দোকান টাকা ফেরত দিচ্ছে না');
  await p.fill('#date','2026-07-10'); await p.fill('#amount','32000');
  await p.evaluate(()=>{document.getElementById('opt').open=true;});
  await p.fill('#you','Meera Sharma'); await p.fill('#them','ABC Electronics'); await p.fill('#city','Kolkata');
  await p.check('#ok'); await p.click('#go'); await p.waitForTimeout(350);
  ok('case file builds', (await p.$$('.tab')).length===7);
  const tabs=await p.$$eval('.tab',ns=>ns.map(n=>n.textContent.replace(/^\d+/,'').trim()));
  ok('tabs are Bengali', /অধিকার/.test(tabs.join()), tabs.slice(0,3).join(' · '));
  const dt=await p.$$eval('.kv dd',ns=>ns.map(n=>n.textContent))
  ok('date formats in the bn-IN locale', /[০-৯\u0980-\u09FF]/.test(dt[1]), dt[1]);

  for(let t=0;t<7;t++){await p.click(`.tab[data-tab="${t}"]`); await p.waitForTimeout(140);}
  ok('all seven tabs render in Bengali', errs.length===0, errs[0]||'no page errors');

  console.log('\n── the English fallback is one string at a time ───');
  await p.click('.tab[data-tab="0"]'); await p.waitForTimeout(250);
  const heads=await p.$$eval('h4.blk',ns=>ns.map(n=>n.textContent));
  ok('headings translated', /আইন/.test(heads.join()), heads[0]);
  const laws=await p.textContent('.law p');
  ok('statutory text stays English', /(?:\b[A-Za-z]+\b[\s,'"]+){8,}/.test(laws), laws.slice(0,70)+'…');

  console.log('\n── documents come out in English ─────────────────');
  await p.click('.tab[data-tab="2"]'); await p.waitForTimeout(250);
  const notice=await p.textContent('.notice');
  ok('the notice is English', /LEGAL NOTICE|Sir \/ Madam|SUBJECT/i.test(notice), notice.slice(0,60).replace(/\n/g,' '));
  ok('  but still carries the user details', notice.includes('Meera Sharma'));

  console.log('\n── back to English cleanly ───────────────────────');
  await p.selectOption('#langsel','e'); await p.waitForTimeout(350);
  ok('reverts', /Rights analysis/.test(await p.textContent('.tab[data-tab="0"]')));
  ok('script attribute resets', await p.evaluate(()=>document.documentElement.getAttribute('data-script'))==='latn');

  console.log('\n── phone width, every language ───────────────────');
  await p.setViewportSize({width:390,height:844});
  let bad=[];
  for(const code of ['e','h','mr','bn','gu','ta','te','kn']){
    await p.selectOption('#langsel',code); await p.waitForTimeout(220);
    const ov=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    if(ov>0)bad.push(code+':+'+ov);
  }
  ok('no horizontal overflow at 390px', bad.length===0, bad.join(' ')||'clean');

  console.log('\nPAGE ERRORS:', errs.length?errs.slice(0,5):'none');
  await b.close();
  process.exit(fails||errs.length?1:0);
})();
