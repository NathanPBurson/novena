const fs=require("fs"),path=require("path"),cp=require("child_process"),L=require("./js/logic.js"),site=require("./data/site.json"),C=require("./data/content.json"),books=C.books;
const CUT="2026-12-08"; // Nathan Dec 8 2026: day pages from here on put Scripture first; earlier pages are left as they were
let ok=true;const t=(c,msg)=>{ok=ok&&!!c;console.log(c?"PASS":"FAIL",msg)};
// 1. date / chapter rules (unchanged)
const cases=[["2026-10-21",41,"Genesis",46,"glorious"],["2026-10-23",43,"Genesis",48,"sorrowful"],["2026-10-25",45,"Genesis",50,"glorious"],["2026-10-26",46,"Exodus",1,"joyful"],["2026-10-29",49,"Exodus",4,"luminous"],["2026-11-03",54,"Exodus",9,"sorrowful"],["2026-09-11",1,"Genesis",46,"sorrowful"]];
for(const [d,day,b,ch,m] of cases){const r=L.compute(d,site,books);t(r.day===day&&r.reading.name===b&&r.reading.chapter===ch&&r.mystery===m,`${d} day ${r.day} ${r.phase} ${r.reading.name} ${r.reading.chapter} ${r.mystery} surrender ${r.surrenderDay}`);}
{const c=d=>L.compute(d,site,books);
 t(c("2026-11-04").day===1&&c("2026-11-04").phase==="petition"&&c("2026-11-04").status==="active"&&c("2026-11-04").reading.name==="Exodus"&&c("2026-11-04").reading.chapter===10,"restart: Nov 4 2026 = Day 1 (petition); Scripture continues at Exodus 10");
 t(c("2026-12-30").day===54&&c("2026-12-30").phase==="thanksgiving"&&c("2026-12-31").day===1&&c("2026-12-31").phase==="petition"&&c("2026-12-31").cycle===2&&c("2026-12-30").endDate==="2026-12-30"&&c("2026-12-31").startDate==="2026-12-31","loop: Day 54 (Dec 30, 3 days later after the Dec 14-16 vacation pause) is followed by Day 1 (Dec 31), petition again");
 t(c("2026-12-01").day===28&&c("2026-12-01").phase==="thanksgiving"&&c("2026-11-30").day===27&&c("2026-11-30").phase==="petition","days 1-27 petition, 28-54 thanksgiving after the restart");
 t(c("2026-11-03").day===54&&c("2026-10-22").day===42&&c("2026-09-11").day===1,"history unchanged: Sep 11 = Day 1, Oct 22 = Day 42, Nov 3 = Day 54 (same numbers modulo 54)");
 let okd=true;for(let i=0;i<400;i++){const d=L.addDays("2026-11-04",i),r=c(d),j=L.diffDays("2026-11-04",L.novenaDate(d));if(r.day!==j%54+1||r.surrenderDay!==(r.day-1)%9+1||r.status!=="active")okd=false}t(okd,"400 days after restart: day = novena days since anchor mod 54 (Dec 14-16 vacation pause holds Sunday Dec 13), never done/waiting");
 const tot=books.reduce((a,b)=>a+b.chapters,0),plan=L.readingPlan(books),end=L.addDays("2026-10-21",tot-1),wrap=L.addDays(end,1);
 t(tot===1334&&plan.length===tot&&plan[0].book==="gen"&&plan[0].chapter===46&&plan[tot-1].book==="gen"&&plan[tot-1].chapter===45&&c(L.addDays(end,3)).reading.book==="gen"&&c(L.addDays(end,3)).reading.chapter===45&&c(L.addDays(wrap,3)).reading.book==="gen"&&c(L.addDays(wrap,3)).reading.chapter===46,"Scripture loops: Genesis 45 is followed by Genesis 46 (1334 chapters, each once; 3 days later after the Dec 14-16 vacation pause)");
 t(c("2026-12-12").reading.book==="lev"&&c("2026-12-12").reading.chapter===8&&c("2026-12-13").reading.book==="job"&&c("2026-12-13").reading.chapter===1&&c("2026-12-15").reading.book==="job"&&c("2026-12-15").reading.chapter===1&&c("2026-12-17").reading.book==="job"&&c("2026-12-17").reading.chapter===2&&c("2027-01-26").reading.book==="job"&&c("2027-01-26").reading.chapter===42&&c("2027-01-27").reading.book==="lev"&&c("2027-01-27").reading.chapter===9,"Job is read between Leviticus 8 (Dec 12) and Leviticus 9 (Jan 27 2027, after the 3-day vacation pause Dec 14-16)");
 t(L.todayNY(new Date("2026-11-04T10:59:00Z"))==="2026-11-03"&&c(L.todayNY(new Date("2026-11-04T10:59:00Z"))).day===54&&c(L.todayNY(new Date("2026-11-04T11:00:00Z"))).day===1,"Day 1 begins at 6 AM ET on Nov 4 (11:00Z EST): 5:59 AM is still Day 54");}
// 1b. Mary, Undoer of Knots (Nathan, Nov 29 2026 3:11 AM): continual 9-day loop, Day 1 = 2026-11-29, nothing before
{const K=require("./data/undoer_knots.json");let okk=true;for(let i=0;i<400;i++){const d=L.addDays("2026-11-29",i);if(L.knotsDay(d)!==L.diffDays("2026-11-29",L.novenaDate(d))%9+1)okk=false}
 t(okk&&L.knotsDay("2026-11-28")===null&&L.knotsDay("2026-11-29")===1&&L.knotsDay("2026-12-07")===9&&L.knotsDay("2026-12-08")===1&&L.compute("2026-12-08",site,books).knotsDay===1,"Undoer of Knots: Nov 29 = Day 1, Dec 7 = Day 9, Dec 8 = Day 1 again, none on Nov 28; 400-day loop (Dec 14-16 vacation pause holds Sunday Dec 13)");
 t(K.days.length===9&&K.days.every(x=>x.length>=2)&&JSON.stringify(K.days[5])!==JSON.stringify(K.days[6])&&/broken relationships/.test(K.intention)&&/\bwe\b|\bus\b/.test(K.intention)&&/https?:\/\//.test(K._comment),"Undoer of Knots data: 9 distinct days, plural intention, source noted");
 t(K.intention==="For the healing of all broken relationships: we entrust this knot to Our Lady for all of us, all the lost sheep.","Undoer of Knots: existing broken-relationships intention unchanged");
 t(K.intentionsTitle==="Intentions to Mary, Undoer of Knots"&&K.intentions.length>=6&&K.shortPrayerTitle&&K.shortPrayer.length>=3&&K.intentions.every(x=>/\b(all who|all whose|we|us|those who)\b/i.test(x))&&!/Genevieve|Genny/i.test(JSON.stringify(K.intentions)+JSON.stringify(K.shortPrayer)+K.shortPrayerNote),"Undoer of Knots: added general, nameless spiritual-trauma intentions and original short prayer");}
// 1c. St. Jude, St. Pio, St. Joan of Arc, and St. Thomas (Nathan, Dec 6 2026): continual 9-day loop, Day 1 = 2026-12-06, nothing before
{const SN=require("./data/saints_novena.json"),blob=JSON.stringify(SN);
 t(L.saintsNovenaDay("2026-12-05")===null&&L.saintsNovenaDay("2026-12-06")===1&&L.saintsNovenaDay("2026-12-17")===9&&L.saintsNovenaDay("2026-12-18")===1&&L.saintsNovenaDay("2026-12-27")===1&&L.compute("2026-12-06",site,books).saintsNovenaDay===1&&L.compute("2026-12-17",site,books).saintsNovenaDay===9&&L.compute("2026-12-18",site,books).saintsNovenaDay===1&&L.compute("2026-12-27",site,books).saintsNovenaDay===1,"saints novena: Dec 6 = Day 1, Dec 17 = Day 9, Dec 18 = Day 1 again, Dec 27 = Day 1 (3 days later after the Dec 14-16 vacation pause), none on Dec 5");
 let okd=true;for(let i=0;i<400;i++){const d=L.addDays("2026-12-06",i);if(L.saintsNovenaDay(d)!==L.diffDays("2026-12-06",L.novenaDate(d))%9+1)okd=false}t(okd&&SN.startDate==="2026-12-06"&&SN.loop===true&&!SN.endDate&&SN.days.length===9&&SN.days.every((d,i)=>d.date===L.addDays("2026-12-06",i)&&d.focus),"saints novena: 400-day loop (Dec 14-16 vacation pause holds Sunday Dec 13), Day 1 = Dec 6, first-cycle dates and focuses match Dec 6-14");
 t(SN.novenas.length===4&&SN.novenas.map(x=>x.id).join(",")==="jude,pio,joan,thomas"&&SN.novenas.every(x=>x.opening&&x.opening.length&&x.intention&&x.source)&&/Stay with me, Lord/.test(SN.novenas[1].opening[0])&&/St\. Pio of Pietrelcina/.test(SN.novenas[1].source)&&/hopeless/i.test(SN.novenas[0].intention)&&/courage/i.test(SN.novenas[2].intention)&&/struggle with faith and doubt/.test(SN.novenas[3].intention)&&/Put your finger here, and see my hands/.test(SN.novenas[3].opening[0])&&/My Lord and my God/.test(SN.novenas[3].opening[0])&&/Blessed are those who have not seen and yet believe/.test(SN.novenas[3].opening[0]),"saints novena data: Jude, Pio (Stay with me, Lord), Joan, and Thomas (John 20:24-29), each with opening prayer, general intention, and source");
 t(SN.novenas.every(x=>/\b(all who|all of us|we may|for all)\b/i.test(x.intention))&&!/Genevieve|Genny|Jenny/i.test(blob),"saints novena: intentions general and plural; no private names");}
// 1c-pause. Novena vacation pause (Nathan, Dec 16 2026 ~1:11 AM ET): "move our novenas numbers so they continue as if monday-wed never happened".
{const c=d=>L.compute(d,site,books),S=d=>L.compute(L.novenaDate(d),site,books);
 const sun=c("2026-12-13");
 t(["2026-12-14","2026-12-15","2026-12-16"].every(d=>{const r=c(d);return r.day===sun.day&&r.surrenderDay===sun.surrenderDay&&r.knotsDay===sun.knotsDay&&r.saintsNovenaDay===sun.saintsNovenaDay&&r.dwynwenDay===sun.dwynwenDay})&&sun.day===40&&sun.saintsNovenaDay===8,"novena pause: Dec 14-16 hold Sunday Dec 13's novena days (54-day 40, saints 8, ...)");
 const thu=c("2026-12-17");
 t(thu.day===41&&thu.surrenderDay===5&&thu.knotsDay===7&&thu.saintsNovenaDay===9&&thu.dwynwenDay===7,"novena pause: Thu Dec 17 = Sunday + 1 (54-day 41, Surrender 5, Knots 7, saints 9, Dwynwen 7)");
 let shift=true;for(let d="2026-12-17";d<="2027-06-30";d=L.addDays(d,1)){const r=c(d),prev=L.addDays(d,-3);const k=L.diffDays("2026-11-04",prev);const exp=((k%54)+54)%54+1;if(r.day!==exp)shift=false;
   const kk=L.diffDays("2026-11-29",prev);if(r.knotsDay!==kk%9+1)shift=false;const ss=L.diffDays("2026-12-06",prev);if(r.saintsNovenaDay!==ss%9+1)shift=false;const ww=L.diffDays("2026-12-08",prev);if(r.dwynwenDay!==ww%9+1)shift=false;}
 t(shift,"novena pause: from Dec 17 on, every novena shows the day it would have shown 3 days earlier");
 t(c("2026-12-13").reading.chapter===1&&c("2026-12-16").reading.chapter===1&&c("2026-12-17").reading.chapter===2&&c("2026-12-17").mystery==="luminous"&&c("2026-12-14").mystery==="joyful","novena pause: readings unchanged (Job 1 Dec 13-16, Job 2 + Luminous Dec 17) and mysteries stay on the real weekday");
 let pre=true;for(let d="2026-10-21";d<="2026-12-13";d=L.addDays(d,1)){if(L.novenaDate(d)!==d)pre=false}t(pre,"novena pause: days before Dec 14 keep their original novena dates");}
// Dec 10 2026 8:38 PM ET, Nathan approved "Apply all 5 rewrites" (private begging review): from Dec 10 on, the spouse line drops "swiftly" and uses the thanksgiving form; past pages Dec 8-9 keep the earlier wording.
const DW_OLD_INTENTION="For all of us, that we may never be separated from the one God intends as our spouse; that every challenge may be overcome; and for all who are still looking for their special someone, that God may lead them to the right person swiftly.";
const DW_OLD_PRAYER=["Saint Dwynwen, faithful servant of God and patron of true-hearted lovers, pray for us. Ask the Lord, who orders all things with wisdom and love, that we may never be separated from the one He intends as our spouse. Obtain for us the grace to overcome any and all challenges with faith, hope, and love. And for all who are still looking for their special someone, pray that God may lead them to the right person swiftly, according to His holy will. Saint Dwynwen, pray for us. Amen."];
// 1d. St. Dwynwen (Nathan, live, Dec 9 2026 ~1:41 AM ET): continual 9-day novena, Day 1 = 2026-12-08, own panel after the saints novena, day pages from 2026-12-08 on only
{const DW=require("./data/dwynwen_novena.json"),blob=JSON.stringify(DW),dd=date=>{const k=L.diffDays(DW.startDate,date);return k<0?null:k%9+1};
 t(DW.startDate==="2026-12-08"&&DW.loop===true&&DW.days.length===9&&DW.days.every((d,i)=>d.date===L.addDays("2026-12-08",i)&&d.focus)&&dd("2026-12-08")===1&&dd("2026-12-16")===9&&dd("2026-12-17")===1&&L.dwynwenDay("2026-12-13")===6&&L.dwynwenDay("2026-12-16")===6&&L.dwynwenDay("2026-12-17")===7&&L.dwynwenDay("2026-12-20")===1,"St. Dwynwen novena data: 9-day loop, Day 1 = Dec 8 (shown days pause Dec 14-16 on Sunday Dec 13's Day 6)");
 t(/never be separated from the one God intends as our spouse/.test(DW.intention)&&/every challenge may be overcome/.test(DW.intention)&&/still looking for their special someone/.test(DW.intention)&&/we thank You, Jesus, that You are already leading all who are still looking for their special someone to the right person, in Your perfect time/.test(DW.intention)&&!/swiftly/.test(JSON.stringify([DW.intention,DW.prayer,DW.days]))&&/\ball of us\b/.test(DW.intention)&&!/Genevieve|Genny|Jenny|Nathan/i.test(JSON.stringify([DW.title,DW.intro,DW.intention,DW.prayer,DW.days])),"St. Dwynwen: Nathan's three intentions, general and plural; no private names");
 t(!/traditional prayer/i.test(blob.replace(/No traditional liturgical prayer[^"]*/,"")),"St. Dwynwen prayer is composed for this site, not labeled traditional");}
// 1e. Main Intention (Nathan, live, Dec 9 2026 ~1:46-1:47 AM ET): overarching intention of the whole page, top of the Rosary panel; spouse intention is the headline, "And the careers God desires for us." a short secondary line. Day pages from 2026-12-08 on only.
{const DW=require("./data/dwynwen_novena.json");
 for(const d of fs.readdirSync(path.join(__dirname,"day")).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x))){const h=fs.readFileSync(path.join(__dirname,"day",d,"index.html"),"utf8"),m=h.indexOf('id="main-intention"'),pray=h.indexOf('<section class="lu-panel" id="pray">'),open_=h.indexOf('<h3 class="lu-step" data-step="opening">');
  const head=h.indexOf(esc(d<"2026-12-10"?DW_OLD_INTENTION:DW.intention),m),sec=h.indexOf(esc(DW.intentionSecondary||"~none~"),m);
  t(d>="2026-12-08"?(m>pray&&m<open_&&head>m&&sec>head&&(h.match(/id="main-intention"/g)||[]).length===1):m<0,`${d} Main Intention: ${d>="2026-12-08"?"top of the Rosary panel, spouse intention headline, careers secondary":"none (past page)"}`);}}
// 2. generator: re-run twice from a fixed date, output must be identical (idempotent)
const from=process.env.FROM||"2026-11-04",run=()=>cp.execFileSync("node",["build_pages.js","--from",from,"--days","1"],{cwd:__dirname}); // prebuilt window: today and tomorrow only (art exists for these); later days are computed in the browser
run();const snap=()=>{const o={};for(let i=0;i<=1;i++){const d=L.addDays(from,i);o[d]=fs.readFileSync(path.join(__dirname,"day",d,"index.html"),"utf8")}return o};
const s1=snap();run();const s2=snap();t(JSON.stringify(s1)===JSON.stringify(s2),"generator is re-runnable (identical output)");
const scenes=require("./data/scenes.json").scenes,art=require("./data/art_meta.json"),cred=require("./data/art_credits.json");
for(const [d,h] of Object.entries(s1)){const r=L.compute(d,site,books),T=r;
  const v=require("./bible/cpdv/"+r.reading.book+".json").chapters[r.reading.chapter-1];
  t(h.includes(`<sup>${v.length}</sup>`)&&h.includes("bible.usccb.org/bible/"),`${d} has all ${v.length} verses of ${r.reading.name} ${r.reading.chapter} + NABRE link`);
  t(h.includes("Mysteries")&&(T.status!=="active"||(h.includes("Day "+T.day)&&h.includes("Surrender Novena")&&h.includes("Day "+T.surrenderDay+" of 9")&&h.includes(esc(site.intention)))),`${d} has mysteries, novena day, intention and Surrender day`);
  const sc=scenes.filter(s=>s.ref===r.reading.book+":"+r.reading.chapter);
  t(sc.length>0||T.status==="done",`${d} has ${sc.length} scene collage(s)`);
  for(const s of sc){t(fs.existsSync(path.join(__dirname,s.image||`images/scenes/${s.ref.replace(":","-")}-${s.after}.jpg`))&&s.art.every(a=>art[a]&&/public domain|cc0|no restrictions/i.test(art[a].license)&&fs.existsSync(path.join(__dirname,art[a].local))&&h.includes(esc(art[a].source))&&cred[a]),`  ${s.scene}: PD art local, credited with source`);}
}
// 2b. Nathan, Oct 24: one collage set after every 10 verses (v10, v20, ...) on today..+7, smaller and centered
for(const [d,h] of Object.entries(s1)){const r=L.compute(d,site,books),n=require("./bible/cpdv/"+r.reading.book+".json").chapters[r.reading.chapter-1].length,ref=r.reading.book+":"+r.reading.chapter;
  const want=L.sceneAnchors(n);
  const okSets=want.every(k=>{const sc=scenes.find(s=>s.ref===ref&&s.after===k)||(n<10&&scenes.find(s=>s.ref===ref&&s.after===n)),a=h.indexOf(`<span id="v${k}">`),f=h.indexOf('class="lu-collage"',a),b=h.indexOf(`<span id="v${k+1}">`);return sc&&a>0&&f>a&&(b<0||f<b)&&sc.art.every(x=>cred[x])});
  t(okSets&&(h.match(/class="lu-collage"/g)||[]).length===want.length,`${d} ${r.reading.name} ${r.reading.chapter}: ${want.length} collage set(s) at ${want.map(k=>"v"+k).join(", ")||"(none)"}`);}
{const py=fs.readFileSync(path.join(__dirname,"tools/build_collages.py"),"utf8"),win=Object.keys(s1).map(d=>{const r=L.compute(d,site,books);return r.reading.book+":"+r.reading.chapter});
 const ws=scenes.filter(s=>win.includes(s.ref));t(/C=pop\(C,sc\)/.test(py)&&/def torn/.test(py)&&/def halftone/.test(py)&&/def label/.test(py)&&!/outline=\(255,255,255/.test(py)&&ws.every(s=>s.pop===true&&s.callout&&/\d+:\d+$/.test(s.callout)),`Fisk pop overlays (torn corners, halftone, scripture callout label) built into every set in the window (${ws.length})`);}
{const css=fs.readFileSync(path.join(__dirname,"css/lu.css"),"utf8");t(/\.lu-collage\{width:80%;max-width:640px;margin:18px auto;/.test(css)&&/@media\(max-width:640px\)\{\.lu-collage\{width:100%\}\}/.test(css),"collages 80% wide (max 640px), centered, full width on phones");}
// 2c. More Info section (restored Dec 2 2026 to the Oct 24 shape): where / reflection / notes / prayer / questions / sources, retold, on today..+7
{const MI=require("./data/moreinfo.json"),MF=require("./tools/moreinfo_format.js");for(const [d,h] of Object.entries(s1)){const R0=L.compute(d,site,books).reading,b=MI.chapters[R0.book+":"+R0.chapter],i=k=>h.indexOf(k);
  t(MF.ready(b)&&i('id="more-info"')>i('id="scripture"')&&["where","reflection","notes","prayer","questions","sources"].every((k,j,A)=>i(`data-part="${k}"`)>0&&(j===0||i(`data-part="${k}"`)>i(`data-part="${A[j-1]}"`)))
   &&h.includes("Catechism "+b.ccc.n+".")&&h.includes(`More Info &middot; ${R0.name} ${R0.chapter}`)&&!/id="biay"|id="trivia"|Bible in a Year|Fr\. Mike|Ascension Press|ascensionpress/i.test(h)&&h.includes(esc(MI.credit))&&h.includes(esc(b.reflection)),
   `${d}: More Info ${R0.name} ${R0.chapter} (where, reflection, notes w/ CCC ${b&&b.ccc.n}${b&&b.father?" + Father":""} + Haydock, prayer question, discussion questions, sources) after scripture, no podcast material`);
  t(b&&[b.reflection,b.ccc.text,...(b.father?[b.father.text]:[]),...b.haydock.map(x=>x.text)].every(x=>x.split(/\s+/).length<200),`${d}: More Info text is a short retelling, no transcript-length blocks`);}
 const bad=Object.entries(MI.chapters).filter(([k,e])=>!MF.ready(e)).map(([k])=>k);t(bad.length===0,"every More Info entry in data/moreinfo.json is complete and free of podcast material"+(bad.length?" (bad: "+bad.join(", ")+")":""));
 const cc=require("./data/moreinfo.json");t(!fs.existsSync(path.join(__dirname,"data/biay.json"))&&!fs.existsSync(path.join(__dirname,"data/trivia.json"))&&!fs.existsSync(path.join(__dirname,"tools/trivia_format.js")),"retired Bible-in-a-Year and trivia data and generator are gone");}
// 2d. cameos (Nathan, Oct 24): only where a real stream gag matches a figure; face on that figure, no name tags, never on God/Christ/Eucharist scenes
{const cs=scenes.flatMap(s=>(s.cameos||[]).map(c=>Object.assign({ref:s.ref,after:s.after,scene:s.scene},c))),py=fs.readFileSync(path.join(__dirname,"tools/build_collages.py"),"utf8"),files=fs.readdirSync(path.join(__dirname,"images/cameos"));
 t(scenes.every(s=>!s.cameo)&&cs.every(c=>c.gag&&c.match&&c.h<=.15&&c.cx>0&&c.cx<1&&fs.existsSync(path.join(__dirname,c.file))&&!(c.ref==="exo:3"||c.ref==="exo:6"&&c.after===10||/Christ|Jesus|Eucharist|burning bush|God reassures/i.test(c.scene)))&&!/\['tag'\]/.test(py)&&files.every(f=>cs.some(c=>c.file.endsWith("/"+f)))&&!cp.execSync("git ls-files",{cwd:__dirname}).toString().split("\n").some(f=>/01M5R|cameos\/.*\.jpe?g$/i.test(f)),`${cs.length} gag-matched cameos, no name tags, none on sacred scenes, only used cutouts shipped`);}
// 2e. Prayer of Intentions (approved Oct 24 8:55 PM) + Closing Prayers with a saint of the day, today..+7
{const I=require("./data/intentions.json"),SA=require("./data/saints.json");for(const [d,h] of Object.entries(s1)){const i=k=>h.indexOf(k),s=SA.days[d];
  const ib=i('id="intentions"'),off=i('class="novena-offering"'),cr=i("The Apostles\u2019 Creed"),sc=i('id="scripture"');
  t(ib>i('data-step="opening"')&&(off<0||ib>off)&&ib<cr&&[I.title,I.opening,...I.items,I.closing].every(x=>h.includes(esc(x)))&&I.items.length>=8,`${d}: Prayer of Intentions word for word, after the opening offering, before the Creed`);
  const cp=i('id="closing-prayers"'),hq=i("Hail, Holy Queen");
  t(s&&cp>hq&&(d<CUT?cp<sc:cp>sc)&&(()=>{const c=h.slice(cp),j=k=>c.indexOf(k);return j("St. Michael the Archangel")>=0&&j("St. Padre Pio")>j("St. Michael the Archangel")&&j("St. Joan of Arc")>j("St. Padre Pio")&&j('data-saint="'+esc(s.saint)+'"')>j("St. Joan of Arc")})()&&h.includes(esc(s.why))&&h.includes(esc(SA.pio))&&h.includes(esc(SA.joan)),`${d}: Closing Prayers (Michael, Padre Pio, Joan of Arc, ${s&&s.saint}) after Hail Holy Queen, before scripture`);}}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}
// 3. home page links
const home=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
for(const s of ["Join our Pio's Lost Sheep Discord Server: https://discord.gg/HqXPUEd5JQ","Tithe Your Shekels: https://ko-fi.com/pioslostsheep","https://www.youtube.com/channel/UCSadxDY_Q3o_ELwXacDTP6A/live",'href="novena/"','id="today-link"'])t(home.includes(s),"home has "+s);
t(fs.existsSync(path.join(__dirname,"novena/index.html")),"novena section at /novena/");
// 4. no trademark branding, fonts licensed, no AI images
const pub=["index.html","novena/index.html","css/lu.css","css/style.css",...Object.keys(s1).map(d=>`day/${d}/index.html`)].map(f=>{let h=fs.readFileSync(path.join(__dirname,f),"utf8");if(f==="index.html")h=h.replace(/<div id="latest-episode">[\s\S]*?<section class="lu-panel lu-hero">/,"<section class=\"lu-panel lu-hero\">");return h}).join("\n").replace(/<div class="lu-hero-art lu-slides"[\s\S]*?<script src="js\/slides\.js/,"<script src=\"js/slides.js").replace(/<ol class="ep-shorts"[\s\S]*?<\/ol>/g,"");
t(!/\bLEGO\b|Ninjago|Nexus Force|Nintendo|\bWii\b|\b3DS\b|Joy-Con/i.test(pub+fs.readFileSync(path.join(__dirname,"css/private.css"),"utf8")),"no LEGO names/trademarks in pages or CSS");
for(const f of ["Nunito-Variable.ttf","VarelaRound-Regular.ttf","LilitaOne-Regular.ttf"])t(fs.existsSync("fonts/"+f)&&fs.existsSync("fonts/"+f.split(/[-.]/)[0]+"-OFL.txt"),"font "+f+" + OFL license");
t(site.intention==="the favor I place in your hands","intention unchanged");

// 5. order + 54 Day Novena prayers on every day page
const NT=require("./data/novena_traditional.json");
for(const d of fs.readdirSync(path.join(__dirname,"day")).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x))){
  const h=fs.readFileSync(path.join(__dirname,"day",d,"index.html"),"utf8"),T=L.compute(d,site,books),i=k=>h.indexOf(k);
  t(d<CUT?(i('id="pray"')>0&&i('id="surrender"')>i('id="pray"')&&i('id="scripture"')>i('id="surrender"')&&i('class="lu-verses"')>i('id="scripture"')):d>="2026-12-27"?(i('class="lu-verses"')>i('id="scripture"')&&i('id="pray"')>i('class="lu-verses"')&&h.indexOf('<main class="lu-wrap"><section class="lu-panel" id="surrender"')>0&&i('id="scripture"')>i('id="surrender"')&&i('id="pray"')>i('id="scripture"')&&(h.match(/id="surrender"/g)||[]).length===1):(i('class="lu-verses"')>i('id="scripture"')&&i('id="pray"')>i('class="lu-verses"')&&i('id="surrender"')>i('id="pray"')&&h.indexOf('<main class="lu-wrap"><section class="lu-panel" id="scripture"')>0),`${d} order: ${d<CUT?"Rosary prayers -> Surrender -> Scripture (past page, untouched)":d>="2026-12-27"?"Surrender Novena at the top -> Scripture -> Rosary prayers":"Scripture first -> Rosary prayers -> Surrender"}`);
  {const kn=L.knotsDay(d),k=i('id="undoer-knots"');
   if(d>=CUT){ // Nathan (live, Dec 9 2026 ~1:40 AM ET): Undoer of Knots interleaved with the Rosary by its own steps: opening before Decade 1, meditation after Decade 3, closing after Decade 5
     const dec=[...h.matchAll(/<h3 class="lu-step" data-step="decade">/g)].map(x=>x.index),mid=i('data-knots-part="after-decade-3"'),clo=i('data-knots-part="after-decade-5"'),ros=i('<h3 class="lu-step" data-step="closing">');
     const ok=kn&&dec.length===5&&k>i('id="pray"')&&k<dec[0]&&mid>dec[2]&&mid<dec[3]&&clo>dec[4]&&clo<ros&&!h.includes('<section class="lu-panel" id="undoer-knots">')&&(h.match(/id="undoer-knots"/g)||[]).length===1&&h.includes("Mary, Undoer of Knots Novena &middot; Day "+kn+" of 9");
     t(kn?ok:k<0,`${d} Undoer of Knots interleaved: opening before Decade 1, meditation after Decade 3, closing after Decade 5`);
   } else t(kn?(k>i('id="surrender"')&&k<h.length&&h.includes("Mary, Undoer of Knots Novena &middot; Day "+kn+" of 9")):k<0,`${d} Undoer of Knots: ${kn?"Day "+kn+" of 9 after Surrender, before Scripture":"none before 2026-11-29"}`);
   const KC=require("./data/undoer_knots.json"),KO=KC.beforeExpansion;
   const KH=d<KC.expandedIntentionsFrom?{...KC,intentionNote:KO.intentionNote,intentionsOpening:KO.intentionsOpening,intentions:KC.intentions.filter(x=>x!==KC.workStudyIntention),shortPrayer:KC.shortPrayer.map((x,j)=>j===1?KO.shortPrayer:x)}:KC;
   const PURITY_KNOT="For all who struggle with sexual sin, that Mary, Undoer of Knots, may place these wounds in the hands of her Son, and that He may give freedom from all forms of it and healing of the wounds that cause or produce it.";
   const VOICE_KNOT="For all who wonder whether they have heard the voice of God, for true clarity, discernment, truth, and peace to ring forth, and that all confusion and the devil's lies may be cast out.";
   const knotItems=d>="2026-12-20"?KH.intentions:KH.intentions.filter(x=>x!==PURITY_KNOT&&x!==VOICE_KNOT);
   const K={...KH,intentions:knotItems},ki=i('id="knots-intentions"'),cr=i("The Apostles\u2019 Creed"),ib=i('id="intentions"');
   const focus=((L.diffDays("2026-10-23",d)%K.intentions.length)+K.intentions.length)%K.intentions.length;
   t(ki>0&&(ib<0||ki>ib)&&ki<cr&&[K.intentionsTitle,K.intentionsOpening,K.focusNote,K.shortPrayerTitle,...K.intentions,...K.shortPrayer,K.shortPrayerNote].every(x=>h.includes(esc(x)))&&h.includes('class="knot-today"')&&h.includes(esc(K.intentions[focus]))&&(d>="2026-12-20"||(!h.includes(esc(PURITY_KNOT))&&!h.includes(esc(VOICE_KNOT)))),`${d}: Intentions to Mary, Undoer of Knots block with original prayer, after Prayer of Intentions, before the Creed`);}
  {const sn=L.saintsNovenaDay(d),s=i('id="saints-novena"'),SN=require("./data/saints_novena.json");
   if(d>="2026-12-27"){const ds=[...h.matchAll(/data-decade-saint="([a-z]+)"/g)].map(x=>x[1]),dec=[...h.matchAll(/<h3 class="lu-step" data-step="decade">/g)].map(x=>x.index);
    t(s<0&&!h.includes("St. Jude")&&!/St\. Thomas,? the Apostle|Saint Thomas,? the Apostle|Thomas the Apostle/.test(h)&&ds.join(",")==="joan,pio,dwynwen,patrick,joseph"&&dec.length===5&&ds.every((_,k)=>{const at=h.indexOf('data-decade-saint="'+ds[k]+'"');return at>dec[k]&&(k===4||at<dec[k+1])})&&h.includes('id="saints-focus"')&&h.includes("Our main saints"),`${d} saints: trailing saints novena removed; St. Jude and St. Thomas dropped; decades 1-5 carry St. Joan of Arc, St. Padre Pio, St. Dwynwen, St. Patrick, St. Joseph`);}
   else t(sn?(s>i('id="undoer-knots"')&&s>0&&h.includes(esc(SN.title)+" &middot; Day "+sn+" of 9")&&SN.novenas.every(nv=>h.includes(esc(nv.title))&&h.includes(esc(nv.intention))&&h.includes(esc(nv.opening[0])))&&h.includes(esc(SN.days[sn-1].focus))):s<0,`${d} saints novena: ${sn?"Day "+sn+" of 9 after Undoer of Knots, before Scripture":"none before 2026-12-06"}`);}
  {const DW=require("./data/dwynwen_novena.json"),w=i('id="dwynwen-novena"'),dn=L.dwynwenDay(d);
   if(d>="2026-12-27")t(w<0&&h.includes('data-decade-saint="dwynwen"'),`${d} St. Dwynwen: trailing novena panel removed; short St. Dwynwen intercession inside Decade 3`);
   else t(d>="2026-12-08"&&dn?(w>i('id="saints-novena"')&&w>0&&(h.match(/id="dwynwen-novena"/g)||[]).length===1&&h.includes(esc(DW.title)+" &middot; Day "+dn+" of 9")&&h.includes(esc(d<"2026-12-10"?DW_OLD_INTENTION:DW.intention))&&(d<"2026-12-10"?DW_OLD_PRAYER.every(x=>h.includes(esc(x))):DW.prayer.every(x=>h.includes(esc(x))))):w<0,`${d} St. Dwynwen novena: ${d>="2026-12-08"&&dn?"Day "+dn+" of 9, after the saints novena":"none (past page or before Dec 8)"}`);}
  if(T.status!=="active")continue;const pet=T.phase==="petition",ph=T.phase;
  const off=esc((pet?NT.petitionOffering:NT.thanksOffering).split("{bouquet}")[0]),other=esc((pet?NT.thanksOffering:NT.petitionOffering).split("{bouquet}")[0]);
  const o=i('class="novena-offering" data-phase="'+ph+'"'),cr=i("The Apostles\u2019 Creed"),d1=i('data-step="decade"');
  t(o>i('id="pray"')&&o<cr&&h.includes(off)&&h.includes(esc(NT.bouquet[T.mystery]))&&!h.includes(other.slice(0,120).replace(/humbly|gratefully/,"X")),`${d} day ${T.day}: traditional ${ph} opening offering before the Creed`);
  t((h.match(new RegExp('class="novena-decade" data-phase="'+ph+'"',"g"))||[]).length===5&&i('class="novena-decade"')>d1,`${d}: ${ph} binding prayer after each of the 5 decades`);
  t(i('class="novena-closing" data-phase="'+ph+'"')>i('data-step="closing"')&&h.includes(esc(pet?"Show thyself my Mother!":"thou hast truly shown thyself my Mother!")),`${d}: ${ph} closing prayer in place`);
  t(!h.includes('data-phase="'+(pet?"thanksgiving":"petition")+'"'),`${d}: no prayers from the wrong phase`);
}
const pd=L.compute("2026-09-20",site,books);t(pd.phase==="petition"&&L.compute("2026-10-07",site,books).day===27&&L.compute("2026-10-08",site,books).phase==="thanksgiving","day 27 = Oct 7 petition, day 28 = Oct 8 thanksgiving");
// 6b. Spouse intention emphasized in every intention section (Nathan, live, Dec 9 2026 2:04 AM ET): day pages from 2026-12-08 on; past pages none
{const SP_OLD="Especially: that we may never be separated from the one God intends as our spouse; that every challenge may be overcome; and for all who are still looking for their special someone, that God may lead them to the right person swiftly.",SP_NEW="Especially: that we may never be separated from the one God intends as our spouse; that every challenge may be overcome; and we thank You, Jesus, that You are already leading all who are still looking for their special someone to the right person, in Your perfect time.";
 for(const d of fs.readdirSync(path.join(__dirname,"day")).filter(x=>/^\d{const SP=d<"2026-12-10"?SP_OLD:SP_NEW;4}-\d\d-\d\d$/.test(x))){const h=fs.readFileSync(path.join(__dirname,"day",d,"index.html"),"utf8");
  const pos=[...h.matchAll(/<p class="spouse-especially" data-spouse-especially="1"><b>([^<]*)<\/b><\/p>/g)];
  const okText=pos.every(x=>x[1]===esc(SP));
  // expected anchors: right after each intention block
  const after=(anchor,within=900)=>{const a=h.indexOf(anchor);if(a<0)return false;const e=h.indexOf('data-spouse-especially',a);return e>a&&e-a<within;};
  const checks={
   "54-day novena Intention line (date card)":after('<span class="lu-chip">Intention</span> <i>the favor I place in your hands</i></p>',3200), // 3200: from Dec 10 on, the First Major Intention line sits between the date-card Intention line and the "Especially:" spouse line; from Dec 20 on, the two general Major Intention lines sit there too
   "Prayer of Intentions":after('id="intentions"',20000),
   "Intentions to Mary, Undoer of Knots":after('id="knots-intentions"',20000),
   "Undoer of Knots novena intention":after('data-knots-part="before-decade-1"',3000),
   "saints novena intro":after('id="saints-novena"',3000),
   "St. Jude intention":after('data-saint-novena="jude"',3000),
   "St. Pio intention":after('data-saint-novena="pio"',3000),
   "St. Joan intention":after('data-saint-novena="joan"',3000),
   "St. Thomas intention":after('data-saint-novena="thomas"',3000)};
  const missing=Object.keys(checks).filter(k=>!checks[k]);
  // Nathan (voice call, Dec 10 2026 ~3:47 AM ET): new "Prayer for Holy Marriage and the Spouses God Intends" block right after the Prayer of Intentions, with its own "Especially:" line; day pages from 2026-12-09 on -> 10 emphasized blocks.
  const MI=fs.existsSync(path.join(__dirname,"data/marriage_intentions.json"))?require("./data/marriage_intentions.json"):null,mFrom=(MI&&MI.fromDate)||"2026-12-09";
  const miN=(h.match(/id="marriage-intentions"/g)||[]).length,ib0=h.indexOf('id="intentions"'),mi=h.indexOf('id="marriage-intentions"'),ki0=h.indexOf('id="knots-intentions"');
  const miOk=MI&&miN===1&&ib0<mi&&mi<ki0&&[MI.title,MI.opening,...MI.items].every(x=>h.includes(esc(x)))&&after('id="marriage-intentions"',4000)&&!/Genevieve|Genny|Jenny|Nathan/i.test(JSON.stringify([MI.title,MI.opening,MI.items]));
  if(d>=mFrom){checks["Prayer for Holy Marriage and the Spouses God Intends"]=after('id="marriage-intentions"',4000);
   const missing2=Object.keys(checks).filter(k=>!checks[k]);
   t(pos.length===10&&okText&&!missing2.length&&miOk,`${d} spouse intention emphasized (bold "Especially:") after all 10 intention blocks, incl. new marriage/spouse block after the Prayer of Intentions${missing2.length?" - missing: "+missing2.join(", "):""}`);}
  else if(d>="2026-12-08")t(pos.length===9&&okText&&!missing.length&&miN===0,`${d} spouse intention emphasized (bold "Especially:") after all 9 intention blocks; no marriage block (before Dec 9)${missing.length?" - missing: "+missing.join(", "):""}`);
  else t(pos.length===0&&miN===0,`${d} no spouse-emphasis blocks (past page)`);}}
// 6. /rewind/ OBS playlist page
{const RW=require("./data/rewind.json"),id=RW.videoId,h=fs.readFileSync(path.join(__dirname,"rewind/index.html"),"utf8"),js=fs.readFileSync(path.join(__dirname,"js/rewind.js"),"utf8");
 t(/^[A-Za-z0-9_-]{11}$/.test(id)&&h.includes(`window.REWIND_YT_ID=${JSON.stringify(id)}`),"rewind fallback YouTube ID from data/rewind.json");
 t(/rel:0,modestbranding:1,iv_load_policy:3,playsinline:1/.test(js)&&/controls:0/.test(js)&&/mute:1/.test(js)&&js.includes('"https://www.youtube.com/embed/"+FALLBACK_YT+"?autoplay=1&mute=1&loop=1&playlist="+FALLBACK_YT+"&controls=0&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1'),"YouTube params: muted, no controls, rel=0, modestbranding, iv_load_policy=3, playsinline");
 t(/OBS\?\{start:t0,autoplay:1,mute:1,controls:0/.test(js)&&/:\{start:t0,autoplay:1,mute:1,controls:1,rel:0,modestbranding:1,iv_load_policy:3,playsinline:1,fs:1/.test(js),"normal mode = YouTube native controls (controls=1, fs=1); OBS = controls=0");
 t(/obs"\)==="1"/.test(js)&&/\\bOBS\\\//.test(js)&&/obsstudio/.test(js)&&/sh\.remove\(\)/.test(js)&&!/id="rw-bar"/.test(h),"OBS detection; normal mode removes shield so YouTube controls are clickable; no custom bar");
 t(/object-fit:cover/.test(h)&&/16\/9/.test(js)&&/k=1\.18/.test(js)&&/else\{w=W;h=H\}/.test(js),"OBS: 16:9 cover + oversize crop; normal: window-sized");
 t(/rewind\.js\?v=[0-9a-f]{7,12}"/.test(h)&&/http-equiv="Cache-Control" content="no-cache/.test(h)&&/css\/lu\.css\?v=[0-9a-f]{7,12}"/.test(fs.readFileSync(path.join(__dirname,"index.html"),"utf8"))&&/\.\.\/js\/app\.js\?v=[0-9a-f]{7,12}"/.test(fs.readFileSync(path.join(__dirname,"novena/index.html"),"utf8")),"cache-busting ?v= on JS/CSS + no-cache meta");
 t(/src="\.\.\/js\/rewind\.js\?v=/.test(h)&&js.includes('"../data/rewind_playlist.json"'),"rewind reads data/rewind_playlist.json at runtime");
 t(/v\.muted=true/.test(js)&&/"ended"/.test(js)&&/%blocks\.length/.test(js)&&/e\.data===0/.test(js),"player: muted, advances on ended, loops");
 t(h.includes(">Audio is LIVE &middot; Gameplay is a REWIND<")||h.includes(">Audio is LIVE · Gameplay is a REWIND<"),"rewind banner exact text");
 t(/overflow:hidden/.test(h)&&/background:#000/.test(h),"rewind full-window, black, no scrollbars");
 t(/noindex/.test(h),"rewind noindex");
 const pages=["index.html","novena/index.html","day/index.html",...fs.readdirSync(path.join(__dirname,"day")).filter(x=>/^\d{4}/.test(x)).map(d=>"day/"+d+"/index.html")];
t(pages.filter(f=>f!=="index.html").every(f=>!/rewind/i.test(fs.readFileSync(path.join(__dirname,f),"utf8"))),"rewind only linked from home page (Nathan, Oct 24)");
t(/href="https:\/\/nathanpburson.github.io\/novena\/rewind\/\?obs=1"/.test(fs.readFileSync(path.join(__dirname,"index.html"),"utf8")),"home links Rewind (OBS)");
 t(!fs.existsSync(path.join(__dirname,"sitemap.xml"))||!/rewind/.test(fs.readFileSync(path.join(__dirname,"sitemap.xml"),"utf8")),"rewind not in sitemap");
 t(/html,body\{margin:0;padding:0;border:0;width:100%;height:100%;overflow:hidden;background:#000\}/.test(h)&&!/max-width:\d/.test(h),"rewind: no margins/scrollbars/size caps");
 t(RW.rotateSec===600&&h.includes("window.REWIND_ROTATE=600")&&/cur\.t\(\)-t0>=ROT/.test(js)&&/start:t0/.test(js),"rotate after rotateSec (600, from data/rewind.json) or on end; start param per pass");
 t(/ST\.off\[b\.k\]=\(ended\|\|\(E&&t>=E-30\)\)\?b\.s:Math\.max\(b\.s,t\)/.test(js),"per-clip offsets advance and wrap before the end");
 t(/setInterval\(save,5000\)/.test(js)&&/localStorage\.setItem\(KEY/.test(js)&&/ST\.resume=true/.test(js),"position saved every 5s in localStorage and resumed on reload");
 // build copies the manifest (and picks up changes); missing manifest -> empty list -> YouTube fallback
 const os=require("os"),tm=path.join(os.tmpdir(),"rw_test_manifest.json"),plf=path.join(__dirname,"data/rewind_playlist.json"),keep=fs.readFileSync(plf,"utf8");
 const bld=env=>cp.execFileSync("node",["build_pages.js","--from",from,"--days","1"],{cwd:__dirname,env:Object.assign({},process.env,env)});
 fs.writeFileSync(tm,JSON.stringify({blocks:["1AbCdEfGhIjKlMnOp",{driveId:"1QrStUvWxYz012345",title:"B"},{youtubeId:"BBEOOdY_k5A"}]}));bld({REWIND_MANIFEST:tm});
 let pl=JSON.parse(fs.readFileSync(plf,"utf8"));t(pl.blocks.length===3&&pl.blocks[1].driveId==="1QrStUvWxYz012345","build copies manifest into data/rewind_playlist.json");
 fs.writeFileSync(tm,JSON.stringify(["1AbCdEfGhIjKlMnOp"]));bld({REWIND_MANIFEST:tm});pl=JSON.parse(fs.readFileSync(plf,"utf8"));t(pl.blocks.length===1,"build picks up a changed manifest (array form)");
 fs.unlinkSync(tm);bld({REWIND_MANIFEST:tm});pl=JSON.parse(fs.readFileSync(plf,"utf8"));t(Array.isArray(pl.blocks)&&pl.blocks.length===0&&/if\(!blocks\.length\)throw 0/.test(js)&&/blocks=\[\{yt:FALLBACK_YT,/.test(js),"missing manifest -> empty playlist -> YouTube fallback");
 fs.writeFileSync(plf,keep);bld({});}
{const _r=require('fs').readFileSync(__dirname+'/js/rewind.js','utf8');const ok=/unloadModule\('captions'\)/.test(_r)&&/setOption\('captions','track',\{\}\)/.test(_r)&&/cc_lang_pref/.test(_r)&&/if\(!OBS/.test(_r);console.log((ok?'PASS':'FAIL')+' rewind: OBS mode disables captions');if(!ok)process.exit(1)}
{const hp=path.join(__dirname,"hours/index.html"),hh=fs.existsSync(hp)?fs.readFileSync(hp,"utf8"):"";
 t(hh.length>0,"hours page exists");
 t(["lauds","readings","sext","vespers","compline"].every(k=>hh.includes(`data-hour="${k}"`))&&hh.includes('src="../js/hours.js')&&/America\/New_York/.test(fs.readFileSync(path.join(__dirname,"js/hours.js"),"utf8")),"hours page has all 5 hours (Lauds, Readings, Midday, Vespers, Compline) and follows the NY date");
 t(/<noscript>[\s\S]*https:\/\/universalis\.com\/USA\/"/.test(hh)&&/provided by <a href="https:\/\/universalis\.com\/"/.test(hh),"hours page has noscript fallback and Universalis credit");
 t(!/discord\.gg/i.test(hh),"hours page has no discord.gg links");
 const ih=fs.readFileSync(path.join(__dirname,"index.html"),"utf8"),dh=Object.values(s1)[0];
 t(ih.includes('href="hours/"')&&dh.includes('href="../../hours/"'),"hours linked from home page and day pages nav");}
{const dd=path.join(__dirname,"day"),ds=fs.readdirSync(dd).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x));let pu=true,co=true,dc=true;
 for(const d of ds){const h=fs.readFileSync(path.join(dd,d,"index.html"),"utf8");
  if(!(h.includes("Guardian of virgins, and holy father Joseph")&&h.includes("Source: Traditional; Raccolta")))pu=false;
  const u=`https://universalis.com/USA/${d.replace(/-/g,"")}/compline.htm`,ci=h.indexOf(u),sc=h.lastIndexOf("The Sign of the Cross"),pi=h.indexOf('id="purity-prayer"'),lp=h.lastIndexOf('class="lu-prayer"');
  if(!(ci>sc&&sc>pi&&pi>0&&(()=>{const n=h.indexOf('id="night-prayer"'),e=h.indexOf("</section>",n),q=h.indexOf('class="lu-prayer',n);return q<0||q>e})()&&h.includes('provided by <a href="https://universalis.com/"')))co=false;
  const outside=h.replace(/<section class="lu-panel" id="episode"[\s\S]*?<\/section>/,"");
  if(/discord\.gg/i.test(outside))dc=false;}
 t(ds.length>0&&pu,"purity prayer with source on every day page");
 t(ds.length>0&&co,"Compline link matches each page date and is last in the prayers");
 t(dc,"no discord.gg links on day pages");}
{const pg=[];const walk=d=>{for(const x of fs.readdirSync(d,{withFileTypes:true})){const f=path.join(d,x.name);if(x.isDirectory()&&!/^(\.git|_source_snapshot|node_modules|bible|fonts)$/.test(x.name))walk(f);else if(x.name==="index.html")pg.push(f)}};walk(__dirname);
 let fi=true,av=true;for(const f of pg){if(/[\/\\]p-[0-9a-f]{24}[\/\\]/.test(f))continue;const h=fs.readFileSync(f,"utf8");if(!(/rel="icon"[^>]*favicon-32\.png/.test(h)&&/rel="apple-touch-icon"[^>]*apple-touch-icon\.png/.test(h)))fi=false;if(!/rewind/.test(f)&&!/<img class="lu-avatar" src="[^"]*images\/channel_avatar_96\.png"/.test(h))av=false;}
 t(pg.length>5&&fi,"every page has favicon and apple-touch-icon links");t(av,"every page header has the round channel avatar");
 t(["favicon-32.png","apple-touch-icon.png","images/channel_avatar_96.png","images/channel_avatar.jpg"].every(x=>fs.existsSync(path.join(__dirname,x))),"avatar and icon files exist");}
{// On-site Liturgy of the Hours: five stacked Universalis iframes, one scrolling page
 const H=require("./js/hours.js"),hh=fs.readFileSync(path.join(__dirname,"hours/index.html"),"utf8"),hs=fs.readFileSync(path.join(__dirname,"js/hours.js"),"utf8"),hc=fs.readFileSync(path.join(__dirname,"css/hours.css"),"utf8"),keys=["readings","lauds","sext","vespers","compline"];
 t(H.universalisUrl("2026-10-28","vespers")==="https://universalis.com/usa/20261028/vespers.htm"&&H.universalisUrl("2026-11-01","readings")==="https://universalis.com/usa/20261101/readings.htm","hours.js builds dated Universalis (usa) hour URLs");
 t(H.addDays("2026-10-31",1)==="2026-11-01"&&H.addDays("2026-03-01",-1)==="2026-02-28"&&/^\d{4}-\d\d-\d\d$/.test(H.todayNY())&&/America\/New_York/.test(hs),"hours.js date helpers (month rollover, NY today)");
 t(JSON.stringify(H.HOURS.map(h=>h.k))===JSON.stringify(keys),"hours are in order: Readings, Lauds, Midday, Vespers, Compline");
 const pos=keys.map(k=>hh.indexOf(`id="hour-${k}"`));t(pos.every((p,i)=>p>0&&(i==0||p>pos[i-1])),"hours page stacks the 5 hours top to bottom in order");
 t(keys.every(k=>new RegExp(`id="hour-${k}"><h2>[^<]+</h2><iframe class="hrs-frame" id="hrs-frame-${k}"`).test(hh)),"each hour has its own heading and its own iframe");
 t((hh.match(/<iframe /g)||[]).length===5&&!/<iframe[^>]*src=/.test(hh)&&/universalis\.com\/usa\//.test(hs),"exactly five iframes, all pointed at Universalis by hours.js");
 t(keys.every(k=>{const m=hc.match(new RegExp(`#hrs-frame-${k}\\{height:(\\d+)px`));return m&&+m[1]>=4000}),"each frame is tall (4000px+) so the page scrolls, not the frames");
 t(!/<button[^>]*data-hr=|data-mode|hrs-hours|hrs-modes/.test(hh+hs)&&["hrs-prev","hrs-today","hrs-next","hrs-date"].every(i=>hh.includes(`id="${i}"`)),"no hour tabs or buttons; only previous/today/next and the date remain");
 t(hh.includes("https://universalis.com/n-iframe.htm")&&hh.includes("&copy; Universalis Publishing Ltd")&&hh.includes("Jerusalem Bible")&&/<noscript>[\s\S]*https:\/\/universalis\.com\/USA\/"/.test(hh)&&/provided by <a href="https:\/\/universalis\.com\/"/.test(hh),"credit, copyright, documented-iframe link and noscript fallback present");
 t(!/trad|Divinum|Douay/i.test(hh+hs+hc)&&!fs.existsSync(path.join(__dirname,"hours/trad"))&&!fs.existsSync(path.join(__dirname,"tools/gen_hours.js")),"no traditional-office text or generator remains (modern only)");
 t(!/discord\.gg|discord\.com/i.test(hh+hs),"hours page and script have no Discord links");
 const ih2=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");t(ih2.includes('href="hours/">Liturgy of the Hours (daily text)'),"home page links to the on-site Hours page");}
{// 6 AM rollover + streams
 const D=s=>new Date(s),site=JSON.parse(fs.readFileSync(path.join(__dirname,"data/site.json"),"utf8"));
 t(L.todayNY(D("2026-10-31T09:59:00Z"))==="2026-10-30"&&L.todayNY(D("2026-10-31T10:00:00Z"))==="2026-10-31","today rolls over at 6 AM EDT (10:00Z), not midnight");
 t(L.todayNY(D("2026-11-01T05:30:00Z"))==="2026-10-31"&&L.todayNY(D("2026-11-01T10:59:00Z"))==="2026-10-31"&&L.todayNY(D("2026-10-31T04:00:00Z"))==="2026-10-30"&&L.todayNY(D("2026-11-01T11:00:00Z"))==="2026-11-01","1:30 AM Sun Nov 1 still counts as Saturday; 6 AM EST (11:00Z) rolls over after DST ends");
 t(require("./js/hours.js").todayNY(D("2026-10-31T09:59:00Z"))==="2026-10-30"&&require("./js/hours.js").todayNY(D("2026-10-31T10:00:00Z"))==="2026-10-31","/hours/ today uses the same 6 AM rollover");
 const S=site.streams||[],ton=S[0],live="https://www.youtube.com/channel/UCSadxDY_Q3o_ELwXacDTP6A/live";
 const premiere="https://www.youtube.com/watch?v=YPwcxHxwCp4";
 t(S.length===1&&ton&&ton.startUtc==="2026-12-28T02:00:00Z"&&ton.url===premiere&&ton.display==="Sunday night, Dec 27 · 9:00 PM ET · Super Mario 3D World | Pio's Lost Sheep LIVE"&&ton.title==="Watch live on YouTube"&&!/7AnqV1MgeO8|x3WZ1ZNiznI|MIdKaJNkLzs|m9rS-NXYkAg|NAHX0_jZOvw|pKWn-HJwKeI|9-eW7sD3Pa0|AvGUbZi3NLQ|BLBkLZnWvZc|ckc2oB6wBYk|oxHO77WL28g|Z8mblDtcxhc|3-mtuZS4pXA|XKEvAki40b0|e4LJT1USTSY/.test(JSON.stringify(S)),"tonight is Sunday Dec 27 at 9:00 PM ET, linked to the scheduled Super Mario 3D World live, and past premieres are not stored");
 t(D("2026-11-08T02:00:00Z").toLocaleString("en-US",{timeZone:"America/New_York",hour:"numeric",minute:"2-digit",timeZoneName:"short"})==="9:00 PM EST","02:00Z is 9:00 PM EST");
 t(D("2026-11-09T02:00:00Z").toLocaleString("en-US",{timeZone:"America/New_York",hour:"numeric",minute:"2-digit",timeZoneName:"short"})==="9:00 PM EST","Sunday 02:00Z is 9:00 PM EST");
 t(D("2026-11-11T02:00:00Z").toLocaleString("en-US",{timeZone:"America/New_York",hour:"numeric",minute:"2-digit",timeZoneName:"short"})==="9:00 PM EST","Tuesday 02:00Z is 9:00 PM EST");
 t(D("2026-11-12T02:00:00Z").toLocaleString("en-US",{timeZone:"America/New_York",hour:"numeric",minute:"2-digit",timeZoneName:"short"})==="9:00 PM EST","Wednesday 02:00Z is 9:00 PM EST");
 t(D("2026-11-01T05:30:00Z").toLocaleString("en-US",{timeZone:"America/New_York",hour:"numeric",minute:"2-digit",timeZoneName:"short"})==="1:30 AM EDT","05:30Z is 1:30 AM EDT");
 const fix=[{startUtc:"2026-10-31T03:00:00Z",display:"Friday night, Oct 30 · 11:00 PM ET"},{startUtc:"2026-11-01T05:30:00Z",display:"Saturday night's stream · starts 1:30 AM ET"}];
 t(L.nextStream(fix,D("2026-10-30T20:00:00Z")).startUtc==="2026-10-31T03:00:00Z"&&L.nextStream(fix,D("2026-10-31T08:00:00Z")).startUtc==="2026-11-01T05:30:00Z"&&L.nextStream(fix,D("2026-11-02T00:00:00Z"))===null,"nextStream picks the upcoming stream and drops past ones");
 const sat=[{startUtc:"2026-11-08T02:00:00Z",url:"https://www.youtube.com/watch?v=9-eW7sD3Pa0",display:"Saturday night, Nov 7 · 9:00 PM ET"}];
 t(L.streamForToday(sat,D("2026-11-08T01:00:00Z")).url===sat[0].url&&L.streamForToday(sat,D("2026-11-08T07:00:00Z")).url===sat[0].url&&L.streamForToday(sat,D("2026-11-08T11:00:00Z"))===null,"Sat Nov 7 stream stays up through the site-day and drops at 6 AM");
 const sun=[{startUtc:"2026-11-09T02:00:00Z",url:live,display:"Sunday night, Nov 8 · 9:00 PM ET (usual time; no YouTube premiere is scheduled)"}];
 t(L.streamForToday(sun,D("2026-11-08T16:00:00Z")).url===live&&L.nextStream(sun,D("2026-11-09T05:30:00Z")).url===live&&L.streamForToday(sun,D("2026-11-09T10:30:00Z")).url===live&&L.streamForToday(sun,D("2026-11-09T11:00:00Z"))===null,"Sunday 9 PM stream shows on Sunday's site-day and drops at 6 AM Monday");
 const tue=[{startUtc:"2026-11-11T02:00:00Z",url:live,display:"Tuesday night, Nov 10 · 9:00 PM ET (usual time; no YouTube premiere is scheduled)"}];
 t(L.streamForToday(tue,D("2026-11-10T16:00:00Z")).url===live&&L.nextStream(tue,D("2026-11-11T05:30:00Z")).url===live&&L.streamForToday(tue,D("2026-11-11T10:30:00Z")).url===live&&L.streamForToday(tue,D("2026-11-11T11:00:00Z"))===null,"Tuesday 9 PM stream shows on Tuesday's site-day and drops at 6 AM Wednesday");
 t(L.streamForToday(S,D("2026-12-27T16:00:00Z")).url===premiere&&L.nextStream(S,D("2026-12-28T05:30:00Z")).url===premiere&&L.streamForToday(S,D("2026-12-28T10:30:00Z")).url===premiere&&L.streamForToday(S,D("2026-12-28T11:00:00Z"))===null,"Sunday 9 PM stream shows on Sunday's site-day and drops at 6 AM Monday");
 t(L.nextStream(S,D("2026-12-27T11:00:00Z")).startUtc==="2026-12-28T02:00:00Z"&&L.nextStream(S,D("2026-12-28T06:00:00Z"))===null,"the scheduled Dec 27 live stays next until 4 hours after it starts, and the finished Saturday night live is not stored as upcoming");
 t(/in 1h 30m$/.test(L.countdown("2026-11-01T05:30:00Z",D("2026-11-01T04:00:00Z"))),"countdown targets 05:30Z");
 const hmStream=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
 t(hmStream.includes('id="stream-panel"')&&((L.streamForToday(S,new Date())?(hmStream.includes("Tonight's Stream")||hmStream.includes("Next Stream"))&&hmStream.includes(L.streamForToday(S,new Date()).display):(hmStream.includes("Next Stream")&&hmStream.includes("Watch live on YouTube.")&&!hmStream.split('id="stream-panel"')[1].split("</section>")[0].includes("Sunday night, Dec 27")))||false)&&hmStream.includes(live)&&!/Saturday night, Dec 26/.test(hmStream)&&!/Sunday night, Nov 22/.test(hmStream)&&!/Thursday night, Nov 26/.test(hmStream)&&!/Friday night, Nov 20/.test(hmStream)&&!/Saturday night, Nov 21/.test(hmStream)&&!/Excellence in Broadcasting/.test(hmStream)&&!/pKWn-HJwKeI/.test(hmStream)&&!/Tuesday night, Nov 10/.test(hmStream)&&!/Sunday night, Nov 8/.test(hmStream)&&!/Saturday night, Nov 7/.test(hmStream)&&!/Wednesday night, Nov 11/.test(hmStream)&&!/Wednesday night, Dec 23/.test(hmStream)&&!/Thursday night, Dec 24/.test(hmStream)&&!/Friday night, Dec 25/.test(hmStream)&&!/Monday, November 16, 2026/.test(hmStream)&&!/November 10, 2026/.test(hmStream)&&!/November 9, 2026/.test(hmStream)&&!/9-eW7sD3Pa0/.test(hmStream)&&!/youtube.com\/embed\/YPwcxHxwCp4/.test(hmStream)&&!/youtube.com\/embed\/m9rS-NXYkAg/.test(hmStream)&&!/youtube.com\/embed\/NAHX0_jZOvw/.test(hmStream)&&!/youtube.com\/embed\/pKWn-HJwKeI/.test(hmStream)&&!/youtube.com\/embed\/XKEvAki40b0/.test(hmStream)&&!/Oct 30/.test(hmStream)&&!/2026-10-31T03:00:00Z/.test(hmStream)&&!/2026-11-09T02:00:00Z/.test(hmStream)&&!/2026-11-11T02:00:00Z/.test(hmStream)&&!/2026-11-12T02:00:00Z/.test(hmStream)&&!/2026-11-21T02:00:00Z/.test(hmStream)&&!/2026-11-22T02:00:00Z/.test(hmStream)&&!/2026-11-27T02:00:00Z/.test(hmStream)&&!/2026-12-24T02:00:00Z/.test(hmStream)&&!/2026-12-25T02:00:00Z/.test(hmStream)&&!/2026-12-26T02:00:00Z/.test(hmStream)&&!/2026-12-27T02:00:00Z/.test(hmStream),"home page shows the current scheduled stream or the fallback after it ends, keeps the channel live link, and does not embed the upcoming stream");}
{// Night Prayer (Compline) embedded in every day page: public-domain Douay/CPDV, Universalis kept as the official option
 const CD=require("./data/compline.json"),V=(b,c)=>require("./bible/cpdv/"+b+".json").chapters[c-1],dd=fs.readdirSync(path.join(__dirname,"day")).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x));let good=true;
 for(const d of dd){const h=fs.readFileSync(path.join(__dirname,"day",d,"index.html"),"utf8"),n=h.indexOf('id="night-prayer"'),e=h.indexOf("</section>",n),seg=h.slice(n,e),idx=k=>seg.indexOf(esc(k));
  const need=[V("psa",4)[1],V("psa",90)[3].slice(0,40),V("psa",133)[2],V("1pe",5)[7].slice(0,40),V("luk",2)[28].slice(1,30),"Before the ending of the day","Visit, we beseech thee, O Lord, this dwelling","May the almighty Lord grant us a quiet night"];
  const order=["Opening","Examination of conscience","Hymn","Psalm 4 ","Psalm 90","Psalm 133","Short Reading","Responsory","Canticle of Simeon","Prayer","Blessing","Hail, Holy Queen"].map(k=>seg.indexOf("<h4>"+k));
  if(!(n>0&&need.every(x=>seg.includes(esc(x)))&&order.every((p,i)=>p>0&&(i===0||p>order[i-1]))&&seg.includes("<details")&&seg.includes("compline.htm")&&seg.includes("public-domain")&&h.lastIndexOf("The Sign of the Cross")<n&&!/International Commission|ICEL/.test(seg)))good=false}
 t(dd.length>0&&good,`Night Prayer on all ${dd.length} day pages: Compline order (opening, examination, hymn, Ps 4/90/133, reading, responsory, Nunc dimittis, prayer, blessing, Salve) from CPDV + PD texts, last in the prayers, Universalis kept as official link`);
 const ap=fs.readFileSync(path.join(__dirname,"js/app.js"),"utf8"),nh=fs.readFileSync(path.join(__dirname,"novena/index.html"),"utf8");
 t(/NovenaCompline\.html\(CD,"prayer"\)/.test(ap)&&nh.includes("../js/compline.js")&&CD.sections.length===12&&/copyrighted/.test(CD.note),"Pray tab of the Novena app embeds the same Compline; note says modern text is copyrighted and not used");
 // loop + readings + 404 + restyle
 const hm=fs.readFileSync(path.join(__dirname,"index.html"),"utf8"),rp=fs.readFileSync(path.join(__dirname,"readings/index.html"),"utf8"),rj=require("./js/readings.js"),nf=fs.readFileSync(path.join(__dirname,"404.html"),"utf8");
 t(rj.massUrl("2026-11-04")==="https://universalis.com/usa/20261104/mass.htm"&&/id="rd-frame"/.test(rp)&&!/<iframe[^>]*src=/.test(rp)&&rp.includes("https://universalis.com/n-iframe.htm")&&rp.includes("&copy; Universalis Publishing Ltd")&&/<noscript>[\s\S]*mass\.htm/.test(rp)&&!/discord\.gg/.test(rp)&&hm.includes('href="readings/"'),"/readings/: Universalis Mass readings iframe set by the browser from the NY date (no daily build), credit, noscript, linked from home");
 const ho=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
 const ny=L.todayNY(),nr=L.compute(ny,site,books),pretty=(function(d){var p=d.split("-"),M=["January","February","March","April","May","June","July","August","September","October","November","December"];return M[p[1]-1]+" "+(+p[2])+", "+p[0]})(ny);
 t(/NovenaLogic\.compute\(d,SITE,BK\)/.test(ho)&&ho.includes('id="today-text"')&&!/Novena day 49/.test(ho)&&ho.includes("Novena day "+nr.day+" of 54")&&ho.includes('href="day/'+ny+'/"')&&ho.includes("Today's page &middot; "+pretty)&&ho.includes('a.innerHTML="Today\'s page &middot; "'),"home 'Today' panel is computed in the browser (static fallback is current); no stale day");
 {const a=ho.indexOf('id="latest-episode"'),b=ho.indexOf("https://www.youtube.com/embed/7AnqV1MgeO8"),c=ho.indexOf("https://i.ytimg.com/vi/7AnqV1MgeO8/maxresdefault.jpg"),d=ho.indexOf('id="shorts"'),e=ho.indexOf('id="today-link"'),f=ho.indexOf('id="stream-panel"'),s=ho.indexOf('id="lu-slides"');
  t(a>=0&&a<b&&b<c&&c<d&&d<e&&e<f&&f<s&&!ho.includes('id="doom-feature"'),"home leads with the newest episode embed, its current thumbnail, the Shorts, today's page, then the next-stream panel");
  const newestIds=["pjvtSE8-Iug","AOYFBQGEt9M","OJFzHb876p8","oYKeWphf82E","G0FlBnw5XAo","RtXWmZ_kSd0"];
  t(newestIds.every(id=>ho.indexOf("https://www.youtube.com/embed/"+id)>d&&ho.indexOf("https://www.youtube.com/embed/"+id)<e)&&!["AM_ehnzDejI","9Bx0x7lUfVg","IT7iQvywuKc","EhXLK0IdZpA","4HJ7Ft_bnOE","hlrJlBVSAbc","EmmF8ODXNs4","J1imqFR32eM","aYRtO2G0BSY","sDd3vppCGL4","5hxCDER0iAQ","9MPqcZXgNIk","vL-3cz8vKWo","KfcUSBOkIDw","3BLc7rJUOd0","kPh_ywckKDE","S7HDtltv2Qc","D4vyUFkmii4","fexnXol2UMI","TOEhUTqr72M","OjtYTj55CtE","oJChtC1nzao"].some(id=>ho.includes("https://www.youtube.com/embed/"+id)),"the newest recorded channel Shorts sit above today's link");
  t(!ho.includes("Monday, November 16, 2026")&&!ho.includes("Friday night, Nov 20")&&!ho.includes("Saturday night, Nov 21")&&!ho.includes("Tonight's live stream")&&!ho.includes("c6QBwKilMdA")&&!ho.includes("pKWn-HJwKeI"),"home no longer leads with the finished November 16 Doom stream, Friday's stream, or Saturday's stream");}
 {const essay=fs.readFileSync(path.join(__dirname,"doom-was-always-the-plan/index.html"),"utf8"),funnel=essay.slice(essay.indexOf('id="doom-funnel"'));
  const lines=["https://www.youtube.com/watch?v=c6QBwKilMdA","Join our Pio's Lost Sheep Discord Server: https://discord.gg/HqXPUEd5JQ","Tithe Your Shekels: https://ko-fi.com/pioslostsheep","https://www.youtube.com/channel/UCSadxDY_Q3o_ELwXacDTP6A/live"];
  let at=-1,ordered=true;for(const s of lines){const i=funnel.indexOf(s);if(i<0||i<=at)ordered=false;at=i;}
  t(essay.includes("<title>Doom Was Always the Plan · Pio's Lost Sheep")&&ordered&&!/\bdonate\b/i.test(essay)&&!/\bsupport us\b/i.test(essay)&&!/\bNathan\b|big bad|\btheory\b/i.test(essay)&&!/Tonight/.test(essay),"essay is a factual refresher with no theory wording, and ends stream, Discord, Tithe Your Shekels, next live, in that order");
  const slugs=["wandavision","falcon-winter-soldier","loki-s1","what-if","shang-chi","eternals","no-way-home","multiverse-of-madness","ms-marvel","love-and-thunder","she-hulk","wakanda-forever","quantumania","guardians-vol-3","secret-invasion","loki-s2","the-marvels","echo","deadpool-wolverine","agatha","brave-new-world","thunderbolts","ironheart","first-steps","doomsday"];
  t(slugs.every(s=>essay.includes("images/doom/"+s+".jpg")&&fs.existsSync(path.join(__dirname,"images/doom",s+".jpg"))),"one local poster for each saga section");}
 t(ho.includes("Join our Pio's Lost Sheep Discord Server: https://discord.gg/HqXPUEd5JQ")&&ho.includes("Tithe Your Shekels: https://ko-fi.com/pioslostsheep")&&!/\bdonate\b/i.test(ho),"home keeps the Discord and Tithe Your Shekels lines");
 t(/location\.replace\(m\[1\]\+"novena\/\?date="\+m\[2\]\+"#today"\)/.test(nf)&&/noindex/.test(nf),"404.html sends un-built /day/YYYY-MM-DD/ pages to the live Novena page for that date");
 const nvh=fs.readFileSync(path.join(__dirname,"novena/index.html"),"utf8");
 t((ho.match(/class="lu-tile /g)||[]).length===7&&ho.includes('id="channels"')&&ho.includes('href="novena/"')&&(ho.match(/p-[0-9a-f]{24}/g)||[]).length===2&&/<a class="nav-myspace" href="p-[0-9a-f]{24}\/" rel="nofollow">/.test(ho)&&/<a class="lu-tile c-teal" href="p-[0-9a-f]{24}\/" rel="nofollow" id="tile-myspace">/.test(ho),"home has a seven-tile grid; only private link is the nofollow Account tile");
 const css=fs.readFileSync(path.join(__dirname,"css/lu.css"),"utf8");
 t(/\.lu-tile\{/.test(css)&&/\.lu-hud-top\{background:linear-gradient\(#ffffff/.test(css)&&/\.lu-panel:before\{content:""/.test(css)&&/\.lu-clock/.test(css)&&dd.every(d=>fs.readFileSync(path.join(__dirname,"day",d,"index.html"),"utf8").includes('id="lu-clock"')),"restyle: channel tiles, glossy panels, bright top bar with clock on every built page");
 t(fs.existsSync(path.join(__dirname,"images/header.jpg"))&&/header\.jpg/.test(css)&&!fs.readdirSync(path.join(__dirname,"images")).some(f=>/ai[-_]|generated/i.test(f)),"Fisk public-domain art kept, no AI images added");
}

// Mobile navigation is shared by every page that uses the site header.
{const vm=require("vm"),headerPages=[];
 const walk=dir=>{for(const e of fs.readdirSync(path.join(__dirname,dir),{withFileTypes:true})){
   if(e.name.startsWith(".")||e.name==="_source_snapshot"||e.name==="node_modules")continue;
   const rel=path.join(dir,e.name);
   if(e.isDirectory())walk(rel);else if(e.name.endsWith(".html"))headerPages.push(rel);
 }};
 walk("");
 const escaped="<"+String.fromCharCode(92)+"/script>";
 const missing=headerPages.filter(f=>{const h=fs.readFileSync(path.join(__dirname,f),"utf8");
   return h.includes('<div class="lu-hud-top app-bar')&&(!h.includes("js/appbar.js")||!h.includes("css/lu.css")||h.includes(escaped));});
 t(missing.length===0,"every shared site header loads the mobile navigation script and styles"+(missing.length?": "+missing.join(", "):""));
 const script=fs.readFileSync(path.join(__dirname,"js/appbar.js"),"utf8");
 let compiles=true;try{new vm.Script(script)}catch(e){compiles=false}
 t(compiles&&script.includes("aria-expanded")&&script.includes("aria-controls")&&script.includes("max-width:760px"),"mobile navigation script compiles and exposes an accessible disclosure menu");
 const style=fs.readFileSync(path.join(__dirname,"css/lu.css"),"utf8");
 t(style.includes("@media screen and (max-width:760px){")&&style.includes(".mobile-nav-ready.mobile-nav-open > .lu-nav"),"mobile navigation styles apply only to narrow screens");
 const generator=fs.readFileSync(path.join(__dirname,"build_pages.js"),"utf8");
 const expected="<script src="+'"'+String.fromCharCode(36)+"{root}js/appbar.js?v="+String.fromCharCode(36)+'{GV}"></script><main class="lu-wrap">';
 t(generator.includes(expected),"generated home and inner pages load mobile navigation");
}

// v4: web-app bar, manifest, cache bust, slideshow
{const GVh=require("child_process").execSync("git rev-parse --short HEAD",{cwd:__dirname}).toString().trim();
 const pages=["index.html","readings/index.html","hours/index.html","novena/index.html",...fs.readdirSync(path.join(__dirname,"day")).filter(d=>/^\d{4}-/.test(d)&&d>=CUT).slice(0,3).map(d=>"day/"+d+"/index.html")];
 for(const p of pages){const h=fs.readFileSync(path.join(__dirname,p),"utf8"),home=p==="index.html";
  t(/viewport-fit=cover/.test(h)&&/rel="manifest"/.test(h)&&/name="theme-color" content="#0a1030"/.test(h)&&/apple-mobile-web-app-capable/.test(h)&&/apple-mobile-web-app-status-bar-style/.test(h),p+": PWA meta + viewport-fit=cover");
  t(/class="nav-myspace"[^>]*rel="nofollow"/.test(h),p+": Account nav button (nofollow)");
  if(!home)t(/id="app-back"/.test(h)&&/aria-label="Home"/.test(h)&&/app-bar/.test(h)&&/js\/appbar\.js/.test(h),p+": sticky app bar with Back + Home");
  const refs=h.match(/(?:href|src)="[^"]*\.(?:css|js)(?:\?[^"]*)?"/g)||[];t(refs.length>0&&refs.every(r=>/\?v=[0-9a-z]+/.test(r)||/rewind/.test(p)),p+": every CSS/JS URL carries a cache-bust ?v= token")}
 const m=JSON.parse(fs.readFileSync(path.join(__dirname,"manifest.webmanifest"),"utf8"));t(m.display==="standalone"&&/^#0/.test(m.theme_color),"site manifest: standalone, dark theme-color");
 const c=fs.readFileSync(path.join(__dirname,"css/lu.css"),"utf8");t(/\.app-bar\{position:sticky/.test(c)&&/env\(safe-area-inset-top\)/.test(c)&&/min-height:44px;min-width:44px/.test(c)&&/\[hidden\]\{display:none!important\}/.test(c),"app bar CSS: sticky, safe-area, 44px targets, [hidden] rule");
 const a=fs.readFileSync(path.join(__dirname,"js/appbar.js"),"utf8");t(/history\.back\(\)/.test(a)&&/location\.href/.test(a),"Back uses history.back() with home fallback");
 const ho=fs.readFileSync(path.join(__dirname,"index.html"),"utf8"),sl=JSON.parse(fs.readFileSync(path.join(__dirname,"data/slides.json"),"utf8")),imgs=ho.match(/<a class="lu-slide[^>]*><img [^>]*>/g)||[];
 t(sl.length>=10&&imgs.length===sl.length&&imgs.slice(1).every(x=>/loading="lazy"/.test(x))&&!/loading="lazy"/.test(imgs[0])&&sl.every(s=>{const f=path.join(__dirname,"images/thumbs/"+s.id+".webp");return fs.existsSync(f)&&fs.statSync(f).size<=62*1024&&ho.includes("watch?v="+s.id)}),"hero slideshow: "+sl.length+" linked WebP slides, <=62KB, lazy after first");
 const sj=fs.readFileSync(path.join(__dirname,"js/slides.js"),"utf8");t(/4000/.test(sj)&&/prefers-reduced-motion/.test(sj)&&/mouseenter/.test(sj),"slideshow: 4s, pause on hover, reduced-motion");
 const sw=fs.readFileSync(path.join(__dirname,fs.readdirSync(__dirname).find(d=>/^p-[0-9a-f]{24}$/.test(d))+"/sw.js"),"utf8");t(!/pv-shell-v1"/.test(sw)&&/skipWaiting/.test(sw)&&/clients\.claim/.test(sw)&&/caches\.delete/.test(sw),"service worker cache bumped, skipWaiting/claim/old-cache cleanup")}
{const r=cp.spawnSync("node",["test_private.js"],{cwd:__dirname,encoding:"utf8"});process.stdout.write(r.stdout);t(r.status===0,"private area tests (test_private.js)");if(r.stderr)console.log(r.stderr)}
{// Today mark, trivia through the Tuesday refill, Episode 169 embed
 const ny=L.todayNY(),dow=new Date(ny+"T12:00:00Z").getUTCDay(),toTue=((2-dow+7)%7)||7,last=L.addDays(ny,toTue);
 const di=fs.readFileSync(path.join(__dirname,"day/index.html"),"utf8");
 t(di.includes('data-date="'+ny+'"')&&di.includes('aria-current="date"')&&di.includes("today-mark"),"daily index marks "+ny+" as today");
 const th=fs.readFileSync(path.join(__dirname,"day",ny,"index.html"),"utf8");
 t(/id="today-flag"(?! hidden)/.test(th)&&th.includes('data-date="'+ny+'"'),ny+" page header is marked Today");
 const other=L.addDays(ny,1),oh=fs.readFileSync(path.join(__dirname,"day",other,"index.html"),"utf8");
 t(/id="today-flag" hidden/.test(oh),other+" is not marked today");
 let onlyToday=true;for(const d of fs.readdirSync(path.join(__dirname,"day")).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x))){const marked=/id="today-flag"(?! hidden)/.test(fs.readFileSync(path.join(__dirname,"day",d,"index.html"),"utf8"));if(d>=ny&&marked!==(d===ny))onlyToday=false;}
 t(onlyToday,"only "+ny+" is marked Today");
 // Nathan Dec 10 2026 2:31 PM ET: More Info (trivia) directly after the Scripture on every day page, headed "More Info · Book N", and matches that day's chapter
 const MI2=require("./data/moreinfo.json"),MF2=require("./tools/moreinfo_format.js");
 let mi=true,seen=0;for(const d of fs.readdirSync(path.join(__dirname,"day")).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x))){const h=fs.readFileSync(path.join(__dirname,"day",d,"index.html"),"utf8"),r=L.compute(d,site,books),entry=MI2.chapters[r.reading.book+":"+r.reading.chapter];
  const at=h.indexOf('id="more-info"'),after=at<0?"":h.slice(h.indexOf("</section>",at)+10).split("<script")[0];
  if(!(MF2.ready(entry)&&at>h.indexOf('id="scripture"')&&h.includes(`More Info &middot; ${r.reading.name} ${r.reading.chapter}`)&&h.slice(h.indexOf("</section>",h.indexOf('<section class="lu-panel" id="scripture">'))+10).startsWith('<section class="lu-panel" id="more-info">')&&(h.match(/<section class="lu-panel" id="more-info">/g)||[]).length===1&&!/id="trivia"|id="biay"/.test(h)))mi=false;else seen++;}
 t(mi&&seen>=1,"More Info on every day page, right after the Scripture, once, headed More Info · book chapter, no Trivia or Bible in a Year panel ("+seen+" pages)");
 let windowOk=true;for(let d=ny;d<=last;d=L.addDays(d,1)){const h=fs.readFileSync(path.join(__dirname,"day",d,"index.html"),"utf8"),r=L.compute(d,site,books);
  if(!h.includes(`More Info &middot; ${r.reading.name} ${r.reading.chapter}`))windowOk=false;}
 t(windowOk,"More Info is on each day through the Tuesday refill ("+ny+" to "+last+") and matches that day's chapter");
 const nf=fs.readFileSync(path.join(__dirname,"tools/nightly_fill.js"),"utf8");
 t(/moreinfo_format/.test(nf)&&/moreInfoReady\(/.test(nf)&&/break/.test(nf)&&!/reused:true/.test(nf)&&/color_guard/.test(nf)&&/sceneAnchors/.test(nf)&&/sceneAnchors/.test(fs.readFileSync(path.join(__dirname,"build_pages.js"),"utf8")),"nightly fill will not plan a day that lacks a complete More Info entry or its own full-color art, and never clones another chapter's collage");
 const allEps=require("./data/episodes.json").episodes,ep=allEps.find(e=>e.id==="3A509tCcfCw"),lead=allEps.find(e=>e.id==="7AnqV1MgeO8");
 const eh=fs.readFileSync(path.join(__dirname,"episodes/169/index.html"),"utf8"),home=fs.readFileSync(path.join(__dirname,"index.html"),"utf8"),dayh=fs.readFileSync(path.join(__dirname,"day/2026-11-07/index.html"),"utf8"),epi=fs.readFileSync(path.join(__dirname,"episodes/index.html"),"utf8");
 const embed='src="https://www.youtube.com/embed/3A509tCcfCw"';
 const leadEmbed='src="https://www.youtube.com/embed/7AnqV1MgeO8"';
 const posted=(ep.shorts||[]).filter(s=>/^[A-Za-z0-9_-]{11}$/.test(String(s.id||"")));
 const newest=(site.homeShorts||[]).filter(s=>/^[A-Za-z0-9_-]{11}$/.test(String(s.id||"")));
 const publicIds=["oQA8JcV-YgM","Lec_RWm9Oxg","yWbnNLKq_OM","APdN5Hp5mSE","4mV2Hz1fOmw","e4LJT1USTSY","ek3bl1R2Kjs","OtNOZkLn5-s","Phnf9VPWYpY","XKEvAki40b0","fSJJWrzqf3M","vooV9bIqMjY","6ZdAOQZKm9g","c9blw2sjsk8","ygb6QTpfvtg","0T3Tb-2O2nE","6ZorEdcbMIg","JGsvTjC5vUk","CTvBVNSCZko","NAHX0_jZOvw","trojZcP3Wnk","jmi5gM7c8d4","RxLtoBqupLY","Yhpr9W5c-5A","fhyoXKYnkLs","rD8PjUklLDg","qqfKw6Ynq7s","74DUgJZPa98","MUvgudrfIjc","pKWn-HJwKeI","SUPpXR7ciFg","OpCGDKfWIy8","1AGBP5Xbzvo","l5zEnuqjBjA","N-u4LYBxWhk"];
 t(ep.id==="3A509tCcfCw"&&[eh,dayh,epi].every(h=>h.includes(embed)&&h.includes(esc(ep.title))&&ep.chapters.every(c=>h.includes(esc(c.title)))&&(h.match(/class="ep-short empty"/g)||[]).length===2&&posted.length===3&&posted.every(s=>h.includes('src="https://www.youtube.com/embed/'+s.id+'"')&&h.includes(esc(s.title)))&&h.includes("https://discord.gg/HqXPUEd5JQ")&&h.includes("https://ko-fi.com/pioslostsheep")),"Episode 169 embed, chapters, three published Shorts, two empty slots, and funnel links on the episode page, episodes index, and Nov 7");
 t(lead&&publicIds.every(id=>epi.includes('src="https://www.youtube.com/embed/'+id+'"')&&epi.includes("https://i.ytimg.com/vi/"+id+"/maxresdefault.jpg"))&&epi.includes('src="https://www.youtube.com/embed/7AnqV1MgeO8"')&&epi.includes('src="https://www.youtube.com/embed/pjvtSE8-Iug"')&&epi.includes('src="https://www.youtube.com/embed/AOYFBQGEt9M"')&&epi.includes('src="https://www.youtube.com/embed/3fCHsFHmiLU"')&&epi.includes('src="https://www.youtube.com/embed/OJFzHb876p8"')&&epi.includes('src="https://www.youtube.com/embed/x3WZ1ZNiznI"')&&epi.includes('src="https://www.youtube.com/embed/oYKeWphf82E"')&&epi.includes('src="https://www.youtube.com/embed/fHFJ5EjrvJg"')&&epi.includes('src="https://www.youtube.com/embed/dr6vSjk_Rps"')&&epi.includes('src="https://www.youtube.com/embed/eYHiU328FbM"')&&epi.includes('src="https://www.youtube.com/embed/MIdKaJNkLzs"')&&epi.includes('src="https://www.youtube.com/embed/_OQbW62-sTs"')&&epi.includes('src="https://www.youtube.com/embed/3zE3FzFlzcw"')&&epi.includes('src="https://www.youtube.com/embed/G0FlBnw5XAo"')&&epi.includes('src="https://www.youtube.com/embed/RtXWmZ_kSd0"')&&epi.includes('src="https://www.youtube.com/embed/Osh-ENJux58"')&&epi.includes('src="https://www.youtube.com/embed/xfUAxV5sAGk"')&&epi.includes('src="https://www.youtube.com/embed/vVQS8XnCu7A"')&&epi.includes('src="https://www.youtube.com/embed/mBpSSS-xz8c"')&&epi.includes('src="https://www.youtube.com/embed/m9rS-NXYkAg"')&&epi.includes('src="https://www.youtube.com/embed/XDXNAvXL0EY"')&&epi.includes('src="https://www.youtube.com/embed/9fwsFL6Wwzw"')&&epi.includes('src="https://www.youtube.com/embed/N8g7-i_hmco"')&&!/YPwcxHxwCp4|mk4Hb3g5Ur0|0J3rU0lzauk|KpeqMWKBH0E|Cihf8lrISsQ|qXYSmiPyVqI|z7rK6IYxrsY|ZYYs0Gcw2z4|c3PpAuzkRmM|3lNo7dL2tzw|GKKqO-IESWg|eG8U8Kvt5uA|AvGUbZi3NLQ|BLBkLZnWvZc|ckc2oB6wBYk|oxHO77WL28g|Z8mblDtcxhc|3-mtuZS4pXA|84VmotIK0vM|LFegO6b56mc|EWHY5xdogQc|jxL3k9R4c9s|IJVX8HSZwOk/.test(epi),"episodes index embeds each current public upload and its current thumbnail, and skips private, scheduled, unlisted, and duplicate ids");
 t(home.includes(leadEmbed)&&home.includes(esc(lead.title))&&home.includes("https://i.ytimg.com/vi/7AnqV1MgeO8/maxresdefault.jpg")&&(!lead.duration||home.includes(lead.duration))&&newest.length===6&&newest.every(s=>home.includes('src="https://www.youtube.com/embed/'+s.id+'"')&&home.includes(esc(s.title))&&home.includes(esc(s.summary))&&home.includes(s.duration))&&home.includes("Newest Shorts on the channel.")&&(home.match(/class="ep-short empty"/g)||[]).length===0&&home.includes('href="day/'+ny+'/"')&&home.includes("https://discord.gg/HqXPUEd5JQ")&&home.includes("Tithe Your Shekels: https://ko-fi.com/pioslostsheep")&&!/\bdonate\b/i.test(home)&&!/\btip\b/i.test(home),"home embeds the newest long upload with its thumbnail and the six newest Shorts, links today's page, and keeps tithing shekels");
 t(!/original live|unlisted source/i.test(eh+home+dayh)&&fs.existsSync(path.join(__dirname,"images/episodes/3A509tCcfCw.jpg")),"episode pages stay on the public upload; approved thumbnail is on disk");
}
// First Major Intention (Nathan, Dec 10 2026, 6:56 PM ET): "let's add as our major intent on our prayers for me to stop begging and trust God. I need this remembered and prioritized".
// -> new FIRST major intention, emphasized, above the spouse "Main Intention" box, above every "Especially:" spouse line, and above the St. Dwynwen novena's own spouse intention. Day pages from 2026-12-10 on; past pages none.
{const FM=fs.existsSync(path.join(__dirname,"data/first_major_intention.json"))?require("./data/first_major_intention.json"):null,ff=(FM&&FM.fromDate)||"2026-12-10";
 t(FM&&/stop begging and grasping/.test(FM.text)&&/trust God completely/.test(FM.text)&&/^First and above all/.test(FM.text)&&!/Genevieve|Genny|Jenny|Nathan|Gen\b/i.test(JSON.stringify(FM.text)),"first major intention data: stop begging + trust God completely; generic, no private names");
 for(const d of fs.readdirSync(path.join(__dirname,"day")).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x))){const h=fs.readFileSync(path.join(__dirname,"day",d,"index.html"),"utf8");
  const fm=[...h.matchAll(/data-first-major="1"/g)].map(m=>m.index),sp=[...h.matchAll(/data-spouse-especially="1"/g)].map(m=>m.index);
  const top=h.indexOf('class="first-major-top"'),mi=h.indexOf('id="main-intention"');
  const dw=h.indexOf('id="dwynwen-novena"'),dwInt=dw<0?-1:h.indexOf('<p class="lu-intent"><span class="lu-chip">Intention</span>',dw);
  const dwFm=dw<0?-1:h.indexOf('data-first-major="1"',dw);
  if(d>=ff){
   // every spouse "Especially:" line has a first-major line directly before it
   const paired=sp.every(p=>{const prev=fm.filter(x=>x<p).pop();return prev!==undefined&&p-prev<(d>="2026-12-20"?3000:1500)&&!sp.some(q=>q>prev&&q<p);});
   const dwOk=dw<0||(dwFm>dw&&dwFm<dwInt);
   t(top>=0&&mi>top&&paired&&fm.length===sp.length+(d>="2026-12-27"?1:2)&&dwOk&&h.includes(esc(FM.text)),`${d} First Major Intention (stop begging, trust God) emphasized above the Main Intention box, above all ${sp.length} "Especially:" spouse lines, and above the St. Dwynwen spouse intention`);
  } else t(fm.length===0&&top<0,`${d} no First Major Intention (before ${ff})`);}}
// Begging rewrites (Nathan, Dec 10 2026 8:38 PM ET: "Apply all 5 rewrites"): day pages Dec 10 on, and the data that builds future pages, carry the 5 thanksgiving rewrites; traditional prayers untouched; past pages Dec 8-9 unchanged.
{const I=require("./data/intentions.json"),MI=require("./data/marriage_intentions.json"),DW=require("./data/dwynwen_novena.json");
 const MERGED="Thank You, Jesus, that You are already with us in our suffering, our pain, and our loneliness, and that You are turning them into joy. We trust You with all of it.";
 const HAPPY="Thank You, Jesus, for the joy You give us today, and for the vocation You are already preparing for us.";
 const M4="Thank You, Jesus, that the right relationships You intend will come to pass in Your time, and that You Yourself will show us the special someone You have chosen.";
 const FOCUS="We thank You, Jesus, that You are already leading all who are still looking for their special someone to the right person, in Your perfect time.";
 const THANKS="we thank You, Jesus, that You are already leading all who are still looking for their special someone to the right person, in Your perfect time";
 t(I.items.includes(MERGED)&&I.items.includes(HAPPY)&&!I.items.some(x=>/for an end to (suffering|pain|the feeling of loneliness)/.test(x)||/not just content but happy/.test(x)),"rewrites data: Prayer of Intentions has the merged thanksgiving line and the joy/vocation thanksgiving line");
 t(MI.items.includes(M4)&&!MI.items.some(x=>/never to fail to recognize/.test(x)),"rewrites data: marriage block item 4 is the thanksgiving rewrite");
 t(DW.days[2].focus===FOCUS&&!/swiftly/.test(DW.prayer.join(" ")),"rewrites data: St. Dwynwen Day 3 focus is the thanksgiving rewrite; Dwynwen prayer has no 'swiftly'");
 for(const d of fs.readdirSync(path.join(__dirname,"day")).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x))){const h=fs.readFileSync(path.join(__dirname,"day",d,"index.html"),"utf8");
  if(d>="2026-12-10"){const fm=(h.match(/data-first-major="1"/g)||[]).length;
   const scripture=h.slice(h.indexOf('id="scripture"'), h.indexOf('id="more-info"')>0?h.indexOf('id="more-info"'):h.indexOf('id="pray"'));
   const aside=h.replace(scripture,""); // Job 6 (and other chapters) use "swiftly" in the CPDV text; the ban is on the intention copy
   const okR=!/swiftly/.test(aside)&&h.includes(esc(MERGED))&&h.includes(esc(HAPPY))&&h.includes(esc(M4))&&!/for an end to (suffering|pain|the feeling of loneliness)/.test(aside)&&!/not just content but happy/.test(aside)&&!/never to fail to recognize/.test(aside)&&h.includes(esc(THANKS))&&fm===(d>="2026-12-27"?6:12)&&(d!=="2026-12-10"||h.includes("<b>Today:</b> "+esc(FOCUS)));
   t(okR,`${d} begging rewrites applied (no "swiftly"; merged suffering/pain/loneliness, joy/vocation, marriage item 4${d==="2026-12-10"?"; Dwynwen Today focus":""}) and First Major Intention present`);}
  else if(d>="2026-12-08")t(/swiftly/.test(h)&&!h.includes(esc(MERGED)),`${d} past page keeps earlier wording (untouched)`);}}
// Channel and careers intentions (Nathan, Dec 19 2026): two permanent general Prayer of Intentions lines. Existing items, including the combined work/channel/career line, the marriage/spouse intentions, and the spiritual-trauma/discernment intentions, stay unchanged. Day pages from today on; past pages untouched.
{const I=require("./data/intentions.json");
 const CHANNEL="For the success and growth of this channel, that God would bless, grow, and sustain Pio's Lost Sheep, make it fruitful, and use it to reach and serve every viewer faithfully.";
 const CAREERS="For all of our guests' and viewers' careers, for good work, open doors, discernment, stability, and God's blessing over the livelihoods and careers of every guest and viewer.";
 const KEEP=["For all of us lost sheep, that our work and creative callings, including this channel, may bear fruit, and that each of us may find a fulfilling, steady career.","For all of us, for discernment and freedom from all spiritual deception, that God in grace and mercy make the truth abundantly clear.","For discernment for all who have had bizarre or spiritual experiences, that they may know with truth and clarity whether it truly was Jesus who spoke to them, a demon, or a trick of their own mind — and if it truly was Him, what it meant."];
 t(I.items.includes(CHANNEL)&&I.items.includes(CAREERS)&&KEEP.every(x=>I.items.includes(x))&&I.items.indexOf(CHANNEL)===I.items.indexOf(KEEP[0])+1&&I.items.indexOf(CAREERS)===I.items.indexOf(CHANNEL)+1&&!/Genevieve|Genny|Jenny|Nathan/i.test(CHANNEL+CAREERS),"channel and careers intentions: two general, nameless Prayer of Intentions lines; existing channel/career and discernment lines unchanged");
 const FROM="2026-12-18";
 for(const d of fs.readdirSync(path.join(__dirname,"day")).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x))){const h=fs.readFileSync(path.join(__dirname,"day",d,"index.html"),"utf8");
  if(d>=FROM)t(h.includes(esc(CHANNEL))&&h.includes(esc(CAREERS))&&KEEP.every(x=>h.includes(esc(x))),`${d} Prayer of Intentions includes the channel and careers lines, and keeps the existing channel/career and discernment lines`);
  else t(!h.includes(esc(CHANNEL))&&!h.includes(esc(CAREERS)),`${d} past page keeps earlier Prayer of Intentions (untouched)`);}}
// Permanent general major intention (Dec 21 2026): freedom from all forms of sexual sin, and healing of the wounds that cause or produce it. General, nameless, no private details. Day pages from 2026-12-20 on; past pages untouched.
{const I=require("./data/intentions.json"),K=require("./data/undoer_knots.json"),PM=fs.existsSync(path.join(__dirname,"data/purity_major_intention.json"))?require("./data/purity_major_intention.json"):null;
 const LINE="For all who struggle with sexual sin, for freedom from all forms of it, and for the healing of the wounds that cause or produce it.";
 const KNOT="For all who struggle with sexual sin, that Mary, Undoer of Knots, may place these wounds in the hands of her Son, and that He may give freedom from all forms of it and healing of the wounds that cause or produce it.";
 const KEEP=["For all of us: for healing, patience, fortitude, humility, and purity.","For all of us who are suffering, struggling with addiction, despairing, or in need of hope — that we may grow in freedom and purity of heart.","For all who carry the knots of spiritual trauma, that Mary, Undoer of Knots, may place these wounds in the hands of her Son, and that He may give healing, peace, and freedom."];
 const FROM=(PM&&PM.fromDate)||"2026-12-20";
 t(PM&&PM.text===LINE&&PM.label==="Major Intention"&&I.items.includes(LINE)&&K.intentions.includes(KNOT)&&KEEP.every(x=>I.items.includes(x)||K.intentions.includes(x))&&I.items.indexOf(LINE)===I.items.indexOf(KEEP[1])+1&&K.intentions.indexOf(KNOT)===K.intentions.indexOf(KEEP[2])+1&&!/Genevieve|Genny|Jenny|Nathan|porn|lust|masturbat/i.test(LINE+KNOT+JSON.stringify(PM)),"purity major intention data: general, nameless line for all who struggle; existing purity and spiritual-trauma lines unchanged");
 for(const d of fs.readdirSync(path.join(__dirname,"day")).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x))){const h=fs.readFileSync(path.join(__dirname,"day",d,"index.html"),"utf8");
  const marks=[...h.matchAll(/data-major-intention="purity"/g)].map(m=>m.index),fm=[...h.matchAll(/data-first-major="1"/g)].map(m=>m.index),sp=[...h.matchAll(/data-spouse-especially="1"/g)].map(m=>m.index);
  const top=h.indexOf('class="purity-major-top"'),fmTop=h.indexOf('class="first-major-top"'),mi=h.indexOf('id="main-intention"');
  const dw=h.indexOf('id="dwynwen-novena"'),dwInt=dw<0?-1:h.indexOf('<p class="lu-intent"><span class="lu-chip">Intention</span>',dw);
  const dwPm=dw<0?-1:h.indexOf('data-major-intention="purity"',dw);
  if(d>=FROM){
   const paired=sp.every(p=>{const prev=marks.filter(x=>x<p).pop();return prev!==undefined&&p-prev<2500&&!sp.some(q=>q>prev&&q<p);});
   const afterFirst=marks.every(p=>{const prev=fm.filter(x=>x<p).pop();return prev!==undefined&&p-prev<2000;});
   const dwOk=dw<0||(dwPm>dw&&dwPm<dwInt);
   t(h.includes(esc(LINE))&&h.includes(esc(KNOT))&&KEEP.every(x=>h.includes(esc(x)))&&top>=0&&fmTop>=0&&fmTop<top&&mi>top&&paired&&afterFirst&&marks.length===sp.length+(d>="2026-12-27"?1:2)&&dwOk&&h.includes(esc(PM.text)),`${d} purity major intention on the Prayer of Intentions, Undoer of Knots intentions, top of the Rosary, every Especially line${d>="2026-12-27"?"":", and the St. Dwynwen novena"}`);
  } else t(!h.includes(esc(LINE))&&!h.includes(esc(KNOT))&&marks.length===0&&top<0,`${d} past page keeps earlier intentions (untouched)`);}}
// Second permanent general major intention (Dec 21 2026): for all who wonder whether they have heard the voice of God. General, nameless, no private details. Day pages from 2026-12-20 on; past pages untouched.
{const I=require("./data/intentions.json"),K=require("./data/undoer_knots.json"),VM=fs.existsSync(path.join(__dirname,"data/voice_major_intention.json"))?require("./data/voice_major_intention.json"):null;
 const LINE="For all who wonder whether they have heard the voice of God, for true clarity, discernment, truth, and peace to ring forth, and that all confusion and the devil's lies may be cast out.";
 const PURITY="For all who struggle with sexual sin, for freedom from all forms of it, and for the healing of the wounds that cause or produce it.";
 const KEEP=["For all of us, for discernment and freedom from all spiritual deception, that God in grace and mercy make the truth abundantly clear.","For discernment for all who have had bizarre or spiritual experiences, that they may know with truth and clarity whether it truly was Jesus who spoke to them, a demon, or a trick of their own mind — and if it truly was Him, what it meant."];
 const FROM=(VM&&VM.fromDate)||"2026-12-20";
 t(VM&&VM.text===LINE&&VM.label==="Major Intention"&&I.items.includes(LINE)&&K.intentions.includes(LINE)&&KEEP.every(x=>I.items.includes(x))&&I.items.indexOf(LINE)===I.items.indexOf(PURITY)+1&&K.intentions.indexOf(LINE)===K.intentions.indexOf("For all who struggle with sexual sin, that Mary, Undoer of Knots, may place these wounds in the hands of her Son, and that He may give freedom from all forms of it and healing of the wounds that cause or produce it.")+1&&!/Genevieve|Genny|Jenny|Nathan/i.test(LINE+JSON.stringify(VM)),"voice major intention data: general, nameless line for all who wonder; existing discernment lines unchanged");
 for(const d of fs.readdirSync(path.join(__dirname,"day")).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x))){const h=fs.readFileSync(path.join(__dirname,"day",d,"index.html"),"utf8");
  const marks=[...h.matchAll(/data-major-intention="voice"/g)].map(m=>m.index),pm=[...h.matchAll(/data-major-intention="purity"/g)].map(m=>m.index),sp=[...h.matchAll(/data-spouse-especially="1"/g)].map(m=>m.index);
  const top=h.indexOf('class="voice-major-top"'),pmTop=h.indexOf('class="purity-major-top"'),mi=h.indexOf('id="main-intention"');
  const dw=h.indexOf('id="dwynwen-novena"'),dwInt=dw<0?-1:h.indexOf('<p class="lu-intent"><span class="lu-chip">Intention</span>',dw);
  const dwVm=dw<0?-1:h.indexOf('data-major-intention="voice"',dw);
  if(d>=FROM){
   const paired=sp.every(p=>{const prev=marks.filter(x=>x<p).pop();return prev!==undefined&&p-prev<1500&&!sp.some(q=>q>prev&&q<p);});
   const afterPurity=marks.every(p=>{const prev=pm.filter(x=>x<p).pop();return prev!==undefined&&p-prev<2000;});
   const dwOk=dw<0||(dwVm>dw&&dwVm<dwInt);
   t(h.includes(esc(LINE))&&KEEP.every(x=>h.includes(esc(x)))&&top>=0&&pmTop>=0&&pmTop<top&&mi>top&&paired&&afterPurity&&marks.length===sp.length+(d>="2026-12-27"?1:2)&&dwOk&&h.includes(esc(VM.text)),`${d} voice major intention on the Prayer of Intentions, Undoer of Knots intentions, top of the Rosary, every Especially line${d>="2026-12-27"?"":", and the St. Dwynwen novena"}`);
  } else t(!h.includes(esc(LINE))&&marks.length===0&&top<0,`${d} past page keeps earlier intentions without the voice major intention`);}}
// Ready / provider intention (Nathan, live, Dec 31 2026 1:21 AM ET): one permanent general Prayer of Intentions line, also carried in the family intentions block. Existing items stay. Day pages from 2026-12-31 on; past pages untouched.
{const I=require("./data/intentions.json");
 const CAREERS="For all of our guests' and viewers' careers, for good work, open doors, discernment, stability, and God's blessing over the livelihoods and careers of every guest and viewer.";
 const READY="For all of us, that we may be ready, and that we may become providers for the right person, the one God intends.";
 const VOC="For all our vocations — to the priesthood, religious life, or marriage — and for the safety and holiness of our future spouses and families.";
 const KEEP=I.items.filter(x=>x!==READY);
 t(I.items.includes(READY)&&I.items.indexOf(READY)===I.items.indexOf(CAREERS)+1&&I.items.indexOf(VOC)===I.items.indexOf(READY)+1&&KEEP.length===I.items.length-1&&KEEP.every(x=>I.items.includes(x))&&!/Genevieve|Genny|Jenny|Nathan/i.test(READY),"ready/provider intention: one general, nameless Prayer of Intentions line after the careers intentions; existing items unchanged");
 t(/FAMILY_FOCUS[\s\S]*career guidance[\s\S]*become providers for the right person, the one God intends/.test(fs.readFileSync(path.join(__dirname,"build_pages.js"),"utf8")),"family intentions block carries the ready/provider line near the career-guidance item");
 const FROM="2026-12-31";
 for(const d of fs.readdirSync(path.join(__dirname,"day")).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x))){const h=fs.readFileSync(path.join(__dirname,"day",d,"index.html"),"utf8");
  if(d>=FROM){const ib=h.indexOf('id="intentions"'),fb=h.indexOf('id="family-focus"');
   t(ib>=0&&h.includes(esc(READY))&&h.includes(esc(CAREERS))&&h.includes(esc(VOC))&&(fb<0||h.slice(fb,h.indexOf("</div>",fb)).includes(esc(READY))),`${d} Prayer of Intentions and family block include the ready/provider line, and keep the careers and vocation lines`);}
  else if(d<L.todayNY())t(!h.includes(esc(READY)),`${d} past page keeps earlier Prayer of Intentions (untouched)`);}}
// Dec 31 2026: equal, general Undoer of Knots intentions for work, study, and learning.
{const K=require('./data/undoer_knots.json');
 const W="For all who carry anxiety about work, study, and learning, that Mary, Undoer of Knots, may undo those knots, and that peace, patience, and trust may take their place.";
 t(K.workStudyIntention===W&&K.intentions.filter(x=>x===W).length===1&&K.intentions[K.intentions.indexOf(W)-1].startsWith("For all whose relationships have been broken"),"Undoer of Knots: general work, study, and learning intention beside broken relationships");
 for(const d of fs.readdirSync(path.join(__dirname,'day')).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x)&&x>=K.expandedIntentionsFrom)){
  const h=fs.readFileSync(path.join(__dirname,'day',d,'index.html'),'utf8');
  const main=x=>'<p class="lu-intent"><span class="lu-chip">Intention</span> <i>'+esc(x)+'</i></p>';
  t(h.includes(main(K.intention)+main(W))&&h.includes(esc(K.intentionNote))&&(h.includes('<li>'+esc(W)+'</li>')||h.includes('<li class="knot-today"><span class="lu-chip">Today</span> '+esc(W)+'</li>')),d+' Undoer of Knots presents both intentions equally');
  t([...K.saintsIntercessions,...K.prayerPageSaints.surrender,...K.prayerPageSaints.scripture,...K.prayerPageSaints.night].every(x=>h.includes(esc(x))),d+' additional St. Joan of Arc and St. Pio of Pietrelcina intercessions');
 }
 for(const [f,key] of [['index.html','home'],['hours/index.html','hours'],['readings/index.html','readings']]){
  const h=fs.readFileSync(path.join(__dirname,f),'utf8');
  t(K.prayerPageSaints[key].every(x=>h.includes(esc(x))),f+' additional saint intercessions');
 }
}
// Dec 27 2026 (Nathan, 9:07-9:08 PM ET): family-centered intentions with Jesus and the woman at the well (John 4), on day pages from 2026-12-27 on.
{for(const d of fs.readdirSync(path.join(__dirname,"day")).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x))){const h=fs.readFileSync(path.join(__dirname,"day",d,"index.html"),"utf8"),f=h.indexOf('id="family-focus"');
  if(d>="2026-12-27")t(f>h.indexOf('id="marriage-intentions"')&&f<h.indexOf('id="knots-intentions"')&&["John 4:13","woman at the well","set free by God","new healthy marriages","utterly impossible, or even a bad idea","against the evils of divorce","as God wills and as God wants","love may reign supreme","career guidance","support our families","sexual sin","heard the voice of God"].every(x=>h.includes(x))&&!/Genevieve|Genny|Jenny|Nathan/i.test(h.slice(f,h.indexOf("</div>",f))),`${d} family focus intentions with John 4 woman at the well, marriages, divorce healing, career guidance; general, no names`);
  else t(f<0&&!h.includes('data-decade-saint='),`${d} past page keeps earlier layout (untouched)`);}}
console.log("NY today:",L.todayNY());process.exit(ok?0:1);
