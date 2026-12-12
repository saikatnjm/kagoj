import type { MetadataRoute } from "next";
import { BASE_PATH } from "@/lib/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "কাগজ — Kagoj: ছবি, স্বাক্ষর ও ডকুমেন্ট টুল",
    short_name: "কাগজ",
    description: "Photos, signatures and documents sized right for every Bangladeshi form. Files never leave your device.",
    id: BASE_PATH + "/",
    start_url: BASE_PATH + "/",
    scope: BASE_PATH + "/",
    display: "standalone",
    orientation: "any",
    categories: ["utilities", "productivity", "education"],
    background_color: "#ffffff",
    theme_color: "#059669",
    lang: "bn",
    // long-press the app icon (Android) for these
    shortcuts: [
      { name: "ছবি ও স্বাক্ষর রিসাইজ", short_name: "ছবি রিসাইজ", url: BASE_PATH + "/photo-signature-resize/", icons: [{ src: BASE_PATH + "/icon-192.png", sizes: "192x192" }] },
      { name: "ভর্তি পরীক্ষার তারিখ", short_name: "ভর্তির তারিখ", url: BASE_PATH + "/admission-calendar/", icons: [{ src: BASE_PATH + "/icon-192.png", sizes: "192x192" }] },
      { name: "পিডিএফ টুল", short_name: "পিডিএফ", url: BASE_PATH + "/tools/#grp-pdf", icons: [{ src: BASE_PATH + "/icon-192.png", sizes: "192x192" }] },
      { name: "সার্কুলার ও আপডেট", short_name: "আপডেট", url: BASE_PATH + "/updates/", icons: [{ src: BASE_PATH + "/icon-192.png", sizes: "192x192" }] },
    ],
    icons: [
      { src: BASE_PATH + "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: BASE_PATH + "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: BASE_PATH + "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
