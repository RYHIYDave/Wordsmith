#!/usr/bin/env python3
"""One or more frames of a figure, cut out and enlarged, side by side, for the clip sweep's pictures.
clip_frame.py <monsters dir> <figure> <out.png> <side>/<list>/<frame> [...] [--names <lists figure>] [--scale 2]"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(__file__))
from clip_sheets import names_of, EIGHT, FOUR

a = sys.argv[1:]
mdir, figure, out = a[0], a[1], a[2]
opt, specs = {}, []
i = 3
while i < len(a):
    if a[i].startswith("--"):
        opt[a[i][2:]] = a[i + 1]
        i += 2
    else:
        specs.append(a[i])
        i += 1
d = json.load(open(os.path.join(mdir, figure + ".json")))
names = names_of(mdir, figure, opt.get("names")) or []
tb = d.get("trueBack")
n_sides = len(d["lens"]) - (1 if tb is not None else 0)
side_names = EIGHT if n_sides == 8 else FOUR if n_sides == 4 else ["front", "back"]
idx = {}
at = d["at"]
for q in range(0, len(at), 4):
    idx[(at[q], at[q + 1], at[q + 2])] = at[q + 3]
sc = float(opt.get("scale", 2))
imgs = []
for sp in specs:
    s, l, f = sp.split("/")
    si = tb if s == "trueBack" else (side_names.index(s) if s in side_names else int(s))
    li = names.index(l) if l in names else int(l)
    fi = idx[(si, li, int(f))]
    sh, x, y, w, h, part = d["frames"][fi]
    img = Image.open(os.path.join(mdir, d["sheets"][sh])).convert("RGBA").crop((x, y, x + w, y + h))
    bb = img.getbbox()
    img = img.crop(bb)
    img = img.resize((round(img.width * sc), round(img.height * sc)), Image.NEAREST)
    imgs.append((sp, img))
W = sum(im.width + 16 for _, im in imgs) + 8
H = max(im.height for _, im in imgs) + 30
S = Image.new("RGBA", (W, H), (46, 46, 56, 255))
dr = ImageDraw.Draw(S)
x = 8
for sp, im in imgs:
    S.alpha_composite(im, (x, 24))
    dr.text((x, 6), "%s %s" % (figure, sp), fill=(255, 230, 120, 255), font=ImageFont.load_default())
    x += im.width + 16
S.convert("RGB").save(out)
print(out, S.size)
