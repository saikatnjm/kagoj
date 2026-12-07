// Official pages the "updates" Worker (workers/watch) checks every 15 minutes for new notices,
// circulars and result announcements. Shared by the Worker and the site's /updates page.
// RULE: only official pages. A target that can't be read from the Worker shows as "can't check".
import type { L10n } from "../lib/i18n";

export type WatchCategory = "result" | "govt-job" | "bank-job" | "admission" | "school-college";

export type WatchTarget = {
  id: string;
  category: WatchCategory;
  name: L10n;
  /** page the Worker fetches */
  url: string;
  /** where visitors should go (defaults to url) */
  link?: string;
  /** related Kagoj kit or tool page */
  kit?: string;
  /** optional official countdown, e.g. an announced result time (ISO with +06:00) */
  countdown?: { at: string; label: L10n; source: string };
};

export const WATCH_CATEGORIES: Record<WatchCategory, L10n> = {
  result: { bn: "ফলাফল", en: "Results" },
  admission: { bn: "ভর্তি", en: "Admission" },
  "govt-job": { bn: "সরকারি চাকরি", en: "Govt jobs" },
  "bank-job": { bn: "ব্যাংক", en: "Banks" },
  "school-college": { bn: "স্কুল-কলেজ", en: "School & college" },
};

// Kept to sites whose notices the Worker can actually read (checked 2026-12-07). Not watched, to save
// load: NTRCA/KUET (broken TLS chain), GST (blocks servers), education-board results, Bangladesh Bank,
// DU, agri cluster, XI admission (notices load by JavaScript), NU (3–13 MB pages, no notice list).
export const WATCH: WatchTarget[] = [
  { id: "bpsc", category: "govt-job", name: { bn: "বিপিএসসি (বিসিএস) — নোটিশ", en: "BPSC (BCS) — notices" }, url: "https://bpsc.gov.bd/pages/notices", link: "https://bpsc.gov.bd/", kit: "bcs-photo-signature" },
  { id: "dpe", category: "govt-job", name: { bn: "প্রাথমিক শিক্ষা অধিদপ্তর — নোটিশ", en: "Directorate of Primary Education — notices" }, url: "https://dpe.gov.bd/pages/notices", link: "https://dpe.gov.bd/", kit: "primary-teacher-photo-signature" },
  { id: "bteb", category: "school-college", name: { bn: "কারিগরি শিক্ষা বোর্ড — নোটিশ", en: "Technical Education Board — notices" }, url: "https://bteb.gov.bd/pages/notices", link: "https://bteb.gov.bd/" },
  { id: "bup", category: "admission", name: { bn: "বিইউপি ভর্তি", en: "BUP admission" }, url: "https://admission.bup.edu.bd/", kit: "bup-admission-photo-signature" },
  { id: "ru", category: "admission", name: { bn: "রাজশাহী বিশ্ববিদ্যালয় ভর্তি", en: "Rajshahi University admission" }, url: "https://admission.ru.ac.bd/", kit: "ru-admission-photo" },
  { id: "ruet", category: "admission", name: { bn: "রুয়েট ভর্তি", en: "RUET admission" }, url: "https://admission.ruet.ac.bd/", kit: "ruet-admission-photo-signature" },
];
