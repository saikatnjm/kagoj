// Kagoj updates Worker. Every 15 minutes it fetches each official page in src/data/watch.ts, extracts
// notice/result/circular links, and records new ones. Visitors read GET /status; browsers that tapped
// "alert me" get a Web Push when a watched page posts something new. Free-plan friendly: one row per
// target, written only on change; one push per target per run; /status served from the edge cache.
import { WATCH } from "../../../src/data/watch";
import { encrypt, vapidJwt, okSubscription } from "./webpush.js";

interface Env {
  DB: D1Database;
  VAPID_PUBLIC_KEY: string;
  VAPID_PRIVATE_JWK: string;
}

type Item = { t: string; u: string; at: number };

const ORIGIN_OK = /^(https:\/\/kagoj\.pages\.dev|https:\/\/[a-z0-9-]+\.kagoj\.pages\.dev|http:\/\/localhost:\d+)$/;
// strong words only: menus ("তালিকা", "আবেদন", "admission") would otherwise flood the list
const KEYWORDS = /বিজ্ঞপ্তি|নোটিশ|নোটিস|ফলাফল|রেজাল্ট|নিয়োগ|সার্কুলার|প্রবেশপত্র|ভর্তি পরীক্ষা|মেধা ?তালিকা|অপেক্ষমাণ|result|notice|circular|admit card|recruitment|merit list|vacanc/i;
const SKIP = /^(home|হোম|login|লগইন|contact|যোগাযোগ|about|faq|sitemap|english|বাংলা|more|আরও|details|বিস্তারিত|read more|click here|download|ডাউনলোড|view|দেখুন|vice chancellor)$/i;
const MAX_ITEMS = 40;
const PER_RUN_PUSH = 30;

const cors = (origin: string | null): Record<string, string> =>
  origin && ORIGIN_OK.test(origin)
    ? { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Max-Age": "86400", Vary: "Origin" }
    : {};
const json = (body: unknown, status: number, origin: string | null, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...extra, ...cors(origin) } });

const decode = (s: string) =>
  s
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/\s+/g, " ")
    .trim();

/** Notice-like links (and dated <option>s, e.g. result exam/year lists) in page order. */
export function extractItems(html: string, base: string): { t: string; u: string }[] {
  const out: { t: string; u: string }[] = [];
  const seen = new Set<string>();
  const add = (t: string, u: string) => {
    const key = `${t}|${u}`;
    if (seen.has(key) || out.length >= MAX_ITEMS) return;
    seen.add(key);
    out.push({ t: t.slice(0, 220), u });
  };
  // JSON notice feeds (single-page admission portals, e.g. KU): any object with a title is a notice
  const raw = html.trimStart();
  if (raw.startsWith("{") || raw.startsWith("[")) {
    const walk = (v: unknown, depth: number): void => {
      if (depth > 6 || out.length >= MAX_ITEMS || !v || typeof v !== "object") return;
      if (Array.isArray(v)) return v.forEach((x) => walk(x, depth + 1));
      const o = v as Record<string, unknown>;
      const t = [o.title_bn, o.title].find((x) => typeof x === "string" && x.trim().length >= 4) as string | undefined;
      if (t) {
        const date = typeof o.published_on === "string" ? ` (${o.published_on})` : "";
        const href = [o.document_url, o.url, o.link, o.file].find((x) => typeof x === "string" && x) as string | undefined;
        let u = base;
        try {
          if (href) u = new URL(href, base).href;
        } catch {
          /* keep base */
        }
        return add(decode(t) + date, u);
      }
      for (const x of Object.values(o)) walk(x, depth + 1);
    };
    try {
      walk(JSON.parse(raw), 0);
    } catch {
      /* not JSON after all */
    }
    return out;
  }
  const body = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ");
  // national portal (gov.bd V2) notice tables: <td data-column="title">…</td> … <a href="…pdf">
  for (const row of body.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const r = row[1].replace(/<!--[\s\S]*?-->/g, " ");
    const title = r.match(/data-column="title"[^>]*>([\s\S]*?)<\/td>/i);
    if (!title) continue;
    const t = decode(title[1]);
    const date = r.match(/data-column="publish_date"[^>]*>([\s\S]*?)<\/td>/i);
    const link = r.match(/href\s*=\s*["']([^"'#]+)["']/i);
    let u = base;
    try {
      if (link) u = new URL(link[1], base).href;
    } catch {
      /* keep base */
    }
    if (t.length >= 4) add(date ? `${t} (${decode(date[1])})` : t, u);
  }
  if (out.length) return out;
  const re = /<a\b[^>]*?href\s*=\s*["']([^"'#][^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
  for (let m; (m = re.exec(body)); ) {
    const text = decode(m[2]);
    const href = m[1].trim();
    if (text.length < 6 || text.length > 300 || SKIP.test(text) || /^(javascript|mailto|tel):/i.test(href)) continue;
    const hrefHint = /\.pdf(\?|$)|\/notices?\/|circular|\/results?\b|recruit|admit/i.test(href);
    if (!KEYWORDS.test(text) && !hrefHint) continue;
    let u: string;
    try {
      u = new URL(href, base).href;
    } catch {
      continue;
    }
    add(text, u);
  }
  // exam/year pickers (education board results): a new year appearing = new results published
  for (const m of body.matchAll(/<option\b[^>]*>([^<]{2,80})<\/option>/gi)) {
    const t = decode(m[1]);
    if (/20\d\d/.test(t)) add(t, base);
  }
  return out;
}

async function check(env: Env, now: number) {
  const prev = new Map<string, { items: Item[]; ok: number }>();
  const rows = await env.DB.prepare("SELECT id, items, ok FROM targets").all<{ id: string; items: string; ok: number }>();
  for (const r of rows.results ?? []) prev.set(r.id, { items: JSON.parse(r.items), ok: r.ok });

  const results = await Promise.allSettled(
    WATCH.map(async (w) => {
      const res = await fetch(w.url, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; KagojWatch/1.0; +https://kagoj.pages.dev)", Accept: "text/html,*/*" },
        redirect: "follow",
        signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const html = (await res.text()).slice(0, 2_000_000);
      return extractItems(html, res.url || w.url);
    }),
  );

  const stmts: D1PreparedStatement[] = [];
  for (let i = 0; i < WATCH.length; i++) {
    const w = WATCH[i];
    const r = results[i];
    const old = prev.get(w.id);
    if (r.status === "rejected") {
      if (old && !old.ok) continue; // already marked as failing
      const msg = String((r.reason as Error)?.message ?? r.reason).slice(0, 200);
      stmts.push(
        env.DB.prepare("INSERT INTO targets (id, ok, error, checked_at) VALUES (?, 0, ?, ?) ON CONFLICT(id) DO UPDATE SET ok = 0, error = excluded.error, checked_at = excluded.checked_at").bind(w.id, msg, now),
      );
      continue;
    }
    const baseline = !old || old.items.length === 0;
    const oldAt = new Map((old?.items ?? []).map((x) => [`${x.t}|${x.u}`, x.at]));
    const items: Item[] = r.value.map((x) => ({ ...x, at: oldAt.get(`${x.t}|${x.u}`) ?? (baseline ? 0 : now) }));
    const fresh = items.filter((x) => x.at === now);
    const changed = baseline || fresh.length > 0 || items.length !== (old?.items.length ?? 0);
    if (changed) {
      stmts.push(
        env.DB.prepare(
          "INSERT INTO targets (id, items, ok, error, checked_at, changed_at) VALUES (?, ?, 1, NULL, ?, ?) ON CONFLICT(id) DO UPDATE SET items = excluded.items, ok = 1, error = NULL, checked_at = excluded.checked_at, changed_at = CASE WHEN ? > 0 THEN excluded.changed_at ELSE targets.changed_at END",
        ).bind(w.id, JSON.stringify(items), now, fresh.length ? now : 0, fresh.length),
      );
    } else if (old && !old.ok) {
      stmts.push(env.DB.prepare("UPDATE targets SET ok = 1, error = NULL WHERE id = ?").bind(w.id));
    }
    // queue pushes for subscribers of this target (at most 3 new items per run)
    if (fresh.length) {
      const subs = await env.DB.prepare("SELECT endpoint FROM subs WHERE ',' || targets || ',' LIKE ?").bind(`%,${w.id},%`).all<{ endpoint: string }>();
      const body = fresh.length === 1 ? fresh[0].t : `${fresh.length}টি নতুন নোটিশ — ${fresh[0].t}`;
      const payload = JSON.stringify({ title: `🔔 ${w.name.bn}`, body, url: fresh.length === 1 ? fresh[0].u : w.link ?? w.url });
      for (const s of subs.results ?? []) stmts.push(env.DB.prepare("INSERT INTO outbox (endpoint, payload, created_at) VALUES (?, ?, ?)").bind(s.endpoint, payload, now));
    }
  }
  stmts.push(env.DB.prepare("INSERT INTO meta (k, v) VALUES ('last_run', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(String(now)));
  await env.DB.batch(stmts);
}

async function flush(env: Env) {
  if (!env.VAPID_PRIVATE_JWK) return;
  const q = await env.DB.prepare("SELECT o.id, o.endpoint, o.payload, s.p256dh, s.auth FROM outbox o JOIN subs s ON s.endpoint = o.endpoint ORDER BY o.id LIMIT ?")
    .bind(PER_RUN_PUSH)
    .all<{ id: number; endpoint: string; payload: string; p256dh: string; auth: string }>();
  const jwk = JSON.parse(env.VAPID_PRIVATE_JWK);
  const done: number[] = [];
  const gone: string[] = [];
  await Promise.allSettled(
    (q.results ?? []).map(async (m) => {
      const body = await encrypt(m.p256dh, m.auth, m.payload);
      const jwt = await vapidJwt(jwk, new URL(m.endpoint).origin, "https://kagoj.pages.dev");
      const r = await fetch(m.endpoint, {
        method: "POST",
        body,
        headers: { TTL: "86400", Urgency: "high", "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", Authorization: `vapid t=${jwt}, k=${env.VAPID_PUBLIC_KEY}` },
      });
      done.push(m.id);
      if (r.status === 404 || r.status === 410) gone.push(m.endpoint);
    }),
  );
  const stmts = [
    ...done.map((id) => env.DB.prepare("DELETE FROM outbox WHERE id = ?").bind(id)),
    ...gone.flatMap((e) => [env.DB.prepare("DELETE FROM subs WHERE endpoint = ?").bind(e), env.DB.prepare("DELETE FROM outbox WHERE endpoint = ?").bind(e)]),
    env.DB.prepare("DELETE FROM outbox WHERE created_at < ?").bind(Date.now() - 2 * 86400000), // stale
  ];
  await env.DB.batch(stmts);
}

export default {
  async scheduled(event: ScheduledController, env: Env, ctx: ExecutionContext) {
    void event;
    await check(env, Date.now());
    ctx.waitUntil(flush(env));
  },

  async fetch(req: Request, env: Env): Promise<Response> {
    const origin = req.headers.get("Origin");
    const url = new URL(req.url);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });

    if (req.method === "GET" && url.pathname === "/status") {
      // edge cache: most visitors never reach D1
      const cache = caches.default;
      const key = new Request(`${url.origin}/status`, { method: "GET" });
      const hit = await cache.match(key);
      const out = (res: Response) => {
        const h = new Headers(res.headers);
        for (const [k, v] of Object.entries(cors(origin))) h.set(k, v);
        return new Response(res.body, { status: res.status, headers: h });
      };
      if (hit) return out(hit);
      const [rows, meta] = await Promise.all([
        env.DB.prepare("SELECT id, items, ok, error, changed_at FROM targets").all<{ id: string; items: string; ok: number; error: string | null; changed_at: number }>(),
        env.DB.prepare("SELECT v FROM meta WHERE k = 'last_run'").first<{ v: string }>(),
      ]);
      const lastRun = Number(meta?.v ?? 0);
      const live = new Set(WATCH.map((w) => w.id));
      const targets = (rows.results ?? [])
        .filter((r) => live.has(r.id))
        .map((r) => ({ id: r.id, ok: !!r.ok, error: r.error, checkedAt: lastRun, changedAt: r.changed_at, items: (JSON.parse(r.items) as Item[]).slice(0, 15) }));
      const res = new Response(JSON.stringify({ now: Date.now(), targets }), { headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=300" } });
      await cache.put(key, res.clone());
      return out(res);
    }

    if (req.method === "GET" && url.pathname === "/vapid") return json({ key: env.VAPID_PUBLIC_KEY }, 200, origin, { "Cache-Control": "public, max-age=86400" });

    if (req.method === "POST" && url.pathname === "/subscribe") {
      if (!origin || !ORIGIN_OK.test(origin)) return json({ error: "origin" }, 403, origin);
      const body = (await req.json().catch(() => null)) as { sub?: { endpoint: string; keys: { p256dh: string; auth: string } }; targets?: string[] } | null;
      const ids = new Set(WATCH.map((w) => w.id));
      const targets = (body?.targets ?? []).filter((t) => ids.has(t)).slice(0, 40);
      if (!body?.sub || !okSubscription(body.sub) || !targets.length) return json({ error: "bad request" }, 400, origin);
      await env.DB.prepare(
        "INSERT INTO subs (endpoint, p256dh, auth, targets, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(endpoint) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth, targets = excluded.targets",
      )
        .bind(body.sub.endpoint, body.sub.keys.p256dh, body.sub.keys.auth, targets.join(","), Date.now())
        .run();
      return json({ ok: true, targets }, 200, origin);
    }

    if (req.method === "POST" && url.pathname === "/unsubscribe") {
      if (!origin || !ORIGIN_OK.test(origin)) return json({ error: "origin" }, 403, origin);
      const body = (await req.json().catch(() => null)) as { endpoint?: string } | null;
      if (body?.endpoint) await env.DB.prepare("DELETE FROM subs WHERE endpoint = ?").bind(body.endpoint).run();
      return json({ ok: true }, 200, origin);
    }

    return json({ service: "kagoj-watch", endpoints: ["/status", "/vapid", "POST /subscribe", "POST /unsubscribe"] }, 200, origin);
  },
};
