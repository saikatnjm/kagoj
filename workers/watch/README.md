# kagoj-watch (Cloudflare Worker, free plan)

Checks the official pages listed in `src/data/watch.ts` every 15 minutes, keeps the latest notice links in
D1, serves `GET /status` (edge-cached 5 min) to the site's `/updates/` page, and sends one Web Push per
site per run to browsers that tapped 🔔. Writes to D1 only when something changes.

Deploy from this folder (wrangler logged in to the owner's Cloudflare account):

```bash
npx wrangler d1 execute kagoj-watch --remote --file schema.sql   # first time only
npx wrangler deploy
```

Secrets: `VAPID_PRIVATE_JWK` (`npx wrangler secret put VAPID_PRIVATE_JWK`). The public key is in `wrangler.toml`.
Web Push helpers (`src/webpush.js`) are copied from amardin's reminders Worker (same author).

Adding a site: add it to `WATCH` in `src/data/watch.ts`, check `/status` after the next run shows real
notices (not menu links), then redeploy both the Worker and the site.
