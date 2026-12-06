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
npm test           # unit tests (presets data, amount in words, dates, GPA, Bijoy converter)
npm run check-sources  # re-fetch official spec sources, report changes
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

The build is a plain static export (`out/`), so it runs on any static host. **Hosting is not decided yet** — two ready options:

| | Cloudflare Pages (recommended) | GitHub Pages (workflow included) |
| --- | --- | --- |
| Bandwidth | Unlimited on free tier | ~100 GB/month soft limit |
| Speed in BD | Edge PoPs in Dhaka/Chattogram | Global CDN, no BD PoP |
| Commercial use (sponsors) | Allowed | Policy discourages commercial sites |
| URL | `kagoj.pages.dev` or custom domain, no base path | `saikatnjm.github.io/kagoj/` (needs `BASE_PATH=/kagoj`) or custom domain |
| Limits | 25 MiB per file (build guards this) | 100 MB per file, 1 GB site |

(Avoid Vercel Hobby if sponsors/ads are planned — Hobby is non-commercial only.)

**Cloudflare Pages:** Workers & Pages → Create → Pages → connect `saikatnjm/kagoj`. Framework preset: *None*. Build command `npm run build`, output directory `out`, environment variables `NEXT_PUBLIC_SITE_URL=https://kagoj.pages.dev` (or your domain) and `NODE_VERSION=22`. Leave `BASE_PATH` unset. `public/_headers` sets long-lived caching for hashed assets. If you go this way, delete or disable `.github/workflows/deploy.yml`.

**GitHub Pages:** `.github/workflows/deploy.yml` tests, builds and deploys on every push to `main`. One-time setup: *Settings → Pages → Source: GitHub Actions*. Defaults to `https://<owner>.github.io/kagoj/`. For a custom domain set repository variables `SITE_URL=https://your-domain` (and leave `BASE_PATH` unset), add the domain in Pages settings.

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

**Form presets — 29 pages, verified 2026-12-07, official source + quote + date on every page:**
- Govt jobs: Teletalk (generic), BCS, BPSC non-cadre, NTRCA, primary assistant teacher (DPE), Bangladesh Bank, Police constable/SI
- Admission: Dhaka University, GST cluster, MBBS/BDS (DGME), National University honours, Rajshahi, Jahangirnagar, Chittagong, BUET, RUET, agriculture cluster, SUST, BUP
- Visa: DV lottery, US DS-160, Indian visa (IVAC BD), UK, Canada IRCC, China (Dhaka), Saudi eVisa, Singapore ICA
- Info pages (no upload exists): e-Passport, NID

Where a source doesn't state something (KB limit, format), the preset says so in its notes and explains the safe default used. DV/US numbers were read via search snippets because travel.state.gov blocks automated access — marked on the page.

**Tools (all in-browser):** photo/signature custom size · batch mode (many photos → ZIP, for shops/coaching centres) · AI white background (+ standalone page) · signature paper whitening · draw-your-signature pad · low-resolution warning · compress image to N KB (+ 20/30/50/100/200/300/500 KB pages) · common sizes pages (300×300, 300×80, 600×600, 120×150, 450×550, 200×80) · image → PDF under a size limit · PDF merge · PDF compress to N KB/MB (+ 100 KB…2 MB pages) · PDF → JPG · phone document scanner (auto page detection, perspective fix, clean/B&W filters, multi-page PDF) · passport-size photo print sheet (4R/3R/A4, 300 DPI) · NID/ID card front+back on one A4 (actual size) · taka in words · job age calculator · SSC/HSC GPA calculator · Bijoy ↔ Unicode · Bangla date converter · Bangla ↔ English digits.

**Growth & ops:** WhatsApp/Facebook/copy/native share bar on every tool page · PWA install button · offline service worker · monthly GitHub Action that re-fetches every official source and opens an issue when one changes (`npm run check-sources`, baseline in `scripts/source-hashes.json`).

## Roadmap

- **More verified presets** (no official numbers found yet): army/navy/air force, railway, BGB, Ansar-VDP, fire service, post, education boards (SSC/HSC registration, eFF), KU, KUET/CUET, 7 colleges, BOESL/EPS Korea, Hajj, BRTA, Schengen/Australia/Japan/Malaysia/Thailand/Korea visas.
- **Smarter photo:** face detection to auto-centre the crop and check head size/eye line; shadow/lighting fixes; blue/red background option for forms that ask for it.
- **Documents:** PDF page reorder/rotate/delete, PDF split, password removal (with the password), JPG → PDF with OCR text layer, NID front+back on one A4 page.
- **Text:** Avro-style phonetic Bangla typing, Bangla spell check, CV/biodata maker for govt job forms, application letter templates.
- **Calculators:** govt pay scale/grade lookup, job circular deadline countdowns, CGPA for universities.
- **Monetisation (later):** a sponsor slot (`SPONSOR` in `src/lib/site.ts`, renders in the footer only when set) and a donate link (`DONATE_URL`). A paid "shop" tier could add white-label batch processing for computer shops/coaching centres — still fully client-side, licensed via a signed key, no server.
- **Privacy-friendly analytics** (e.g. self-hosted Plausible/Umami) only if needed, behind an opt-in.

## Licences and credits

- Background removal: [Xenova/modnet](https://huggingface.co/Xenova/modnet) (Apache-2.0) via [transformers.js](https://github.com/huggingface/transformers.js) (Apache-2.0). The model is fetched from Hugging Face and the ONNX runtime WASM from jsDelivr on first use (transformers.js default); both are cached by the browser. `scripts/postbuild.mjs` deletes the unused ~26 MB local WASM copy the bundler emits and fails the build if any file exceeds 25 MiB.
- PDF: [pdf-lib](https://github.com/Hopding/pdf-lib) (MIT), [PDF.js](https://github.com/mozilla/pdf.js) (Apache-2.0). ZIP: [fflate](https://github.com/101arrowz/fflate) (MIT).
- Bijoy mapping re-derived with reference to Avro Keyboard (MPL-2.0), Mad-FOX/bijoy2unicode (MPL-2.0) and JehadurRE/Bijoy2Unicode (MIT); no code copied.
- Kagoj is not affiliated with any government body. Specs can change per circular — always check the official instructions.
