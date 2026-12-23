#!/usr/bin/env python3
"""THE DEMON PAINTED ANEW, DOES HE FLICKER? In each list, the dots that are one colour in a picture and another in both the picture before and the one
after, those two alike: a dot that blinks. As a share of him, beside the same count of his pictures before; and a strip of eight pictures one after another.
  python3 tools/demon_anew_strips.py <strip.png>"""
import json, sys, os
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets", "heroes")
NAMES = {0: "stands", 2: "runs", 14: "left claw", 19: "right claw", 20: "Damning", 1: "sets off", 6: "pulls up"}


def lists(group, side, want):
    j = json.load(open(f"{D}/{group}.json"))
    sheets, out = {}, {}
    pal = np.array([[int(c[i:i + 2], 16) for i in (0, 2, 4, 6)] for c in j["inks"]["low"]], np.uint8) if "inks" in j else None
    def cut(file, x, y, w, h, part):
        if file not in sheets:
            im = np.array(Image.open(f"{D}/{file}"))
            sheets[file] = pal[im[..., 0]] if pal is not None else (im if im.shape[-1] == 4 else np.array(Image.open(f"{D}/{file}").convert("RGBA")))
        p = j["parts"][part]
        c = np.zeros((420, 520, 4), np.uint8)
        X, Y = round(260 - p["ax"] * 2), round(340 - p["ay"] * 2)
        c[Y:Y + h, X:X + w] = sheets[file][y:y + h, x:x + w]
        return c
    at = j["keys"][0]["at"]
    for i in range(0, len(at), 4):
        if at[i] == side and at[i + 1] in want:
            s, x, y, w, h, part = j["frames"][at[i + 3]]
            out[(at[i + 1], at[i + 2])] = cut(j["sheets"][s], x, y, w, h, part)
    for pk in j["packs"]:
        a = pk["at"]
        for i in range(0, len(a), 5):
            if a[i] == 0 and a[i + 1] == side and a[i + 2] in want:
                x, y, w, h, part = pk["frames"][a[i + 4]]
                out[(a[i + 2], a[i + 3])] = cut(pk["sheet"], x, y, w, h, part)
    return out


def blinks(fr, l):
    n = max(i for (k, i) in fr if k == l) + 1
    seq = []
    for i in range(n):
        f = fr[(l, i)]
        if not seq or not np.array_equal(seq[-1], f):
            seq.append(f)
    b = t = 0
    for a, m, c in zip(seq, seq[1:], seq[2:]):
        on = m[..., 3] == 255
        b += (on & (a == c).all(-1) & (a != m).any(-1)).sum()
        t += on.sum()
    return 100.0 * b / max(1, t)


rows = []
for side in (0, 5):
    old, new = lists("warlock-demon", side, NAMES), lists("demon-anew", side, NAMES)
    for l, name in NAMES.items():
        print(f"side {side}, {name}: {blinks(old, l):.2f}% of him blinks before, {blinks(new, l):.2f}% now")
    if side == 0:
        for l, fs in ((2, range(0, 42, 5)), (14, range(8, 24, 2)), (0, range(0, 32, 4))):
            row = Image.new("RGBA", (8 * 300, 300), (38, 36, 52, 255))
            for k, f in enumerate(list(fs)[:8]):
                row.alpha_composite(Image.fromarray(new[(l, f)]).crop((110, 80, 410, 380)), (k * 300, 0))
            rows.append(row)
o = Image.new("RGB", (2400, 900))
for i, r in enumerate(rows):
    o.paste(r.convert("RGB"), (0, i * 300))
o.save(sys.argv[1])
