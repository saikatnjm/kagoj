#!/usr/bin/env python3
"""Render 1200x630 social preview images (WhatsApp/Facebook cards) for kits and seasonal pages.

Pillow with libraqm shapes Bangla correctly. Input: JSON from scripts/og-data.mts on stdin.
Output: public/og/{bn,en}/<slug>.png and src/data/og.json (the slugs that have an image).
Run with: npm run og   (images are committed; rerun when kit titles or deadlines change)
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = "/usr/share/fonts/truetype/noto/"
W, H = 1200, 630
TONES = {
    "admission": ((5, 150, 105), (13, 148, 136)),
    "job": ((30, 64, 175), (79, 70, 229)),
    "calendar": ((109, 40, 217), (79, 70, 229)),
    "visa": ((14, 116, 144), (2, 132, 199)),
    "service": ((71, 85, 105), (15, 118, 110)),
}

def font(lang, bold, size):
    name = ("NotoSansBengali-Bold.ttf" if bold else "NotoSansBengali-Regular.ttf") if lang == "bn" else ("NotoSans-Bold.ttf" if bold else "NotoSans-Regular.ttf")
    return ImageFont.truetype(FONTS + name, size, layout_engine=ImageFont.Layout.RAQM)

def wrap(draw, text, f, width):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=f) <= width:
            cur = t
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines

def render(row, lang, out):
    a, b = TONES.get(row["tone"], TONES["service"])
    img = Image.new("RGB", (W, H))
    px = ImageDraw.Draw(img)
    for y in range(H):  # vertical gradient
        t = y / H
        px.line([(0, y), (W, y)], fill=tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3)))
    d = ImageDraw.Draw(img)
    d.ellipse([W - 330, -170, W + 170, 330], fill=tuple(min(255, c + 25) for c in b))
    # brand
    d.rounded_rectangle([60, 52, 60 + 60, 112], 16, fill=(255, 255, 255))
    d.text((90, 82), "ক" if lang == "bn" else "K", font=font(lang, True, 38), fill=a, anchor="mm")
    d.text((136, 82), "কাগজ" if lang == "bn" else "Kagoj", font=font(lang, True, 38), fill=(255, 255, 255), anchor="lm")
    d.text((W - 60, 82), "kagoj.pages.dev", font=font("en", False, 26), fill=(236, 253, 245), anchor="rm")
    # kicker
    d.text((60, 170), row["kicker"][lang], font=font(lang, False, 34), fill=(209, 250, 229))
    # title (shrink until it fits in 3 lines)
    avail = (H - 170 if row.get("badge") else H - 90) - 228
    for size in (74, 66, 58, 52, 46, 40):
        f = font(lang, True, size)
        lines = wrap(d, row["title"][lang], f, W - 120)
        if len(lines) * size * 1.32 <= avail:
            break
    y = 228
    for ln in lines:
        d.text((60, y), ln, font=f, fill=(255, 255, 255))
        y += int(size * 1.32)
    # badge
    if row.get("badge"):
        bf = font(lang, True, 34)
        text = row["badge"][lang]
        tw = d.textlength(text, font=bf)
        by = H - 150
        d.rounded_rectangle([60, by, 60 + tw + 56, by + 70], 35, fill=(254, 243, 199))
        d.text((88, by + 35), text, font=bf, fill=(120, 53, 15), anchor="lm")
    foot = "ফ্রি, ফোনেই, ছবি আপলোড ছাড়া" if lang == "bn" else "Free · on your phone · nothing uploaded"
    d.text((60, H - 46), foot, font=font(lang, False, 28), fill=(236, 253, 245), anchor="lm")
    img.save(out, optimize=True)

def main():
    rows = json.load(sys.stdin)
    for r in rows:  # Noto Sans Bengali has no middle dot
        for k in ("kicker", "title", "badge"):
            if r.get(k):
                r[k]["bn"] = r[k]["bn"].replace(" · ", ", ")
    for lang in ("bn", "en"):
        os.makedirs(os.path.join(ROOT, "public", "og", lang), exist_ok=True)
    for r in rows:
        for lang in ("bn", "en"):
            render(r, lang, os.path.join(ROOT, "public", "og", lang, r["slug"] + ".png"))
    with open(os.path.join(ROOT, "src", "data", "og.json"), "w") as fh:
        json.dump(sorted(r["slug"] for r in rows), fh, indent=0)
        fh.write("\n")
    print(f"{len(rows) * 2} images")

if __name__ == "__main__":
    main()
