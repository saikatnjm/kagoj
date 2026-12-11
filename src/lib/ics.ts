// iCalendar (.ics) export for the admission calendar — built on the visitor's phone, no server.
import type { CalEvent } from "@/data/calendar";

/** RFC 5545 calendar text for the given events (all-day, or timed in Asia/Dhaka = UTC+6). */
export function toIcs(events: CalEvent[], name: (slug: string) => string, url: (slug: string) => string, lang: "bn" | "en"): string {
  const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  const d8 = (iso: string) => iso.replace(/-/g, "");
  const nextDay = (iso: string) => {
    const t = new Date(iso + "T00:00:00Z");
    t.setUTCDate(t.getUTCDate() + 1);
    return t.toISOString().slice(0, 10);
  };
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Kagoj//Admission calendar//BN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  for (const e of events) {
    const title = `${name(e.slug)}: ${e.label[lang]}${e.tentative ? (lang === "bn" ? " (সম্ভাব্য)" : " (tentative)") : ""}`;
    lines.push("BEGIN:VEVENT", `UID:${e.slug}-${e.date}-${e.kind}-${e.label.en.replace(/\W+/g, "").slice(0, 24)}@kagoj`, `DTSTAMP:${stamp}`);
    if (e.time && !e.until) {
      const [h, m] = e.time.split(":").map(Number);
      // Dhaka is UTC+6 all year (no DST)
      const start = new Date(Date.UTC(+e.date.slice(0, 4), +e.date.slice(5, 7) - 1, +e.date.slice(8, 10), h - 6, m));
      const end = new Date(start.getTime() + 60 * 60 * 1000);
      const f = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
      lines.push(`DTSTART:${f(start)}`, `DTEND:${f(end)}`);
    } else {
      lines.push(`DTSTART;VALUE=DATE:${d8(e.date)}`, `DTEND;VALUE=DATE:${d8(nextDay(e.until ?? e.date))}`);
    }
    lines.push(`SUMMARY:${esc(title)}`, `URL:${url(e.slug)}`, `DESCRIPTION:${esc((lang === "bn" ? "অফিসিয়াল সার্কুলার মিলিয়ে নিন। " : "Check the official circular. ") + url(e.slug))}`);
    if (e.kind === "close" || e.kind === "exam") lines.push("BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(title)}`, "TRIGGER:-P1D", "END:VALARM");
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  // fold long lines at 75 octets is optional for most clients; keep CRLF as required
  return lines.join("\r\n") + "\r\n";
}
