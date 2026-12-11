// Prints the data for social preview images (scripts/og.py renders them). Run: npm run og
import { KITS } from "../src/data/kits";
import { getPreset } from "../src/data/presets";
import { getGuide } from "../src/data/guides";
import { fmtDay } from "../src/data/calendar";

type Row = { slug: string; kicker: { bn: string; en: string }; title: { bn: string; en: string }; badge?: { bn: string; en: string }; tone: string };
const today = new Date().toISOString().slice(0, 10);
const rows: Row[] = [];
for (const k of KITS) {
  const p = getPreset(k.slug);
  const g = getGuide(k.slug);
  const title = k.h1 ?? p?.h1 ?? g?.h1;
  if (!title) continue;
  const cat = p?.category;
  const closes = k.window?.closes;
  const badge =
    closes && closes >= today
      ? { bn: `আবেদনের শেষ দিন: ${fmtDay(closes, "bn")}`, en: `Apply by ${fmtDay(closes, "en")}` }
      : undefined;
  rows.push({
    slug: k.slug,
    kicker: k.session,
    title: { bn: title.bn.split(/[:—]/)[0].trim(), en: title.en.split(/[:—]/)[0].trim() },
    badge,
    tone: cat === "admission" ? "admission" : cat === "govt-job" ? "job" : cat === "visa" ? "visa" : "service",
  });
}
rows.push({
  slug: "admission-calendar",
  kicker: { bn: "২০২৬-২৭ শিক্ষাবর্ষ", en: "Session 2026-27" },
  title: { bn: "ভর্তি পরীক্ষা কবে? সব বিশ্ববিদ্যালয়ের তারিখ এক পাতায়", en: "When are the exams? Every university's dates on one page" },
  badge: { bn: "আবেদনের শেষ দিন · পরীক্ষা · কত দিন বাকি", en: "Deadlines · exams · days left" },
  tone: "calendar",
});
rows.push({
  slug: "admission-eligibility-checker",
  kicker: { bn: "২০২৬-২৭ শিক্ষাবর্ষ", en: "Session 2026-27" },
  title: { bn: "জিপিএ দিন — দেখুন কোথায় আবেদন করতে পারবেন", en: "Enter your GPA — see where you can apply" },
  badge: { bn: "ঢাবি · গুচ্ছ · মেডিকেল · বুয়েট · রুয়েট · কুয়েট", en: "DU · GST · Medical · BUET · RUET · KUET" },
  tone: "admission",
});
process.stdout.write(JSON.stringify(rows));
