import "./globals.css";
import type { Metadata } from "next";
import { fontBn, fontLatin } from "@/lib/fonts";
import { BASE_PATH } from "@/lib/site";

export const metadata: Metadata = { title: "৪০৪ — পাওয়া যায়নি | Kagoj", robots: { index: false } };

export default function GlobalNotFound() {
  return (
    <html lang="bn" className={`${fontBn.variable} ${fontLatin.variable}`}>
      <body className="flex min-h-screen items-center justify-center bg-white p-6 font-sans text-center">
        <div>
          <p className="text-6xl font-extrabold text-emerald-600">৪০৪</p>
          <p className="mt-3 text-lg">পেজটি পাওয়া যায়নি · Page not found</p>
          <p className="mt-6 flex justify-center gap-3">
            <a href={BASE_PATH + "/"} className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white">হোম</a>
            <a href={BASE_PATH + "/en/"} className="rounded-xl border border-emerald-600 px-5 py-3 font-semibold text-emerald-700">Home</a>
          </p>
        </div>
      </body>
    </html>
  );
}
