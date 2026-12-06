"use client";
import { canvasToBlob, compositeOnWhite, fitInside } from "./image";

let worker: Worker | null = null;
let seq = 0;

function getWorker(): Worker {
  if (!worker) {
    worker = new Worker(new URL("../workers/bg.worker.ts", import.meta.url), { type: "module" });
  }
  return worker;
}

/** Remove background and place the subject on a solid colour. onProgress gets 0..100 while the model downloads. */
export async function whiteBackground(
  src: HTMLCanvasElement,
  onProgress?: (pct: number, phase: "download" | "run") => void,
  color = "#ffffff",
): Promise<HTMLCanvasElement> {
  const small = fitInside(src, 1024, 1024);
  const blob = await canvasToBlob(small, "image/png");
  const w = getWorker();
  const id = ++seq;
  const mask = await new Promise<{ data: Uint8ClampedArray; width: number; height: number; channels: number }>((resolve, reject) => {
    const onMsg = (e: MessageEvent) => {
      const m = e.data;
      if (m.id !== id) return;
      if (m.type === "progress") onProgress?.(m.progress, "download");
      else if (m.type === "running") onProgress?.(100, "run");
      else if (m.type === "done") {
        w.removeEventListener("message", onMsg);
        resolve(m);
      } else if (m.type === "error") {
        w.removeEventListener("message", onMsg);
        reject(new Error(m.message));
      }
    };
    w.addEventListener("message", onMsg);
    w.postMessage({ id, blob });
  });
  return compositeOnWhite(src, mask, color);
}
