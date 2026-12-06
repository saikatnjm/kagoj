"use client";
import dynamic from "next/dynamic";
import type { Lang } from "@/lib/site";
import type { ToolId } from "@/data/tools";
import type { Spec } from "@/data/presets";

const Loading = () => <div className="h-64 animate-pulse rounded-3xl bg-slate-100" />;

const PhotoTool = dynamic(() => import("./PhotoTool"), { loading: Loading });
const CompressTool = dynamic(() => import("./tools/CompressTool"), { loading: Loading });
const ImageToPdf = dynamic(() => import("./tools/PdfTools").then((m) => m.ImageToPdf), { loading: Loading });
const PdfMerge = dynamic(() => import("./tools/PdfTools").then((m) => m.PdfMerge), { loading: Loading });
const PdfCompress = dynamic(() => import("./tools/PdfTools").then((m) => m.PdfCompress), { loading: Loading });
const PdfToImage = dynamic(() => import("./tools/PdfTools").then((m) => m.PdfToImage), { loading: Loading });
const Scanner = dynamic(() => import("./tools/Scanner"), { loading: Loading });
const PrintSheet = dynamic(() => import("./tools/PrintSheet"), { loading: Loading });
const IdCardPrint = dynamic(() => import("./tools/IdCardPrint"), { loading: Loading });
const TakaWords = dynamic(() => import("./tools/TextTools").then((m) => m.TakaWords), { loading: Loading });
const AgeCalc = dynamic(() => import("./tools/TextTools").then((m) => m.AgeCalc), { loading: Loading });
const BanglaDate = dynamic(() => import("./tools/TextTools").then((m) => m.BanglaDate), { loading: Loading });
const GpaCalc = dynamic(() => import("./tools/TextTools").then((m) => m.GpaCalc), { loading: Loading });
const Digits = dynamic(() => import("./tools/TextTools").then((m) => m.Digits), { loading: Loading });
const BijoyTool = dynamic(() => import("./tools/BijoyTool"), { loading: Loading });

type P = Record<string, string | number | boolean> | undefined;

export function ToolRenderer({ tool, lang, params, slug }: { tool: ToolId; lang: Lang; params: P; slug: string }) {
  const num = (k: string, d: number) => (typeof params?.[k] === "number" ? (params[k] as number) : d);
  switch (tool) {
    case "photo-custom": {
      const kind = params?.kind === "signature" ? "signature" : "photo";
      return <PhotoTool lang={lang} custom prefix={slug} initialKind={kind} initialCustom={{ kind, width: num("w", 300), height: num("h", 300), maxKB: num("kb", 100), white: params?.white === true }} />;
    }
    case "compress":
      return <CompressTool lang={lang} kb={num("kb", 100)} />;
    case "image-to-pdf":
      return <ImageToPdf lang={lang} kb={num("kb", 0)} />;
    case "pdf-merge":
      return <PdfMerge lang={lang} />;
    case "pdf-compress":
      return <PdfCompress lang={lang} kb={num("kb", 1000)} />;
    case "pdf-to-image":
      return <PdfToImage lang={lang} />;
    case "scanner":
      return <Scanner lang={lang} />;
    case "print-sheet":
      return <PrintSheet lang={lang} />;
    case "id-card":
      return <IdCardPrint lang={lang} />;
    case "taka-words":
      return <TakaWords lang={lang} />;
    case "age":
      return <AgeCalc lang={lang} />;
    case "bijoy":
      return <BijoyTool lang={lang} dir={params?.dir === "u2b" ? "u2b" : "b2u"} />;
    case "bangla-date":
      return <BanglaDate lang={lang} />;
    case "digits":
      return <Digits lang={lang} />;
    case "gpa":
      return <GpaCalc lang={lang} />;
  }
}

export function PresetTool({ lang, photo, signature, slug }: { lang: Lang; photo?: Spec; signature?: Spec; slug: string }) {
  return <PhotoTool lang={lang} photo={photo} signature={signature} prefix={slug.replace(/-photo.*$/, "")} />;
}
