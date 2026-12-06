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
    // no progress for 3 minutes = give up (blocked CDN, out of memory, crashed worker)
    let timer = setTimeout(() => fail(new Error("Timed out loading the AI model. Check your internet and try again.")), 180000);
    const cleanup = () => {
      clearTimeout(timer);
      w.removeEventListener("message", onMsg);
      w.removeEventListener("error", onErr);
      w.removeEventListener("messageerror", onErr);
    };
    const fail = (err: Error) => {
      cleanup();
      worker?.terminate();
      worker = null; // next attempt starts a fresh worker
      reject(err);
    };
    const onErr = (e: Event) => fail(new Error((e as ErrorEvent).message || "The AI worker failed to start"));
    const onMsg = (e: MessageEvent) => {
      const m = e.data;
      if (m.id !== id) return;
      clearTimeout(timer);
      timer = setTimeout(() => fail(new Error("The AI model stopped responding.")), 180000);
      if (m.type === "progress") onProgress?.(m.progress, "download");
      else if (m.type === "running") onProgress?.(100, "run");
      else if (m.type === "done") {
        cleanup();
        resolve(m);
      } else if (m.type === "error") fail(new Error(m.message));
    };
    w.addEventListener("message", onMsg);
    w.addEventListener("error", onErr);
    w.addEventListener("messageerror", onErr);
    w.postMessage({ id, blob });
  });
  return compositeOnWhite(src, mask, color);
}
