"""The sheet of the ten Harbour Brutes, and each one on his own.

    python3 make.py <out_dir>

Writes <out_dir>/cannoneer_sheet.png and, in <out_dir>/cannoneer/, for each of the ten: his front and his back at the game's own
size (two picture pixels to a game pixel, as today's heroes' cards are), and both enlarged four times.
Each cell of the sheet: his number, name and line; his front enlarged four times; his back enlarged twice; and the two of them
at the game's own size, the Brawler beside him, on floor 1's tiles (the measure).
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

import harbour as hb
import variations as V

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
BG = (30, 27, 38, 255)
CYAN_TEXT = (0x5F, 0xF0, 0xFF)


def floor_tiles():
    """Floor 1's ground tiles, at the heroes' density (two picture pixels to a game pixel)."""
    g = json.load(open(os.path.join(REPO, "godot/assets/floor1/ground.json")))
    im = Image.open(os.path.join(REPO, "godot/assets/floor1/ground.png")).convert("RGBA")
    tiles = []
    for s in g["sprites"][:6]:
        t = im.crop((s["x"], s["y"], s["x"] + s["w"], s["y"] + s["h"]))
        tiles.append(t.resize((t.width * 2, t.height * 2), Image.NEAREST))
    return tiles


def brawler():
    """The Brawler's first standing frame, facing down and to the right, and his floor point in it."""
    d = json.load(open(os.path.join(REPO, "godot/assets/heroes/brawler.json")))
    sh = Image.open(os.path.join(REPO, "godot/assets/heroes/brawler-0.png")).convert("RGBA")
    f = d["frames"][0]
    part = d["parts"][f[5]]
    return sh.crop((f[1], f[2], f[1] + f[3], f[2] + f[4])), (part["ax"] * 2, part["ay"] * 2)


def game_panel(figs, tiles, w=230, h=150):
    """Figures at the game's own size (one picture pixel to a pixel), standing on floor 1's tiles. figs: [(img, (ax, ay), x)]."""
    p = Image.new("RGBA", (w, h), (10, 8, 14, 255))
    tw, th = tiles[0].size
    k = 0
    for j in range(-2, 9):
        for i in range(-2, 5):
            x = i * tw + (tw // 2 if j % 2 else 0) - 10
            y = j * (th // 2) - 10
            if 0 <= x + tw and x < w:
                p.alpha_composite(tiles[k % len(tiles)], (x, y))
            k += 1
    arr = np.zeros((h, w, 4), dtype=np.uint8)
    yy, xx = np.mgrid[0:h, 0:w]
    dist = np.sqrt(((xx - w / 2) / 1.2) ** 2 + ((yy - h * 0.7) / 0.6) ** 2)
    arr[..., 3] = np.clip((dist - 55) * 2.2, 0, 190).astype(np.uint8)
    p.alpha_composite(Image.fromarray(arr, "RGBA"))
    floor_y = int(h * 0.86)
    sh = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    dr = ImageDraw.Draw(sh)
    for img, (ax, ay), x in figs:
        dr.ellipse([x - 15, floor_y - 4, x + 15, floor_y + 4], fill=(0, 0, 0, 110))
    p.alpha_composite(sh)
    for img, (ax, ay), x in figs:
        p.alpha_composite(img, (int(x - ax), int(floor_y - ay)))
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


def slug(name):
    return name.lower().replace(" ", "_").replace("-", "_").replace("'", "")


def main():
    out = sys.argv[1]
    single = os.path.join(out, "cannoneer")
    os.makedirs(single, exist_ok=True)
    tiles = floor_tiles()
    br, br_anchor = brawler()

    # every one drawn, front and back, on the same canvas
    drawn = []
    for L in V.LOOKS:
        f, _ = hb.draw_look(L, "front")
        b, _ = hb.draw_look(L, "back")
        print("%02d %s" % (L["n"], L["name"]), hb.checks(L), flush=True)
        drawn.append((L, Image.fromarray(f, "RGBA"), Image.fromarray(b, "RGBA")))
    # one box that holds them all, so every picture stands on the same floor line
    boxes = [im.getbbox() for _, f, b in drawn for im in (f, b)]
    x0 = max(0, min(bx[0] for bx in boxes) - 2)
    y0 = max(0, min(bx[1] for bx in boxes) - 2)
    x1 = min(hb.CANVAS[0], max(bx[2] for bx in boxes) + 2)
    y1 = min(hb.CANVAS[1], max(bx[3] for bx in boxes) + 2)
    anchor = (hb.AX - x0, hb.AY - y0)
    fw, fh = x1 - x0, y1 - y0

    cw = fw * 4 + 24 + 250
    ch = max(fh * 4, 60 + fh * 2 + 12 + 150 + 24) + 110
    cells = []
    for L, f, b in drawn:
        f, b = f.crop((x0, y0, x1, y1)), b.crop((x0, y0, x1, y1))
        name = "%02d_%s" % (L["n"], slug(L["name"]))
        f.save(os.path.join(single, name + "_front.png"))
        b.save(os.path.join(single, name + "_back.png"))
        big = Image.new("RGBA", (fw * 8 + 8, fh * 4), BG)
        big.alpha_composite(f.resize((fw * 4, fh * 4), Image.NEAREST), (0, 0))
        big.alpha_composite(b.resize((fw * 4, fh * 4), Image.NEAREST), (fw * 4 + 8, 0))
        big.save(os.path.join(single, name + "_x4.png"))

        c = Image.new("RGBA", (cw, ch), BG)
        d = ImageDraw.Draw(c)
        c.alpha_composite(f.resize((fw * 4, fh * 4), Image.NEAREST), (8, 8))
        rx = fw * 4 + 24
        d.text((rx, 12), "%02d" % L["n"], font=ImageFont.truetype(FONT_B, 40), fill=CYAN_TEXT)
        sm = ImageFont.truetype(FONT, 13)
        d.text((rx + 70, 30), "his back", font=sm, fill=(150, 150, 170))
        c.alpha_composite(b.resize((fw * 2, fh * 2), Image.NEAREST), (rx, 60))
        gy = 60 + fh * 2 + 12
        figs = [(br, br_anchor, 62), (f, anchor, 128), (b, anchor, 186)]
        c.alpha_composite(game_panel(figs, tiles), (rx, gy))
        d.text((rx, gy + 154), "game size: the Brawler, him, his back", font=sm, fill=(150, 150, 170))
        y = ch - 104
        d.text((14, y), L["name"], font=ImageFont.truetype(FONT_B, 24), fill=(240, 236, 226))
        fnt = ImageFont.truetype(FONT, 16)
        for i, ln in enumerate(wrap(L["line"], fnt, cw - 28, d)[:3]):
            d.text((14, y + 32 + i * 20), ln, font=fnt, fill=(196, 192, 206))
        cells.append(c)

    cols = 5
    rows = (len(cells) + cols - 1) // cols
    head = 70
    sheet = Image.new("RGBA", (cols * cw + (cols + 1) * 10, head + rows * ch + (rows + 1) * 10), (16, 14, 22, 255))
    d = ImageDraw.Draw(sheet)
    d.text((16, 14), "The Cannoneer: the Harbour Brute and nine variations of him", font=ImageFont.truetype(FONT_B, 30),
           fill=(240, 236, 226))
    d.text((16, 48), "Drawn as today's heroes are: a body on a skeleton, sculpted and lit from the upper left, crisp pixels, "
           "the friend's cyan edge. Not in the game.", font=ImageFont.truetype(FONT, 15), fill=(170, 168, 186))
    for i, c in enumerate(cells):
        sheet.alpha_composite(c, (10 + (i % cols) * (cw + 10), head + 10 + (i // cols) * (ch + 10)))
    sheet.convert("RGB").save(os.path.join(out, "cannoneer_sheet.png"), optimize=True)
    print("sheet", sheet.size, "cell", (cw, ch), "figure box", (fw, fh))


if __name__ == "__main__":
    main()
