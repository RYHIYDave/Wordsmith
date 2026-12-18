"""THE TEMPLAR'S FRAMES AGAINST THE ART RULEBOOK'S PIXEL, COLOUR AND MOTION RULES (heroes6, 18 Dec 2026), every frame of each
film, from in front and from behind, as tools/heroes6_templar_film.ts painted them:
  Pixels 1 (crisp: every pixel whole, none half see-through but the cyan edge's and the ward of light's own),
  Pixels 5 (no black outline: no pixel darker than 12; the cyan edge #22d0e0 there),
  Colour 3 / Pillar 4 (no pink and no gold glow on her),
  Heroes 1 (her height in pixels, the Brawler's beside it),
  Movement 5 (slick: the pixels that change from one frame to the next, the largest against the mean, and at the loop's join).
  python3 tools/heroes6_templar_rules.py <frames dir>
"""
import os
import sys

import numpy as np
from PIL import Image

RIM = (0x22, 0xD0, 0xE0)


def load(d):
    return [np.array(Image.open(os.path.join(d, f)).convert("RGBA")).astype(int) for f in sorted(os.listdir(d))]


def film(fr):
    half = 0
    other = 0
    dark = 0
    rim = 0
    pink = 0
    gold = 0
    hs = []
    for a in fr:
        al = a[..., 3]
        rgb = a[..., :3]
        part = (al > 0) & (al < 255)
        isrim = part & (np.abs(rgb - RIM).sum(-1) < 8)
        # (the ward of light and its glow: see-through cyan, its own)
        cy = part & (rgb[..., 2] > rgb[..., 0] + 40) & (rgb[..., 1] > rgb[..., 0] + 40)
        half += int(part.sum())
        other += int((part & ~isrim & ~cy).sum())
        rim += int(isrim.sum())
        op = al == 255
        dark += int((op & (rgb.max(-1) < 12)).sum())
        r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
        pink += int((op & (r > 200) & (g < 120) & (b > 90)).sum())
        gold += int((op & (r > 225) & (g > 185) & (b < 140)).sum())
        ys = np.where((al == 255).any(1))[0]
        hs.append(int(ys[-1] - ys[0] + 1) if len(ys) else 0)
    ch = []
    for i in range(len(fr)):
        a, b = fr[i], fr[(i + 1) % len(fr)]
        ch.append(int((np.abs(a - b).sum(-1) > 0).sum()))
    return dict(half=half, other=other, rim=rim, dark=dark, pink=pink, gold=gold, hmin=min(hs), hmax=max(hs), step_max=max(ch[:-1]), step_at=int(np.argmax(ch[:-1])), step_mean=sum(ch[:-1]) / max(1, len(ch) - 1), join=ch[-1])


def main():
    src = sys.argv[1]
    for m in (sys.argv[2].split(",") if len(sys.argv) > 2 else ("idle", "walk", "run")):
        for v in ("front", "back"):
            r = film(load(os.path.join(src, "%s_%s" % (m, v))))
            print("%s %s: half see-through pixels %d (all the cyan edge's or the ward's: %s); darker than 12: %d; cyan edge pixels %d; pink %d, gold %d; height %d-%d px; pixels changed a frame: most %d (frame %d to %d), mean %.0f, at the loop's join %d"
                  % (m, v, r["half"], "yes" if r["other"] == 0 else "NO, %d others" % r["other"], r["dark"], r["rim"], r["pink"], r["gold"], r["hmin"], r["hmax"], r["step_max"], r["step_at"], r["step_at"] + 1, r["step_mean"], r["join"]))
    for k in ("brawler_idle", "brawler_run"):
        p = os.path.join(src, k)
        if os.path.isdir(p):
            r = film(load(p))
            print("%s: height %d-%d px" % (k, r["hmin"], r["hmax"]))


if __name__ == "__main__":
    main()
