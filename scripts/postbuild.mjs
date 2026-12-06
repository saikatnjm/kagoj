// Post-process the static export so it deploys on GitHub Pages and Cloudflare Pages alike.
import { writeFileSync, existsSync, readdirSync, readFileSync, statSync, unlinkSync } from "node:fs";
import { join } from "node:path";

if (existsSync("out")) {
  // GitHub Pages: disable Jekyll so the _next folder is served.
  writeFileSync("out/.nojekyll", "");

  // Give the service worker a per-build cache name so each deploy drops the previous cache.
  const sw = "out/sw.js";
  if (existsSync(sw)) {
    const build = Date.now().toString(36);
    writeFileSync(sw, readFileSync(sw, "utf8").replace('const VERSION = "kagoj-dev";', `const VERSION = "kagoj-${build}";`));
    console.log(`sw.js cache version kagoj-${build}`);
  }

  // transformers.js loads the ONNX runtime WASM from jsDelivr at runtime (it sets ort.env.wasm.wasmPaths
  // to the CDN), but the bundler still emits a ~26 MB local copy. Cloudflare Pages rejects files > 25 MiB,
  // so drop the unused copy.
  const media = "out/_next/static/media";
  if (existsSync(media)) {
    for (const f of readdirSync(media)) {
      if (/^ort-wasm.*\.wasm$/.test(f)) {
        const p = join(media, f);
        console.log(`removed unused ${p} (${(statSync(p).size / 1048576).toFixed(1)} MiB)`);
        unlinkSync(p);
      }
    }
  }

  // Fail loudly if anything is still over Cloudflare's 25 MiB per-file limit.
  const big = [];
  const walk = (d) => {
    for (const f of readdirSync(d)) {
      const p = join(d, f);
      const s = statSync(p);
      if (s.isDirectory()) walk(p);
      else if (s.size > 25 * 1048576) big.push(`${p} (${(s.size / 1048576).toFixed(1)} MiB)`);
    }
  };
  walk("out");
  if (big.length) {
    console.error("Files over 25 MiB (Cloudflare Pages limit):\n" + big.join("\n"));
    process.exit(1);
  }
  console.log("postbuild ok: .nojekyll written, no file over 25 MiB");
}
