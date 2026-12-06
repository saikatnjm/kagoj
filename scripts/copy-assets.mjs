// Copy runtime assets that must be served as plain files (workers) into public/vendor.
import { copyFileSync, mkdirSync } from "node:fs";
mkdirSync("public/vendor", { recursive: true });
copyFileSync("node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs", "public/vendor/pdf.worker.min.mjs");
console.log("copied pdf.worker.min.mjs → public/vendor/");
