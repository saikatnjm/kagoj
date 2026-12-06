import type { MetadataRoute } from "next";
import { BASE_PATH } from "@/lib/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "কাগজ — Kagoj: ছবি, স্বাক্ষর ও ডকুমেন্ট টুল",
    short_name: "কাগজ",
    description: "Photos, signatures and documents sized right for every Bangladeshi form. Files never leave your device.",
    start_url: BASE_PATH + "/",
    scope: BASE_PATH + "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#059669",
    lang: "bn",
    icons: [
      { src: BASE_PATH + "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: BASE_PATH + "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: BASE_PATH + "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
