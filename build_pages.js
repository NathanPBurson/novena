// Pio's Lost Sheep static page generator. Usage: node build_pages.js [--from YYYY-MM-DD] [--days 7]
// Builds /day/YYYY-MM-DD/index.html for today (America/New_York) through +7 days, the home page (/index.html)
// and /day/index.html. Idempotent: pages are fully rewritten each run; older day pages are kept.
const fs=require("fs"),path=require("path"),L=require("./js/logic.js");
const R=__dirname,J=f=>JSON.parse(fs.readFileSync(path.join(R,f)));
const site=J("data/site.json"),C=J("data/content.json"),SC=J("data/scenes.json").scenes,ART=J("data/art_meta.json"),CR=J("data/art_credits.json"),NT=J("data/novena_traditional.json");
const a=process.argv.slice(2),arg=(k,d)=>{const i=a.indexOf(k);return i>=0?a[i+1]:d};
const from=arg("--from",L.todayNY()),ahead=+arg("--days",7);
const GV=(()=>{try{return require("child_process").execSync("git rev-parse --short HEAD",{cwd:R}).toString().trim()}catch(e){return "dev"}})(); // commit short hash for cache busting
const VA_=require("crypto").createHash("sha1").update(["css/lu.css","css/style.css","js/logic.js","js/app.js","js/compline.js"].map(f=>fs.readFileSync(path.join(R,f))).join("")).digest("hex").slice(0,10),VA=GV; // asset cache-bust = commit hash
const byId={};C.books.forEach(b=>byId[b.id]=b);
const MN={joyful:"Joyful",sorrowful:"Sorrowful",glorious:"Glorious",luminous:"Luminous"};
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt=d=>{const[y,m,dd]=d.split("-");return["January","February","March","April","May","June","July","August","September","October","November","December"][m-1]+" "+(+dd)+", "+y};
const wk=d=>["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][new Date(d+"T12:00:00Z").getUTCDay()];
const intention=()=>(site.intention||"").trim()||"the favor I place in your hands"; // used verbatim
const INT=fs.existsSync(path.join(R,"data/intentions.json"))?J("data/intentions.json"):null,SA=fs.existsSync(path.join(R,"data/saints.json"))?J("data/saints.json"):null;
const intentionsBox=(date="")=>INT?`<div class="lu-prayer" id="intentions"><h4>${esc(INT.title)}</h4><p>${esc(INT.opening)}</p><ul>${INT.items.map(x=>"<li>"+esc(x)+"</li>").join("")}</ul><p>${esc(INT.closing)}</p>${spouseEmphasis(date)}</div>`:"";
const closingPrayers=d=>{if(!SA)return "";const s=SA.days[d];return `<div class="closing-prayers" id="closing-prayers"><h3 class="lu-step" data-step="closing-prayers">Closing Prayers</h3>`+pr("St. Michael the Archangel",SA.michael)+pr("St. Padre Pio",SA.pio)+pr("St. Joan of Arc",SA.joan)+(s?`<div class="lu-prayer" data-saint="${esc(s.saint)}"><h4>${esc(s.saint)}</h4><p class="lu-muted saint-why">${esc(s.why)}</p><p>${esc(s.prayer)}</p></div>`:"")+purityBox()+`</div>`};
const PURITY="Guardian of virgins, and holy father Joseph, to whose faithful custody Christ Jesus, Innocence itself, and Mary, Virgin of virgins, were committed; I pray and beseech thee, by these dear pledges, Jesus and Mary, that, being preserved from all uncleanness, I may with spotless mind, pure heart, and chaste body, ever serve Jesus and Mary most chastely all the days of my life. Amen.";
const purityBox=()=>`<div class="lu-prayer" id="purity-prayer"><h4>Prayer for Purity (to St. Joseph)</h4><p>${esc(PURITY)}</p><p class="lu-muted purity-source">Source: Traditional; Raccolta (&ldquo;Virginum custos&rdquo;)</p></div>`;
const CMP=require("./js/compline.js"),CD=J("data/compline.json");
const complineBox=d=>`<div class="lu-prayer" id="night-prayer"><h4>Night Prayer (Compline)</h4><details class="cmp" open><summary>Full text &middot; public-domain Douay/CPDV</summary>${CMP.html(CD,"cmp-box")}</details><p><a class="lu-btn blue" data-compline="${d}" href="https://universalis.com/USA/${d.replace(/-/g,"")}/compline.htm" rel="noopener">Official modern text for this day on Universalis &rarr;</a></p><p class="lu-muted">The modern Liturgy of the Hours text is provided by <a href="https://universalis.com/" rel="noopener">Universalis</a>; this site only links to it.</p></div>`;
const LIT=fs.existsSync(path.join(R,"data/liturgy.json"))?J("data/liturgy.json"):{};
const liturgyBox=d=>{const x=LIT[d];if(!x)return "";return '<div class="lu-note" id="liturgy"><h4>'+esc(x.name)+'</h4><p class="lu-muted">'+esc(x.note)+'</p><ul>'+x.readings.map(r=>'<li><b>'+esc(r.label)+':</b> '+esc(r.ref)+'</li>').join("")+'</ul><p><a href="'+esc(x.url)+'" rel="noopener">Read the Mass readings on USCCB &rarr;</a></p></div>'};
const pr=(t,x)=>`<div class="lu-prayer"><h4>${esc(t)}</h4><p>${esc(x)}</p></div>`;
const KN=fs.existsSync(path.join(R,"data/undoer_knots.json"))?J("data/undoer_knots.json"):null;
// Dec 31 2026: second, equally presented Undoer of Knots intention. Earlier day pages retain their content.
const knotsFor=d=>{if(!KN||!KN.expandedIntentionsFrom||!d||d>=KN.expandedIntentionsFrom)return KN;const o=KN.beforeExpansion;
 return {...KN,intentionNote:o.intentionNote,intentionsOpening:o.intentionsOpening,intentions:KN.intentions.filter(x=>x!==KN.workStudyIntention),
 shortPrayer:KN.shortPrayer.map((x,i)=>i===1?o.shortPrayer:x),workStudyIntention:null,saintsIntercessions:null}};
const saintsLine=key=>`<p class="saints-intercession" data-saints-intercession="${key}">${KN.prayerPageSaints[key].map(esc).join(" ")}</p>`;
const prs=(t,xs)=>`<div class="lu-prayer"><h4>${esc(t)}</h4>${xs.map(x=>"<p>"+esc(x)+"</p>").join("")}</div>`;
const knotsFocus=d=>{const KN=knotsFor(d);if(!KN||!KN.intentions||!KN.intentions.length)return 0;const k=L.diffDays("2026-10-23",d);return ((k%KN.intentions.length)+KN.intentions.length)%KN.intentions.length};
const knotsIntentionsBox=d=>{const KN=knotsFor(d);if(!KN||!KN.intentions)return "";const focus=knotsFocus(d);
  const items=KN.intentions.map((x,i)=>`<li${i===focus?' class="knot-today"':""}>${i===focus?'<span class="lu-chip">Today</span> ':""}${esc(x)}</li>`).join("");
  return `<div class="lu-prayer" id="knots-intentions"><h4>${esc(KN.intentionsTitle)}</h4><p>${esc(KN.intentionsOpening)}</p><p class="lu-muted">${esc(KN.focusNote)}</p><ul>${items}</ul>`+spouseEmphasis(d)+
    `${KN.saintsIntercessions?KN.saintsIntercessions.map(x=>'<p class="saints-intercession" data-saints-intercession="knots">'+esc(x)+'</p>').join(''):''}<h4>${esc(KN.shortPrayerTitle)}</h4>${[].concat(KN.shortPrayer).map(x=>"<p>"+esc(x)+"</p>").join("")}`+(KN.shortPrayerNote?`<p class="lu-muted">${esc(KN.shortPrayerNote)}</p>`:"")+`</div>`};
const knotsBox=T=>{const KN=knotsFor(T.date),n=T.knotsDay;if(!KN||!n)return "";return `<section class="lu-panel" id="undoer-knots"><div class="lu-tabhead">${esc(KN.title)} &middot; Day ${n} of 9</div>`+
  `<p class="lu-intent"><span class="lu-chip">Intention</span> <i>${esc(KN.intention)}</i></p>${KN.workStudyIntention?'<p class="lu-intent"><span class="lu-chip">Intention</span> <i>'+esc(KN.workStudyIntention)+'</i></p>':''}<p class="lu-muted">${esc(KN.intentionNote)}</p>`+
  pr("Begin: Sign of the Cross",KN.sign)+pr("Act of Contrition",KN.contrition)+`<p class="lu-muted">${esc(KN.rosaryNote)}</p>`+
  prs("Meditation for Day "+n,KN.days[n-1])+prs(KN.closingTitle,KN.closing)+pr("End: Sign of the Cross",KN.sign)+`</section>`};
// Nathan (live, Dec 9 2026 ~1:40 AM ET): "shouldn't those prayers be before our first three mysteries, then after our third mystery and then after a fifth"
// -> Mary, Undoer of Knots novena, split by its own steps (data/undoer_knots.json "steps"): Sign of the Cross + Act of Contrition before Decade 1;
//    meditation for the day after Decade 3; closing Prayer to Mary, Undoer of Knots after Decade 5. Same text, moved only. Current + future day pages (>= 2026-12-08).
const KNOTS_INTERLEAVE_FROM="2026-12-08";
const knotsParts=T=>{const KN=knotsFor(T.date),n=T.knotsDay;if(!KN||!n)return null;
  const head=`<div class="lu-tabhead">${esc(KN.title)} &middot; Day ${n} of 9</div>`+`<p class="lu-intent"><span class="lu-chip">Intention</span> <i>${esc(KN.intention)}</i></p>${KN.workStudyIntention?'<p class="lu-intent"><span class="lu-chip">Intention</span> <i>'+esc(KN.workStudyIntention)+'</i></p>':''}<p class="lu-muted">${esc(KN.intentionNote)}</p>`+spouseEmphasis(T.date);
  return {
    open:`<div class="lu-note knots-part" id="undoer-knots" data-knots-part="before-decade-1">`+head+pr("Begin: Sign of the Cross",KN.sign)+pr("Act of Contrition",KN.contrition)+`<p class="lu-muted">${esc(KN.rosaryNote)}</p></div>`,
    mid:`<div class="lu-note knots-part" data-knots-part="after-decade-3">`+prs("Meditation for Day "+n,KN.days[n-1])+`</div>`,
    close:`<div class="lu-note knots-part" data-knots-part="after-decade-5">`+prs(KN.closingTitle,KN.closing)+pr("End: Sign of the Cross",KN.sign)+`</div>`};
};
const SN=fs.existsSync(path.join(R,"data/saints_novena.json"))?J("data/saints_novena.json"):null;
const saintsNovenaBox=T=>{const n=T.saintsNovenaDay;if(!SN||!n)return "";const day=SN.days[n-1],P=C.prayers;
  let h=`<section class="lu-panel" id="saints-novena"><div class="lu-tabhead">${esc(SN.title)} &middot; Day ${n} of 9 &middot; ${esc(fmt(T.date))}</div>`+
    `<p class="lu-muted">${esc(SN.intro)}</p><p class="lu-muted"><b>Today:</b> ${esc(day.focus)}</p>`+(SN.intentionNote?`<p class="lu-muted">${esc(SN.intentionNote)}</p>`:"")+spouseEmphasis(T.date)+
    pr("Begin: Sign of the Cross",P.sign);
  SN.novenas.forEach(nv=>{
    h+=`<h3 class="lu-step" data-saint-novena="${esc(nv.id)}">${esc(nv.title)}</h3>`+
      `<p class="lu-intent"><span class="lu-chip">Intention</span> <i>${esc(nv.intention)}</i></p>`+spouseEmphasis(T.date)+
      prs(nv.openingTitle,nv.opening)+(nv.source?`<p class="lu-muted">${esc(nv.source)}</p>`:"")+
      pr("Our Father",P.ourFather)+pr("Hail Mary",P.hailMary)+pr("Glory Be",P.glory);
  });
  h+=pr("End: Sign of the Cross",P.sign)+`</section>`;
  return h};
// Nathan (live, Dec 9 2026 ~1:41 AM ET): "going forward add a novena to saint dwynwen as well ..." -> continual 9-day novena, Day 1 = 2026-12-08, own panel after the saints novena; day pages from 2026-12-08 on only.
// Nathan (live, Dec 9 2026 ~1:46-1:47 AM ET): the overarching intention of everything on the page: headline = the spouse intention; careers = short secondary line. Text lives in data/dwynwen_novena.json (intention, intentionSecondary). Day pages from 2026-12-08 on only.
// Nathan (live, Dec 9 2026 2:04 AM ET): "the intention i mentioned to put emphasis on include that in all sections mentioning intentions".
// -> after each intention block on day pages from 2026-12-08 on: bold "Especially: <spouse intention>", then careers as a small muted line. Existing intention text and all prayer wording unchanged.
const SPOUSE_ESPECIALLY="Especially: that we may never be separated from the one God intends as our spouse; that every challenge may be overcome; and we thank You, Jesus, that You are already leading all who are still looking for their special someone to the right person, in Your perfect time.";
const spouseEmphasis=(date,cls="")=>date<MAIN_INTENTION_FROM?"":firstMajorLine(date)+purityMajorLine(date)+voiceMajorLine(date)+`<p class="spouse-especially${cls}" data-spouse-especially="1"><b>${esc(SPOUSE_ESPECIALLY)}</b></p>`+(DW&&DW.intentionSecondary?`<p class="lu-muted spouse-careers">${esc(DW.intentionSecondary)}</p>`:"");
const MAIN_INTENTION_FROM="2026-12-08";
const mainIntentionBox=date=>(!DW||date<MAIN_INTENTION_FROM)?"":`${firstMajorTop(date)}${purityMajorTop(date)}${voiceMajorTop(date)}<div class="lu-note main-intention" id="main-intention"><p class="lu-muted" style="margin:0 0 4px"><span class="lu-chip">Main Intention</span></p><p class="lu-intent" style="font-size:21px;line-height:1.35"><b>${esc(DW.intention)}</b></p>`+(DW.intentionSecondary?`<p class="lu-muted" style="margin-top:4px">${esc(DW.intentionSecondary)}</p>`:"")+`</div>`;
const DW=fs.existsSync(path.join(R,"data/dwynwen_novena.json"))?J("data/dwynwen_novena.json"):null;
// Nathan (voice call, Dec 10 2026 ~3:47 AM ET): add a new intention block for holy marriage, the spouses God intends (Genesis 2:18; Matthew 19:6),
// the healing and restoration of all marriages and families, the right relationships God intends, and extra grace for the whole world and all of us.
// Text lives in data/marriage_intentions.json. Own block right after the Prayer of Intentions, followed by the bold "Especially:" spouse line like every intention block. Day pages from the site day 2026-12-09 on only; past pages untouched.
const MI_=fs.existsSync(path.join(R,"data/marriage_intentions.json"))?J("data/marriage_intentions.json"):null;
const marriageIntentionsBox=date=>(!MI_||date<(MI_.fromDate||"2026-12-09"))?"":`<div class="lu-prayer" id="marriage-intentions"><h4>${esc(MI_.title)}</h4><p>${esc(MI_.opening)}</p><ul>${MI_.items.map(x=>"<li>"+esc(x)+"</li>").join("")}</ul>${spouseEmphasis(date)}</div>`;
// Nathan (Dec 10 2026, 6:56 PM ET): "let's add as our major intent on our prayers for me to stop begging and trust God. I need this remembered and prioritized".
// -> new FIRST major intention (text in data/first_major_intention.json), visually emphasized, placed ABOVE the existing spouse "Main Intention" box and ABOVE every bold "Especially:" spouse line (and above the St. Dwynwen novena's own spouse intention). Existing intentions unchanged underneath. Day pages from 2026-12-10 on only; past pages untouched.
const FM_=fs.existsSync(path.join(R,"data/first_major_intention.json"))?J("data/first_major_intention.json"):null;
const FM_FROM=(FM_&&FM_.fromDate)||"2026-12-10";
const firstMajorLine=date=>(!FM_||date<FM_FROM)?"":`<p class="first-major-intention" data-first-major="1" style="margin:10px 0 4px;padding:8px 12px;border-left:5px solid #f6c42b;border-radius:8px;background:rgba(246,196,43,.14);font-size:18px;line-height:1.4"><span class="lu-chip first-major-chip" style="background:#f6c42b;color:#0b1a2e;border-color:#ffe28a">${esc(FM_.label||"First Major Intention")}</span> <b>${esc(FM_.text)}</b></p>`;
const firstMajorTop=date=>(!FM_||date<FM_FROM)?"":`<div class="first-major-top" data-first-major="1" style="margin:12px 0;padding:12px 16px;border-radius:14px;border:3px solid #f6c42b;background:rgba(246,196,43,.16);box-shadow:0 0 14px rgba(246,196,43,.35)"><p style="margin:0 0 4px"><span class="lu-chip first-major-chip" style="background:#f6c42b;color:#0b1a2e;border-color:#ffe28a;font-weight:bold">${esc(FM_.label||"First Major Intention")}</span></p><p class="lu-intent first-major-text" style="font-size:24px;line-height:1.35;margin:4px 0 0"><b>${esc(FM_.text)}</b></p></div>`;
// Permanent general major intention (Dec 21 2026): freedom from all forms of sexual sin, and healing of the wounds that cause or produce it.
// Shown alongside the First Major Intention and the spouse Main Intention: under the First Major box at the top of the Rosary, under every First Major line, and under the St. Dwynwen First Major line. General and nameless. Day pages from 2026-12-20 on only; past pages untouched.
const PM_=fs.existsSync(path.join(R,"data/purity_major_intention.json"))?J("data/purity_major_intention.json"):null;
const PM_FROM=(PM_&&PM_.fromDate)||"2026-12-20";
const purityMajorLine=date=>(!PM_||date<PM_FROM)?"":`<p class="purity-major-intention" data-major-intention="purity" style="margin:10px 0 4px;padding:8px 12px;border-left:5px solid #f6c42b;border-radius:8px;background:rgba(246,196,43,.14);font-size:18px;line-height:1.4"><span class="lu-chip purity-major-chip" style="background:#f6c42b;color:#0b1a2e;border-color:#ffe28a">${esc(PM_.label||"Major Intention")}</span> <b>${esc(PM_.text)}</b></p>`;
const purityMajorTop=date=>(!PM_||date<PM_FROM)?"":`<div class="purity-major-top" data-major-intention="purity" style="margin:12px 0;padding:12px 16px;border-radius:14px;border:3px solid #f6c42b;background:rgba(246,196,43,.16)"><p style="margin:0 0 4px"><span class="lu-chip purity-major-chip" style="background:#f6c42b;color:#0b1a2e;border-color:#ffe28a;font-weight:bold">${esc(PM_.label||"Major Intention")}</span></p><p class="lu-intent purity-major-text" style="font-size:22px;line-height:1.35;margin:4px 0 0"><b>${esc(PM_.text)}</b></p></div>`;
// Second permanent general major intention (Dec 21 2026): for all who wonder whether they have heard the voice of God.
// Shown right alongside the purity major intention: under that box at the top of the Rosary, under every purity major line, and under the St. Dwynwen purity major line. General and nameless. Day pages from 2026-12-20 on only; past pages untouched.
const VM_=fs.existsSync(path.join(R,"data/voice_major_intention.json"))?J("data/voice_major_intention.json"):null;
const VM_FROM=(VM_&&VM_.fromDate)||"2026-12-20";
const voiceMajorLine=date=>(!VM_||date<VM_FROM)?"":`<p class="voice-major-intention" data-major-intention="voice" style="margin:10px 0 4px;padding:8px 12px;border-left:5px solid #f6c42b;border-radius:8px;background:rgba(246,196,43,.14);font-size:18px;line-height:1.4"><span class="lu-chip voice-major-chip" style="background:#f6c42b;color:#0b1a2e;border-color:#ffe28a">${esc(VM_.label||"Major Intention")}</span> <b>${esc(VM_.text)}</b></p>`;
const voiceMajorTop=date=>(!VM_||date<VM_FROM)?"":`<div class="voice-major-top" data-major-intention="voice" style="margin:12px 0;padding:12px 16px;border-radius:14px;border:3px solid #f6c42b;background:rgba(246,196,43,.16)"><p style="margin:0 0 4px"><span class="lu-chip voice-major-chip" style="background:#f6c42b;color:#0b1a2e;border-color:#ffe28a;font-weight:bold">${esc(VM_.label||"Major Intention")}</span></p><p class="lu-intent voice-major-text" style="font-size:22px;line-height:1.35;margin:4px 0 0"><b>${esc(VM_.text)}</b></p></div>`;
const DWYNWEN_FROM="2026-12-08";
const dwynwenDay=date=>{if(!DW)return null;return L.dwynwenDay(date)}; // js/logic.js (includes the Dec 14-16 vacation pause)
const dwynwenBox=(T,date)=>{const n=dwynwenDay(date);if(!DW||!n||date<DWYNWEN_FROM)return "";const day=DW.days[n-1],P=C.prayers;
  return `<section class="lu-panel" id="dwynwen-novena"><div class="lu-tabhead">${esc(DW.title)} &middot; Day ${n} of 9 &middot; ${esc(fmt(date))}</div>`+
    `<p class="lu-muted">${esc(DW.intro)}</p>`+firstMajorLine(date)+purityMajorLine(date)+voiceMajorLine(date)+`<p class="lu-intent"><span class="lu-chip">Intention</span> <i>${esc(DW.intention)}</i></p>`+(DW.intentionSecondary?`<p class="lu-muted">${esc(DW.intentionSecondary)}</p>`:"")+(day&&day.focus?`<p class="lu-muted"><b>Today:</b> ${esc(day.focus)}</p>`:"")+
    pr("Begin: Sign of the Cross",P.sign)+prs(DW.prayerTitle,DW.prayer)+
    pr("Our Father",P.ourFather)+pr("Hail Mary",P.hailMary)+pr("Glory Be",P.glory)+pr("End: Sign of the Cross",P.sign)+`</section>`};
function credit(t){const m=ART[t],c=CR[t]||{};return `<li><b>${esc(c.title||m.title)}</b> &mdash; ${esc(c.artist||m.artist)}${c.date?" ("+esc(c.date)+")":""} &middot; ${esc(m.license)} &middot; <a href="${esc(m.source)}" rel="noopener">source</a></li>`}
const RA=(()=>{try{return J("data/rosary_art.json").pieces}catch(e){return {}}})();
function rosaryArt(date,mystery){ // Fisk-style Rosary art (Nathan, Dec 8 2026): the date's own piece, else rotate through that mystery's pieces
  let k=RA[date]?date:null;
  if(!k){const ks=Object.keys(RA).filter(x=>RA[x].mystery===mystery).sort();if(!ks.length)return "";k=ks[((L.diffDays("2026-12-08",date)%ks.length)+ks.length)%ks.length]}
  const a=RA[k];return `<figure class="lu-collage lu-fisk"><div class="lu-frame"><img src="../../${imgv(a.image)}" alt="${esc(a.alt)}" width="1280" height="720" loading="lazy"></div><figcaption><span class="lu-chip">Mystery art</span> ${esc(a.scene)} &middot; <i>&ldquo;${esc(a.caption)}&rdquo;</i><ul>${a.credits.map(c=>`<li><b>${esc(c.title)}</b> (${esc(c.role.toLowerCase())}, ${esc(c.style.toLowerCase())}) &mdash; ${esc(c.artist)}${c.date?" ("+esc(c.date)+")":""} &middot; ${esc(c.license)} &middot; <a href="${esc(c.source)}" rel="noopener">source</a></li>`).join("")}</ul></figcaption></figure>`}
function imgv(f){const p=path.join(R,f);return f+(fs.existsSync(p)?"?v="+require("crypto").createHash("sha1").update(fs.readFileSync(p)).digest("hex").slice(0,10):"")}
const MI=fs.existsSync(path.join(R,"data/moreinfo.json"))?J("data/moreinfo.json"):{chapters:{}};
// More Info (restored Dec 2 2026 to the Oct 24 shape, bfbea6b): Where we are / Reflection / Commentary & notes / Joan's note / For prayer / Discussion questions / sources.
// Retold in our own words; no podcast or episode material. Entries live in data/moreinfo.json (tools/moreinfo_format.js says what a complete entry is).
const moreInfoFormat=require("./tools/moreinfo_format.js");
function moreInfo(key,name,ch){const b=MI.chapters[key];if(!moreInfoFormat.ready(b))return "";const a=(u,t)=>`<a href="${esc(u)}" rel="noopener">${esc(t)}</a>`;
 const fa=b.father?`<li><b>${esc(b.father.who)}</b>, <i>${esc(b.father.work)}</i>: ${esc(b.father.text)}</li>`:"";
 const extra=(b.bits&&b.bits.length)?b.bits.map(x=>`<li><b>${esc(x.title)}</b> ${esc(x.text)}</li>`).join(""):"";
 const notes=`<div class="lu-note" data-part="notes"><b>Commentary &amp; notes</b><ul><li><b>Catechism ${b.ccc.n}.</b> ${esc(b.ccc.text)}</li>${fa}${b.haydock.map(h=>`<li><b>Haydock on ${esc(h.ref)}.</b> ${esc(h.text)}</li>`).join("")}${extra}</ul></div>`;
 const joan=b.joan?`<div class="lu-note" data-part="joan"><b>Joan’s note</b><p>${esc(b.joan)}</p></div>`:"";
 const links=[a("https://www.vatican.va/archive/ENG0015/_INDEX.HTM","Catechism")].concat(b.father?[a(b.father.url,b.father.who)]:[]).concat(b.haydock.map(h=>a(h.url,"Haydock "+h.ref)));
 return `<section class="lu-panel" id="more-info"><div class="lu-tabhead">More Info &middot; ${esc(name)} ${ch}</div>`+
 `<div class="lu-note" data-part="where"><b>Where we are</b><p>${esc(name)} ${ch} &middot; <i>${esc(b.title)}</i></p></div>`+
 `<div class="lu-note" data-part="reflection"><b>Reflection</b><p>${esc(b.reflection)}</p></div>`+
 notes+joan+
 `<div class="lu-note" data-part="prayer"><b>For prayer</b><p>${esc(b.question)}</p></div>`+
 `<div class="lu-note" data-part="questions"><b>Discussion Questions</b><ol>${b.questions.map(x=>"<li>"+esc(x)+"</li>").join("")}</ol></div>`+
 `<p class="lu-muted" data-part="sources">${esc(MI.credit)} Links: ${links.join(" &middot; ")}</p></section>`}
function loadEpisodes(){const p=path.join(R,"data/episodes.json");if(!fs.existsSync(p))return [];return (J("data/episodes.json").episodes||[]).filter(e=>e&&e.id&&e.title).slice().sort((a,b)=>(a.seq??999)-(b.seq??999)||String(b.published||b.date||"").localeCompare(String(a.published||a.date||""))||(b.number||0)-(a.number||0));}
function epSlug(ep){return ep.number?String(ep.number):ep.id}
function tsSec(t){const p=String(t||"0").split(":").map(n=>+n||0);return p.length>=3?p[0]*3600+p[1]*60+p[2]:p.length===2?p[0]*60+p[1]:p[0];}
function episodeHtml(ep,root,opts){opts=opts||{};const id=String(ep.id).trim(),watch="https://www.youtube.com/watch?v="+id;
 const ch=(ep.chapters||[]).map(c=>`<li><a href="${watch}&amp;t=${tsSec(c.t)}s" rel="noopener"><time datetime="PT${tsSec(c.t)}S">${esc(c.t)}</time> ${esc(c.title)}</a></li>`).join("");
 const override=Array.isArray(opts.shorts)?opts.shorts.slice():null;
 let slots=override||(Array.isArray(ep.shorts)?ep.shorts.slice():[]);if(!override&&ep.shortSlots!==false)while(slots.length<5)slots.push({n:slots.length+1});
 const shortsNote=override?(opts.shortsNote||"Newest Shorts on the channel."):(slots.length?"Five Shorts from this episode will go in these slots.":"");
 const shorts=slots.map((s,i)=>{const n=s.n||i+1,sid=String(s.id||"").trim();
  if(!/^[A-Za-z0-9_-]{11}$/.test(sid))return `<li class="ep-short empty" data-short="${n}"><span class="ep-short-slot" aria-hidden="true"></span><b>Short ${n}</b><span class="lu-muted">Empty — add later</span></li>`;
  const detail=[s.duration,s.summary].filter(Boolean).map(x=>esc(x)).join(" · ");
  return `<li class="ep-short" data-short="${n}"><div class="ep-player ep-short-player"><iframe src="https://www.youtube.com/embed/${sid}" title="${esc(s.title||"Short "+n)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div><b>${esc(s.title||"Short "+n)}</b>${detail?`<span class="lu-muted">${detail}</span>`:""}</li>`;}).join("");
 const thumbUrl=ep.thumb?(/^https?:\/\//.test(ep.thumb)?ep.thumb:root+imgv(ep.thumb)):"";
 const thumb=thumbUrl?`<figure class="ep-thumb"><img src="${thumbUrl}" alt="${esc(ep.title)}" width="1280" height="720"></figure>`:"";
 const more=opts.permalink?"":`<a class="lu-btn" href="${root}episodes/${epSlug(ep)}/">Episode page</a>`;
 const shortsBlock=slots.length?`<h3 class="lu-step" id="shorts">Shorts</h3><p class="lu-muted">${esc(shortsNote)}</p><ol class="ep-shorts" data-slots="${slots.length}">${shorts}</ol>`:"";
 const games=(ep.games||[]).filter(Boolean),topics=(ep.topics||[]).filter(Boolean);
 const summary=`<div class="lu-note" data-part="summary"><b>Summary</b><p>${esc(ep.summary||"")}</p></div>
${games.length?`<p class="ep-tags"><span class="lu-chip">Games</span> ${esc(games.join(", "))}</p>\n`:""}${topics.length?`<p class="ep-tags"><span class="lu-chip">Topics</span> ${esc(topics.join(", "))}</p>\n`:""}${ch?`<h3 class="lu-step">Chapters</h3><ol class="ep-chapters">${ch}</ol>`:""}`;
 const funnel=`<p class="ep-funnel"><a class="lu-btn blue" href="${esc(site.links.discord)}" rel="noopener">Join our Pio's Lost Sheep Discord Server: ${esc(site.links.discord)}</a>
<a class="lu-btn gold" href="${esc(site.links.kofi)}" rel="noopener">Tithe Your Shekels: ${esc(site.links.kofi)}</a>
<a class="lu-btn red" href="${watch}" rel="noopener">Watch on YouTube</a>
${more}</p>`;
 const label=ep.number?`Episode ${ep.number}`:(/\bLIVE\b/.test(ep.title)?"Live":"Video");
 return `<section class="lu-panel" id="${opts.anchor?"episode":"ep-"+epSlug(ep)}" data-episode="${esc(ep.number||ep.id)}"><div class="lu-tabhead">${esc(label)}</div>
<p class="lu-kicker">${esc(wk(ep.date))} &middot; ${esc(fmt(ep.date))}${ep.duration?" &middot; "+esc(ep.duration):""}</p>
<h2>${esc(ep.title)}</h2>
<div class="ep-player"><iframe src="https://www.youtube.com/embed/${id}" title="${esc(ep.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>
${thumb}
${opts.front?shortsBlock+"\n"+(opts.afterShorts||"")+summary:summary+"\n"+shortsBlock}
${funnel}</section>`}
function collage(sc,root){return `<figure class="lu-collage"><div class="lu-frame"><img src="${root}${imgv(sc.image||("images/scenes/"+sc.ref.replace(":","-")+"-"+sc.after+".jpg"))}" alt="${esc(sc.scene)} — collage of public-domain paintings" loading="lazy"></div><figcaption><span class="lu-chip">Scene</span> ${esc(sc.scene)}<ul>${sc.art.map(credit).join("")}</ul></figcaption></figure>`}
function slidesHtml(){const S=J("data/slides.json");return `<div class="lu-hero-art lu-slides" id="lu-slides" aria-roledescription="carousel" aria-label="Recent videos">`+S.map((s,k)=>`<a class="lu-slide${k?"":" on"}" href="https://www.youtube.com/watch?v=${s.id}" rel="noopener" aria-hidden="${k?"true":"false"}"><img src="images/thumbs/${s.id}.webp?v=${GV}" alt="${esc(s.title)}" width="640" height="360"${k?' loading="lazy" decoding="async"':' fetchpriority="high"'}></a>`).join("")+`<button type="button" class="lu-sl-prev" aria-label="Previous">&#8249;</button><button type="button" class="lu-sl-next" aria-label="Next">&#8250;</button></div><script src="js/slides.js?v=${GV}"></script>`}

// Open Graph / Discord embed tags per page title (Joan, Dec 16 2026). Pages not listed get the default.
const OG_BASE="https://nathanpburson.github.io/novena/";
const ogTags=(title,desc,path)=>`<meta property="og:type" content="website"><meta property="og:site_name" content="Pio's Lost Sheep"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${OG_BASE}${path}"><meta property="og:image" content="${OG_BASE}images/header.jpg"><meta name="twitter:card" content="summary_large_image">`;
const OG_DEFAULT=title=>ogTags(title,"Pray, read Scripture one chapter a day, and gather with us live. Pio's Lost Sheep.","");
const OG=new Proxy({"Pio's Lost Sheep":ogTags("Pio's Lost Sheep","Pray, read Scripture one chapter a day, and gather with us live. Pio's Lost Sheep.",""),"Daily Pages · Pio's Lost Sheep":ogTags("Daily Pages · Pio's Lost Sheep","Every daily page: Scripture, the Rosary and the novenas.","day/"),"Liturgy of the Hours · Pio's Lost Sheep":ogTags("Liturgy of the Hours · Pio's Lost Sheep","The Liturgy of the Hours for today.","hours/"),"Mass Readings · Pio's Lost Sheep":ogTags("Mass Readings · Pio's Lost Sheep","Today's Mass readings.","readings/")},{get:(o,k)=>k in o?o[k]:(typeof k==="string"&&/^\w+ \d+, \d{4} · /.test(k)?ogTags(k,"Today's Scripture, Rosary and novenas on the Pio's Lost Sheep prayer and reading site.","day/"):undefined)});
function shell(title,root,body,extra=""){return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><link rel="manifest" href="${root}manifest.webmanifest"><meta name="theme-color" content="#0a1030"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Lost Sheep">
<title>${esc(title)}</title><link rel="icon" type="image/png" sizes="32x32" href="${root}favicon-32.png"><link rel="apple-touch-icon" sizes="180x180" href="${root}apple-touch-icon.png"><link rel="stylesheet" href="${root}css/lu.css?v=${VA}"><link rel="stylesheet" href="${root}css/share.css?v=8556c4d">${OG[title]||OG_DEFAULT(title)}${extra}</head>
<body class="lu"><div class="lu-hud-top app-bar">${root?`<a class="app-btn" id="app-back" href="${root}" aria-label="Back">&#8249; Back</a><a class="app-btn" href="${root}" aria-label="Home">&#8962; Home</a>`:""}<a class="lu-brand" href="${root}"><img class="lu-avatar" src="${root}images/channel_avatar_96.png" alt="" width="32" height="32" style="width:32px;height:32px;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:8px">Pio's Lost Sheep</a>
<span class="lu-clock" id="lu-clock" aria-hidden="true"></span><nav class="lu-nav"><a href="${root}">Home</a><a href="${root}novena/">Novena</a><a href="${root}day/">Daily Pages</a><a href="${root}readings/">Mass Readings</a><a href="${root}hours/">Liturgy of the Hours</a><a href="${root}language/">Language School</a><a href="${root}episodes/">Episodes</a><a href="https://www.youtube.com/channel/UCSadxDY_Q3o_ELwXacDTP6A/live" rel="noopener">Live</a><a class="nav-myspace" href="${root}p-3614753af323c33dbbf24ebd/" rel="nofollow">&#128274; Account</a></nav></div><script>(function(){var c=document.getElementById("lu-clock");function t(){c.textContent=new Date().toLocaleString("en-US",{timeZone:"America/New_York",weekday:"short",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})}t();setInterval(t,30000)})()</script>
${root?`<script src="${root}js/appbar.js?v=${GV}"></script>`:""}<main class="lu-wrap">${body}</main>
<footer class="lu-foot">Scripture: Catholic Public Domain Version &middot; NABRE links to USCCB.org &middot; Art: public-domain paintings via Wikimedia Commons &middot; Fonts: Nunito, Varela Round, Lilita One (SIL OFL, <a href="${root}fonts/">licenses</a>)<br>Fan-made devotional site; not affiliated with any game or toy company. Ad Jesum per Mariam.</footer><script src="${root}js/share.js?v=8556c4d" defer></script></body></html>
`}
// Nathan (phone, Sun Dec 27 2026, 9:07-9:08 PM ET): heavily condense and remove the long trailing saints section, spreading short saint intercessions through the Rosary decades.
// Drop St. Jude and St. Thomas. Main focus saints: St. Joan of Arc and St. Padre Pio. Also St. Patrick and St. Dwynwen (voice-to-text 'Saint Gwynwyn'). Fifth decade: St. Joseph, Guardian of the Holy Family (today is the feast of the Holy Family; Mary, Undoer of Knots already has her own steps in the Rosary).
// Intentions centered on the family: new healthy marriages, healing broken marriages (even where reconciliation seems impossible or a bad idea), families back together against divorce, relationships as God wills, love reigning supreme,
// career guidance so we may support our families, and Jesus with the woman at the well (John 4). Supersedes the R350 trailing four-saint novena block and the trailing St. Dwynwen novena panel. R465 (Dec 26 2026): Surrender Novena at the top. Day pages from 2026-12-27 on; past pages untouched.
const LAYOUT27_FROM="2026-12-27";
const DECADE_SAINTS=[
 {id:"joan",name:"St. Joan of Arc",main:true,prayer:"Saint Joan of Arc, brave and faithful servant of God, pray for us: obtain for our families courage, honesty, and faithfulness, and help every home stand firm in God's love."},
 {id:"pio",name:"St. Padre Pio",main:true,prayer:"Saint Padre Pio, pray for us: teach us to pray, hope, and not worry, and to trust Jesus completely with our marriages, our families, and our work."},
 {id:"dwynwen",name:"St. Dwynwen, Patron of Lovers",main:false,prayer:"Saint Dwynwen, patron of true-hearted lovers, pray for us: intercede for new healthy marriages, and for broken marriages and families to be healed and brought back together."},
 {id:"patrick",name:"St. Patrick",main:false,prayer:"Saint Patrick, pray for us: may Christ be with us, Christ before us, Christ within us, guarding our families and leading every relationship as God wills."},
 {id:"joseph",name:"St. Joseph, Guardian of the Holy Family",main:false,prayer:"Saint Joseph, guardian of the Holy Family and faithful worker of Nazareth, pray for us: guide our careers and our daily work, so that we may support our families."}];
const decadeSaintBox=i=>{const x=DECADE_SAINTS[i];if(!x)return "";return '<div class="lu-note decade-saint'+(x.main?" main-saint":"")+'" data-decade-saint="'+x.id+'"'+(x.main?' style="border-color:#f6c42b;background:rgba(246,196,43,.12)"':"")+'><p style="margin:0 0 4px"><span class="lu-chip">Decade '+(i+1)+' &middot; '+esc(x.name)+'</span>'+(x.main?'<span class="lu-chip main-saint-chip" style="background:#f6c42b;color:#0b1a2e;border-color:#ffe28a;font-weight:bold">Main focus saint</span>':"")+'</p><p style="margin:0"><i>'+esc(x.prayer)+'</i></p></div>'};
const saintsFocusBanner=()=>'<div class="lu-note saints-focus" id="saints-focus" style="border-color:#f6c42b"><p style="margin:0 0 4px"><span class="lu-chip main-saint-chip" style="background:#f6c42b;color:#0b1a2e;border-color:#ffe28a;font-weight:bold">Our main saints</span> <b>St. Joan of Arc</b> and <b>St. Padre Pio</b></p><p class="lu-muted" style="margin:0">Each decade of the Rosary asks one saint&rsquo;s intercession: 1 &middot; St. Joan of Arc &middot; 2 &middot; St. Padre Pio &middot; 3 &middot; St. Dwynwen &middot; 4 &middot; St. Patrick &middot; 5 &middot; St. Joseph, Guardian of the Holy Family.</p></div>';
const FAMILY_FOCUS={
 title:"For the Family: Marriages, Homes, and the Work That Supports Them",
 well:"Lord Jesus, at the well You said to the Samaritan woman, “Whoever shall drink from the water that I will give to him will not thirst for eternity” (John 4:13–14). We live in an age like the woman at the well: people who need to be set free by God’s love. Give us, and all who thirst, Your living water.",
 items:[
  "For new healthy marriages to be created and blessed, and for all who are preparing for holy marriage.",
  "For the healing of broken marriages and families, even where reconciliation seems utterly impossible, or even a bad idea, that God would do what only He can do, as He wills.",
  "For families to come back together, against the evils of divorce.",
  "That every relationship may go as God wills and as God wants, and that love may reign supreme.",
  "For career guidance, wise direction, and steady work for all of us, our guests, and our viewers, so that we may be able to support our families, and for the success and growth of this channel.",
  "For all of us, that we may be ready, and that we may become providers for the right person, the one God intends.",
  "For freedom from all forms of sexual sin, and for healing of the wounds that cause or produce it.",
  "For all who wonder whether they have heard the voice of God: true clarity, discernment, truth, and peace."]};
const familyFocusBox=date=>date<LAYOUT27_FROM?"":'<div class="lu-prayer" id="family-focus" style="border-left:5px solid #f6c42b;padding-left:12px"><h4>'+esc(FAMILY_FOCUS.title)+'</h4><p class="well-citation" data-john4="1"><i>'+esc(FAMILY_FOCUS.well)+'</i></p><ul>'+FAMILY_FOCUS.items.map(x=>"<li>"+esc(x)+"</li>").join("")+"</ul></div>";
function dayPage(date){
  const T=L.compute(date,site,C.books),r=T.reading,b=byId[r.book],P=C.prayers,root="../../";
  const verses=J("bible/cpdv/"+r.book+".json").chapters[r.chapter-1]||[];
  // Illustrations sit after every 10th verse. A chapter shorter than 10 verses still gets one,
  // after the midpoint (sceneAnchors), or after the last verse if that is where it was anchored.
  let scenes=SC.filter(s=>s.ref===r.book+":"+r.chapter).sort((x,y)=>x.after-y.after);
  if(verses.length>0&&verses.length<10&&scenes.length){
    const mid=L.sceneAnchors(verses.length)[0];
    const inside=scenes.filter(s=>s.after>=1&&s.after<=verses.length);
    scenes=inside.length?inside:[Object.assign({},scenes[0],{after:mid})];
  }
  let vh="",si=0;verses.forEach((v,i)=>{vh+=`<span id="v${i+1}"><sup>${i+1}</sup>${esc(v)} </span>`;while(si<scenes.length&&scenes[si].after===i+1)vh+="</p>"+collage(scenes[si++],root)+"<p class=\"lu-verses\">"});
  const nl=L.nabreLink(b,r.chapter),active=T.status==="active",pet=T.phase==="petition",m=P.mysteries[T.mystery],rf=C.chapterReflections[r.book+":"+r.chapter];
  const prev=L.addDays(date,-1),next=L.addDays(date,1);
  const onToday=date===L.todayNY();
  // ---- 1. SCRIPTURE FIRST (Nathan, Dec 8 2026): the very first section on the page, before everything else ----
  const scrip=`<section class="lu-panel" id="scripture"><div class="lu-tabhead">Scripture &middot; ${esc(r.name)} ${r.chapter} (CPDV) &middot; ${esc(wk(date))} ${esc(fmt(date))}</div><p class="lu-pager"><a class="lu-btn gold" href="#pray">Rosary prayers &darr;</a></p><p><a class="lu-btn blue" href="${nl.url}" rel="noopener">Read ${esc(r.name)} ${r.chapter} in the NABRE &rarr;</a></p>${nl.note?`<p class="lu-muted">${esc(nl.note)}</p>`:""}<p class="lu-verses">${vh}</p>${rf&&!MI.chapters[r.book+":"+r.chapter]?`<div class="lu-note"><b>Reflection</b><p>${esc(rf.reflection)}</p><ol>${rf.questions.map(q=>"<li>"+esc(q)+"</li>").join("")}</ol></div>`:""}</section>`,miBlock=moreInfo(r.book+":"+r.chapter,r.name,r.chapter);
  let h=(date>=LAYOUT27_FROM?surrenderSection(T,active):"")+scrip+`<section class="lu-panel lu-title" data-date="${date}"><div class="lu-tabhead">${esc(wk(date))} &middot; ${esc(fmt(date))} <span class="lu-chip" id="today-flag"${onToday?"":" hidden"}>Today</span></div>
${liturgyBox(date)}<div class="lu-stats">${active?`<div class="lu-stat"><b>Day ${T.day}</b><span>of 54</span><i class="lu-bar"><em style="width:${(T.day/54*100).toFixed(1)}%"></em></i></div><div class="lu-stat"><b>${pet?"Petition":"Thanksgiving"}</b><span>${pet?"Prayer in petition":"Prayer in thanksgiving"}</span></div>`:`<div class="lu-stat"><b>${T.status==="done"?"Novena complete":"Before the novena"}</b><span>${T.status==="done"?"The 54 days ended "+fmt(T.endDate)+". Daily Scripture continues.":"Day 1 is "+fmt(T.startDate)}</span></div>`}
<div class="lu-stat"><b class="m-${T.mystery}">${MN[T.mystery]}</b><span>Mysteries</span></div><div class="lu-stat"><b>${esc(r.name)} ${r.chapter}</b><span>Today's chapter</span></div></div>
${active?`<p class="lu-intent"><span class="lu-chip">Intention</span> <i>${esc(intention())}</i></p>`+spouseEmphasis(date):""}
<p class="lu-pager"><a class="lu-btn" href="../${prev}/">&laquo; ${esc(fmt(prev))}</a> <a class="lu-btn gold" href="#pray">Pray</a> <a class="lu-btn" href="../${next}/">${esc(fmt(next))} &raquo;</a></p></section>`+loadEpisodes().filter(e=>e.onDay!==false&&e.date===date).map(e=>episodeHtml(e,root,{anchor:true})).join("");
  // ---- 1. PRAYERS FIRST: the full Rosary with the 54 Day Novena prayers in their traditional places ----
  const fill=x=>x.replace("{request}",intention()).replace("{bouquet}",NT.bouquet[T.mystery]);
  const hm10=pr("Hail Mary (ten times)",P.hailMary),tail=pr("Glory Be",P.glory)+pr("Fatima Prayer",P.fatima);
  h+=`<section class="lu-panel" id="pray"><div class="lu-tabhead">Prayers &middot; The Rosary${active?` Novena &middot; Day ${T.day} &middot; ${pet?"Petition":"Thanksgiving"}`:""}</div>${mainIntentionBox(date)}
<p class="lu-muted">${active?(pet?"Days 1&ndash;27: prayed in petition.":"Days 28&ndash;54: prayed in thanksgiving.")+` <span class="m-${T.mystery}">${MN[T.mystery]} Mysteries</span>.`:`<span class="m-${T.mystery}">${MN[T.mystery]} Mysteries</span>.`}</p>
<h3 class="lu-step" data-step="opening">Opening</h3>`.replace('<h3',rosaryArt(date,T.mystery)+'<h3')+pr("The Sign of the Cross",P.sign)+
   (active?`<div class="novena-offering" data-phase="${T.phase}">`+pr(pet?"Novena Opening Offering (in Petition)":"Novena Opening Offering (in Thanksgiving)",fill(pet?NT.petitionOffering:NT.thanksOffering))+`</div>`:"")+(date>="2026-10-24"?intentionsBox(date):"")+marriageIntentionsBox(date)+familyFocusBox(date)+knotsIntentionsBox(date)+
   pr("The Apostles\u2019 Creed",P.creed)+pr("Our Father",P.ourFather)+pr("Hail Mary (three times, for faith, hope and charity)",P.hailMary)+tail;
  const KP=(date>=KNOTS_INTERLEAVE_FROM)?knotsParts(T):null;
  if(date>=LAYOUT27_FROM)h+=saintsFocusBanner();
  m.decades.forEach((d,i)=>{const rd=C.mysteryReadings[T.mystery][i];
    if(KP&&i===0)h+=KP.open;
    h+=`<h3 class="lu-step" data-step="decade">Decade ${i+1} &middot; ${esc(d.title)}</h3><p class="lu-muted">Fruit: ${esc(d.fruit)} &middot; ${esc(rd.reading)}</p><p>${esc(d.meditation)}</p>`+(date>=LAYOUT27_FROM?decadeSaintBox(i):"")+pr("Our Father",P.ourFather)+hm10+tail+
    (active?`<div class="novena-decade" data-phase="${T.phase}">`+pr(pet?"Binding the bouquet (in Petition)":"Binding the bouquet (in Thanksgiving)",fill(pet?NT.petitionDecade:NT.thanksDecade))+`</div>`:"");
    if(KP&&i===2)h+=KP.mid;
    if(KP&&i===4)h+=KP.close;});
  h+=`<h3 class="lu-step" data-step="closing">Closing</h3>`+pr("Spiritual Communion",NT.spiritualCommunion)+
   (active?`<div class="novena-closing" data-phase="${T.phase}">`+pr(pet?"Closing Prayer in Petition":"Closing Prayer in Thanksgiving",fill(pet?NT.petitionClosing:NT.thanksClosing))+`</div>`:"")+
   pr("Hail, Holy Queen",P.hailHolyQueen)+pr("Versicle",P.versicle)+pr("Let us pray",P.collect)+(date>="2026-10-24"&&SA?closingPrayers(date):purityBox())+pr("The Sign of the Cross",P.sign)+(date>="2026-12-31"?saintsLine("night"):"")+complineBox(date);
  h+=`<p><a class="lu-btn gold" href="../../novena/#pray">Novena section &raquo;</a></p></section>`;
  function surrenderSection(T,active){return active?`<section class="lu-panel" id="surrender"><div class="lu-tabhead">Surrender Novena (Don Dolindo Ruotolo) &middot; Day ${T.surrenderDay} of 9</div>`+pr("Day "+T.surrenderDay,C.surrender[T.surrenderDay-1])+pr("Ten times",C.surrenderRefrain)+pr("To Our Lady",C.surrenderMarian)+(T.date>="2026-12-31"?saintsLine("surrender"):"")+`</section>`:`<section class="lu-panel" id="surrender"><div class="lu-tabhead">Surrender Novena</div><p>${T.status==="done"?"The 54 day novena is finished. Deo gratias! You may begin the Surrender Novena again at any time:":""}</p>`+pr("Day 1",C.surrender[0])+pr("Ten times",C.surrenderRefrain)+(T.date>="2026-12-31"?saintsLine("surrender"):"")+`</section>`}
  if(date<LAYOUT27_FROM)h+=surrenderSection(T,active);
  h+=(KP?"":knotsBox(T))+(date>=LAYOUT27_FROM?"":saintsNovenaBox(T)+dwynwenBox(T,date));
  // Nathan (live, Dec 9 2026 ~1:17 AM ET): "move our more info on Leviticus 4 up to right below Leviticus 4" -> only the Dec 8 page (Leviticus 4)
  // Nathan (Dec 10 2026 2:31 PM ET): "the trivia at the end needs to go after the reading not after the prayers" -> More Info directly after the Scripture section on every day page (Dec 8 already had it there)
  {const se=h.indexOf("</section>",h.indexOf('<section class="lu-panel" id="scripture">'))+10;h=h.slice(0,se-10)+(date>="2026-12-31"?saintsLine("scripture"):"")+"</section>"+miBlock+h.slice(se);}
  h+=`<script src="${root}js/logic.js?v=${GV}"></script><script>(function(){var p=document.querySelector("main [data-date]"),f=document.getElementById("today-flag");if(!p||!f||!window.NovenaLogic)return;if(p.getAttribute("data-date")===NovenaLogic.todayNY())f.removeAttribute("hidden");else f.setAttribute("hidden","");})();</script>`;
  return shell(`${fmt(date)} · ${r.name} ${r.chapter} · Pio's Lost Sheep`,root,h).replace(`og:url" content="${OG_BASE}day/"`,`og:url" content="${OG_BASE}day/${date}/"`);
}
const dates=[];for(let i=0;i<=ahead;i++)dates.push(L.addDays(from,i));
// also rebuild every day page that already exists so older pages follow the current template
const existing=fs.existsSync(path.join(R,"day"))?fs.readdirSync(path.join(R,"day")).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x)):[];
const todayKeep=L.todayNY(); // Nathan Dec 8 2026: past day pages are left alone; only today and later are rebuilt
const toBuild=[...new Set([...existing.filter(x=>x>=todayKeep),...dates])].sort();
for(const d of toBuild){const dir=path.join(R,"day",d);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,"index.html"),dayPage(d));}
const all=fs.readdirSync(path.join(R,"day")).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x)).sort();
const today=L.todayNY(),T0=L.compute(today,site,C.books);
fs.writeFileSync(path.join(R,"day","index.html"),shell("Daily Pages · Pio's Lost Sheep","../",`<section class="lu-panel"><div class="lu-tabhead">Daily Pages</div><ul class="lu-list">${all.map(d=>{const t=L.compute(d,site,C.books),on=d===today;return `<li data-date="${d}"${on?' class="is-today"':""}><a href="${d}/"${on?' aria-current="date"':""}>${esc(fmt(d))}</a> &middot; ${esc(t.reading.name)} ${t.reading.chapter} &middot; ${t.status==="active"?"Novena day "+t.day:t.status==="done"?"after the novena":"before the novena"}${on?' <span class="lu-chip today-mark">Today</span>':""}</li>`}).join("")}</ul></section><script src="../js/logic.js?v=${GV}"></script><script>(function(){if(!window.NovenaLogic)return;var d=NovenaLogic.todayNY();document.querySelectorAll("li[data-date]").forEach(function(li){var on=li.getAttribute("data-date")===d;li.classList.toggle("is-today",on);var a=li.querySelector("a");if(a){if(on)a.setAttribute("aria-current","date");else a.removeAttribute("aria-current")}var m=li.querySelector(".today-mark");if(on&&!m){li.appendChild(document.createTextNode(" "));m=document.createElement("span");m.className="lu-chip today-mark";m.textContent="Today";li.appendChild(m)}if(!on&&m)m.remove()})})();</script>`));
// Home page. JS redirects "today" to the live NY date; static fallback is the build date.
// Liturgy of the Hours: five stacked Universalis iframes (their documented embed method, https://universalis.com/n-iframe.htm). No Universalis text is stored here.
{const H=require("./js/hours.js"),HV=GV;
const sec=h=>`<section class="hrs-hour" id="hour-${h.k}"><h2>${esc(h.label)}</h2><iframe class="hrs-frame" id="hrs-frame-${h.k}" title="${esc(h.label)} from Universalis" loading="lazy" referrerpolicy="no-referrer" width="100%"></iframe><p class="lu-muted"><a id="hrs-open-${h.k}" data-hour="${h.k}" href="https://universalis.com/usa/${h.k}.htm" rel="noopener">Open ${esc(h.label)} on Universalis &rarr;</a></p></section>`;
fs.mkdirSync(path.join(R,"hours"),{recursive:true});
fs.writeFileSync(path.join(R,"hours","index.html"),shell("Liturgy of the Hours · Pio's Lost Sheep","../",`<section class="lu-panel" id="hrs-app"><div class="lu-tabhead">Liturgy of the Hours &middot; <span id="hrs-date">today</span></div>
<p>Pray the Church's daily prayer right here: scroll down through the Office of Readings, Morning Prayer, Midday Prayer, Evening Prayer and Night Prayer. It follows the date (New York time) and changes every day.</p>${saintsLine("hours")}
<div class="hrs-row" id="hrs-datenav"><button type="button" class="lu-btn sm" id="hrs-prev">&larr; Previous day</button><button type="button" class="lu-btn sm" id="hrs-today">Today</button><button type="button" class="lu-btn sm" id="hrs-next">Next day &rarr;</button></div>
${H.HOURS.map(sec).join("\n")}
<p class="lu-muted">The Liturgy of the Hours (USA calendar) is shown here by <a href="https://universalis.com/" rel="noopener">Universalis</a> using the <a href="https://universalis.com/n-iframe.htm" rel="noopener">iframe method it provides for websites</a>. The text is theirs, &copy; Universalis Publishing Ltd; psalms and canticles are Universalis's own translation, readings from the Jerusalem Bible by permission.</p>
<noscript><p><a class="lu-btn gold" href="https://universalis.com/USA/" rel="noopener">Open today's hours on Universalis (USA) &rarr;</a></p></noscript>
<p class="lu-muted">Texts of the Hours are provided by <a href="https://universalis.com/" rel="noopener">Universalis</a>.</p></section>
<script src="../js/hours.js?v=${HV}"></script>`,`<link rel="stylesheet" href="../css/hours.css?v=${HV}">`));}
// Mass readings: one Universalis iframe (documented embed), date computed in the browser (NY, 6 AM rollover). No text stored here.
{const RV=GV;
fs.mkdirSync(path.join(R,"readings"),{recursive:true});
fs.writeFileSync(path.join(R,"readings","index.html"),shell("Mass Readings · Pio's Lost Sheep","../",`<section class="lu-panel" id="rd-app"><div class="lu-tabhead">Today's Mass Readings &middot; <span id="rd-date">today</span></div>
<p>The readings of the day, updated automatically (New York time; the day changes at 6 AM). Nothing here needs a daily rebuild.</p>${saintsLine("readings")}
<div class="hrs-row"><button type="button" class="lu-btn sm" id="rd-prev">&larr; Previous day</button><button type="button" class="lu-btn sm" id="rd-today">Today</button><button type="button" class="lu-btn sm" id="rd-next">Next day &rarr;</button> <a class="lu-btn sm" id="rd-open" href="https://universalis.com/USA/" rel="noopener">Open on Universalis &nearr;</a></div>
<iframe class="hrs-frame" id="rd-frame" title="Mass readings from Universalis" loading="lazy" referrerpolicy="no-referrer" width="100%"></iframe>
<noscript><p><a class="lu-btn gold" href="https://universalis.com/USA/mass.htm" rel="noopener">Open today's Mass readings on Universalis (USA) &rarr;</a></p></noscript>
<p class="lu-muted">Readings at Mass are provided by <a href="https://universalis.com/" rel="noopener">Universalis</a> using their <a href="https://universalis.com/n-iframe.htm" rel="noopener">iframe method</a>. &copy; Universalis Publishing Ltd; Scripture: Jerusalem Bible, Grail Psalms. This site links and frames only; it does not copy the text. For this site's own public-domain Douay/CPDV text, see today's chapter on the Novena page.</p></section>
<script src="../js/logic.js?v=${VA}"></script><script src="../js/readings.js?v=${RV}"></script>`,`<link rel="stylesheet" href="../css/hours.css?v=${RV}">`));}
// 404.html: a /day/YYYY-MM-DD/ page that was never prebuilt opens the live (computed) Novena page for that date instead. Not indexed.
fs.writeFileSync(path.join(R,"404.html"),`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page not found</title></head><body style="font-family:Georgia,serif;max-width:560px;margin:40px auto;padding:0 16px"><h1>Page not found</h1><p><a id="h" href="/novena/">Go to the Novena home page</a></p><script>(function(){var m=location.pathname.match(/^(.*\\/)day\\/(\\d{4}-\\d\\d-\\d\\d)\\/?$/);if(m)location.replace(m[1]+"novena/?date="+m[2]+"#today")})()</script></body></html>
`);
function streamPanel(){const s=L.streamForToday(site.streams||[]);if(!s)return `<section class="lu-panel" id="stream-panel"><div class="lu-tabhead">Next Stream</div><p id="stream-text">Watch live on YouTube.</p><p class="lu-muted" id="stream-count"></p></section>`;
 const link=s.url?`<p><a class="lu-btn red" id="stream-link" href="${esc(s.url)}" rel="noopener">${esc(s.title||s.display||"Watch the stream")}</a></p>`:"";
 return `<section class="lu-panel" id="stream-panel"><div class="lu-tabhead">Tonight's Stream</div><p id="stream-text">${esc(s.display||"")}</p>${link}<p class="lu-muted" id="stream-count"></p></section>`}
const afterShorts=`<section class="lu-panel" id="front-today"><p><a class="lu-btn gold" id="today-link" href="day/${today}/">Today's page &middot; ${esc(fmt(today))}</a></p></section>${streamPanel()}`;
const homeShorts=(site.homeShorts||[]).filter(s=>s&&/^[A-Za-z0-9_-]{11}$/.test(String(s.id||"")));
const frontOpts={anchor:true,front:true,afterShorts};if(homeShorts.length){frontOpts.shorts=homeShorts;frontOpts.shortsNote="Newest Shorts on the channel.";}
const epsAll=loadEpisodes(),LEP=(site.featured&&epsAll.find(e=>e.id===site.featured))||epsAll[0],latestBlock=LEP?'<div id="latest-episode">'+episodeHtml(LEP,"",frontOpts)+'</div>':"";
fs.writeFileSync(path.join(R,"index.html"),shell("Pio's Lost Sheep","",`${latestBlock}<section class="lu-panel lu-hero">${slidesHtml()}<div class="lu-hero-text"><div class="lu-kicker">Welcome, Lost Sheep</div><h1>Pio's Lost Sheep</h1><p>Pray, read Scripture one chapter a day, and gather with us live.</p>${saintsLine("home")}
<p><a class="lu-btn" href="novena/">54 Day Rosary Novena</a></p></div></section>
<section class="lu-panel" id="channels"><div class="lu-tabhead">Channels</div><div class="lu-channels">
<a class="lu-tile c-rosary" href="novena/"><i><svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true"><g fill="#fff"><circle cx="20" cy="3.5" r="2.2"/><circle cx="14" cy="5.5" r="2.2"/><circle cx="26" cy="5.5" r="2.2"/><circle cx="20" cy="11" r="2.6"/></g><path d="M18 14h4v6h6v4h-6v13h-4V24h-6v-4h6z" fill="#ffe27a" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></svg></i><b>54 Day Novena</b><span>Prayers, mysteries, whole Bible</span></a>
<a class="lu-tile c-gold" href="day/${today}/" id="tile-today"><i>&#9733;</i><b>Today's Page</b><span>Chapter, art and prayers</span></a>
<a class="lu-tile c-blue" href="readings/"><i>&#10022;</i><b>Mass Readings</b><span>Updates itself daily</span></a>
<a class="lu-tile c-sky" href="hours/"><i>&#9728;</i><b>Liturgy of the Hours</b><span>Five prayers, one page</span></a>
<a class="lu-tile c-green" href="day/"><i>&#9776;</i><b>Daily Pages</b><span>One page per date</span></a>
<a class="lu-tile c-violet" href="https://www.youtube.com/channel/UCSadxDY_Q3o_ELwXacDTP6A/live" rel="noopener"><i>&#9654;</i><b>Watch Live</b><span>YouTube stream</span></a>
<a class="lu-tile c-teal" href="p-3614753af323c33dbbf24ebd/" rel="nofollow" id="tile-myspace"><i><svg viewBox="0 0 40 40" width="30" height="30" aria-hidden="true"><path d="M13 18v-5a7 7 0 0 1 14 0v5" fill="none" stroke="#fff" stroke-width="3.5"/><rect x="9" y="18" width="22" height="16" rx="4" fill="#fff"/><circle cx="20" cy="26" r="2.5" fill="#3a8fd0"/></svg></i><b>Account</b><span>Private, password locked</span></a>
</div></section>
<section class="lu-panel" id="today-panel"><div class="lu-tabhead">Today</div><p id="today-text">${T0.status==="active"?`Novena day ${T0.day} of 54 (${T0.phase})`:"Daily Scripture"} &middot; <b>${esc(T0.reading.name)} ${T0.reading.chapter}</b> &middot; ${MN[T0.mystery]} Mysteries</p><p><a class="lu-btn gold" href="day/${today}/">Open ${esc(fmt(today))}</a></p></section>
<section class="lu-panel"><div class="lu-tabhead">Join Us</div><ul class="lu-links">
<li><a class="lu-btn red" href="https://www.youtube.com/channel/UCSadxDY_Q3o_ELwXacDTP6A/live" rel="noopener">&#9658; Watch live on YouTube</a> <span class="lu-muted">https://www.youtube.com/channel/UCSadxDY_Q3o_ELwXacDTP6A/live</span></li>
<li><a class="lu-btn blue" href="https://discord.gg/HqXPUEd5JQ" rel="noopener">Join our Pio's Lost Sheep Discord Server: https://discord.gg/HqXPUEd5JQ</a></li>
<li><a class="lu-btn gold" href="https://ko-fi.com/pioslostsheep" rel="noopener">Tithe Your Shekels: https://ko-fi.com/pioslostsheep</a></li>
<li><a class="lu-btn blue" href="readings/">Today's Mass readings</a></li>
<li><a class="lu-btn blue" href="hours/">Liturgy of the Hours (daily text)</a></li>
<li><a class="lu-btn" href="https://nathanpburson.github.io/novena/rewind/?obs=1">Rewind (OBS): https://nathanpburson.github.io/novena/rewind/?obs=1</a></li></ul></section>

<script src="js/logic.js?v=${VA}"></script><script>(function(){var d=NovenaLogic.todayNY(),a=document.getElementById("today-link");var tl=document.getElementById("tile-today");var mo=["January","February","March","April","May","June","July","August","September","October","November","December"],pp=d.split("-");a.href="day/"+d+"/";a.innerHTML="Today's page &middot; "+mo[+pp[1]-1]+" "+(+pp[2])+", "+pp[0];if(tl)tl.href=a.href;fetch("day/"+d+"/",{method:"HEAD"}).then(function(r){if(!r.ok){a.href="novena/?date="+d+"#today";if(tl)tl.href=a.href}}).catch(function(){});var SITE=${JSON.stringify({novena:site.novena,reading:site.reading,mysteryMode:site.mysteryMode})},BK=${JSON.stringify(C.books.map(b=>({id:b.id,name:b.name,chapters:b.chapters,usccb:b.usccb})))},MY={joyful:"Joyful",sorrowful:"Sorrowful",glorious:"Glorious",luminous:"Luminous"},T=NovenaLogic.compute(d,SITE,BK),tt=document.getElementById("today-text");if(tt&&T.reading)tt.innerHTML="Novena day "+T.day+" of 54 ("+T.phase+") &middot; <b>"+T.reading.name+" "+T.reading.chapter+"</b> &middot; "+MY[T.mystery]+" Mysteries &middot; <a href='novena/?date="+d+"#today'>Open today</a>";var S=${JSON.stringify(site.streams||[])},n=NovenaLogic.streamForToday(S),t=document.getElementById("stream-text"),c=document.getElementById("stream-count"),sl=document.getElementById("stream-link");if(!n){t.textContent="Watch live on YouTube.";if(sl)sl.hidden=true;return}t.textContent=n.display;if(sl&&n.url){sl.href=n.url;sl.hidden=false;if(n.title)sl.textContent=n.title}function k(){c.textContent=Date.parse(n.startUtc)>Date.now()?"Starts "+NovenaLogic.countdown(n.startUtc):"Live now or starting \u2014 watch on YouTube"}k();setInterval(k,30000)})()</script>`));
{const nf=path.join(R,"novena/index.html");fs.writeFileSync(nf,fs.readFileSync(nf,"utf8").replace(/(\.\.\/(?:css|js)\/[\w.-]+\.(?:css|js))(\?v=[0-9a-f]+)?"/g,"$1?v="+VA+'"'));}
console.log("built",dates[0],"to",dates[dates.length-1],"+ rebuilt",toBuild.length,"pages total");
{const eps=loadEpisodes();fs.mkdirSync(path.join(R,"episodes"),{recursive:true});
 const list=`<section class="lu-panel" id="episodes"><div class="lu-tabhead">Episodes</div><ul class="lu-list">${eps.map(e=>`<li><a href="${epSlug(e)}/">${esc(e.title)}</a> &middot; ${esc(fmt(e.date))}</li>`).join("")}</ul></section>`;
 fs.writeFileSync(path.join(R,"episodes","index.html"),shell("Episodes · Pio's Lost Sheep","../",list+eps.map((e,i)=>episodeHtml(e,"../",{anchor:i===0})).join("")));
 for(const e of eps){const dir=path.join(R,"episodes",epSlug(e));fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,"index.html"),shell(e.title+" · Pio's Lost Sheep","../../",`<p class="lu-pager"><a class="lu-btn" href="../">All episodes</a></p>`+episodeHtml(e,"../../",{anchor:true,permalink:true})));}
 console.log("episodes",eps.length);}
// /rewind/ — OBS Browser Source playlist player. Playlist: /workspace/ops/rewind/playlist.json (or $REWIND_MANIFEST)
// is copied to data/rewind_playlist.json on every build. Fallback YouTube ID: data/rewind.json videoId. Not linked anywhere.
{const RW=J("data/rewind.json"),id=String(RW.videoId).trim();if(!/^[A-Za-z0-9_-]{11}$/.test(id))throw Error("data/rewind.json videoId invalid");
const man=process.env.REWIND_MANIFEST||"/workspace/ops/rewind/playlist.json";let pl={blocks:[]};
try{if(fs.existsSync(man)){const j=JSON.parse(fs.readFileSync(man,"utf8"));const b=(Array.isArray(j)?j:(j.blocks||j.items||[])).filter(x=>typeof x==="string"||(x&&(x.driveId||x.id||x.fileId||x.url||x.youtubeId)));pl={source:"ops/rewind/playlist.json",updated_et:j.updated_et||"",blocks:b};if(j.apiKey)pl.apiKey=j.apiKey}}catch(e){console.warn("rewind manifest unreadable, using YouTube fallback:",e.message)}
fs.writeFileSync(path.join(R,"data","rewind_playlist.json"),JSON.stringify(pl,null,1)+"\n");
fs.mkdirSync(path.join(R,"rewind"),{recursive:true});
const V=GV; // cache-busting build hash
fs.writeFileSync(path.join(R,"rewind","index.html"),`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate"><meta http-equiv="Pragma" content="no-cache"><meta http-equiv="Expires" content="0"><meta name="rewind-build" content="${V}">
<link rel="icon" type="image/png" sizes="32x32" href="../favicon-32.png"><link rel="apple-touch-icon" sizes="180x180" href="../apple-touch-icon.png"><title>Rewind</title><style>
@font-face{font-family:"Lilita One";src:url(../fonts/LilitaOne-Regular.ttf?v=${V}) format("truetype")}
html,body{margin:0;padding:0;border:0;width:100%;height:100%;overflow:hidden;background:#000}
.rw-native #rw-stage .rw-media{pointer-events:auto}
#rw-stage{position:fixed;inset:0;width:100%;height:100%;margin:0;padding:0;background:#000;overflow:hidden;max-width:none;max-height:none}
/* media covers the window at 16:9 (JS sets --rw-w/--rw-h; OBS mode oversizes to crop YouTube chrome) */
#rw-stage .rw-media,#rw-stage iframe,#rw-stage video{position:absolute;left:50%;top:50%;width:var(--rw-w,100vw);height:var(--rw-h,100vh);transform:translate(-50%,-50%);border:0;margin:0;background:#000;object-fit:cover;pointer-events:none}
#rw-shield{position:fixed;inset:0;z-index:1;background:transparent}
.rw-banner{position:fixed;left:16px;bottom:16px;z-index:2;padding:6px 14px;border-radius:14px;font:20px "Lilita One","Varela Round",sans-serif;color:#eaf4ff;
 background:linear-gradient(180deg,rgba(40,92,146,.92),rgba(17,44,76,.94));border:3px solid #6fb7e8;box-shadow:inset 0 2px 0 rgba(255,255,255,.25),0 4px 0 #071426;text-shadow:0 2px 0 #0b1a2e;pointer-events:none}
</style></head><body>
<div id="rw-stage"></div>
<div id="rw-shield"></div>
<div class="rw-banner" id="rw-banner">${esc(RW.banner)}</div>
<script>window.REWIND_YT_ID=${JSON.stringify(id)};window.REWIND_ROTATE=${JSON.stringify(+RW.rotateSec||600)};</script><script src="../js/rewind.js?v=${V}"></script>
</body></html>
`);console.log("rewind playlist blocks:",pl.blocks.length);}
