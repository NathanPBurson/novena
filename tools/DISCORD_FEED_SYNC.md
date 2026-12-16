# From the Discord: site sync (Joan, Dec 16 2026)

Nathan (Dec 16 2026, 12:42 AM ET): the site should auto-update from posts Joan makes on Discord.

## What it does
`tools/discord_feed_sync.py` reads **Joan's own bot posts** from public Pio Discord channels and writes
`data/discord_feed.json` and `discord/index.html` (https://nathanpburson.github.io/novena/discord/).
Every item links back to its Discord message (forum threads link to the thread).

Sources (allowlist): #gazette-feed (forum, one item per Joan thread), #announcementz, #liturgy-of-the-hours
(messages of one Hour are grouped into one item), #prayerz (only if Joan posts there).

Safety: DMs are never read; a channel (or its category) where @everyone is denied View Channel is skipped;
only messages authored by Joan's bot user are kept; user/role mentions are stripped; items containing an
e-mail address, phone number, or private-lane words are dropped.

## Routine command
Run from the dedicated checkout `/workspace/novena_feed_sync` (a git worktree of NathanPBurson/novena on local branch
`feed-sync-main`, which tracks origin/main; `main` itself is checked out in `/workspace/novena_site`, which has unrelated local dirt and is not touched):

```
cd /workspace/novena_feed_sync && python3 tools/discord_feed_sync.py --commit
```

- `--commit` fetches origin/main and fast-forwards this checkout to it (stops with exit 1 if it cannot), refreshes, and commits ONLY `data/discord_feed.json` and
  `discord/index.html`, then rebases and pushes to `main`. If nothing changed it commits nothing.
- `--dry-run` fetches and prints what would be kept, writing nothing.
- Needs `$DISCORD_BOT_TOKEN` in the environment (never printed) and the `gh` git credential already set up.
- Suggested schedule: every 2 hours from 7 AM to 11 PM ET. Each run is a few dozen small API reads.
- Exit code 0 = ok, 1 = error (message on stderr).

GitHub Pages redeploys about a minute after the push. Check: `curl -s -o /dev/null -w '%{http_code}' https://nathanpburson.github.io/novena/discord/`
