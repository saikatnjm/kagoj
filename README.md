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
| `NEXT_PUBLIC_SITE_URL` | Absolute site URL used in canonical links, sitemap, JSON-LD (no trailing slash) | `https://kagoj.pages.dev` |
| `BASE_PATH` | Sub-path when served from `https://<user>.github.io/<repo>/` | empty |
| `NEXT_PUBLIC_GSC_VERIFICATION` | Google Search Console verification token (overrides the one in `src/lib/site.ts`) | token for kagoj.pages.dev |

## Deploy

**Live host: Cloudflare Pages** — <https://kagoj.pages.dev>. The Pages project `kagoj` is connected to this GitHub repo: every push to `main` deploys to production, and other branches/PRs get preview URLs. CI (`.github/workflows/ci.yml`) runs tests, lint and a build on every push and PR.

Cloudflare project settings (already configured): framework preset *None*, build command `npm run build`, output directory `out`, environment variables `NODE_VERSION=22` and `NEXT_PUBLIC_SITE_URL=https://kagoj.pages.dev`. `BASE_PATH` stays unset. `public/_headers` sets long-lived caching for hashed assets and security headers. Cloudflare's limit is 25 MiB per file; `scripts/postbuild.mjs` fails the build if any file is bigger.

**Custom domain:** add it in Cloudflare → Workers & Pages → kagoj → Custom domains, then change `NEXT_PUBLIC_SITE_URL` in the project's environment variables (and the `SITE_URL` repository variable used by CI) and redeploy, so canonical links and the sitemap use the new domain.

Why Cloudflare: unlimited bandwidth on the free tier, edge locations in Dhaka/Chattogram, and commercial use (sponsors) is allowed. Avoid Vercel Hobby if sponsors/ads are planned — Hobby is non-commercial only.

**Other static hosts** work too, since `out/` is plain files. For GitHub Pages under `https://<user>.github.io/kagoj/`, build with `BASE_PATH=/kagoj` and `NEXT_PUBLIC_SITE_URL=https://<user>.github.io/kagoj` (the build already writes `.nojekyll`).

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

## What's on the site

**Form presets — 45 pages, verified 2026-12-07, official source + quote + date on every page:**
- Govt jobs: Teletalk (generic), BCS, BPSC non-cadre, NTRCA, primary assistant teacher (DPE), Bangladesh Bank, Police constable/SI
- Admission: Dhaka University, GST cluster, MBBS/BDS (DGME), National University honours, Rajshahi, Jahangirnagar, Chittagong, BUET, RUET, agriculture cluster, SUST, BUP, KUET, BUTEX, AFMC, Open University, Islamic Arabic University (Fazil), Maritime University, Marine cadet (signature)
- Visa: DV lottery, US DS-160, Indian visa (IVAC BD), UK, Canada IRCC, China (Dhaka), Saudi eVisa, Singapore ICA, Japan, South Korea, TOPIK, Germany, Italy, Malaysia eVISA, Malaysia student (EMGS), Vietnam e-Visa. Specs given in mm are produced at 300 DPI with the DPI written into the JPEG.
- Info pages (no upload exists): e-Passport, NID

Where a source doesn't state something (KB limit, format), the preset says so in its notes and explains the safe default used. DV/US numbers were read via search snippets because travel.state.gov blocks automated access — marked on the page.

**Tools (all in-browser):** photo/signature custom size · batch mode (many photos → ZIP, for shops/coaching centres) · AI white background (+ standalone page) · signature paper whitening · draw-your-signature pad · low-resolution warning · compress image to N KB (+ 20/30/50/100/200/300/500 KB pages) · common sizes pages (300×300, 300×80, 600×600, 120×150, 450×550, 200×80) · image → PDF under a size limit · PDF merge · PDF compress to N KB/MB (+ 100 KB…2 MB pages) · PDF → JPG · phone document scanner (auto page detection, perspective fix, clean/B&W filters, multi-page PDF) · passport-size photo print sheet (4R/3R/A4, 300 DPI) · NID/ID card front+back on one A4 (actual size) · taka in words · job age calculator · SSC/HSC GPA calculator · Bijoy ↔ Unicode · Bangla date converter · Bangla ↔ English digits.

**More tools (round 3):** PDF page organizer (reorder/rotate/delete/extract/split, lossless) · NID/certificate watermark (“for … only” + date) · land unit converter (decimal/katha/bigha/acre, regional bigha) · QR code generator (text/phone/Wi-Fi/vCard) · image converter (PNG/JPG/WebP) and resize in mm at a DPI (written into the JPEG) · application letter templates (leave, job, office leave, testimonial, citizenship, authorization) · CV and marriage biodata maker (print/PDF) · Avro-phonetic Bangla typing (also inside the letter/CV forms) · Bangla + English OCR (images and PDFs).

**Guides (official sources, dated):** e-Passport, NID (new/correction/lost), birth registration (JPG/PNG ≤ 2 MB), driving licence (photo ≤ 150 KB, documents ≤ 600 KB), police clearance, income-tax e-return, e-Namjari/khatian, MOFA attestation/apostille, plus a KB/MB/pixel explainer. Data in `src/data/guides.ts`; research notes in the session notes folder.

**Application kits (phase 1):** DU 2026-27, GST 2026-27, MBBS/BDS 2026-27, BCS (latest circular) and e-Passport. Each kit upgrades its existing page in place: session/dates, eligibility, a tick-off checklist, the tools to make every file on the same page, steps, common mistakes, fees and sources. A "My files" tray collects every download for one ZIP. Data in `src/data/kits.ts`; research in `kits-phase1.md`.

**Admission season (Dec 2026):**
- `/admission-calendar/`: every kit's application window plus its dated events (exams, admit cards, results) in one list, with days left, a ☆ "my list" kept in localStorage, and `.ics` export built on the phone (`src/data/calendar.ts`, `src/lib/ics.ts`). The dated events copy the kits' official `dates`, so update both when a circular changes. Institutions without a kit go in `EXTRA`, each with its own source.
- `/admission-eligibility-checker/`: stream + SSC/HSC GPA + years (+ optional HSC subject grades) checked against each unit's minimum rules (`src/data/admission-rules.ts`, numbers from the kits' circulars). Department-level rules are shown as notes, not checked.
- An Army Sainik 2027 kit, GPA variants (HSC, SSC, without 4th subject, university CGPA on the UGC 4.00 scale, NU CGPA), and a 300×100 signature page.
- Social preview images per kit and seasonal page: `npm run og` (Pillow + libraqm for Bangla shaping) writes `public/og/{bn,en}/<slug>.png` and `src/data/og.json`. The images are committed. Rerun it when a kit's title or deadline changes; the badge shows "apply by …" only while the window is open on the day you run it.

**Updates & alerts (`/updates/`):** a free Cloudflare Worker (`workers/watch`, README there) checks a short list of official notice pages every 15 minutes and shows new notices; visitors can tap 🔔 for a Web Push. Writes only on change, edge-cached status, no polling.

**Lighter pages:** kit tools load only when scrolled into view (`LazyMount`), the home search index is fetched on first focus (`/search-bn.json`), and the install card loads when the browser is idle.

**Hubs:** one table per category with every form's photo/signature spec (`src/data/hubs.ts`; rows generated from presets).

**Maker signature:** the browser console prints the maker's ASCII name, a sloth, links to GitHub and Buy Me a Coffee (`src/lib/console-signature.ts`, `AUTHOR` in `src/lib/site.ts`); the footer has a small coffee link.

**Growth & ops:** WhatsApp/Facebook/copy/native share bar on every tool page · PWA install button · offline service worker · monthly GitHub Action that re-fetches every official source and opens an issue when one changes (`npm run check-sources`, baseline in `scripts/source-hashes.json`).

## Roadmap

- **More verified presets** (no official numbers found yet): army/navy/air force, railway, BGB, Ansar-VDP, fire service, DGHS/nursing, cadet college, MIST, KU, EPS-TOPIK (BOESL), Hajj, Gulf visas (Qatar/Oman/Kuwait/Bahrain), France; AAUB on hold (its own pages conflict). Research notes: `specs-round3.md`.
- **Smarter photo:** face detection to auto-centre the crop and check head size/eye line; shadow/lighting fixes; blue/red background option for forms that ask for it.
- **Documents:** password removal (with the password), JPG → PDF with an OCR text layer, PDF sign/fill.
- **Text:** Bangla spell check, Avro dictionary suggestions, more letter templates (অঙ্গীকারনামা, NOC).
- **Calculators:** govt pay scale/grade lookup.
- **Monetisation (later):** a sponsor slot (`SPONSOR` in `src/lib/site.ts`, renders in the footer only when set) and a donate link (`DONATE_URL`). A paid "shop" tier could add white-label batch processing for computer shops/coaching centres — still fully client-side, licensed via a signed key, no server.
- **Privacy-friendly analytics** (e.g. self-hosted Plausible/Umami) only if needed, behind an opt-in.

## Licences and credits

- Background removal: [Xenova/modnet](https://huggingface.co/Xenova/modnet) (Apache-2.0) via [transformers.js](https://github.com/huggingface/transformers.js) (Apache-2.0). The model is fetched from Hugging Face and the ONNX runtime WASM from jsDelivr on first use (transformers.js default); both are cached by the browser. `scripts/postbuild.mjs` deletes the unused ~26 MB local WASM copy the bundler emits and fails the build if any file exceeds 25 MiB.
- PDF: [pdf-lib](https://github.com/Hopding/pdf-lib) (MIT), [PDF.js](https://github.com/mozilla/pdf.js) (Apache-2.0). ZIP: [fflate](https://github.com/101arrowz/fflate) (MIT).
- Bijoy mapping re-derived with reference to Avro Keyboard (MPL-2.0), Mad-FOX/bijoy2unicode (MPL-2.0) and JehadurRE/Bijoy2Unicode (MIT); no code copied.
- OCR: [tesseract.js](https://github.com/naptha/tesseract.js) (Apache-2.0); the engine and Bangla/English models load from jsDelivr on first use.
- QR: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT).
- Phonetic typing: `src/lib/phonetic.ts` is an MPL-2.0 port of OmicronLab's jsAvroPhonetic (from ibus-avro's `avrolib.js`), verified output-identical on 466k inputs.
- Kagoj is not affiliated with any government body. Specs can change per circular — always check the official instructions.
