"""THE SPELLSLINGER'S FILMS, EVERY FRAME, FOR THE WHOLE REVIEW (art rulebook, How art is made and approved 7 and 11).

For each film: every frame, facing you and from behind, at three times the game's size (a game pixel is six of the sheet's),
its number under it; and the measures of every frame, pixel by pixel:
    half pixels    pixels neither whole nor empty, but the one-pixel edge of light (Pixels 1)
    pink or gold   pixels of the enemy's hues, strong and bright (Colour 3, pillar 4)
    black          pixels darker than the indigo seam (Pixels 5)
written to review_<kind>.png and printed. The frames are those spellslinger_idle.ts draws:

    node <tmp>.mjs <outdir> idle,walk,run,tap,brawler
    python3 docs/mockups/heroes6_idles/spellslinger_review.py <outdir> <dest>
"""
import colorsys
import glob
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from spellslinger_idle import BG, DIM, FONT, FONT_B, NUM, TEXT, halos, load, shadow  # noqa: E402

COLS = 10


def main():
    out, dest = sys.argv[1], sys.argv[2]
    os.makedirs(dest, exist_ok=True)
    meta = {}
    for m in sorted(glob.glob(os.path.join(out, "meta_*.json"))):
        meta.update(json.load(open(m)))
    W, H, ax, ay = meta["w"], meta["h"], meta["ax"], meta["ay"]
    sm = ImageFont.truetype(FONT, 15)
    big = ImageFont.truetype(FONT_B, 22)
    boxes = {"idle": (ax - 48, ay - 96, ax + 48, ay + 12), "walk": (ax - 48, ay - 96, ax + 48, ay + 12),
             "run": (ax - 48, ay - 96, ax + 48, ay + 12), "tap": (ax - 40, ay - 96, ax + 90, ay + 16)}
    titles = {"idle": "STANDING", "walk": "THE GLIDE (walking)", "run": "RUNNING", "tap": "TAP, a spell-shot from each wand in turn (left, then right)"}
    for kind, box in boxes.items():
        if kind not in meta:
            continue
        n = meta[kind]["n"]
        S = 3
        bw, bh = (box[2] - box[0]) * S, (box[3] - box[1]) * S
        rows = (n + COLS - 1) // COLS
        cell_h = 2 * bh + 30
        sheet = Image.new("RGBA", (COLS * (bw + 8) + 12, rows * (cell_h + 10) + 60), BG)
        d = ImageDraw.Draw(sheet)
        d.text((12, 10), "The Spellslinger, %s: every one of its %d frames; each facing you above, from behind below; 3x the game's size" % (titles[kind], n), font=big, fill=TEXT)
        worst = {"half": 0, "enemy": 0, "black": 0}
        for i in range(n):
            col, row = i % COLS, i // COLS
            x, y = 12 + col * (bw + 8), 50 + row * (cell_h + 10)
            for r, view in enumerate(["front", "back"]):
                raw = load(out, "%s_%s_%d" % (kind, view, i), W, H)
                a = np.asarray(raw)
                alpha = a[..., 3]
                # the edge of light is see-through by design (110 of 255, RIM_ALPHA): anything else between is a half pixel
                half = int(((alpha > 0) & (alpha < 255) & (np.abs(alpha.astype(int) - 110) > 2)).sum())
                rgb = a[..., :3].astype(np.float32) / 255
                mx, mn = rgb.max(-1), rgb.min(-1)
                sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
                r_, g_, b_ = rgb[..., 0], rgb[..., 1], rgb[..., 2]
                # pink: red over green, blue near or over green; gold: red over green over blue, bright and strong
                pink = (r_ > g_ + 0.25) & (b_ > g_) & (sat > 0.45) & (mx > 0.6)
                gold = (r_ > 0.75) & (g_ > 0.55) & (b_ < g_ - 0.3) & (sat > 0.5)
                enemy = int(((pink | gold) & (alpha > 0)).sum())
                black = int(((mx < 0.035) & (alpha > 0)).sum())
                worst = {k: max(worst[k], v) for k, v in (("half", half), ("enemy", enemy), ("black", black))}
                f = meta[kind]["frames"][i]
                panel = Image.new("RGBA", (W, H), BG)
                panel.alpha_composite(shadow((W, H), ax, ay, 12, 3.5, 0.55))
                tgt = os.path.join(out, "%s_target_%s_%d.raw" % (kind, view, i))
                if os.path.exists(tgt):
                    panel.alpha_composite(load(out, "%s_target_%s_%d" % (kind, view, i), W, H))
                panel.alpha_composite(halos(raw, f[view]))
                sheet.alpha_composite(panel.crop(box).resize((bw, bh), Image.NEAREST), (x, y + r * (bh + 2)))
            d.text((x + 4, y + 2 * bh + 6), "%d" % (i + 1), font=sm, fill=NUM)
        sheet.convert("RGB").save(os.path.join(dest, "review_%s.png" % kind), optimize=True)
        print(kind, n, "frames; worst frame:", worst)


if __name__ == "__main__":
    main()
