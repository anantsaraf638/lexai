const {chromium}=require('playwright');
const path=require('path');
const APP='file://'+path.resolve(__dirname,'..','index.html');
const ical=require('node-ical');
const ago=d=>new Date(Date.now()-d*86400000).toISOString().slice(0,10);
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(APP); await p.waitForTimeout(500);
  // unsupported-browser path
  await p.evaluate(()=>{delete window.SpeechRecognition;delete window.webkitSpeechRecognition;});
  await p.reload(); await p.waitForTimeout(400);
  await p.evaluate(()=>{Object.defineProperty(window,'SpeechRecognition',{value:undefined,configurable:true});
    Object.defineProperty(window,'webkitSpeechRecognition',{value:undefined,configurable:true});});
  let bad=[];
  for(const id of await p.$$eval('.cat',n=>n.map(x=>x.dataset.cat))){
    await p.click(`.cat[data-cat="${id}"]`); await p.waitForTimeout(80);
    await p.fill('#desc','test'); await p.fill('#date',ago(25));
    if(!(await p.isChecked('#ok')))await p.check('#ok');
    await p.click('#go'); await p.waitForTimeout(150);
    for(const lg of ['e','h','mr','bn','gu','ta','te','kn']){
      await p.selectOption('#langsel',lg); await p.waitForTimeout(200);
      const ics=await p.evaluate(()=>{const c=CATS.find(x=>x.id===S.cat);return buildICS(c,milestonesOf(c));});
      const over=ics.split("\r\n").filter(l=>Buffer.byteLength(l,'utf8')>75);
      try{
        const parsed=ical.sync.parseICS(ics);
        const evs=Object.values(parsed).filter(x=>x.type==='VEVENT');
        const named=evs.every(e=>e.summary&&e.summary.length>6&&e.start instanceof Date);
        if(!evs.length||!named||over.length)bad.push(id+'/'+lg+' evs='+evs.length+' long='+over.length);
      }catch(e){bad.push(id+'/'+lg+' parse:'+e.message);}
    }
    await p.selectOption('#langsel','e'); await p.waitForTimeout(150);
    await p.click('#back'); await p.waitForTimeout(120);
  }
  console.log(bad.length?('ICS PROBLEMS: '+bad.join(' | ')):'ICS: all 80 files (10 categories x 8 languages) parse cleanly, no line over 75 octets');
  console.log('PAGE ERRORS:', errs.length?errs:'none');
  await b.close();
  process.exit(bad.length||errs.length?1:0);
})();
