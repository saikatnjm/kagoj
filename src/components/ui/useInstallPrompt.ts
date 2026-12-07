"use client";
import { useSyncExternalStore } from "react";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/**
 * One `beforeinstallprompt` listener for the whole site (Android/Chromium). The share bar's
 * install button and the daily install card both read it through this hook.
 */
let saved: BIPEvent | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); // keep Chrome's own mini-infobar away; we offer our own button
    saved = e as BIPEvent;
    emit();
  });
  window.addEventListener("appinstalled", () => {
    saved = null;
    emit();
  });
}

const subscribe = (f: () => void) => {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
};

/** Open the browser's install dialog. The event can be used once, so it is cleared afterwards. */
export async function promptInstall(): Promise<"accepted" | "dismissed" | "unavailable"> {
  const e = saved;
  if (!e) return "unavailable";
  saved = null;
  emit();
  try {
    await e.prompt();
    const choice = await e.userChoice;
    return choice?.outcome === "accepted" ? "accepted" : "dismissed";
  } catch {
    return "dismissed";
  }
}

export function useInstallPrompt() {
  const evt = useSyncExternalStore(
    subscribe,
    () => saved,
    () => null,
  );
  return { canInstall: !!evt, promptInstall };
}

/** Already running as an installed app (Android/desktop PWA, or iOS home-screen app)? */
export function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (window.matchMedia("(display-mode: standalone)").matches || window.matchMedia("(display-mode: fullscreen)").matches || window.matchMedia("(display-mode: minimal-ui)").matches) return true;
  } catch {
    /* old browser */
  }
  return (navigator as Navigator & { standalone?: boolean }).standalone === true;
}
