const pptx = require("pptxgenjs");
const p = new pptx();
p.layout = "LAYOUT_WIDE";              // 13.333 x 7.5
p.author = "LexAI";
p.title = "LexAI";

/* ── palette ──────────────────────────────────────────────────── */
const INK="141730", INK2="1E2242", ULTRA="25368C", ULTRA_L="8FA0EE",
      BRASS="A98634", BRASS_L="C9A85C", WHITE="FFFFFF", PAPER="F2F3F6",
      MUTED="5A6086", MUTED_D="9AA0C6", URGENT="A81F2D", CHART="4258B8",
      LINE="D6DBEC", LINE_D="2E3459";
const H="Cambria", B="Calibri", M="Courier New";
const W=13.333, HT=7.5, MG=0.7;

/* ── helpers ──────────────────────────────────────────────────── */
function slide(dark){
  const s=p.addSlide();
  s.background={color: dark?INK:WHITE};
  return s;
}
function eyebrow(s,txt,dark,y){
  s.addText(txt.toUpperCase(),{x:MG,y:y||0.42,w:W-2*MG,h:0.26,fontFace:M,fontSize:10.5,
    charSpacing:2.6,color:dark?BRASS_L:BRASS,bold:false,margin:0,valign:"middle"});
}
function title(s,txt,dark,opt){
  opt=opt||{};
  s.addText(txt,{x:MG,y:opt.y||0.75,w:opt.w||(W-2*MG),h:opt.h||0.95,fontFace:H,
    fontSize:opt.size||38,bold:true,color:dark?WHITE:INK,margin:0,valign:"top",lineSpacing:opt.ls||42});
}
function sub(s,txt,dark,y,w){
  s.addText(txt,{x:MG,y:y,w:w||(W-2*MG-1.4),h:0.75,fontFace:B,fontSize:16,
    color:dark?MUTED_D:MUTED,margin:0,valign:"top",lineSpacing:24});
}
function card(s,x,y,w,h,dark){
  s.addShape(p.ShapeType.roundRect,{x,y,w,h,rectRadius:0.07,
    fill:{color:dark?INK2:PAPER}, line:{color:dark?LINE_D:LINE,width:0.75}});
}
function stat(s,x,y,w,num,label,dark,col){
  s.addText(num,{x,y,w,h:0.78,fontFace:M,fontSize:40,bold:true,color:col||(dark?BRASS_L:ULTRA),
    margin:0,valign:"middle"});
  s.addText(label,{x,y:y+0.82,w,h:0.95,fontFace:B,fontSize:12.5,color:dark?MUTED_D:MUTED,
    margin:0,valign:"top",lineSpacing:16});
}
function footnote(s,txt,dark){
  s.addText(txt,{x:MG,y:HT-0.85,w:W-2*MG,h:0.3,fontFace:B,fontSize:9.5,
    color:dark?"6E749B":"9195B4",margin:0,valign:"middle"});
}

/* ═══ 01 · title ══════════════════════════════════════════════ */
{
const s=slide(true);
eyebrow(s,"India · access to justice · 2026",true,1.15);
s.addText([{text:"Lex",options:{color:WHITE}},{text:"AI",options:{color:ULTRA_L}}],
  {x:MG,y:1.45,w:8,h:1.5,fontFace:H,fontSize:78,bold:true,margin:0,valign:"middle",charSpacing:-1});
s.addText("You have rights.\nThe hard part is knowing which ones, and by when.",
  {x:MG,y:3.05,w:8.6,h:1.5,fontFace:H,fontSize:27,color:WHITE,margin:0,valign:"top",lineSpacing:36});
s.addText("A bilingual legal help desk for the ten disputes ordinary Indians actually have — rights analysis with named statutes, a live limitation clock, a ready-to-send legal notice, a step-by-step action plan, and a moot court to rehearse in before the real hearing.",
  {x:MG,y:4.75,w:8.6,h:1.4,fontFace:B,fontSize:14.5,color:MUTED_D,margin:0,valign:"top",lineSpacing:21});
s.addShape(p.ShapeType.roundRect,{x:9.9,y:1.55,w:2.75,h:2.75,rectRadius:0.12,
  fill:{color:INK2},line:{color:LINE_D,width:0.75}});
s.addText("LIMITATION PERIOD",{x:10.15,y:1.8,w:2.3,h:0.3,fontFace:M,fontSize:8.5,charSpacing:1.8,
  color:BRASS_L,margin:0,valign:"middle"});
s.addText("3",{x:10.15,y:2.15,w:2.3,h:1.1,fontFace:M,fontSize:64,bold:true,color:URGENT,margin:0,valign:"middle"});
s.addText("working days to keep zero liability on an unauthorised bank debit.",
  {x:10.15,y:3.28,w:2.3,h:0.9,fontFace:B,fontSize:11,color:MUTED_D,margin:0,valign:"top",lineSpacing:14});
s.addText("Nobody tells you this. That is the product.",
  {x:9.9,y:4.45,w:2.75,h:0.4,fontFace:B,fontSize:11,italic:true,color:BRASS_L,margin:0,valign:"top"});
footnote(s,"Legal information, not legal advice · every provision cited is printed and linked to India Code",true);
s.addNotes("LexAI. One sentence: Indians have extensive legal rights and almost no way to find out which ones apply to them or how long they have to act. The three days on the right is real — it is the RBI window for zero liability on an unauthorised bank transaction, and virtually nobody knows it exists.");
}

/* ═══ 02 · the entitlement nobody uses ═══════════════════════ */
{
const s=slide(false);
eyebrow(s,"The problem",false);
title(s,"India built the world's widest legal-aid entitlement.\nAlmost nobody has used it.",false,{h:1.4,ls:44});
const y=2.75;
stat(s,MG,y,3.5,"80%+","of Indians are eligible for free legal aid — the highest coverage of any country",false);
stat(s,MG+3.95,y,3.5,"~1%","of those eligible have ever received it: about 1.5 crore people since 1995",false,URGENT);
stat(s,MG+7.9,y,3.5,"₹6","spent per person per year on legal aid, against ₹182 on the judiciary overall",false);
s.addShape(p.ShapeType.line,{x:MG,y:4.95,w:W-2*MG,h:0,line:{color:LINE,width:1}});
s.addText("This is not a funding gap or a courts gap. It is a discovery gap — and discovery is the one thing software is unambiguously good at.",
  {x:MG,y:5.15,w:11.3,h:0.9,fontFace:H,fontSize:21,color:ULTRA,margin:0,valign:"top",lineSpacing:29});
footnote(s,"Sources: NALSA / ThePrint · India Justice Report 2025",false);
s.addNotes("The entitlement exists. The awareness does not. 99 per cent of eligible people have never used a service they are legally entitled to.");
}

/* ═══ 03 · cost of showing up ════════════════════════════════ */
{
const s=slide(true);
eyebrow(s,"What it costs to show up",true);
title(s,"The dominant cost of Indian litigation\nis not the lawyer. It is the day off work.",true,{h:1.4,ls:44});
s.addText("₹50,000 crore",{x:MG,y:3.1,w:6,h:1.1,fontFace:M,fontSize:52,bold:true,color:BRASS_L,margin:0,valign:"middle"});
s.addText("lost by litigants every year in wages and business, simply attending hearings — about 0.48% of GDP, at ₹1,746 per case per day.",
  {x:MG,y:4.3,w:6,h:1.4,fontFace:B,fontSize:15,color:MUTED_D,margin:0,valign:"top",lineSpacing:22});
card(s,7.25,2.8,5.4,3.5,true);
[["9,000 litigants surveyed across 300 district courts in 24 states"],
 ["Two-thirds of district-court civil cases are land and property"],
 ["Most litigants earned under \u20b93 lakh a year"]].forEach((r,i)=>{
  const y=3.1+i*0.72;
  s.addShape(p.ShapeType.ellipse,{x:7.62,y:y+0.14,w:0.11,h:0.11,fill:{color:BRASS_L},line:{color:BRASS_L,width:0}});
  s.addText(r[0],{x:7.88,y,w:4.5,h:0.62,fontFace:B,fontSize:13.5,color:WHITE,margin:0,valign:"top",lineSpacing:19});
});
s.addShape(p.ShapeType.line,{x:7.62,y:5.26,w:4.76,h:0,line:{color:LINE_D,width:0.75}});
s.addText("Every avoidable trip to a court, station or office is money out of a poor household. Replacing one wasted trip with one correct trip already pays for the product.",
  {x:7.62,y:5.42,w:4.76,h:0.7,fontFace:B,fontSize:12,italic:true,color:BRASS_L,margin:0,valign:"top",lineSpacing:16});
footnote(s,"Source: DAKSH Access to Justice Survey",true);
s.addNotes("This reframes the value. We are not saving legal fees. We are saving wasted days for people who lose a day's earnings every time they guess wrong about which office to go to.");
}

/* ═══ 04 · what exists ═══════════════════════════════════════ */
{
const s=slide(false);
eyebrow(s,"The landscape",false);
title(s,"Plenty exists. Each one stops just short\nof the person with the problem.",false,{h:1.35,ls:42});
const items=[
 ["Tele-Law","1.12 crore advices, 2.5 lakh service centres, 22 languages","You must reach a centre in working hours — and already suspect you have a legal problem."],
 ["NALSA / DLSAs","Free representation for 80%+ of the population","14,159 clinics for ~6 lakh villages. Awareness, not eligibility, is the constraint."],
 ["e-Daakhil","Free online consumer filing, no fee under ₹5 lakh","Assumes you already know you are a consumer with a maintainable complaint."],
 ["1930 · cybercrime.gov.in","₹8,600 cr held back across 24 lakh complaints","A reporting pipe. Says nothing about your zero-liability rights or the 3-day clock."],
 ["Su-Sahayak, SUVAS, SUPACE","₹7,210 cr of e-Courts AI","All of it points inward, at judges and courts. Su-Sahayak explicitly cannot advise."],
 ["Private legal tech","Excellent — for lawyers, enterprises and founders","For a citizen it becomes a lawyer marketplace: a lead form, not an answer."]
];
const cw=3.85, ch=1.65, gx=0.15, gy=0.2, x0=MG, y0=2.65;
items.forEach((it,i)=>{
  const x=x0+(i%3)*(cw+gx), y=y0+Math.floor(i/3)*(ch+gy);
  card(s,x,y,cw,ch,false);
  s.addText(it[0],{x:x+0.22,y:y+0.14,w:cw-0.44,h:0.3,fontFace:B,fontSize:13.5,bold:true,color:INK,margin:0,valign:"middle"});
  s.addText(it[1],{x:x+0.22,y:y+0.44,w:cw-0.44,h:0.42,fontFace:B,fontSize:10.5,color:ULTRA,margin:0,valign:"top",lineSpacing:14});
  s.addText(it[2],{x:x+0.22,y:y+0.86,w:cw-0.44,h:0.68,fontFace:B,fontSize:10.5,color:MUTED,margin:0,valign:"top",lineSpacing:14});
});
footnote(s,"Sources: Dept. of Justice / PIB · NALSA · MHA · Supreme Court of India · legal-tech ecosystem survey 2026",false);
s.addNotes("Note the pattern in the last cell: where money is in the room, India has excellent legal tech. Where a person with an unpaid salary is in the room, they get a lead-generation form.");
}

/* ═══ 05 · the four questions ════════════════════════════════ */
{
const s=slide(false);
eyebrow(s,"The gap",false);
title(s,"Nobody serves the moment between\n“this is unfair” and “I know what to do.”",false,{h:1.35,ls:42});
const qs=[
 ["What kind of legal problem is this?","A landlord locking you out is a police matter and a civil one. Most people pick neither."],
 ["What does the law actually give me?","That a deposit is held in trust. That silence for thirty days is a refusal."],
 ["Where do I go, with which papers?","District Commission where you live — not where the seller is. Almost nobody knows this."],
 ["How long do I have?","The question nobody knows to ask, and the one that ends most claims."]
];
qs.forEach((q,i)=>{
  const y=2.65+i*0.98, last=i===3;
  s.addShape(p.ShapeType.ellipse,{x:MG,y:y+0.05,w:0.52,h:0.52,
    fill:{color:last?URGENT:ULTRA},line:{color:last?URGENT:ULTRA,width:0}});
  s.addText(String(i+1),{x:MG,y:y+0.05,w:0.52,h:0.52,fontFace:M,fontSize:15,bold:true,
    color:WHITE,align:"center",valign:"middle",margin:0});
  s.addText(q[0],{x:MG+0.78,y:y,w:5.1,h:0.62,fontFace:B,fontSize:16,bold:true,
    color:last?URGENT:INK,margin:0,valign:"middle",lineSpacing:20});
  s.addText(q[1],{x:MG+6.05,y:y+0.02,w:5.55,h:0.62,fontFace:B,fontSize:12.5,
    color:MUTED,margin:0,valign:"middle",lineSpacing:17});
});
s.addNotes("Four questions. No Indian service answers all four. The fourth is the wedge, because it is computable from two inputs and because missing it ends the claim regardless of the merits.");
}

/* ═══ 06 · the deadline chart ════════════════════════════════ */
{
const s=slide(false);
eyebrow(s,"Why deadlines are the wedge",false);
title(s,"Eight different clocks. Nobody tells you\nwhich one is running.",false,{h:1.3,ls:42,size:34});
s.addChart(p.ChartType.bar,[{name:"Days to act",
  labels:["Bank debit — zero liability","RTI first appeal","POSH complaint","RBI Ombudsman (2026)",
          "Motor accident claim","Forcible eviction suit","Consumer complaint","Unpaid wages claim"],
  values:[3,30,90,90,180,180,730,1095]}],
 {x:MG-0.15,y:2.5,w:7.9,h:3.9,barDir:"bar",barGapWidthPct:55,
  chartColors:[CHART], showLegend:false,
  showValue:true,dataLabelPosition:"outEnd",dataLabelFontFace:M,dataLabelFontSize:9.5,dataLabelColor:MUTED,
  catAxisLabelFontFace:B,catAxisLabelFontSize:10.5,catAxisLabelColor:INK,
  valAxisLabelFontFace:M,valAxisLabelFontSize:9,valAxisLabelColor:"9195B4",
  valGridLine:{color:"E8EAF2",size:0.75},catGridLine:{style:"none"},
  valAxisMaxVal:1200,valAxisMajorUnit:300,
  catAxisLineShow:false,valAxisLineShow:false});
s.addText("Three\nworking\ndays.",{x:8.85,y:2.55,w:3.8,h:1.5,fontFace:H,fontSize:32,bold:true,
  color:URGENT,margin:0,valign:"top",lineSpacing:36});
s.addText("On this chart it is a hairline you can barely see. In a person's life it is the entire case — report an unauthorised debit inside three working days and your liability is zero; report on the fourth and it is capped by your account type.",
  {x:8.85,y:4.2,w:3.8,h:1.6,fontFace:B,fontSize:12.5,color:MUTED,margin:0,valign:"top",lineSpacing:18});
s.addText("A countdown is computable from two inputs: a category and a date.",
  {x:8.85,y:5.85,w:3.8,h:0.6,fontFace:B,fontSize:12.5,italic:true,color:ULTRA,margin:0,valign:"top",lineSpacing:18});
footnote(s,"Statutory limitation periods, days. Sources: RBI · RTI Act s.19 · POSH Act s.9 · RB-IOS 2026 · MV Act s.166(3) · Specific Relief Act s.6 · CPA s.69 · Code on Wages s.45",false);
s.addNotes("The 3-day bar being nearly invisible is the point of the slide, not a flaw in it. Say that out loud.");
}

/* ═══ 07 · the law moves ═════════════════════════════════════ */
{
const s=slide(true);
eyebrow(s,"And it changes underneath them",true);
title(s,"Two of our ten categories changed\nin the last nine months.",true,{h:1.3,ls:42});
card(s,MG,2.7,5.75,2.5,true);
s.addText("21 NOV 2025",{x:MG+0.3,y:2.92,w:5.15,h:0.32,fontFace:M,fontSize:11,charSpacing:2,color:BRASS_L,margin:0,valign:"middle"});
s.addText("Four labour codes came into force",{x:MG+0.3,y:3.28,w:5.15,h:0.42,fontFace:B,fontSize:16,bold:true,color:WHITE,margin:0,valign:"top"});
s.addText("They replaced the wage, industrial relations, social security and safety statutes that every existing guide, blog and downloadable PDF in India still describes.",
  {x:MG+0.3,y:3.78,w:5.15,h:1.2,fontFace:B,fontSize:12.5,color:MUTED_D,margin:0,valign:"top",lineSpacing:18});
card(s,MG+6.2,2.7,5.75,2.5,true);
s.addText("1 JULY 2026",{x:MG+6.5,y:2.92,w:5.15,h:0.32,fontFace:M,fontSize:11,charSpacing:2,color:BRASS_L,margin:0,valign:"middle"});
s.addText("RB-IOS 2026 replaced RB-IOS 2021",{x:MG+6.5,y:3.28,w:5.15,h:0.42,fontFace:B,fontSize:16,bold:true,color:WHITE,margin:0,valign:"top"});
s.addText("Compensation rose to ₹30 lakh — and the window to complain collapsed from one year to ninety days.",
  {x:MG+6.5,y:3.78,w:5.15,h:1.2,fontFace:B,fontSize:12.5,color:MUTED_D,margin:0,valign:"top",lineSpacing:18});
s.addText("As of today, every static legal FAQ in India is quoting a banking deadline that expired on 30 June 2026.",
  {x:MG,y:5.5,w:11.9,h:0.9,fontFace:H,fontSize:22,color:BRASS_L,margin:0,valign:"top",lineSpacing:30});
s.addText("This is the case for a versioned, cited, reviewable knowledge base — and against generating legal content once and shipping it.",
  {x:MG,y:6.55,w:11.9,h:0.5,fontFace:B,fontSize:13,color:MUTED_D,margin:0,valign:"top"});
s.addNotes("This is the single strongest slide for defensibility. Anyone can generate a legal FAQ. Keeping it true is the moat.");
}

/* ═══ 08 · the product ═══════════════════════════════════════ */
{
const s=slide(false);
eyebrow(s,"The product",false);
title(s,"LexAI answers all four questions,\nin the language the user actually speaks.",false,{h:1.3,ls:42,size:34});
const caps=[
 ["Rights analysis","Plain-language entitlements, the exact sections that apply, a severity rating, and the limitation period."],
 ["Legal notice drafting","A complete notice with subject, numbered paragraphs, a 15-day demand and the right mode of service."],
 ["Action plan","Five ordered steps naming the office, the papers to carry, the realistic timeline — and an honest estimate."],
 ["Moot court simulator","Opposing counsel raises the objection that is actually raised. You answer. The bench presses. Verdict and fixes."],
 ["Bilingual by design","One toggle switches interface and generated content between English and हिंदी. Not a bolt-on layer."],
 ["Ten real categories","The disputes that actually reach ordinary people — not the ones that generate billable hours."]
];
caps.forEach((c,i)=>{
  const x=MG+(i%2)*6.15, y=2.6+Math.floor(i/2)*1.42;
  s.addShape(p.ShapeType.ellipse,{x,y:y+0.06,w:0.46,h:0.46,fill:{color:ULTRA},line:{color:ULTRA,width:0}});
  s.addText(String(i+1).padStart(2,"0"),{x,y:y+0.06,w:0.46,h:0.46,fontFace:M,fontSize:11,bold:true,
    color:WHITE,align:"center",valign:"middle",margin:0});
  s.addText(c[0],{x:x+0.68,y:y,w:5.2,h:0.36,fontFace:B,fontSize:15,bold:true,color:INK,margin:0,valign:"middle"});
  s.addText(c[1],{x:x+0.68,y:y+0.38,w:5.2,h:0.9,fontFace:B,fontSize:11.5,color:MUTED,margin:0,valign:"top",lineSpacing:16});
});
s.addNotes("Six capabilities. The fourth is the one nobody else has.");
}

/* ═══ 09 · ten categories ════════════════════════════════════ */
{
const s=slide(false);
eyebrow(s,"Coverage",false);
title(s,"Ten categories, each a reviewed record\nwith four named provisions.",false,{h:1.3,ls:42,size:34});
const cats=[
 ["01","Tenant & Rental","TP Act s.106 · Specific Relief s.6"],
 ["02","Consumer Protection","CPA 2019 ss.34, 35, 69"],
 ["03","Right to Information","RTI Act ss.7, 19, 20"],
 ["04","Labour & Employment","Code on Wages ss.17, 45"],
 ["05","Cyber Crime & Fraud","IT Act ss.66C, 66D · RBI rules"],
 ["06","Property Disputes","RERA s.18 · Limitation Act"],
 ["07","Road Accidents","MV Act ss.161, 164, 166"],
 ["08","Family & Domestic","PWDVA ss.3, 12, 17 · BNSS 144"],
 ["09","Banking & Financial","RB-IOS 2026 · CIC Act"],
 ["10","Police & FIRs","BNSS ss.173, 175(3)"]
];
const cw=2.3,ch=1.5,gx=0.14,gy=0.18;
cats.forEach((c,i)=>{
  const x=MG+(i%5)*(cw+gx), y=2.6+Math.floor(i/5)*(ch+gy);
  card(s,x,y,cw,ch,false);
  s.addText(c[0],{x:x+0.18,y:y+0.13,w:cw-0.36,h:0.24,fontFace:M,fontSize:9.5,color:"6B7091",margin:0,valign:"middle"});
  s.addText(c[1],{x:x+0.18,y:y+0.4,w:cw-0.36,h:0.55,fontFace:B,fontSize:13,bold:true,color:INK,margin:0,valign:"top",lineSpacing:17});
  s.addText(c[2],{x:x+0.18,y:y+0.98,w:cw-0.36,h:0.42,fontFace:M,fontSize:9,color:"6F5518",margin:0,valign:"top",lineSpacing:12});
});
s.addText("Every section is printed in the interface and linked to India Code, so the user — or any lawyer they show it to — can check it.",
  {x:MG,y:6.15,w:11.9,h:0.5,fontFace:B,fontSize:13,italic:true,color:ULTRA,margin:0,valign:"top"});
s.addNotes("Ten categories chosen by what reaches ordinary people, not by what is profitable to litigate.");
}

/* ═══ 10 · demo · rights + clock ═════════════════════════════ */
{
const s=slide(false);
eyebrow(s,"Working prototype · 01",false);
title(s,"Describe it in your own words.\nGet the law, the flags and the clock.",false,{h:1.25,ls:40,size:31});
s.addShape(p.ShapeType.roundRect,{x:MG-0.06,y:2.49,w:8.32,h:4.02,rectRadius:0.05,fill:{color:PAPER},line:{color:LINE,width:0.75}});
s.addImage({path:"crop-rights.png",x:MG,y:2.55,w:8.2,h:3.9,sizing:{type:"contain",w:8.2,h:3.9}});
s.addText([
 {text:"An OTP fraud, reported yesterday.\n",options:{bold:true,color:INK,fontSize:14,breakLine:true}},
 {text:"The clock reads 1 day left — the RBI zero-liability window, with the framework quoted underneath it. The severity is Urgent because the words in the description matched the digital-arrest pattern, and because the window is nearly gone.\n\n",options:{fontSize:12,color:MUTED,breakLine:true}},
 {text:"Nothing here is generated prose. Every line traces to a reviewed record.",options:{fontSize:12,italic:true,color:ULTRA}}
],{x:9.25,y:2.65,w:3.4,h:4,fontFace:B,margin:0,valign:"top",lineSpacing:18});
s.addNotes("Point at the clock. That is the feature that changes outcomes.");
}

/* ═══ 11 · demo · notice + plan ══════════════════════════════ */
{
const s=slide(false);
eyebrow(s,"Working prototype · 02",false);
title(s,"A notice you can post today,\nand the five steps after it.",false,{h:1.25,ls:40,size:31});
s.addShape(p.ShapeType.roundRect,{x:MG-0.06,y:2.60,w:6.02,h:3.30,rectRadius:0.05,fill:{color:PAPER},line:{color:LINE,width:0.75}});
s.addImage({path:"crop-notice.png",x:MG,y:2.66,w:5.9,h:3.18,sizing:{type:"contain",w:5.9,h:3.18}});
s.addShape(p.ShapeType.roundRect,{x:MG+6.09,y:2.60,w:6.02,h:3.30,rectRadius:0.05,fill:{color:PAPER},line:{color:LINE,width:0.75}});
s.addImage({path:"crop-plan.png",x:MG+6.15,y:2.66,w:5.9,h:3.18,sizing:{type:"contain",w:5.9,h:3.18}});
s.addText("Fills from what the user typed. Names the breached provisions. Recommends registered post with A.D. — the only mode that proves service on its own.",
  {x:MG,y:6.06,w:5.9,h:0.75,fontFace:B,fontSize:11.5,color:MUTED,margin:0,valign:"top",lineSpacing:16});
s.addText("Each step names the office, the papers and the realistic wait. The estimate lists every factor that produced it, signed — so it can be argued with, not just believed.",
  {x:MG+6.15,y:6.06,w:5.9,h:0.75,fontFace:B,fontSize:11.5,color:MUTED,margin:0,valign:"top",lineSpacing:16});
s.addNotes("The notice is the thing that most often produces the refund without any filing at all.");
}

/* ═══ 12 · demo · moot court ═════════════════════════════════ */
{
const s=slide(false);
eyebrow(s,"Working prototype · 03",false);
title(s,"The first time you hear the counter-argument\nshould not be at the hearing.",false,{h:1.25,ls:40,size:31});
s.addShape(p.ShapeType.roundRect,{x:MG-0.06,y:2.44,w:7.52,h:4.36,rectRadius:0.05,fill:{color:PAPER},line:{color:LINE,width:0.75}});
s.addImage({path:"crop-moot.png",x:MG,y:2.5,w:7.4,h:4.24,sizing:{type:"contain",w:7.4,h:4.24}});
const axes=[["Documents cited","did you name a paper you actually hold?"],
            ["Dates & timeline","can you fix the event to a date?"],
            ["Legal basis named","did you cite the provision, not the grievance?"],
            ["Answered the question","did you meet the point, or talk past it?"]];
s.addText("Scored on the four things that actually decide a hearing:",
  {x:8.75,y:2.55,w:3.9,h:0.5,fontFace:B,fontSize:12.5,bold:true,color:INK,margin:0,valign:"top",lineSpacing:17});
axes.forEach((a,i)=>{
  const y=3.15+i*0.85;
  s.addText(a[0],{x:8.75,y,w:3.9,h:0.3,fontFace:B,fontSize:12.5,bold:true,color:ULTRA,margin:0,valign:"middle"});
  s.addText(a[1],{x:8.75,y:y+0.3,w:3.9,h:0.45,fontFace:B,fontSize:11,color:MUTED,margin:0,valign:"top",lineSpacing:15});
});
s.addText("Transferable across every forum a citizen faces — a commission, a wage authority, a rent authority, an ombudsman.",
  {x:8.75,y:6.5,w:3.9,h:0.6,fontFace:B,fontSize:11,italic:true,color:BRASS,margin:0,valign:"top",lineSpacing:15});
s.addNotes("The failure mode in Indian forums is a good case, badly told, by someone hearing the objection for the first time. Rehearsal is the cheapest possible intervention.");
}

/* ═══ 13 · how it stays correct ══════════════════════════════ */
{
const s=slide(true);
eyebrow(s,"Accuracy",true);
title(s,"The model never states the law.\nA reviewed knowledge base states the law.",true,{h:1.3,ls:42,size:34});
const rows=[
 ["Statutes, sections, deadlines, forums","Reviewed knowledge base, versioned and signed off","Fixable in one place, for everyone, instantly"],
 ["Which record applies to this description","Deterministic keyword rules + a classifier","The user sees the category and can correct it"],
 ["Severity, countdown, success estimate","Pure arithmetic over displayed inputs","Cannot hallucinate — every input is on screen"],
 ["Wording of the explanation","A model, constrained to the record","The provision is printed verbatim beside it"]
];
const hy=2.55;
s.addText("WHAT",{x:MG,y:hy,w:3.8,h:0.3,fontFace:M,fontSize:9.5,charSpacing:2,color:BRASS_L,margin:0,valign:"middle"});
s.addText("WHO IS RESPONSIBLE",{x:MG+4.1,y:hy,w:3.9,h:0.3,fontFace:M,fontSize:9.5,charSpacing:2,color:BRASS_L,margin:0,valign:"middle"});
s.addText("WHY THAT IS SAFE",{x:MG+8.4,y:hy,w:3.5,h:0.3,fontFace:M,fontSize:9.5,charSpacing:2,color:BRASS_L,margin:0,valign:"middle"});
rows.forEach((r,i)=>{
  const y=hy+0.45+i*0.86;
  s.addShape(p.ShapeType.line,{x:MG,y:y-0.1,w:W-2*MG,h:0,line:{color:LINE_D,width:0.75}});
  s.addText(r[0],{x:MG,y,w:3.8,h:0.72,fontFace:B,fontSize:12.5,bold:true,color:WHITE,margin:0,valign:"middle",lineSpacing:17});
  s.addText(r[1],{x:MG+4.1,y,w:3.9,h:0.72,fontFace:B,fontSize:12,color:ULTRA_L,margin:0,valign:"middle",lineSpacing:17});
  s.addText(r[2],{x:MG+8.4,y,w:3.5,h:0.72,fontFace:B,fontSize:12,color:MUTED_D,margin:0,valign:"middle",lineSpacing:17});
});
s.addShape(p.ShapeType.line,{x:MG,y:6.44,w:W-2*MG,h:0,line:{color:LINE_D,width:0.75}});
s.addText("Legal information, not legal advice. No representation. No referral fee from any lawyer — which is also why we refuse to become a marketplace.",
  {x:MG,y:6.6,w:11.9,h:0.55,fontFace:B,fontSize:12.5,italic:true,color:BRASS_L,margin:0,valign:"top",lineSpacing:17});
s.addNotes("This is the answer to the two questions you will be asked first: how do you stop it hallucinating, and what stops a lawyer suing you. Courts have already invalidated decisions built on fabricated AI citations — the Supreme Court's Draft AI Regulations 2026 exist because of it.");
}

/* ═══ 14 · wedge and metric ══════════════════════════════════ */
{
const s=slide(false);
eyebrow(s,"Where we start",false);
title(s,"Build for the citizen.\nDistribute through the people they already reach.",false,{h:1.3,ls:42,size:32});
const cols=[
 ["Who first","Citizens directly — but seeded through the 2.5 lakh service centres, DLSA paralegals and NGO workers who already field exactly these questions. One trained operator is worth thirty downloads."],
 ["Which categories first","Consumer, cyber fraud and unpaid wages. Highest win rates, no court fee, no lawyer needed, and the fastest demonstrable outcomes."],
 ["What we measure","Not sessions. Not downloads. Filings made inside the limitation period — the only number that means a person's claim survived."]
];
cols.forEach((c,i)=>{
  const x=MG+i*4.0;
  s.addText(c[0],{x,y:2.7,w:3.7,h:0.4,fontFace:B,fontSize:15,bold:true,color:ULTRA,margin:0,valign:"middle"});
  s.addShape(p.ShapeType.line,{x,y:3.18,w:3.7,h:0,line:{color:LINE,width:1}});
  s.addText(c[1],{x,y:3.32,w:3.7,h:2,fontFace:B,fontSize:12.5,color:MUTED,margin:0,valign:"top",lineSpacing:19});
});
s.addShape(p.ShapeType.roundRect,{x:MG,y:5.5,w:11.9,h:1.15,rectRadius:0.08,fill:{color:PAPER},line:{color:LINE,width:0.75}});
s.addText("Next: advocate sign-off on all ten records · a statute-watch job that flags a record stale the day its Act moves · voice input via Bhashini · deadline reminders · handoff into e-Daakhil and RTI Online, so the plan ends in a filing rather than a to-do list.",
  {x:MG+0.35,y:5.68,w:11.2,h:0.85,fontFace:B,fontSize:12.5,color:INK,margin:0,valign:"middle",lineSpacing:18});
s.addNotes("Property and family are the highest-volume categories but the slowest to resolve. Keep them in the product; do not build the proof of impact on them.");
}

/* ═══ 15 · close ═════════════════════════════════════════════ */
{
const s=slide(true);
eyebrow(s,"LexAI",true,2.5);
s.addText("Most people do not lose\non the merits.",{x:MG,y:2.85,w:11.9,h:1.6,fontFace:H,fontSize:44,bold:true,
  color:WHITE,margin:0,valign:"top",lineSpacing:52});
s.addText("They lose because nobody told them a clock was running.",
  {x:MG,y:4.6,w:11.9,h:0.9,fontFace:H,fontSize:26,color:BRASS_L,margin:0,valign:"top",lineSpacing:42});
s.addText("LexAI · legal information for everyday disputes · English ⇄ हिंदी · 10 categories · every provision cited and linked",
  {x:MG,y:5.75,w:11.9,h:0.5,fontFace:B,fontSize:13,color:MUTED_D,margin:0,valign:"top"});
s.addNotes("End on this. It is the whole thesis in one sentence.");
}

p.writeFile({fileName:"LexAI-pitch-deck.pptx"}).then(f=>console.log("wrote",f));
