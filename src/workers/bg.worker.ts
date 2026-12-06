/// <reference lib="webworker" />
// Background removal in a Web Worker. The photo never leaves the device:
// only the open model (Xenova/modnet, Apache-2.0, ~7 MB) and the ONNX runtime are downloaded once.
import { pipeline, env, RawImage } from "@huggingface/transformers";

env.allowLocalModels = false;
env.useBrowserCache = true;

type Seg = (img: RawImage) => Promise<RawImage | RawImage[]>;
let segPromise: Promise<Seg> | null = null;

function getSeg(id: number): Promise<Seg> {
  if (!segPromise) {
    segPromise = pipeline("background-removal", "Xenova/modnet", {
      dtype: "q8",
      device: "wasm",
      progress_callback: (p: { status: string; progress?: number; file?: string }) => {
        if (p.status === "progress" && typeof p.progress === "number") {
          self.postMessage({ id, type: "progress", progress: p.progress, file: p.file });
        }
      },
    }) as unknown as Promise<Seg>;
    segPromise.catch(() => {
      segPromise = null;
    });
  }
  return segPromise;
}

self.onmessage = async (e: MessageEvent<{ id: number; blob: Blob }>) => {
  const { id, blob } = e.data;
  try {
    const seg = await getSeg(id);
    self.postMessage({ id, type: "running" });
    const img = await RawImage.fromBlob(blob);
    const out = await seg(img);
    const r = Array.isArray(out) ? out[0] : out;
    const data = r.data as Uint8ClampedArray;
    self.postMessage({ id, type: "done", width: r.width, height: r.height, channels: r.channels, data }, [data.buffer]);
  } catch (err) {
    self.postMessage({ id, type: "error", message: err instanceof Error ? err.message : String(err) });
  }
};
