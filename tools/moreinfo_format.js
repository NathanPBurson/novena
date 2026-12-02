// A More Info entry is complete when it has all of these (see data/moreinfo.json).
// Restored Dec 2 2026 to the Oct 24 shape (commit bfbea6b: where / reflection / notes / prayer / sources), minus the podcast material.
// Required: title; reflection (3 to 9 sentences, retold in our own words); ccc {n, text}; haydock (1 to 3 notes, each {ref,url,text});
//           question (one prayer question); questions (2 or 3 discussion questions, each ending with "?").
// Optional: father {who,work,url,text} (only where Haydock actually cites a Father on that chapter); joan; bits.
// Never: Fr. Mike, Ascension Press, Jeff Cavins, "Bible in a Year" day numbers, episode links or summaries.
const BAD=/Fr\.? Mike|Mike Schmitz|Ascension Press|ascensionpress|Cavins|Great Adventure|Bible in a Year|BIAY|podcast|episode|\bDay \d+\b/i;
const s=x=>typeof x==="string"&&x.trim().length>0;
function ready(e){
  if(!e||!s(e.title)||!s(e.reflection)||!e.ccc||!/^\d{1,4}$/.test(String(e.ccc.n))||!s(e.ccc.text))return false;
  if(!Array.isArray(e.haydock)||e.haydock.length<1||e.haydock.length>3||!e.haydock.every(h=>s(h.ref)&&s(h.url)&&s(h.text)))return false;
  if(e.father&&!(s(e.father.who)&&s(e.father.work)&&s(e.father.url)&&s(e.father.text)))return false;
  if(!s(e.question)||(e.question.match(/\?/g)||[]).length<1)return false;
  if(!Array.isArray(e.questions)||e.questions.length<2||e.questions.length>3||!e.questions.every(q=>s(q)&&q.includes("?")))return false;
  const n=(e.reflection.match(/[.!?][”"’)]*(\s|$)/g)||[]).length;if(n<3||n>9)return false;
  return !BAD.test(JSON.stringify(e));
}
module.exports={ready,BAD};
