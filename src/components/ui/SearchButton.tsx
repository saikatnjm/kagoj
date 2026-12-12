"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import type { Lang } from "@/lib/site";
import { loadIndex } from "@/lib/search-index";

export type Suggestion = { href: string; icon: string; name: string };

// the sheet's code and the search index download only on the first tap
const SearchSheet = dynamic(() => import("./SearchSheet"), { ssr: false });

export default function SearchButton({ lang, suggest }: { lang: Lang; suggest: Suggestion[] }) {
  const [open, setOpen] = useState(false);
  const label = lang === "bn" ? "খুঁজুন" : "Search";
  return (
    <>
      <button
        type="button"
        aria-label={label}
        title={label}
        onPointerDown={() => loadIndex(lang)}
        onClick={() => setOpen(true)}
        className="kg-tap flex h-10 w-10 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-[22px] w-[22px]" aria-hidden>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      </button>
      {open && <SearchSheet lang={lang} suggest={suggest} onClose={() => setOpen(false)} />}
    </>
  );
}
