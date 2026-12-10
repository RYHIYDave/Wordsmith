"""THE SPELLSLINGER, LOOK 25 TEN WAYS: the sheet of ten variations of the Bone-Wand Hexslinger (25-01 to 25-10). PICTURES ONLY.

His words, 10 Dec 2026: "I like 25, can I get some variations of that". The figures are sculpted as the Brawler is
(spellslinger25.ts says how); this lays them out for the owner to look at. Each cell
shows the figure enlarged four times from the front, the same from the back enlarged twice, and the figure at the game's own
scale standing on floor 1's tiles beside the Brawler, the measure the art rulebook names (rule 10), in the dark of a dungeon
floor with the hero's shadow under him.

    npx esbuild docs/mockups/heroes6_sketches/spellslinger25.ts --bundle --platform=node --format=esm --outfile=<tmp>/ss25.mjs
    node <tmp>/ss25.mjs <tmp>/out
    python3 docs/mockups/heroes6_sketches/spellslinger25.py <tmp>/out <sheet.png> <singles dir>
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

CYAN = (0x28, 0xDC, 0xF0)  # the friend's glow (AURA, src/art/kit.ts)
BG = (30, 27, 38, 255)
TEXT = (240, 236, 226)
SOFT = (196, 192, 206)
DIM = (150, 150, 170)
NUM = (0x5F, 0xF0, 0xFF)


def load(out, name, w, h):
    return Image.frombytes("RGBA", (w, h), open(os.path.join(out, name), "rb").read())


def halos(fig, glows, r=4.5, strong=0.55):
    """A small halo of the friend's cyan round each crystal, laid under the figure (its own pixels stay as they are)."""
    w, h = fig.size
    a = np.zeros((h, w), dtype=np.float32)
    yy, xx = np.mgrid[0:h, 0:w]
    for gx, gy in glows:
        d = np.sqrt((xx - gx) ** 2 + (yy - gy) ** 2)
        a = np.maximum(a, np.clip(1 - d / r, 0, 1) ** 1.5 * strong)
    arr = np.zeros((h, w, 4), dtype=np.uint8)
    arr[..., :3] = CYAN
    arr[..., 3] = (a * 255).astype(np.uint8)
    out = Image.fromarray(arr, "RGBA")
    out.alpha_composite(fig)
    return out


def floor_tiles():
    g = json.load(open(os.path.join(REPO, "godot/assets/floor1/ground.json")))
    im = Image.open(os.path.join(REPO, "godot/assets/floor1/ground.png")).convert("RGBA")
    return [im.crop((s["x"], s["y"], s["x"] + s["w"], s["y"] + s["h"])) for s in g["sprites"] if s["name"].startswith("floor")][:8]


def game_panel(figs, xs, canvas_anchor, tiles, w=150, h=112, feet_y=98):
    """Figures at the game's own scale (a tile 64 by 32 picture pixels, as the art rulebook's numbers have it), on floor 1."""
    p = Image.new("RGBA", (w, h), (10, 8, 14, 255))
    tw, th = tiles[0].size
    k = 0
    for j in range(-2, h // (th // 2) + 3):
        for i in range(-2, w // tw + 3):
            x = i * tw + (tw // 2 if j % 2 else 0) - 7
            y = j * (th // 2) - 5
            p.alpha_composite(tiles[(k * 5 + j) % len(tiles)], (x, y)) if (-tw < x < w and -th < y < h) else None
            k += 1
    yy, xx = np.mgrid[0:h, 0:w]
    # the friend's glow round each hero (AURA: radius 46, 0.2 strong), then the vignette of a dungeon (0.62)
    glow = np.zeros((h, w), dtype=np.float32)
    for fx in xs:
        d = np.sqrt((xx - fx) ** 2 + (yy - feet_y + 18) ** 2)
        glow = np.maximum(glow, np.clip(1 - d / 46, 0, 1) * 0.2)
    g = np.zeros((h, w, 4), dtype=np.uint8)
    g[..., :3] = CYAN
    g[..., 3] = (glow * 255).astype(np.uint8)
    p.alpha_composite(Image.fromarray(g, "RGBA"))
    dist = np.sqrt(((xx - w / 2) / (w * 0.62)) ** 2 + ((yy - h * 0.6) / (h * 0.7)) ** 2)
    v = np.zeros((h, w, 4), dtype=np.uint8)
    v[..., 3] = (np.clip(dist - 0.35, 0, 1) * 0.62 * 255 * 1.6).clip(0, 158).astype(np.uint8)
    p.alpha_composite(Image.fromarray(v, "RGBA"))
    ax, ay = canvas_anchor
    for fig, fx in zip(figs, xs):
        sh = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        ImageDraw.Draw(sh).ellipse([fx - 13, feet_y - 4, fx + 13, feet_y + 4], fill=(0, 0, 0, int(0.7 * 150)))
        p.alpha_composite(sh)
        # (the figure's picture cut to a box round its feet, its feet set on the floor at fx)
        p.alpha_composite(fig.crop((ax - 40, ay - 92, ax + 40, ay + 6)), (int(fx - 40), int(feet_y - 92)))
    return p


def wrap(text, font, width, draw):
    words, lines, cur = text.split(), [], ""
    for wd in words:
        t = (cur + " " + wd).strip()
        if draw.textlength(t, font=font) <= width:
            cur = t
        else:
            lines.append(cur)
            cur = wd
    if cur:
        lines.append(cur)
    return lines


def cell(n, name, line, fig, back, brawler, meta, tiles):
    ax, ay = meta["ax"], meta["ay"]
    # the figure enlarged four times, nearest neighbour, from a box round the feet that holds every one of the ten
    box = (ax - 44, ay - 86, ax + 44, ay + 10)
    big = fig.crop(box)
    big = big.resize((big.width * 4, big.height * 4), Image.NEAREST)
    cw, ch = 880, 490
    c = Image.new("RGBA", (cw, ch), BG)
    d = ImageDraw.Draw(c)
    c.alpha_composite(big, (6, 6))
    # the back, enlarged twice
    bk = back.crop(box)
    bk = bk.resize((bk.width * 2, bk.height * 2), Image.NEAREST)
    c.alpha_composite(bk, (370, 120))
    ImageDraw.Draw(c).text((402, 120 + bk.height + 4), "from the back", font=ImageFont.truetype(FONT, 13), fill=DIM)
    # beside the Brawler at game scale, shown twice over so the pixels can be seen
    gp = game_panel([brawler, fig], [46, 102], (ax, ay), tiles)
    gp = gp.resize((gp.width * 2, gp.height * 2), Image.NEAREST)
    gx = cw - gp.width - 14
    c.alpha_composite(gp, (gx, 70))
    sm = ImageFont.truetype(FONT, 13)
    d.text((gx, 70 + gp.height + 6), "game scale, floor 1, by the Brawler (x2)", font=sm, fill=DIM)
    d.text((gx, 14), "25-%02d" % n, font=ImageFont.truetype(FONT_B, 40), fill=NUM)
    fb = ImageFont.truetype(FONT_B, 22)
    f = ImageFont.truetype(FONT, 16)
    y = 330
    d.text((gx, y), name, font=fb, fill=TEXT)
    for i, ln in enumerate(wrap(line, f, cw - gx - 14, d)):
        d.text((gx, y + 30 + i * 19), ln, font=f, fill=SOFT)
    return c


def main():
    out, sheet_path, singles = sys.argv[1], sys.argv[2], sys.argv[3]
    meta = json.load(open(os.path.join(out, "meta.json")))
    W, H = meta["w"], meta["h"]
    os.makedirs(singles, exist_ok=True)
    tiles = floor_tiles()
    brawler = load(out, "brawler.raw", W, H)
    cells = []
    for fg in meta["figures"]:
        n = fg["n"]
        fig = halos(load(out, "%d.raw" % n, W, H), fg["glows"])
        back = halos(load(out, "%db.raw" % n, W, H), fg["backGlows"])
        c = cell(n, fg["name"], fg["line"], fig, back, brawler, meta, tiles)
        c.convert("RGB").save(os.path.join(singles, "25-%02d.png" % n))
        bb = fig.getbbox()
        fig.crop((bb[0] - 2, bb[1] - 2, bb[2] + 2, bb[3] + 2)).save(os.path.join(singles, "25-%02d_figure.png" % n))
        bb = back.getbbox()
        back.crop((bb[0] - 2, bb[1] - 2, bb[2] + 2, bb[3] + 2)).save(os.path.join(singles, "25-%02d_back.png" % n))
        cells.append(c)
    cols = 2
    rows = (len(cells) + cols - 1) // cols
    cw, ch = cells[0].size
    pad, top = 14, 120
    sheet = Image.new("RGBA", (cols * (cw + pad) + pad, top + rows * (ch + pad) + pad), (18, 16, 24, 255))
    d = ImageDraw.Draw(sheet)
    d.text((pad + 4, 16), "SPELLSLINGER: 25, TEN WAYS", font=ImageFont.truetype(FONT_B, 38), fill=TEXT)
    d.text((pad + 6, 64), "The Bone-Wand Hexslinger, ten ways: 25-01 is 25 as drawn, polished; the rest vary his colours, hat, hair, face, amulet, "
           "wands and stance.\nSculpted on the heroes' bones as the Brawler is, shown front and back, and beside him at the game's scale. "
           "Pictures only: nothing of the game is changed.", font=ImageFont.truetype(FONT, 16), fill=SOFT)
    for i, c in enumerate(cells):
        sheet.alpha_composite(c, (pad + (i % cols) * (cw + pad), top + (i // cols) * (ch + pad)))
    sheet.convert("RGB").save(sheet_path)
    print(sheet_path, sheet.size)


if __name__ == "__main__":
    main()
