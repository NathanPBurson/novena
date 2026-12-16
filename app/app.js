/* Lost Sheep app hub: register the site service worker, install prompt, today's daily page link. */
(function(){
  var st=document.getElementById("ja-offline");
  if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost")){
    navigator.serviceWorker.register("../sw.js",{scope:"../"}).then(function(){return navigator.serviceWorker.ready}).then(function(){
      if(st)st.textContent="Offline ready: prayer pages and Language School are saved on this phone.";
    }).catch(function(){if(st)st.textContent="Offline storage unavailable in this browser."});
  }else if(st){st.textContent=""}
  var standalone=window.navigator.standalone===true||(window.matchMedia&&matchMedia("(display-mode: standalone)").matches);
  if(standalone){var box=document.getElementById("ja-install");if(box)box.hidden=true}
  var deferred=null,btn=document.getElementById("ja-install-btn");
  window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();deferred=e;if(btn)btn.hidden=false});
  if(btn)btn.addEventListener("click",function(){if(deferred){deferred.prompt();deferred=null;btn.hidden=true}});
  // Today's daily page (6 AM ET day boundary, same as the site)
  try{var d=new Date(Date.now()-6*3600e3);var s=d.toLocaleDateString("en-CA",{timeZone:"America/New_York"});var a=document.getElementById("ja-today");if(a&&/^\d{4}-\d\d-\d\d$/.test(s))a.href="../day/"+s+"/"}catch(e){}
  var h=new Date().toLocaleString("en-US",{timeZone:"America/New_York",hour:"numeric",hour12:false}),hr=+h,el=document.getElementById("ja-hello");
  if(el){el.textContent=hr<6?"Up late, sheep? Pray a little, then sleep. I'll keep watch.":hr<12?"Bonjour, flock. Morning prayers first, chaos after.":hr<18?"Good afternoon, flock. Pick a door; I dusted all of them.":"Good evening, flock. Pick a door; I dusted all of them."}
})();
