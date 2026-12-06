# কাগজ · Kagoj

Free, in-browser document preparation for Bangladeshi applicants. Pick a form (Teletalk govt job, BCS, NTRCA, DU/GST/medical admission, DV lottery, Indian/UK/Canada visa…), add a photo, download a file that matches the official size and KB limit. PDFs, scans and Bangla text tools too.

**Your files never leave the device.** Everything runs in the browser (Canvas, Web Workers, WebAssembly). No backend, no database, no sign-up, no tracking.

- Bangla at `/`, English at `/en/` — every page exists in both languages.
- One static, fast page per form and per search intent (e.g. `/teletalk-photo-signature/`, `/compress-image-to-50kb/`, `/compress-pdf-to-1mb/`), with `hreflang`, canonical URLs, JSON-LD (WebApplication, BreadcrumbList, HowTo, FAQPage), `sitemap.xml` and `robots.txt`.
- Mobile-first, installable PWA, works offline after the first visit.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # unit tests (amount in words, dates, Bijoy converter)
npm run build      # static export → out/
```

`npm run build` writes a fully static site to `out/` (plus `.nojekyll` for GitHub Pages). Serve it with any static host: `npx serve out`.

### Environment variables (build time)

| Variable | Purpose | Default |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Absolute site URL used in canonical links, sitemap, JSON-LD (no trailing slash) | `https://saikatnjm.github.io/kagoj` |
| `BASE_PATH` | Sub-path when served from `https://<user>.github.io/<repo>/` | empty |
| `NEXT_PUBLIC_GSC_VERIFICATION` | Google Search Console verification token | empty |

## Deploy

**GitHub Pages (included):** `.github/workflows/deploy.yml` tests, builds and deploys on every push to `main`. One-time setup: *Settings → Pages → Source: GitHub Actions*. By default it serves at `https://<owner>.github.io/kagoj/`. For a custom domain set repository variables `SITE_URL=https://your-domain` (and leave `BASE_PATH` unset), add the domain in Pages settings.

**Vercel / Cloudflare Pages / Netlify:** framework "Next.js (static export)", build `npm run build`, output `out`, set `NEXT_PUBLIC_SITE_URL`.

## How it's organised

```
src/data/presets.ts   ← every form spec (px, KB, background) + official source URL, quote, date checked
src/data/tools.ts     ← tool landing pages and their search-intent variants
src/components/       ← PhotoTool (crop → resize → compress → AI white bg), Cropper, BatchTool, tools/*
src/lib/image.ts      ← canvas pipeline: EXIF-aware decode, high-quality downscale, binary-search JPEG under KB, paper whitening
src/lib/bg.ts + workers/bg.worker.ts ← background removal (MODNet via transformers.js, in a Web Worker)
src/lib/pdf.ts        ← pdf-lib (write/merge) + pdf.js (render) helpers, "PDF under N KB"
src/lib/warp.ts       ← perspective correction + page-corner detection for the scanner
src/lib/numwords.ts   ← taka in words (Bangla, English crore/lakh, English million)
src/lib/dates.ts      ← exact age, revised Bangla calendar
src/lib/bijoy.ts      ← Bijoy (SutonnyMJ) ↔ Unicode
src/components/pages.tsx ← page templates, metadata, JSON-LD (shared by bn and en routes)
src/app/(bn)/…, src/app/(en)/en/… ← two root layouts so <html lang> is right per language
```

### Adding or updating a form preset

1. Find the spec on the **official** site or circular PDF. Never copy numbers from resizer sites.
2. Add/edit an entry in `src/data/presets.ts`: `photo`/`signature` (`width`, `height`, `maxKB`, `minKB`, `bg`, `exact`), `sources` with `url`, `label`, a short exact `quote`, and `checkedOn` (YYYY-MM-DD). If the source doesn't state something (e.g. KB limit), leave it out or explain the default in `notes`.
3. The page, sitemap entry, search index and related links appear automatically.

## What's in v1

**Form presets (verified 2026-12-07, sources on every page):** Teletalk govt jobs, BCS (BPSC), BPSC non-cadre, NTRCA, primary assistant teacher (DPE), Bangladesh Bank, Dhaka University, GST cluster, MBBS/BDS (DGME), National University honours, DV lottery, US visa DS-160, Indian visa (IVAC BD), UK visa, Canada IRCC; info pages for e-Passport and NID (no photo upload there).

**Tools:** photo/signature custom size · batch mode (many photos → ZIP, for shops/coaching centres) · compress image to N KB (+ 20/30/50/100/200/300/500 KB pages) · AI white background · signature paper whitening · image → PDF under a size limit · PDF merge · PDF compress to N KB/MB · PDF → JPG · phone document scanner (auto page detection, perspective fix, clean/B&W filters, multi-page PDF) · passport-size photo print sheet (4R/3R/A4, 300 DPI) · taka in words · job age calculator · Bijoy ↔ Unicode · Bangla date converter · Bangla ↔ English digits.

## Roadmap

- **More verified presets:** army/navy/air force, police, railway, BGB, education board (SSC/HSC), public universities (RU, JU, CU, KU, BUET, SUST, 7 colleges), BOESL/EPS Korea, Hajj, Schengen/Australia/Japan/Malaysia visas. Ongoing research notes in each preset's `notes`.
- **Spec freshness:** a scheduled GitHub Action that re-fetches each source URL monthly and opens an issue when the page changes.
- **Smarter photo:** face detection to auto-centre the crop and check head size/eye line; shadow/lighting fixes; blue/red background option for forms that ask for it.
- **Documents:** PDF page reorder/rotate/delete, PDF split, password removal (with the password), JPG → PDF with OCR text layer, NID front+back on one A4 page.
- **Text:** Avro-style phonetic Bangla typing, Bangla spell check, CV/biodata maker for govt job forms, application letter templates.
- **Calculators:** SSC/HSC GPA, govt pay scale/grade lookup, job circular deadline countdowns.
- **Monetisation (later):** a sponsor slot (`SPONSOR` in `src/lib/site.ts`, renders in the footer only when set) and a donate link (`DONATE_URL`). A paid "shop" tier could add white-label batch processing for computer shops/coaching centres — still fully client-side, licensed via a signed key, no server.
- **Privacy-friendly analytics** (e.g. self-hosted Plausible/Umami) only if needed, behind an opt-in.

## Licences and credits

- Background removal: [Xenova/modnet](https://huggingface.co/Xenova/modnet) (Apache-2.0) via [transformers.js](https://github.com/huggingface/transformers.js) (Apache-2.0). The model is fetched from Hugging Face on first use; the ONNX runtime WASM is bundled and self-hosted. Both are cached by the browser.
- PDF: [pdf-lib](https://github.com/Hopding/pdf-lib) (MIT), [PDF.js](https://github.com/mozilla/pdf.js) (Apache-2.0). ZIP: [fflate](https://github.com/101arrowz/fflate) (MIT).
- Bijoy mapping re-derived with reference to Avro Keyboard (MPL-2.0), Mad-FOX/bijoy2unicode (MPL-2.0) and JehadurRE/Bijoy2Unicode (MIT); no code copied.
- Kagoj is not affiliated with any government body. Specs can change per circular — always check the official instructions.
