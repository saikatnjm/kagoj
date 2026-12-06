// Copy runtime assets that must be served as plain files (workers) into public/vendor.
// The pdf.js worker gets its version in the file name so a cached old worker can never
// be paired with a newer pdf.js ("API version does not match Worker version").
import { copyFileSync, mkdirSync, readFileSync, readdirSync, unlinkSync } from "node:fs";
const { version } = JSON.parse(readFileSync("node_modules/pdfjs-dist/package.json", "utf8"));
mkdirSync("public/vendor", { recursive: true });
for (const f of readdirSync("public/vendor")) if (f.startsWith("pdf.worker")) unlinkSync(`public/vendor/${f}`);
copyFileSync("node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs", `public/vendor/pdf.worker.${version}.min.mjs`);
console.log(`copied pdf.worker.${version}.min.mjs → public/vendor/`);
