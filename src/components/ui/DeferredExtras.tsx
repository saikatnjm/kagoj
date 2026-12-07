"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/site";

const InstallCard = dynamic(() => import("./InstallCard"), { ssr: false });

/** Non-essential UI (install card) loads only after the page is idle, keeping first load light. */
export default function DeferredExtras({ lang }: { lang: Lang }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const go = () => setReady(true);
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(go, { timeout: 4000 });
    else setTimeout(go, 2500);
  }, []);
  return ready ? <InstallCard lang={lang} /> : null;
}
