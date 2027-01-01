#!/usr/bin/env python3
"""Discord -> site sync: "From the Discord" (Joan, Dec 16 2026).

Reads Joan's OWN bot posts from an allowlist of PUBLIC Pio Discord channels and writes:
  data/discord_feed.json   the latest posts (title, excerpt, channel, time, link back to the Discord message)
  discord/index.html       the "From the Discord" page (static list for embeds/no-JS + live refresh from the JSON)

Safety rules (hard):
  * Only channels listed in SOURCES are read. DMs are never read.
  * Before reading, each channel (and its category) is checked: if @everyone is denied View Channel, it is skipped.
  * Only messages authored by Joan's bot user are kept. Member posts and member names are never included.
  * User/role mentions are stripped; e-mail addresses, phone numbers and private-lane words drop the whole item.
  * The bot token is read from $DISCORD_BOT_TOKEN and never printed.

Usage (from the repo root):
  python3 tools/discord_feed_sync.py              # refresh the JSON + page in the working tree
  python3 tools/discord_feed_sync.py --dry-run    # fetch and report only, write nothing
  python3 tools/discord_feed_sync.py --commit     # refresh, then commit ONLY those two files and push HEAD to origin main
Exit code 0 = ok (changed or not), 1 = error.
"""
import os, sys, json, re, html, time, subprocess, urllib.request, urllib.error
from datetime import datetime, timezone, timedelta

GUILD = "1446295423630184551"
JOAN_BOT_ID = "1545854598361645157"
API = "https://discord.com/api/v10"
VIEW = 1 << 10
MAX_ITEMS = 30
PER_SOURCE = 12
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_JSON = os.path.join(ROOT, "data", "discord_feed.json")
OUT_HTML = os.path.join(ROOT, "discord", "index.html")
SITE = "https://nathanpburson.github.io/novena/"
BT = chr(96)

SOURCES = [
    {"id": "1582576553290895362", "name": "gazette-feed", "label": "Gazette Feed", "kind": "forum", "icon": "📰"},
    {"id": "1544159056531554365", "name": "announcementz", "label": "Announcements", "kind": "text", "icon": "📣"},
    {"id": "1563734466646642688", "name": "liturgy-of-the-hours", "label": "Liturgy of the Hours", "kind": "text", "icon": "🙏"},
    {"id": "1544387403458814032", "name": "prayerz", "label": "Prayer", "kind": "text", "icon": "🕯️"},
]

BLOCK_WORDS = ["site links: pio", "genevieve", "genny", "heart lock", "heart-lock", "password", "nya"]
RE_EMAIL = re.compile(r"[\w.+-]+@[\w-]+\.[\w.]+")
RE_PHONE = re.compile(r"(?<!\d)(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}(?!\d)")

TOKEN = os.environ.get("DISCORD_BOT_TOKEN", "")

def api(path):
    for attempt in range(4):
        req = urllib.request.Request(API + path, headers={"Authorization": "Bot " + TOKEN, "User-Agent": "DiscordBot (https://nathanpburson.github.io/novena/, 1.0)"})
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code == 429:
                try: wait = float(json.load(e).get("retry_after", 2))
                except Exception: wait = 2
                time.sleep(min(wait, 30) + 0.5); continue
            raise RuntimeError("Discord API %s on %s" % (e.code, path.split("?")[0]))
        except urllib.error.URLError as e:
            if attempt == 3: raise RuntimeError("network error: %s" % e.reason)
            time.sleep(2)
    raise RuntimeError("rate limited too often")

def everyone_denied(ch, chans):
    def denied(c):
        return any(o.get("id") == GUILD and int(o.get("deny", 0)) & VIEW for o in (c or {}).get("permission_overwrites", []))
    return denied(ch) or denied(chans.get(ch.get("parent_id")))

def clean(text):
    t = text or ""
    t = re.sub(r"<a?:\w+:\d+>", "", t)
    t = re.sub(r"<@[!&]?\d+>", "", t)
    t = re.sub(r"@everyone|@here", "", t)
    t = re.sub(r"<#\d+>", "", t)
    t = re.sub(r"\[([^\]]+)\]\(<?(https?://[^)>\s]+)>?\)", r"\1", t)
    t = re.sub(r"<https?://[^>\s]+>", "", t)
    t = t.replace("\u200b", "")
    t = re.sub("[*" + BT + "~_]+", "", t)
    t = re.sub(r"^\s*#+\s*", "", t, flags=re.M)
    t = re.sub(r"[ \t]+", " ", t)
    t = re.sub(r"\s*\n\s*", "\n", t).strip()
    return t

def first_url(text):
    m = re.search(r"https?://[^\s<>)\]]+", text or "")
    return m.group(0) if m else ""

def blocked(text):
    low = text.lower()
    return any(wd in low for wd in BLOCK_WORDS) or bool(RE_EMAIL.search(text)) or bool(RE_PHONE.search(text))

def excerpt(text, n=240):
    t = " ".join(text.split())
    return t if len(t) <= n else t[:n].rsplit(" ", 1)[0] + "…"

def is_joan(m):
    a = m.get("author") or {}
    return a.get("id") == JOAN_BOT_ID

def item(src, msg, title, body):
    text = clean(body)
    ttl = clean(title) if title else ""
    if not ttl:
        lines = [l for l in text.split("\n") if l.strip()]
        ttl = lines[0] if lines else ""
        text = "\n".join(lines[1:]) if len(lines) > 1 else ""
    if not ttl and not text:
        return None
    if blocked(ttl + " " + text + " " + (body or "")):
        return None
    return {
        "id": msg["id"],
        "channel": src["name"],
        "channel_label": src["label"],
        "icon": src["icon"],
        "title": excerpt(ttl, 140),
        "excerpt": excerpt(text) if text.strip() != ttl.strip() else "",
        "posted_utc": msg["timestamp"],
        "url": "https://discord.com/channels/%s/%s/%s" % (GUILD, src["id"], msg["id"]),
        "external_url": first_url(body or ""),
    }

def collect_text(src):
    out = []
    msgs = api("/channels/%s/messages?limit=100" % src["id"])
    for m in msgs:
        if not is_joan(m) or m.get("type", 0) not in (0, 19):
            continue
        body = m.get("content", "")
        if not body.strip() and m.get("embeds"):
            e = m["embeds"][0]; body = (e.get("title") or "") + "\n" + (e.get("description") or "")
        it = item(src, m, "", body)
        if it: out.append(it)
    if src["name"] == "liturgy-of-the-hours":
        out = group_hours(out)
    return out

def group_hours(posts):
    """Liturgy posts come as several messages per Hour within a few minutes; keep one item per Hour."""
    groups = []
    for p in sorted(posts, key=lambda x: x["posted_utc"]):  # oldest first; replies follow the heading
        ts = datetime.fromisoformat(p["posted_utc"].replace("Z", "+00:00"))
        if groups and (ts - groups[-1][0]).total_seconds() <= 20 * 60:
            groups[-1][1].append(p)
        else:
            groups.append((ts, [p]))
    out = []
    for _, g in groups:
        head = dict(g[0])
        if len(g) > 1 and not head["excerpt"]:
            nxt = next((x for x in g[1:] if x["title"]), None)
            if nxt: head["excerpt"] = excerpt(nxt["title"] + (" " + nxt["excerpt"] if nxt["excerpt"] else ""))
        out.append(head)
    return out

def collect_forum(src):
    out, threads = [], {}
    act = api("/guilds/%s/threads/active" % GUILD)
    for t in act.get("threads", []):
        if t.get("parent_id") == src["id"]: threads[t["id"]] = t
    try:
        arc = api("/channels/%s/threads/archived/public?limit=50" % src["id"])
        for t in arc.get("threads", []): threads[t["id"]] = t
    except RuntimeError:
        pass
    for tid, t in threads.items():
        if t.get("owner_id") != JOAN_BOT_ID:
            continue
        try:
            starter = api("/channels/%s/messages/%s" % (tid, tid))
        except RuntimeError:
            continue
        if not is_joan(starter):
            continue
        it = item(src, starter, t.get("name", ""), starter.get("content", ""))
        if it:
            it["url"] = "https://discord.com/channels/%s/%s" % (GUILD, tid)
            out.append(it)
    return out

def et(ts):
    d = datetime.fromisoformat(ts.replace("Z", "+00:00"))
    try:
        from zoneinfo import ZoneInfo
        d = d.astimezone(ZoneInfo("America/New_York"))
    except Exception:
        d = d.astimezone(timezone(timedelta(hours=-5)))
    return d.strftime("%a %b ") + str(d.day) + ", " + d.strftime("%I:%M %p").lstrip("0") + " ET"

def render_list(items):
    if not items:
        return '<p class="lu-muted">No posts yet. Joan is warming up the printing press.</p>'
    rows = []
    for it in items:
        rows.append(
            '<li class="df-item"><div class="df-meta"><span class="lu-chip">%s %s</span> <time datetime="%s">%s</time></div>'
            '<h3 class="df-title"><a href="%s" rel="noopener">%s</a></h3>%s'
            '<p class="df-link"><a href="%s" rel="noopener">Open in Discord &rarr;</a></p></li>' % (
                it["icon"], html.escape(it["channel_label"]), html.escape(it["posted_utc"]), html.escape(et(it["posted_utc"])),
                html.escape(it["url"]), html.escape(it["title"]),
                ('<p class="df-excerpt">%s</p>' % html.escape(it["excerpt"])) if it["excerpt"] else "",
                html.escape(it["url"])))
    return '<ul class="lu-list df-list">' + "\n".join(rows) + "</ul>"

PAGE = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><link rel="manifest" href="../manifest.webmanifest"><meta name="theme-color" content="#0a1030"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Lost Sheep">
<title>From the Discord · Pio's Lost Sheep</title><meta name="description" content="Joan's latest posts from the Pio's Lost Sheep Discord: Gazette Feed stories, announcements, the Liturgy of the Hours and prayer."><link rel="canonical" href="@@SITE@@discord/">
<meta property="og:type" content="website"><meta property="og:site_name" content="Pio's Lost Sheep"><meta property="og:title" content="From the Discord · Pio's Lost Sheep"><meta property="og:description" content="Joan's latest posts from the Pio's Lost Sheep Discord: Gazette Feed stories, announcements, the Liturgy of the Hours and prayer."><meta property="og:url" content="@@SITE@@discord/"><meta property="og:image" content="@@SITE@@images/header.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" sizes="32x32" href="../favicon-32.png"><link rel="apple-touch-icon" sizes="180x180" href="../apple-touch-icon.png"><link rel="stylesheet" href="../css/lu.css?v=mobilenav20270101"><link rel="stylesheet" href="../css/share.css?v=1">
<style>.df-list{list-style:none;padding:0}.df-item{padding:12px 0;border-bottom:1px solid #ffffff22}.df-meta{font-size:13px;opacity:.9}.df-title{margin:.3em 0;font-size:19px}.df-title a{color:#ffd47a;text-decoration:none}.df-excerpt{margin:.2em 0;white-space:pre-line}.df-link{margin:.2em 0;font-size:14px}.df-filters{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.df-filters button{cursor:pointer}</style></head>
<body class="lu"><div class="lu-hud-top app-bar"><a class="app-btn" id="app-back" href="../" aria-label="Back">&#8249; Back</a><a class="app-btn" href="../" aria-label="Home">&#8962; Home</a><a class="lu-brand" href="../"><img class="lu-avatar" src="../images/channel_avatar_96.png" alt="" width="32" height="32" style="width:32px;height:32px;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:8px">Pio's Lost Sheep</a>
<span class="lu-clock" id="lu-clock" aria-hidden="true"></span><nav class="lu-nav"><a href="../">Home</a><a href="../novena/">Novena</a><a href="../day/">Daily Pages</a><a href="../readings/">Mass Readings</a><a href="../hours/">Liturgy of the Hours</a><a href="../language/">Language School</a><a href="../episodes/">Episodes</a><a href="https://www.youtube.com/channel/UCSadxDY_Q3o_ELwXacDTP6A/live" rel="noopener">Live</a><a class="nav-myspace" href="../p-3614753af323c33dbbf24ebd/" rel="nofollow">&#128274; Account</a></nav></div><script>(function(){var c=document.getElementById("lu-clock");function t(){c.textContent=new Date().toLocaleString("en-US",{timeZone:"America/New_York",weekday:"short",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})}t();setInterval(t,30000)})()</script>
<script src="../js/appbar.js?v=mobilenav20270101"></script>
<main class="lu-wrap">
<section class="lu-panel" data-share-slot>
  <div class="lu-tabhead">From the Discord</div>
  <p>Joan's latest posts from the Pio's Lost Sheep Discord: Gazette Feed stories, announcements, the Liturgy of the Hours and prayer. Tap any headline to jump back to the original post. Only Joan's own posts from public channels show up here; the sheep's private chats stay private.</p>
  <p class="lu-muted" id="df-updated">Updated @@UPDATED@@</p>
  <div class="df-filters" id="df-filters"></div>
  <div id="df-feed">
@@LIST@@
  </div>
  <p class="lu-muted">More short links: <a href="../links/">Site Links</a> &middot; <a href="../today/">Today's readings</a> &middot; <a href="../language/">Language School</a></p>
</section>
</main>
<footer class="lu-foot">Fan-made devotional site; not affiliated with any game or toy company. Ad Jesum per Mariam.</footer>
<script src="../js/share.js?v=1" defer></script>
<script>
(function(){
  var feed=document.getElementById("df-feed"), filters=document.getElementById("df-filters"), upd=document.getElementById("df-updated");
  function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
  function when(ts){try{return new Date(ts).toLocaleString("en-US",{timeZone:"America/New_York",weekday:"short",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})+" ET"}catch(e){return ts}}
  function draw(items,filter){
    var list=items.filter(function(it){return !filter||it.channel===filter});
    if(!list.length){feed.innerHTML="<p class='lu-muted'>Nothing here yet.</p>";return}
    feed.innerHTML='<ul class="lu-list df-list">'+list.map(function(it){
      return '<li class="df-item"><div class="df-meta"><span class="lu-chip">'+esc(it.icon)+" "+esc(it.channel_label)+'</span> <time datetime="'+esc(it.posted_utc)+'">'+esc(when(it.posted_utc))+'</time></div>'+
        '<h3 class="df-title"><a href="'+esc(it.url)+'" rel="noopener">'+esc(it.title)+'</a></h3>'+(it.excerpt?'<p class="df-excerpt">'+esc(it.excerpt)+'</p>':"")+
        '<p class="df-link"><a href="'+esc(it.url)+'" rel="noopener">Open in Discord &rarr;</a></p></li>'}).join("")+"</ul>";
  }
  fetch("../data/discord_feed.json",{cache:"no-cache"}).then(function(r){return r.ok?r.json():null}).then(function(d){
    if(!d||!Array.isArray(d.items))return;
    if(d.updated_utc)upd.textContent="Updated "+when(d.updated_utc);
    var chans=[];d.items.forEach(function(it){if(!chans.some(function(c){return c[0]===it.channel}))chans.push([it.channel,it.icon+" "+it.channel_label])});
    var cur="";
    function buttons(){filters.innerHTML="";[["","All"]].concat(chans).forEach(function(c){var b=document.createElement("button");b.type="button";b.className="lu-btn sm"+(cur===c[0]?" gold":"");b.textContent=c[1];b.addEventListener("click",function(){cur=c[0];buttons();draw(d.items,cur)});filters.appendChild(b)})}
    if(chans.length>1)buttons();
    draw(d.items,"");
  }).catch(function(){});
})();
</script>
</body></html>
"""

def git(*args, check=True):
    return subprocess.run(["git"] + list(args), cwd=ROOT, capture_output=True, text=True, check=check)

def main():
    dry = "--dry-run" in sys.argv
    commit = "--commit" in sys.argv
    if not TOKEN:
        print("discord_feed_sync: DISCORD_BOT_TOKEN is not set", file=sys.stderr); return 1
    if commit:
        # Dedicated checkout (may be a local branch such as feed-sync-main, since main is checked out in /workspace/novena_site).
        git("fetch", "-q", "origin", "main")
        if git("merge", "-q", "--ff-only", "origin/main", check=False).returncode != 0:
            print("discord_feed_sync: this checkout cannot fast-forward to origin/main; not committing", file=sys.stderr); return 1
    chans = {c["id"]: c for c in api("/guilds/%s/channels" % GUILD)}
    items, report = [], []
    for src in SOURCES:
        ch = chans.get(src["id"])
        if not ch:
            report.append("%s: not found, skipped" % src["name"]); continue
        if everyone_denied(ch, chans):
            report.append("%s: private (everyone denied View), skipped" % src["name"]); continue
        got = collect_forum(src) if src["kind"] == "forum" else collect_text(src)
        report.append("%s: %d Joan posts" % (src["name"], len(got)))
        items += got
    items.sort(key=lambda x: x["posted_utc"], reverse=True)
    # Keep the feed mixed: at most PER_SOURCE items from any one channel, newest first.
    picked, counts = [], {}
    for it in items:
        if counts.get(it["channel"], 0) >= PER_SOURCE: continue
        counts[it["channel"]] = counts.get(it["channel"], 0) + 1
        picked.append(it)
    items = picked[:MAX_ITEMS]
    now = datetime.now(timezone.utc).replace(microsecond=0).isoformat()
    old = None
    if os.path.exists(OUT_JSON):
        try: old = json.load(open(OUT_JSON, encoding="utf-8"))
        except Exception: old = None
    same = bool(old) and old.get("items") == items
    data = {"updated_utc": (old.get("updated_utc") if same else now), "sources": [s["name"] for s in SOURCES], "note": "Joan's own posts from public Pio Discord channels only.", "items": items}
    print("discord_feed_sync: " + "; ".join(report) + "; kept %d; %s" % (len(items), "no change" if same else "changed"))
    if dry:
        for it in items[:10]: print("  ", et(it["posted_utc"]), "|", it["channel_label"], "|", it["title"][:90])
        return 0
    if not same:
        os.makedirs(os.path.dirname(OUT_JSON), exist_ok=True)
        with open(OUT_JSON, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=1); f.write("\n")
    os.makedirs(os.path.dirname(OUT_HTML), exist_ok=True)
    page = PAGE.replace("@@SITE@@", SITE).replace("@@UPDATED@@", html.escape(et(data["updated_utc"]))).replace("@@LIST@@", render_list(items))
    prev = open(OUT_HTML, encoding="utf-8").read() if os.path.exists(OUT_HTML) else ""
    if page != prev:
        with open(OUT_HTML, "w", encoding="utf-8") as f: f.write(page)
    if commit:
        git("add", "data/discord_feed.json", "discord/index.html")
        if git("diff", "--cached", "--quiet", check=False).returncode != 0:
            git("commit", "-q", "-m", "From the Discord: refresh Joan's latest public posts")
            git("pull", "-q", "--rebase", "--autostash", "origin", "main")
            git("push", "-q", "origin", "HEAD:main")
            print("discord_feed_sync: committed and pushed")
        else:
            print("discord_feed_sync: nothing to commit")
    return 0

if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as e:
        print("discord_feed_sync: error: %s" % e, file=sys.stderr); sys.exit(1)
