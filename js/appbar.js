/* Web-app Back button: history.back() when there is in-site history, else go home. */
(function(){var b=document.getElementById("app-back");if(!b)return;b.addEventListener("click",function(e){e.preventDefault();var ref=document.referrer,same=false;try{same=ref&&new URL(ref).origin===location.origin}catch(x){}if(history.length>1&&same)history.back();else location.href=b.getAttribute("href")})})();

/* Mobile navigation: one slim bar and a disclosure menu on screens up to 760px. */
(function () {
  "use strict";
  if (!window.matchMedia) return;
  var bar = document.querySelector(".lu-hud-top.app-bar");
  if (!bar || bar.classList.contains("mobile-nav-ready")) return;
  var nav = bar.querySelector(".lu-nav");
  if (!nav) return;
  var mq = window.matchMedia("(max-width:760px)");
  var topHome = bar.querySelector('.app-btn[aria-label="Home"]');
  var brand = bar.querySelector(".lu-brand");

  if (!brand) {
    var css = document.querySelector('link[rel="stylesheet"][href*="css/lu.css"]');
    var root = css ? css.getAttribute("href").split("css/lu.css")[0] : (window.SITE_ROOT || "./");
    brand = document.createElement("a");
    brand.className = "lu-brand mobile-nav-only";
    brand.href = root || "./";
    var avatar = document.createElement("img");
    avatar.className = "lu-avatar";
    avatar.src = root + "images/channel_avatar_96.png";
    avatar.alt = "";
    avatar.width = 28;
    avatar.height = 28;
    brand.appendChild(avatar);
    brand.appendChild(document.createTextNode("Pio's Lost Sheep"));
    bar.insertBefore(brand, nav);
  }

  var hasHome = Array.prototype.some.call(nav.querySelectorAll("a"), function (a) {
    return a.textContent.trim() === "Home";
  });
  if (topHome && !hasHome) {
    var home = document.createElement("a");
    home.className = "mobile-nav-only";
    home.setAttribute("href", topHome.getAttribute("href"));
    home.textContent = "Home";
    nav.insertBefore(home, nav.firstChild);
  }

  // Give the interactive Novena page the same full navigation on mobile.
  if (bar.classList.contains("app-bar-novena")) {
    var siteRoot = brand.getAttribute("href");
    var entries = [
      ["Novena", "novena/"], ["Daily Pages", "day/"], ["Mass Readings", "readings/"],
      ["Liturgy of the Hours", "hours/"], ["Language School", "language/"],
      ["Episodes", "episodes/"], ["Live", "https://www.youtube.com/channel/UCSadxDY_Q3o_ELwXacDTP6A/live"]
    ];
    var account = nav.querySelector(".nav-myspace");
    entries.forEach(function (entry) {
      var a = document.createElement("a");
      a.className = "mobile-nav-only";
      a.setAttribute("href", entry[0] === "Live" ? entry[1] : siteRoot + entry[1]);
      if (entry[0] === "Live") a.setAttribute("rel", "noopener");
      a.textContent = entry[0];
      nav.insertBefore(a, account);
    });
  }

  if (!nav.id) nav.id = "mobile-site-menu";
  if (!nav.hasAttribute("aria-label")) nav.setAttribute("aria-label", "Site navigation");

  var toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "mobile-nav-toggle";
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", nav.id);
  toggle.innerHTML = '<span class="mobile-nav-icon" aria-hidden="true"><span></span><span></span><span></span></span><span>Menu</span>';
  bar.insertBefore(toggle, nav);
  bar.classList.add("mobile-nav-ready");

  function isOpen() { return toggle.getAttribute("aria-expanded") === "true"; }
  function showBar() { bar.classList.remove("mobile-nav-hidden"); }
  function setOpen(open, restoreFocus) {
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    bar.classList.toggle("mobile-nav-open", open);
    if (open || restoreFocus) showBar();
    if (restoreFocus && mq.matches) toggle.focus({preventScroll:true});
  }

  toggle.addEventListener("click", function () { setOpen(!isOpen(), false); });

  nav.addEventListener("click", function (e) {
    var item = e.target.closest("a,button");
    if (!item || !nav.contains(item) || !mq.matches || !isOpen()) return;
    var keepFocus = document.activeElement === item || item.contains(document.activeElement);
    setOpen(false, keepFocus && e.detail === 0);
  });

  function outside(e) {
    if (!isOpen()) return;
    if (nav.contains(e.target) || toggle.contains(e.target)) return;
    setOpen(false, false);
  }
  document.addEventListener("pointerdown", outside);
  document.addEventListener("click", outside);

  document.addEventListener("keydown", function (e) {
    if ((e.key === "Escape" || e.key === "Esc" || e.keyCode === 27) && isOpen()) {
      e.preventDefault();
      var inside = bar.contains(document.activeElement);
      setOpen(false, inside);
    }
  });

  document.addEventListener("focusin", function (e) {
    if (bar.contains(e.target)) showBar();
    if (isOpen() && !nav.contains(e.target) && !toggle.contains(e.target)) setOpen(false, false);
  });

  function currentY() {
    return Math.max(0, window.pageYOffset || document.documentElement.scrollTop || 0);
  }
  var lastY = currentY();
  window.addEventListener("scroll", function () {
    var y = currentY();
    var maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    y = Math.min(y, maxY);
    if (!mq.matches || isOpen() || y <= 64) {
      showBar();
      lastY = y;
      return;
    }
    var delta = y - lastY;
    if (Math.abs(delta) < 10) return;
    if (delta > 0) {
      var keyboardFocus = false;
      try {
        keyboardFocus = bar.contains(document.activeElement) && document.activeElement.matches(":focus-visible");
      } catch (err) {}
      if (!keyboardFocus) bar.classList.add("mobile-nav-hidden");
    } else {
      showBar();
    }
    lastY = y;
  }, {passive:true});

  function reset() {
    setOpen(false, false);
    showBar();
    lastY = currentY();
  }
  if (mq.addEventListener) mq.addEventListener("change", reset);
  else if (mq.addListener) mq.addListener(reset);
  window.addEventListener("pageshow", reset);
})();
