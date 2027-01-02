/* Lost Sheep app service worker (site root so it can cover /novena/). Joan, Dec 15 2026.
   Network first, so updates arrive immediately; falls back to the cache when offline.
   Never touches the private Account app (p-<hex>/), its data, or any cross-origin request (YouTube, Discord, Universalis). */
var V="lostsheep-app-v1",PREFIX="lostsheep-app-";
var CORE=["./","index.html","app/","app/index.html","app/app.css","app/app.js","app/manifest.webmanifest","app/apple-touch-icon.png","app/icon-180.png","app/icon-192.png","app/icon-512.png",
 "novena/","day/","readings/","hours/","language/","episodes/",
 "css/lu.css","css/style.css","css/hours.css","language/language.css","language/language.js","language/decks/manifest.json","language/decks/latin-mass.json","language/decks/word-of-the-day.json","language/img/joan_reading.webp","language/img/joan_praying.webp",
 "js/logic.js","js/app.js","js/appbar.js","js/compline.js","js/readings.js","js/hours.js","js/slides.js",
 "data/site.json","data/content.json","data/compline.json","data/saints.json","data/saints_novena.json","data/undoer_knots.json","data/intentions.json","data/novena_traditional.json","data/first_major_intention.json","data/purity_major_intention.json","data/voice_major_intention.json","data/dwynwen_novena.json",
 "fonts/LilitaOne-Regular.ttf","fonts/Nunito-Variable.ttf","fonts/VarelaRound-Regular.ttf","images/channel_avatar_96.png","images/header.jpg","favicon-32.png","apple-touch-icon.png","manifest.webmanifest","404.html"];
function nyToday(){var d=new Date(Date.now()-6*3600e3);return d.toLocaleDateString("en-CA",{timeZone:"America/New_York"})}
function addDays(s,n){var d=new Date(s+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function dayList(){var t=nyToday(),o=[];for(var i=-1;i<=7;i++)o.push("day/"+addDays(t,i)+"/");return o}
function bibleList(){return fetch(new URL("data/content.json",self.location)).then(function(r){return r.json()}).then(function(c){return (c.books||[]).map(function(b){return "bible/cpdv/"+b.id+".json"})}).catch(function(){return []})}
function put(c,path){var u=new URL(path,self.location).href;return fetch(u,{cache:"no-cache"}).then(function(r){if(r.ok)return c.put(u,r)}).catch(function(){})}
self.addEventListener("install",function(e){e.waitUntil(caches.open(V).then(function(c){return bibleList().then(function(b){var all=CORE.concat(dayList(),b);return Promise.all(all.map(function(p){return put(c,p)}))})}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf(PREFIX)===0&&k!==V}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
var PRIVATE=/\/p-[0-9a-f]{24}\//,SKIP=/data\.enc\.json$|\.enc$/;
function fallback(){return caches.match(new URL("app/",self.location).href,{ignoreSearch:true}).then(function(m){return m||new Response("<!doctype html><meta name=viewport content='width=device-width'><body style='font-family:Georgia,serif;background:#070b1c;color:#fff;padding:30px'><h1>Lost Sheep</h1><p>You're offline and this page isn't saved yet.</p>",{headers:{"Content-Type":"text/html"}})})}
function offline(r,u){return caches.match(r,{ignoreSearch:true}).then(function(m){
 if(m)return m;
 if(r.mode!=="navigate")return Response.error();
 var p=u.pathname,alts=[];
 if(!/\/$/.test(p)){if(!/\.\w+$/.test(p))alts.push(p+"/");alts.push(p.replace(/\/$/,"")+"/index.html")}else alts.push(p+"index.html");
 var chain=Promise.resolve(null);
 alts.forEach(function(a){chain=chain.then(function(x){return x||caches.match(u.origin+a,{ignoreSearch:true})})});
 return chain.then(function(x){return x||fallback()});
})}
self.addEventListener("fetch",function(e){var r=e.request,u=new URL(r.url);
 if(r.method!=="GET"||u.origin!==self.location.origin||PRIVATE.test(u.pathname)||SKIP.test(u.pathname))return;
 if(u.pathname.indexOf(new URL("./",self.location).pathname)!==0)return;
 if(u.pathname.indexOf(new URL("gazette/",self.location).pathname)===0||r.headers.has("range"))return; // Native audio streaming and seeking
 e.respondWith(fetch(r).then(function(res){if(res&&res.ok&&res.type==="basic"){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp)})}return res}).catch(function(){return offline(r,u)}));
});
