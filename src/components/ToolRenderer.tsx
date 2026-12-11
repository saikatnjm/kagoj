"use client";
import dynamic from "next/dynamic";
import type { Lang } from "@/lib/site";
import type { ToolId } from "@/data/tools";
import type { Spec } from "@/data/presets";
import type { LandUnit } from "@/lib/land";
import { ToolSkeleton } from "./ui/feedback";

const Loading = () => <ToolSkeleton />;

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
const PdfOrganize = dynamic(() => import("./tools/PdfOrganize"), { loading: Loading });
const Watermark = dynamic(() => import("./tools/Watermark"), { loading: Loading });
const LandCalc = dynamic(() => import("./tools/MoreTools").then((m) => m.LandCalc), { loading: Loading });
const QrTool = dynamic(() => import("./tools/MoreTools").then((m) => m.QrTool), { loading: Loading });
const ImageConvert = dynamic(() => import("./tools/MoreTools").then((m) => m.ImageConvert), { loading: Loading });
const LetterMaker = dynamic(() => import("./tools/Writing").then((m) => m.LetterMaker), { loading: Loading });
const BiodataMaker = dynamic(() => import("./tools/Writing").then((m) => m.BiodataMaker), { loading: Loading });
const PhoneticPad = dynamic(() => import("./tools/Writing").then((m) => m.PhoneticPad), { loading: Loading });
const OcrTool = dynamic(() => import("./tools/OcrTool"), { loading: Loading });
const PdfEditor = dynamic(() => import("./tools/PdfEditor"), { loading: Loading });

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
      return <GpaCalc lang={lang} mode={params?.mode === "cgpa" ? "cgpa" : params?.mode === "no4th" ? "no4th" : "marks"} level={params?.level === "ssc" ? "ssc" : params?.level === "hsc" ? "hsc" : undefined} />;
    case "pdf-organize":
      return <PdfOrganize lang={lang} mode={params?.mode === "split" ? "split" : params?.mode === "rotate" ? "rotate" : "organize"} />;
    case "watermark":
      return <Watermark lang={lang} />;
    case "land":
      return <LandCalc lang={lang} from={typeof params?.from === "string" ? (params.from as LandUnit) : undefined} />;
    case "qr":
      return <QrTool lang={lang} />;
    case "image-convert":
      return <ImageConvert lang={lang} to={params?.to === "image/png" ? "image/png" : "image/jpeg"} mode={params?.mode === "mm" ? "mm" : "keep"} />;
    case "letter":
      return <LetterMaker lang={lang} template={typeof params?.template === "string" ? params.template : undefined} />;
    case "biodata":
      return <BiodataMaker lang={lang} kind={params?.kind === "marriage" ? "marriage" : "job"} />;
    case "phonetic":
      return <PhoneticPad lang={lang} />;
    case "pdf-edit":
      return <PdfEditor lang={lang} mode={params?.mode === "sign" ? "sign" : params?.mode === "text" ? "text" : "edit"} />;
    case "ocr":
      return <OcrTool lang={lang} />;
  }
}

export function PresetTool({ lang, photo, signature, slug }: { lang: Lang; photo?: Spec; signature?: Spec; slug: string }) {
  return <PhotoTool lang={lang} photo={photo} signature={signature} prefix={slug.replace(/-photo.*$/, "")} />;
}
