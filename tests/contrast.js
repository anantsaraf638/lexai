const {chromium}=require('playwright');
const path=require('path');
const APP='file://'+path.resolve(__dirname,'..','index.html');
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1360,height:1000}});
  await p.goto(APP); await p.waitForTimeout(500);
  await p.click('.cat[data-cat="labour"]'); await p.waitForTimeout(120);
  await p.fill('#desc','unpaid salary for three months'); await p.fill('#date','2026-06-13');
  await p.check('#ok'); await p.click('#go'); await p.waitForTimeout(250);
  const report=[];
  // the seven tabs (help with every fold open), then the four policy pages
  const views=[0,1,2,3,4,5,6,'privacy','terms','contact','sources'];
  for(const tab of views){
    if(typeof tab==='number'){await p.click(`.tab[data-tab="${tab}"]`); await p.waitForTimeout(200);}
    else{await p.evaluate(h=>location.hash=h,tab); await p.waitForTimeout(250);}
    if(tab===5){const s=await p.$('#startM'); if(s){await s.click();await p.waitForTimeout(200);}}
    if(tab===6){await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true)); await p.waitForTimeout(150);}
    const r=await p.evaluate(()=>{
      const lum=c=>{const [r,g,b]=c.match(/\d+(\.\d+)?/g).map(Number).slice(0,3).map(v=>{v/=255;
        return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);});
        return 0.2126*r+0.7152*g+0.0722*b;};
      const bgOf=el=>{let e=el;while(e){const c=getComputedStyle(e).backgroundColor;
        if(c&&!/rgba\(0, 0, 0, 0\)|transparent/.test(c))return c;e=e.parentElement;}return "rgb(10,12,24)";};
      const out=[];
      document.querySelectorAll('body *').forEach(el=>{
        if(!el.textContent.trim()||el.children.length)return;
        const cs=getComputedStyle(el); if(cs.display==='none'||cs.visibility==='hidden')return;
        const fg=lum(cs.color), bg=lum(bgOf(el));
        const ratio=(Math.max(fg,bg)+0.05)/(Math.min(fg,bg)+0.05);
        const size=parseFloat(cs.fontSize), bold=parseInt(cs.fontWeight)>=700;
        const floor=(size>=24||(size>=18.66&&bold))?3:4.5;
        if(ratio<floor) out.push({t:el.textContent.trim().slice(0,45),r:+ratio.toFixed(2),size,need:floor});
      });
      return out;
    });
    r.forEach(x=>report.push({tab,...x}));
  }
  const seen=new Set(); const uniq=report.filter(x=>{const k=x.t+x.r;if(seen.has(k))return false;seen.add(k);return true;});
  console.log(uniq.length?uniq.slice(0,15):'no contrast failures across the seven tabs and the four pages');
  await b.close();
  process.exit(uniq.length?1:0);
})();
