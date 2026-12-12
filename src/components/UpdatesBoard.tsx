"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { Lang } from "@/lib/site";
import { href, WATCH_API } from "@/lib/site";
import { n, toBnDigits } from "@/lib/i18n";
import { WATCH, WATCH_CATEGORIES, type WatchCategory } from "@/data/watch";
import { Skeleton } from "./ui/feedback";
import { toast } from "./ui/toast";

type Item = { t: string; u: string; at: number };
type TargetState = { id: string; ok: boolean; error: string | null; checkedAt: number; changedAt: number; items: Item[] };
type Tab = WatchCategory | "all";

const DAY = 86400000;
const subscribeNow = () => () => {};
const getNow = () => Math.floor(Date.now() / 30000) * 30000;
const SUB_KEY = "kagoj:alerts";

function ago(ms: number, lang: Lang) {
  const m = Math.max(0, Math.round(ms / 60000));
  const bn = lang === "bn";
  const t = m < 1 ? (bn ? "এইমাত্র" : "just now") : m < 60 ? (bn ? `${m} মিনিট আগে` : `${m} min ago`) : m < 1440 ? (bn ? `${Math.round(m / 60)} ঘণ্টা আগে` : `${Math.round(m / 60)} h ago`) : bn ? `${Math.round(m / 1440)} দিন আগে` : `${Math.round(m / 1440)} d ago`;
  return bn ? toBnDigits(t) : t;
}

function Countdown({ at, lang }: { at: string; lang: Lang }) {
  const now = useSyncExternalStore(subscribeNow, () => Math.floor(Date.now() / 1000) * 1000, () => 0);
  const left = Date.parse(at) - now;
  if (!now) return null;
  if (left <= 0) return <span className="font-bold text-emerald-700">{lang === "bn" ? "সময় হয়েছে — অফিসিয়াল সাইট দেখুন" : "It's time — check the official site"}</span>;
  const d = Math.floor(left / DAY);
  const h = Math.floor((left % DAY) / 3600000);
  const m = Math.floor((left % 3600000) / 60000);
  const s = Math.floor((left % 60000) / 1000);
  const txt = `${d ? `${d}d ` : ""}${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return <span className="font-mono text-lg font-bold tabular-nums text-rose-700">{lang === "bn" ? toBnDigits(txt.replace("d", " দিন")) : txt}</span>;
}

function readSubs(): string[] {
  try {
    return JSON.parse(localStorage.getItem(SUB_KEY) || "[]");
  } catch {
    return [];
  }
}

function urlB64ToUint8(b64: string) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

/** Live board of official notices/results with per-target push alerts. Data from the watch Worker. */
export default function UpdatesBoard({ lang, initialTab = "all" }: { lang: Lang; initialTab?: Tab }) {
  const bn = lang === "bn";
  const [tab, setTab] = useState<Tab>(initialTab);
  const [data, setData] = useState<{ now: number; targets: TargetState[] } | null>(null);
  const [loadErr, setLoadErr] = useState(false);
  const [subs, setSubs] = useState<string[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const now = useSyncExternalStore(subscribeNow, getNow, () => 0);

  const load = useCallback(async () => {
    try {
      const r = await fetch(`${WATCH_API}/status`, { cache: "no-store" });
      if (!r.ok) throw new Error(String(r.status));
      setData(await r.json());
      setLoadErr(false);
    } catch {
      setLoadErr(true);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSubs(readSubs());
    load(); // once per visit — no polling (keeps the server idle)
  }, [load]);

  const byId = useMemo(() => new Map((data?.targets ?? []).map((t) => [t.id, t])), [data]);
  const list = WATCH.filter((w) => tab === "all" || w.category === tab);
  const pushOk = typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

  async function toggleAlert(id: string) {
    const on = subs.includes(id);
    const next = on ? subs.filter((x) => x !== id) : [...subs, id];
    setBusyId(id);
    try {
      if (!pushOk) throw new Error(bn ? "এই ব্রাউজারে নোটিফিকেশন চলে না। আইফোনে আগে সাইটটি হোম স্ক্রিনে যোগ করুন (Share → Add to Home Screen)।" : "This browser can't receive notifications. On iPhone, add the site to the Home Screen first (Share → Add to Home Screen).");
      const reg = await navigator.serviceWorker.getRegistration();
      if (!reg) throw new Error(bn ? "অফলাইন সার্ভিস চালু হয়নি — পাতাটি রিলোড করে আবার চেষ্টা করুন।" : "The offline service isn't ready — reload the page and try again.");
      let sub = await reg.pushManager.getSubscription();
      if (next.length === 0) {
        if (sub) {
          await fetch(`${WATCH_API}/unsubscribe`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ endpoint: sub.endpoint }) });
          await sub.unsubscribe();
        }
      } else {
        if (Notification.permission !== "granted") {
          const p = await Notification.requestPermission();
          if (p !== "granted") throw new Error(bn ? "নোটিফিকেশনের অনুমতি দেওয়া হয়নি।" : "Notification permission was not given.");
        }
        if (!sub) {
          const { key } = await (await fetch(`${WATCH_API}/vapid`)).json();
          sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64ToUint8(key) });
        }
        const r = await fetch(`${WATCH_API}/subscribe`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sub: sub.toJSON(), targets: next }) });
        if (!r.ok) throw new Error(bn ? "সার্ভারে সাবস্ক্রাইব করা যায়নি।" : "Couldn't subscribe on the server.");
      }
      setSubs(next);
      try {
        localStorage.setItem(SUB_KEY, JSON.stringify(next));
      } catch {
        /* storage blocked */
      }
      toast(on ? (bn ? "🔕 অ্যালার্ট বন্ধ" : "🔕 Alert off") : bn ? "🔔 অ্যালার্ট চালু — নতুন নোটিশ এলে ফোনে জানাব" : "🔔 Alert on — we'll notify you of new notices", { vibrate: true });
    } catch (x) {
      toast(`⚠️ ${x instanceof Error ? x.message : String(x)}`);
    } finally {
      setBusyId(null);
    }
  }

  const tabs: Tab[] = ["all", ...(Object.keys(WATCH_CATEGORIES) as WatchCategory[]).filter((c) => WATCH.some((w) => w.category === c))];

  return (
    <div>
      <nav className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" aria-label={bn ? "বিভাগ" : "Categories"}>
        {tabs.map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ring-1 transition ${tab === t ? "bg-emerald-600 text-white ring-emerald-600" : "bg-white text-slate-700 ring-slate-200 hover:ring-emerald-400"}`}>
            {t === "all" ? (bn ? "সব" : "All") : WATCH_CATEGORIES[t][lang]}
          </button>
        ))}
      </nav>

      {loadErr && !data && <p className="mb-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">{bn ? "আপডেট সার্ভারে পৌঁছানো যাচ্ছে না — একটু পরে আবার দেখুন।" : "Can't reach the updates server — try again shortly."}</p>}

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {list.map((w) => {
          const s = byId.get(w.id);
          const fresh = s ? s.items.filter((i) => i.at > 0 && now - i.at < 3 * DAY) : [];
          const on = subs.includes(w.id);
          const canAlert = !!s && s.ok && s.items.length > 0;
          return (
            <article key={w.id} className="flex flex-col rounded-2xl bg-white p-4 ring-1 ring-slate-200">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-bold leading-snug">{w.name[lang]}</h2>
                {fresh.length > 0 && <span className="shrink-0 rounded-full bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-700">🆕 {n(fresh.length, lang)}</span>}
              </div>
              <div className="mt-0.5 text-xs text-slate-500">
                {!data ? (
                  <Skeleton className="h-3 w-32" />
                ) : !s ? (
                  bn ? "প্রথম চেক অপেক্ষমাণ…" : "Waiting for the first check…"
                ) : s.ok ? (
                  <>✅ {s.checkedAt ? <>{bn ? "চেক করা হয়েছে" : "Checked"} {ago(now - s.checkedAt, lang)}</> : bn ? "নিয়মিত চেক হচ্ছে" : "Checked regularly"}</>
                ) : (
                  <>⚠️ {bn ? "এখন অফিসিয়াল সাইট পড়া যাচ্ছে না" : "Can't read the official site right now"}</>
                )}
              </div>
              {w.countdown && (
                <div className="mt-2 rounded-xl bg-rose-50 p-2 text-sm ring-1 ring-rose-200">
                  ⏳ {w.countdown.label[lang]}: <Countdown at={w.countdown.at} lang={lang} />
                </div>
              )}
              <ul className="mt-3 flex-1 space-y-1.5 text-sm">
                {!data && [0, 1, 2].map((i) => <Skeleton key={i} className="h-4 w-full" />)}
                {s?.items.slice(0, 5).map((i) => (
                  <li key={i.t + i.u} className="flex gap-1.5">
                    {i.at > 0 && now - i.at < 3 * DAY ? <span className="mt-0.5 shrink-0 rounded bg-rose-600 px-1 text-[10px] font-bold text-white">{bn ? "নতুন" : "NEW"}</span> : <span className="shrink-0 text-slate-300">•</span>}
                    <a href={i.u} target="_blank" rel="noopener nofollow" className="line-clamp-2 text-slate-700 hover:text-emerald-700 hover:underline">
                      {i.t}
                    </a>
                  </li>
                ))}
                {s && s.ok && !s.items.length && <li className="text-slate-500">{bn ? "এই সাইটের নোটিশ এখানে দেখানো যাচ্ছে না — “অফিসিয়াল ↗” চেপে দেখুন। এই সাইটের অ্যালার্ট আপাতত কাজ করবে না।" : "Can't list this site's notices here — tap “Official ↗”. Alerts for this site don't work yet."}</li>}
              </ul>
              <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
                <button
                  type="button"
                  onClick={() => toggleAlert(w.id)}
                  disabled={busyId === w.id || (!canAlert && !on)}
                  title={!canAlert ? (bn ? "এই সাইটের অ্যালার্ট এখনো চালু হয়নি" : "Alerts for this site aren't available yet") : undefined}
                  aria-pressed={on}
                  className={`rounded-xl px-2 py-2 font-semibold ring-1 transition disabled:opacity-60 ${on ? "bg-amber-400 text-amber-950 ring-amber-500" : "bg-white text-slate-700 ring-slate-300 hover:ring-amber-400"}`}
                >
                  {busyId === w.id ? "…" : on ? (bn ? "🔔 চালু" : "🔔 On") : bn ? "🔔 অ্যালার্ট" : "🔔 Alert"}
                </button>
                {w.kit ? (
                  <Link href={href(lang, w.kit)} className="rounded-xl bg-emerald-600 px-2 py-2 text-center font-semibold text-white hover:bg-emerald-700">
                    {bn ? "কী লাগবে" : "What you need"}
                  </Link>
                ) : (
                  <span />
                )}
                <a href={w.link ?? w.url} target="_blank" rel="noopener" className="flex min-h-10 items-center justify-center rounded-xl bg-slate-100 px-2 py-2 text-center font-semibold text-slate-700 hover:bg-slate-200">
                  {bn ? "অফিসিয়াল ↗" : "Official ↗"}
                </a>
              </div>
            </article>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-slate-500">
        {bn
          ? "কাগজ প্রতি ১৫ মিনিটে অফিসিয়াল সাইটগুলো দেখে নতুন নোটিশের লিংক দেখায়। ফলাফল বা আবেদন সবসময় অফিসিয়াল সাইটেই করুন — আমরা কোনো রোল নম্বর নিই না, কোনো ফলাফল নিজে দেখাই না।"
          : "Kagoj checks the official sites every 15 minutes and shows links to new notices. Always see results and apply on the official site — we never ask for roll numbers or show results ourselves."}
      </p>
    </div>
  );
}
