"""THE NATURAL CHECK, BOSSES: a compact review grid per figure, for looking: one row per painted side (named in plain words),
one column per move (its frame about half way through: the blow, or the turn of it; standing and walking their first frame),
each scaled so the figure stands about H pixels tall. Run from the repository's root:
    python3 docs/audit/2026-12-18/natural/make_review.py <out folder> <fraction> [figure ...]"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_sheets import FIGURES, Fig, lists_of, side_names  # noqa: E402

Image.MAX_IMAGE_PIXELS = None
FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 11)
BG = (30, 27, 38)
H = int(os.environ.get("TILE", "150"))


def grid(name, out, frac):
    f = Fig(name)
    lens = f.d["lens"]
    names = lists_of(name, len(lens[0]))
    cells = {}
    hmax = 1
    for v in range(len(lens)):
        for l in range(len(lens[v])):
            n = lens[v][l]
            if n == 0:
                continue
            i = 0 if names[l] in ("idle", "walk") else min(n - 1, round((n - 1) * frac))
            got = f.frame(v, l, i)
            if got:
                cells[(v, l)] = (got, i, n)
                hmax = max(hmax, got[0].height)
    # (scaled by his standing height; a move that grows far past it is clipped at its frame, its feet kept)
    st = cells.get((0, 0))
    k = H / (st[0][0].height if st else hmax) * 0.8
    tw = min(int(H * 1.3), max(int(c[0][0].width * k) for c in cells.values()) + 4)
    th = H + 16
    sides = side_names(len(lens))
    W = 150 + tw * len(names)
    out_im = Image.new("RGB", (W, 20 + th * len(lens)), BG)
    d = ImageDraw.Draw(out_im)
    for l, ln in enumerate(names):
        d.text((150 + l * tw + 2, 4), ln[:14], font=FONT, fill=(255, 220, 160))
    for v in range(len(lens)):
        d.text((4, 20 + v * th + th // 2), sides[v] if v < len(sides) else "side %d" % (v + 1), font=FONT, fill=(255, 220, 160))
        for l in range(len(names)):
            c = cells.get((v, l))
            if not c:
                continue
            (im, ax, ay), i, n = c
            im2 = im.resize((max(1, int(im.width * k)), max(1, int(im.height * k))), Image.NEAREST)
            bg = Image.new("RGBA", im2.size, BG + (255,))
            bg.alpha_composite(im2)
            cw = min(im2.width, tw - 2)
            ch = min(im2.height, H)
            x0 = max(0, int(ax * k) - cw // 2) if im2.width > cw else 0
            crop = bg.crop((x0, im2.height - ch, x0 + cw, im2.height)).convert("RGB")
            out_im.paste(crop, (150 + l * tw + (tw - cw) // 2, 20 + v * th + (H - ch)))
            d.text((150 + l * tw + 2, 20 + v * th + H + 2), "%d/%d" % (i + 1, n), font=FONT, fill=(200, 196, 210))
    out_im.save(os.path.join(out, "%s_%02d.png" % (name, int(frac * 100))), optimize=True)


if __name__ == "__main__":
    out = sys.argv[1]
    frac = float(sys.argv[2])
    os.makedirs(out, exist_ok=True)
    for name in sys.argv[3:] or FIGURES:
        try:
            grid(name, out, frac)
            print(name, "ok")
        except Exception as e:  # noqa: BLE001
            print(name, "FAILED", e)
