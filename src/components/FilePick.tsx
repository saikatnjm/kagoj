"use client";
import { useRef, useState } from "react";
import type { Lang } from "@/lib/site";
import { ui } from "@/lib/i18n";

type Props = {
  lang: Lang;
  accept: string;
  multiple?: boolean;
  camera?: "user" | "environment" | false;
  onFiles: (files: File[]) => void;
  label?: string;
  sub?: string;
};

/** Big tap target + camera button + drag & drop. */
export default function FilePick({ lang, accept, multiple, camera = "environment", onFiles, label, sub }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const camRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  const take = (list: FileList | null) => {
    if (!list || !list.length) return;
    onFiles(Array.from(list));
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        take(e.dataTransfer.files);
      }}
      className={`rounded-2xl border-2 border-dashed p-5 text-center transition ${over ? "border-emerald-500 bg-emerald-50" : "border-slate-300 bg-white"}`}
    >
      <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="rounded-xl bg-emerald-600 px-5 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          📁 {label ?? ui.chooseFile[lang]}
        </button>
        {camera && (
          <button
            type="button"
            onClick={() => camRef.current?.click()}
            className="rounded-xl border border-emerald-600 px-5 py-3.5 text-base font-semibold text-emerald-700 hover:bg-emerald-50"
          >
            📷 {ui.takePhoto[lang]}
          </button>
        )}
      </div>
      <p className="mt-3 hidden text-sm text-slate-500 sm:block">{ui.dropHere[lang]}</p>
      {sub && <p className="mt-2 text-xs text-slate-500">{sub}</p>}
      <p className="mt-3 text-xs font-medium text-emerald-700">🔒 {ui.privacy[lang]}</p>
      <input
        ref={fileRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          take(e.target.files);
          e.target.value = "";
        }}
      />
      {camera && (
        <input
          ref={camRef}
          type="file"
          accept="image/*"
          capture={camera}
          className="hidden"
          onChange={(e) => {
            take(e.target.files);
            e.target.value = "";
          }}
        />
      )}
    </div>
  );
}
