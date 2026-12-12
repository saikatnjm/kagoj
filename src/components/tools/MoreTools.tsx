"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { zipSync } from "fflate";
import qrcode from "qrcode-generator";
import type { Lang } from "@/lib/site";
import { n, toEnDigits, ui } from "@/lib/i18n";
import { convertLand, type LandUnit } from "@/lib/land";
import { canvasToBlob, defaultRect, downloadBlob, formatKB, loadImageFile, makeCanvas, mmToPx, renderCrop, setJpegDpi } from "@/lib/image";
import FilePick from "../FilePick";
import { BusyBar, BusyButton, ErrorBox, Reveal } from "../ui/feedback";
import { toast, toastReady } from "../ui/toast";

const box = "rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-sm sm:p-5";
const inp = "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base";
const bigBtn = "w-full rounded-xl bg-emerald-600 px-5 py-3.5 text-lg font-bold text-white shadow hover:bg-emerald-700 disabled:opacity-50";

/* ───────────────────────── Land measurement ───────────────────────── */

const UNITS: { u: LandUnit; bn: string; en: string }[] = [
  { u: "decimal", bn: "শতাংশ / শতক", en: "Decimal (shatak)" },
  { u: "katha", bn: "কাঠা", en: "Katha" },
  { u: "bigha", bn: "বিঘা", en: "Bigha" },
  { u: "acre", bn: "একর", en: "Acre" },
  { u: "sqft", bn: "বর্গফুট", en: "Square feet" },
  { u: "sqm", bn: "বর্গমিটার", en: "Square metre" },
  { u: "sqyd", bn: "বর্গগজ", en: "Square yard" },
  { u: "sqhat", bn: "বর্গহাত", en: "Square haat" },
  { u: "hectare", bn: "হেক্টর", en: "Hectare" },
  { u: "ajutangsho", bn: "অযুতাংশ", en: "Ajutangsho" },
  { u: "sqlink", bn: "বর্গলিংক", en: "Square link" },
];

function fmt(v: number, lang: Lang) {
  const abs = Math.abs(v);
  const s = abs >= 1000 ? v.toLocaleString("en-US", { maximumFractionDigits: 2 }) : abs >= 1 ? String(+v.toFixed(4)) : String(+v.toPrecision(4));
  return n(s, lang);
}

export function LandCalc({ lang, from: initialFrom = "decimal" }: { lang: Lang; from?: LandUnit }) {
  const bn = lang === "bn";
  const [val, setVal] = useState("1");
  const [from, setFrom] = useState<LandUnit>(initialFrom);
  const [bigha, setBigha] = useState(33);
  const num = parseFloat(toEnDigits(val).replace(/,/g, ""));
  const res = Number.isFinite(num) ? convertLand(num, from, bigha) : null;
  return (
    <section className={box}>
      <div className="grid grid-cols-2 gap-2">
        <label className="text-sm text-slate-700">
          {bn ? "পরিমাণ" : "Amount"}
          <input value={val} onChange={(e) => setVal(e.target.value)} inputMode="decimal" className={`${inp} text-xl font-bold`} />
        </label>
        <label className="text-sm text-slate-700">
          {bn ? "একক" : "Unit"}
          <select value={from} onChange={(e) => setFrom(e.target.value as LandUnit)} className={inp}>
            {UNITS.map((x) => (
              <option key={x.u} value={x.u}>
                {x[lang]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="mt-3 block text-sm text-slate-700">
        {bn ? "আপনার এলাকায় ১ বিঘা = কত শতাংশ?" : "In your area, 1 bigha = how many decimals?"}
        <select value={bigha} onChange={(e) => setBigha(+e.target.value)} className={inp}>
          <option value={33}>{bn ? "৩৩ শতাংশ (স্ট্যান্ডার্ড, ১ কাঠা = ৭২০ বর্গফুট)" : "33 decimal (standard, 1 katha = 720 sq ft)"}</option>
          <option value={30}>{bn ? "৩০ শতাংশ" : "30 decimal"}</option>
          <option value={35}>{bn ? "৩৫ শতাংশ" : "35 decimal"}</option>
        </select>
      </label>
      {res && (
        <ul className="mt-4 divide-y divide-slate-100 rounded-2xl bg-white ring-1 ring-slate-200">
          {UNITS.filter((x) => x.u !== from).map((x) => (
            <li key={x.u} className="flex items-center justify-between px-4 py-2.5">
              <span className="text-slate-600">{x[lang]}</span>
              <span className="font-bold tabular-nums">{fmt(res[x.u], lang)}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
        {bn
          ? "একর, শতাংশ, বর্গফুট, বর্গমিটার ও হেক্টরের হিসাব নির্দিষ্ট (১ একর = ১০০ শতাংশ = ৪৩,৫৬০ বর্গফুট)। কিন্তু কাঠা ও বিঘা এলাকাভেদে আলাদা — দলিল বা স্থানীয় ভূমি অফিসের মাপ দেখে মিলিয়ে নিন। এটি আইনি পরিমাপ নয়।"
          : "Acre, decimal, sq ft, sq m and hectare are fixed (1 acre = 100 decimal = 43,560 sq ft). Katha and bigha vary by region — check your deed or local land office. Not a legal survey."}
      </p>
    </section>
  );
}

/* ───────────────────────── QR code ───────────────────────── */

type QrKind = "text" | "phone" | "wifi" | "contact";

export function QrTool({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  const [kind, setKind] = useState<QrKind>("text");
  const [text, setText] = useState("");
  const [phone, setPhone] = useState("");
  const [ssid, setSsid] = useState("");
  const [pass, setPass] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const ref = useRef<HTMLCanvasElement>(null);

  const payload = useMemo(() => {
    const esc = (s: string) => s.replace(/([\\;,:"])/g, "\\$1");
    if (kind === "text") return text.trim();
    if (kind === "phone") return phone.trim() ? `tel:${toEnDigits(phone).replace(/[^\d+]/g, "")}` : "";
    if (kind === "wifi") return ssid.trim() ? `WIFI:T:${pass ? "WPA" : "nopass"};S:${esc(ssid)};${pass ? `P:${esc(pass)};` : ""};` : "";
    if (!name.trim()) return "";
    return ["BEGIN:VCARD", "VERSION:3.0", `FN:${name.trim()}`, phone.trim() && `TEL:${toEnDigits(phone).trim()}`, email.trim() && `EMAIL:${email.trim()}`, "END:VCARD"].filter(Boolean).join("\n");
  }, [kind, text, phone, ssid, pass, name, email]);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const g = c.getContext("2d")!;
    if (!payload) {
      c.width = c.height = 0;
      return;
    }
    const qr = qrcode(0, "M");
    qr.addData(unescape(encodeURIComponent(payload)), "Byte"); // UTF-8 so Bangla works
    qr.make();
    const cells = qr.getModuleCount();
    const quiet = 4;
    const scale = Math.max(4, Math.floor(1024 / (cells + quiet * 2)));
    c.width = c.height = (cells + quiet * 2) * scale;
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "#000";
    for (let r = 0; r < cells; r++) for (let k = 0; k < cells; k++) if (qr.isDark(r, k)) g.fillRect((k + quiet) * scale, (r + quiet) * scale, scale, scale);
  }, [payload]);

  const tabs: { k: QrKind; bn: string; en: string }[] = [
    { k: "text", bn: "লেখা/লিংক", en: "Text/link" },
    { k: "phone", bn: "ফোন নম্বর", en: "Phone" },
    { k: "wifi", bn: "ওয়াই-ফাই", en: "Wi-Fi" },
    { k: "contact", bn: "কন্টাক্ট কার্ড", en: "Contact card" },
  ];

  return (
    <section className={box}>
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button key={t.k} type="button" onClick={() => setKind(t.k)} className={`rounded-full px-3 py-1.5 text-sm ring-1 ${kind === t.k ? "bg-emerald-600 text-white ring-emerald-600" : "bg-white ring-slate-300"}`}>
            {t[lang]}
          </button>
        ))}
      </div>
      <div className="mt-3 space-y-2">
        {kind === "text" && <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder={bn ? "যেকোনো লেখা বা ওয়েবসাইট লিংক" : "Any text or website link"} className={inp} />}
        {kind === "contact" && <input value={name} onChange={(e) => setName(e.target.value)} placeholder={bn ? "নাম" : "Name"} className={inp} />}
        {(kind === "phone" || kind === "contact") && <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder={bn ? "মোবাইল নম্বর, যেমন 01XXXXXXXXX" : "Mobile, e.g. 01XXXXXXXXX"} className={inp} />}
        {kind === "contact" && <input value={email} onChange={(e) => setEmail(e.target.value)} inputMode="email" placeholder={bn ? "ইমেইল (ঐচ্ছিক)" : "Email (optional)"} className={inp} />}
        {kind === "wifi" && (
          <>
            <input value={ssid} onChange={(e) => setSsid(e.target.value)} placeholder={bn ? "ওয়াই-ফাইয়ের নাম" : "Network name"} className={inp} />
            <input value={pass} onChange={(e) => setPass(e.target.value)} placeholder={bn ? "পাসওয়ার্ড (খোলা হলে খালি রাখুন)" : "Password (blank if open)"} className={inp} />
          </>
        )}
      </div>
      <div className={`mt-4 flex justify-center rounded-2xl bg-white p-3 ring-1 ring-slate-200 ${payload ? "" : "hidden"}`}>
        <canvas ref={ref} className="h-56 w-56" />
      </div>
      {payload && (
        <button type="button" className={`${bigBtn} mt-4`} onClick={async () => ref.current && downloadBlob(await canvasToBlob(ref.current, "image/png"), "kagoj-qr.png")}>
          ⬇ {ui.download[lang]} PNG
        </button>
      )}
      <p className="mt-2 text-xs text-slate-500">{bn ? "QR কোড আপনার ফোনেই তৈরি হয়; কোনো ট্র্যাকিং বা মেয়াদ নেই।" : "Made on your device; no tracking, never expires."}</p>
    </section>
  );
}

/* ───────────────────────── Image converter / mm resize ───────────────────────── */

type OutFmt = "image/jpeg" | "image/png" | "image/webp";
type SizeMode = "keep" | "px" | "mm";

const MM_PRESETS: { w: number; h: number; label: string }[] = [
  { w: 35, h: 45, label: "35×45 mm" },
  { w: 40, h: 50, label: "40×50 mm" },
  { w: 45, h: 55, label: "45×55 mm" },
  { w: 51, h: 51, label: "2×2 inch (51×51 mm)" },
  { w: 30, h: 40, label: "30×40 mm" },
  { w: 25, h: 30, label: "25×30 mm (stamp)" },
];

export function ImageConvert({ lang, to = "image/jpeg", mode: initialMode = "keep" }: { lang: Lang; to?: OutFmt; mode?: SizeMode }) {
  const bn = lang === "bn";
  const [files, setFiles] = useState<File[]>([]);
  const [fmtOut, setFmtOut] = useState<OutFmt>(to);
  const [mode, setMode] = useState<SizeMode>(initialMode);
  const [w, setW] = useState(initialMode === "mm" ? 35 : 600);
  const [h, setH] = useState(initialMode === "mm" ? 45 : 600);
  const [dpi, setDpi] = useState(300);
  const [crop, setCrop] = useState(true);
  const [quality, setQuality] = useState(0.92);
  const [busy, setBusy] = useState("");
  const [zipping, setZipping] = useState(false);
  const [err, setErr] = useState("");
  const [out, setOut] = useState<{ name: string; blob: Blob; w: number; h: number }[]>([]);

  const ext = fmtOut === "image/png" ? "png" : fmtOut === "image/webp" ? "webp" : "jpg";
  const targetPx = mode === "mm" ? { w: mmToPx(w, dpi), h: mmToPx(h, dpi) } : mode === "px" ? { w, h } : null;

  async function convert() {
    setErr("");
    setOut([]);
    const res: typeof out = [];
    try {
      for (let i = 0; i < files.length; i++) {
        setBusy(`${bn ? "ছবি রূপান্তর হচ্ছে…" : "Converting…"} ${n(i + 1, lang)}/${n(files.length, lang)}`);
        let src: HTMLCanvasElement;
        try {
          src = await loadImageFile(files[i]);
        } catch {
          throw new Error(
            bn
              ? `"${files[i].name}" খোলা যায়নি। iPhone-এর HEIC ছবি হলে: Settings → Camera → Formats → "Most Compatible" করে নতুন ছবি তুলুন, অথবা ছবিটি শেয়ার করে JPG হিসেবে সেভ করুন।`
              : `Couldn't open "${files[i].name}". For iPhone HEIC photos: Settings → Camera → Formats → "Most Compatible", or share/export the photo as JPG.`,
          );
        }
        let c = src;
        if (targetPx) {
          const tw = Math.max(1, Math.min(8000, targetPx.w));
          const th = Math.max(1, Math.min(8000, targetPx.h));
          if (crop) c = renderCrop(src, defaultRect(src.width, src.height, tw / th, tw <= th), tw, th);
          else {
            const k = Math.min(tw / src.width, th / src.height);
            const fit = renderCrop(src, { x: 0, y: 0, w: src.width, h: src.height }, Math.round(src.width * k), Math.round(src.height * k));
            c = makeCanvas(tw, th);
            const g = c.getContext("2d")!;
            g.fillStyle = "#fff";
            g.fillRect(0, 0, tw, th);
            g.drawImage(fit, Math.round((tw - fit.width) / 2), Math.round((th - fit.height) / 2));
          }
        }
        if (fmtOut === "image/jpeg") {
          // flatten transparency onto white
          const flat = makeCanvas(c.width, c.height);
          const g = flat.getContext("2d")!;
          g.fillStyle = "#fff";
          g.fillRect(0, 0, flat.width, flat.height);
          g.drawImage(c, 0, 0);
          c = flat;
        }
        let blob = await canvasToBlob(c, fmtOut, fmtOut === "image/png" ? undefined : quality);
        if (fmtOut === "image/jpeg") blob = await setJpegDpi(blob, mode === "mm" ? dpi : 300);
        res.push({ name: files[i].name.replace(/\.[^.]+$/, "") + (targetPx ? `-${c.width}x${c.height}` : "") + "." + ext, blob, w: c.width, h: c.height });
      }
      setOut(res);
      toastReady(lang, bn ? (res.length > 1 ? `${n(res.length, lang)}টি ছবি তৈরি` : "ছবি তৈরি") : res.length > 1 ? `${res.length} images ready` : "Image ready");
    } catch (x) {
      setErr(x instanceof Error ? x.message : String(x));
    } finally {
      setBusy("");
    }
  }

  async function saveAll() {
    if (out.length === 1) return downloadBlob(out[0].blob, out[0].name);
    setZipping(true);
    try {
      await new Promise((r) => setTimeout(r, 30)); // let the spinner paint before the ZIP is built
      const z: Record<string, Uint8Array> = {};
      for (const o of out) z[o.name] = new Uint8Array(await o.blob.arrayBuffer());
      downloadBlob(new Blob([zipSync(z, { level: 0 }) as BlobPart], { type: "application/zip" }), `kagoj-converted.zip`);
      toast(bn ? "✓ ZIP তৈরি — ডাউনলোড হচ্ছে" : "✓ ZIP ready — downloading", { vibrate: true });
    } finally {
      setZipping(false);
    }
  }

  return (
    <section className={box}>
      <FilePick lang={lang} accept="image/*,.heic,.heif" multiple onFiles={(f) => (setFiles(f), setOut([]))} />
      {files.length > 0 && (
        <>
          <p className="mt-3 text-sm text-slate-600">
            {n(files.length, lang)} {bn ? "টি ছবি" : files.length > 1 ? "images" : "image"} · {n(formatKB(files.reduce((a, f) => a + f.size, 0)), lang)} KB
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {(["image/jpeg", "image/png", "image/webp"] as OutFmt[]).map((f) => (
              <button key={f} type="button" onClick={() => setFmtOut(f)} className={`min-h-10 rounded-xl px-3 py-2 font-semibold ring-1 ${fmtOut === f ? "bg-emerald-600 text-white ring-emerald-600" : "bg-white ring-slate-300"}`}>
                {f === "image/jpeg" ? "JPG" : f === "image/png" ? "PNG" : "WebP"}
              </button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
            {(
              [
                ["keep", bn ? "মাপ একই" : "Same size"],
                ["px", bn ? "পিক্সেলে" : "Pixels"],
                ["mm", bn ? "মিমি (প্রিন্ট)" : "mm (print)"],
              ] as [SizeMode, string][]
            ).map(([m, l]) => (
              <button key={m} type="button" onClick={() => setMode(m)} className={`rounded-xl px-2 py-2 ring-1 ${mode === m ? "bg-slate-800 text-white ring-slate-800" : "bg-white ring-slate-300"}`}>
                {l}
              </button>
            ))}
          </div>
          {mode !== "keep" && (
            <>
              {mode === "mm" && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {MM_PRESETS.map((p) => (
                    <button key={p.label} type="button" onClick={() => (setW(p.w), setH(p.h))} className={`rounded-full px-3 py-1 text-xs ring-1 ${w === p.w && h === p.h ? "bg-emerald-600 text-white ring-emerald-600" : "bg-white ring-slate-300"}`}>
                      {n(p.label, lang)}
                    </button>
                  ))}
                </div>
              )}
              <div className="mt-3 grid grid-cols-3 gap-2">
                <label className="text-sm text-slate-700">
                  {ui.width[lang]} ({mode === "mm" ? "mm" : "px"})
                  <input type="number" inputMode="numeric" min={1} value={w} onChange={(e) => setW(Math.max(1, +e.target.value || 1))} className={inp} />
                </label>
                <label className="text-sm text-slate-700">
                  {ui.height[lang]} ({mode === "mm" ? "mm" : "px"})
                  <input type="number" inputMode="numeric" min={1} value={h} onChange={(e) => setH(Math.max(1, +e.target.value || 1))} className={inp} />
                </label>
                {mode === "mm" ? (
                  <label className="text-sm text-slate-700">
                    DPI
                    <select value={dpi} onChange={(e) => setDpi(+e.target.value)} className={inp}>
                      {[200, 300, 600].map((d) => (
                        <option key={d} value={d}>
                          {n(d, lang)}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <span />
                )}
              </div>
              {targetPx && mode === "mm" && (
                <p className="mt-2 text-sm text-slate-600">
                  = {n(targetPx.w, lang)}×{n(targetPx.h, lang)} {ui.px[lang]} @ {n(dpi, lang)} DPI
                </p>
              )}
              <label className="mt-2 flex min-h-10 items-center gap-2 text-sm">
                <input type="checkbox" checked={crop} onChange={(e) => setCrop(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
                {bn ? "মাপ মেলাতে কেটে নিন (না হলে সাদা বর্ডার)" : "Crop to fill (otherwise white borders)"}
              </label>
            </>
          )}
          {fmtOut !== "image/png" && (
            <label className="mt-3 block text-sm text-slate-700">
              {ui.quality[lang]} {n(Math.round(quality * 100), lang)}%
              <input type="range" min={0.4} max={1} step={0.02} value={quality} onChange={(e) => setQuality(+e.target.value)} className="w-full accent-emerald-600" />
            </label>
          )}
          <BusyButton lang={lang} busy={!!busy} busyLabel={bn ? "রূপান্তর হচ্ছে…" : "Converting…"} onClick={convert} className={`${bigBtn} mt-4`}>
            {bn ? `${ext.toUpperCase()}-এ রূপান্তর করুন` : `Convert to ${ext.toUpperCase()}`}
          </BusyButton>
        </>
      )}
      <BusyBar text={busy} hint={bn ? "শেষ হলে নিচে ডাউনলোড বাটন আসবে।" : "The download button appears below when done."} />
      <ErrorBox lang={lang} msg={err} hint={false} />
      {out.length > 0 && (
        <Reveal className="mt-4 rounded-2xl bg-white p-3 ring-1 ring-emerald-200">
          <ul className="space-y-1 text-sm">
            {out.map((o) => (
              <li key={o.name} className="flex justify-between gap-2">
                <span className="truncate">✅ {o.name}</span>
                <span className="shrink-0 text-slate-500">
                  {n(o.w, lang)}×{n(o.h, lang)} · {n(formatKB(o.blob.size), lang)} KB
                </span>
              </li>
            ))}
          </ul>
          <BusyButton lang={lang} busy={zipping} busyLabel={bn ? "ZIP তৈরি হচ্ছে…" : "Building the ZIP…"} onClick={saveAll} className={`${bigBtn} mt-3`}>
            ⬇ {out.length > 1 ? ui.downloadAll[lang] : ui.download[lang]}
          </BusyButton>
        </Reveal>
      )}
    </section>
  );
}

