/* Copy-link button for sharing Lost Sheep pages in Discord. Joan, Dec 16 2026.
   Adds a small "Copy link" button to the first panel of the page (or the element marked data-share-slot).
   data-share-url on <body> overrides the copied link (used by the short redirect pages). */
(function () {
  "use strict";
  if (document.getElementById("ls-share")) return;
  var url = document.body.getAttribute("data-share-url") || (location.origin + location.pathname);
  var box = document.createElement("p");
  box.className = "ls-share";
  box.id = "ls-share";
  var b = document.createElement("button");
  b.type = "button"; b.className = "lu-btn sm ls-share-btn";
  b.innerHTML = "&#128279; Copy link for Discord";
  b.setAttribute("aria-label", "Copy this page's link to share in Discord");
  var note = document.createElement("span");
  note.className = "ls-share-note"; note.setAttribute("aria-live", "polite");
  box.appendChild(b); box.appendChild(note);
  function done(ok) {
    note.textContent = ok ? " Copied! Paste it in Discord." : " Copy this: " + url;
    setTimeout(function () { note.textContent = ""; }, 4000);
  }
  function fallback() {
    var t = document.createElement("textarea");
    t.value = url; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select();
    var ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(t); done(ok);
  }
  b.addEventListener("click", function () {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { done(true); }, fallback);
    else fallback();
  });
  var slot = document.querySelector("[data-share-slot]") || document.querySelector("main .lu-panel") || document.querySelector("main");
  if (!slot) return;
  if (slot.hasAttribute("data-share-slot") || slot.tagName !== "SECTION") slot.appendChild(box);
  else slot.insertBefore(box, slot.firstChild);
})();
