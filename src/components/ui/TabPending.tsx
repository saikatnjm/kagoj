"use client";
import { useLinkStatus } from "next/link";

/** Thin bar under a tapped tab while its page loads, so a slow network never feels like a dead tap. */
export default function TabPending() {
  const { pending } = useLinkStatus();
  return <span aria-hidden className={`kg-pending pointer-events-none absolute inset-x-3 top-0 h-0.5 rounded-full bg-emerald-500 ${pending ? "opacity-100" : "opacity-0"}`} />;
}
