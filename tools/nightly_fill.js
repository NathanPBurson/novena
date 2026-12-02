// Plain nightly helper (no model, no network). Usage: node tools/nightly_fill.js [--low] [--dry]
// Prints "FROM DAYS" for the missing day pages through the next Tuesday refill (or just tomorrow with --low).
// Stops before a chapter that lacks a complete More Info entry (data/moreinfo.json, tools/moreinfo_format.js) or lacks its
// own art: one real collage after every tenth verse (data/scenes.json + images/scenes). It never reuses another chapter's collage.
const fs=require("fs"),path=require("path"),R=path.join(__dirname,".."),L=require(R+"/js/logic.js"),J=f=>JSON.parse(fs.readFileSync(path.join(R,f)));
const moreInfoReady=require("./moreinfo_format.js").ready;
const low=process.argv.includes("--low"),dry=process.argv.includes("--dry"),site=J("data/site.json"),C=J("data/content.json"),SCJ=J("data/scenes.json");
const MI=J("data/moreinfo.json").chapters;
const today=L.todayNY(),dow=new Date(today+"T12:00:00Z").getUTCDay(),toTue=((2-dow+7)%7)||7,last=L.addDays(today,low?1:toTue);
const hasArt=r=>{const ref=r.book+":"+r.chapter,n=(J("bible/cpdv/"+r.book+".json").chapters[r.chapter-1]||[]).length;
 for(let k=10;k<=n;k+=10){const s=SCJ.scenes.find(x=>x.ref===ref&&x.after===k);if(!s||!s.image||!fs.existsSync(path.join(R,s.image)))return false}return true};
const missing=[];
for(let d=today;d<=last;d=L.addDays(d,1)){
 if(fs.existsSync(path.join(R,"day",d,"index.html")))continue;
 const r=L.compute(d,site,C.books).reading;
 if(!moreInfoReady(MI[r.book+":"+r.chapter])||!hasArt(r))break;
 missing.push(d);
}
if(!missing.length){process.exit(0)}
const days=Math.round((Date.parse(last)-Date.parse(missing[0]))/864e5)+1;console.log(missing[0]+" "+days+(dry?" (dry: "+missing.length+" missing)":""));
