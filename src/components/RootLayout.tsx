import type { ReactNode } from "react";
import Script from "next/script";
import "@/app/globals.css";
import { fontBn, fontLatin } from "@/lib/fonts";
import { asset, GSC_VERIFICATION, SITE_NAME, SITE_URL, type Lang } from "@/lib/site";
import { consoleSignatureScript } from "@/lib/console-signature";
import Toaster from "./ui/toast";
import DeferredExtras from "./ui/DeferredExtras";

/** Shared <html> shell for the two root layouts (bn at /, en at /en/). */
export default function RootLayout({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={lang} className={`${fontBn.variable} ${fontLatin.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        {children}
        <Toaster lang={lang} />
        <DeferredExtras lang={lang} />
        <Script id="sw" strategy="afterInteractive">
          {`if('serviceWorker' in navigator && location.hostname!=='localhost'){navigator.serviceWorker.register('${asset("/sw.js")}').catch(function(){})}`}
        </Script>
        <Script id="sig" strategy="afterInteractive">
          {consoleSignatureScript(SITE_NAME.en)}
        </Script>
      </body>
    </html>
  );
}

export function baseMetadata(lang: Lang): import("next").Metadata {
  return {
    metadataBase: new URL(SITE_URL + "/"),
    applicationName: lang === "bn" ? "কাগজ" : "Kagoj",
    manifest: asset("/manifest.webmanifest"),
    icons: { icon: asset("/icon.svg"), apple: asset("/apple-icon.png") },
    formatDetection: { telephone: false },
    ...(GSC_VERIFICATION ? { verification: { google: GSC_VERIFICATION } } : {}),
  };
}

export const baseViewport: import("next").Viewport = { themeColor: "#059669", width: "device-width", initialScale: 1, viewportFit: "cover" };
