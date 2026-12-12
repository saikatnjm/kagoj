"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Lang } from "@/lib/site";
import { ui } from "@/lib/i18n";
import type { SearchItem } from "@/data/search";
import { loadIndex, searchItems } from "@/lib/search-index";
import type { Suggestion } from "./SearchButton";

/**
 * Full-screen search, like a phone app's. Closes with ←, Esc, or after picking a result.
 * Rendered into <body>: the app bar's backdrop blur would otherwise trap `fixed` inside it.
 */
export default function SearchSheet({ lang, suggest, onClose }: { lang: Lang; suggest: Suggestion[]; onClose: () => void }) {
  const bn = lang === "bn";
  const [q, setQ] = useState("");
  const [items, setItems] = useState<SearchItem[] | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const closeRef = useRef(onClose);
  const pending = useRef<string | null>(null);
  const pushed = useRef(false);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  // Android back button / gesture closes the sheet instead of leaving the page: the sheet owns
  // one history entry (same URL, Next's state kept) and closes when that entry is popped.
  useEffect(() => {
    if (!pushed.current) {
      pushed.current = true;
      window.history.pushState({ ...window.history.state, kgSheet: 1 }, "");
    }
    const onPop = () => {
      closeRef.current();
      if (pending.current) router.push(pending.current);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [router]);
  const close = () => window.history.back();
  const pick = (e: React.MouseEvent, to: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; // new tab: leave the sheet as it is
    e.preventDefault();
    pending.current = to;
    window.history.back();
  };

  useEffect(() => {
    loadIndex(lang).then(setItems);
    input.current?.focus();
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden"; // the page behind must not scroll
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && window.history.back();
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [lang]);

  const hits = useMemo(() => (items ? searchItems(items, q, 30) : []), [q, items]);
  const list = q.trim() ? hits : suggest;

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={bn ? "খুঁজুন" : "Search"} className="kg-in fixed inset-0 z-50 flex flex-col bg-white">
      <div className="kg-appbar flex items-center gap-1 border-b border-slate-200 px-2 py-2">
        <button type="button" onClick={close} aria-label={bn ? "বন্ধ করুন" : "Close"} className="kg-tap flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden>
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <input
          ref={input}
          type="search"
          enterKeyHint="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={ui.searchPlaceholder[lang]}
          aria-label={ui.searchPlaceholder[lang]}
          className="h-11 min-w-0 flex-1 rounded-full bg-slate-100 px-4 text-base outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500"
        />
      </div>
      <div className="flex-1 overflow-y-auto overscroll-contain">
        {!q.trim() && <p className="px-4 pt-4 pb-1 text-xs font-semibold tracking-wide text-slate-500 uppercase">{bn ? "জনপ্রিয়" : "Popular"}</p>}
        {q.trim() && !items ? (
          <p className="px-4 py-4 text-slate-500">{ui.processing[lang]}</p>
        ) : list.length ? (
          <ul className="mx-auto max-w-2xl py-1">
            {list.map((h) => (
              <li key={h.href}>
                <Link href={h.href} onClick={(e) => pick(e, h.href)} className="kg-tap flex min-h-13 items-center gap-3 px-4 py-2.5 hover:bg-emerald-50 active:bg-emerald-50">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xl" aria-hidden>
                    {h.icon}
                  </span>
                  <span className="min-w-0 text-[15px] leading-snug text-slate-800">{h.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 py-6 text-center text-slate-500">{ui.noResults[lang]}</p>
        )}
      </div>
    </div>,
    document.body,
  );
}
