"""The sheet of the ten looks of the Bone-Crown Queen, and each look on its own.

    npx -y tsx docs/mockups/heroes6_art/necromancer.ts <raw>
    python3 docs/mockups/heroes6_art/necromancer_sheet.py <raw> <sheet.png> <singles dir>

Each look: its number, name and a line; her from the front (down and to the right, as the heroes face) and from behind,
enlarged three times (nearest neighbour); and at the game's own size (a picture pixel to a pixel, as floor 1's tiles are)
on floor 1's tiles beside the Brawler's own idle frame as the game has it, once as it is and once doubled so it can be seen.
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
BG = (24, 22, 32, 255)
PANEL = (34, 31, 46, 255)
INK = (232, 228, 240)
DIM = (150, 146, 170)
CYAN = (34, 208, 224)
# (her canvas, 176 x 176, her floor point at (84, 132): the part of it she stands in)
CROP = (34, 44, 130, 140)
ANCHOR = (84 - CROP[0], 132 - CROP[1])
BIG = 3


def brawler_frame():
    """The Brawler's first idle frame as the game has it (front: down and to the right), and its anchor."""
    d = json.load(open(os.path.join(REPO, "godot/assets/heroes/brawler.json")))
    k = [k for k in d["keys"] if k["place"] == "dungeon"][0]
    at = k["at"]
    j = [at[i + 3] for i in range(0, len(at), 4) if at[i] == 0 and at[i + 1] == 0][0]
    sh = Image.open(os.path.join(REPO, "godot/assets/heroes", d["sheets"][0])).convert("RGBA")
    fr = d["frames"][j]
    p = d["parts"][fr[5]]
    return sh.crop((fr[1], fr[2], fr[1] + fr[3], fr[2] + fr[4])), (int(p["ax"] * p["density"]), int(p["ay"] * p["density"]))


def floor_panel(w, h, cx, cy):
    """Floor 1's flagstones laid as the game lays them (a diamond 64 x 32 picture pixels), darkening to the edges."""
    g = json.load(open(os.path.join(REPO, "godot/assets/floor1/ground.json")))
    im = Image.open(os.path.join(REPO, "godot/assets/floor1/ground.png")).convert("RGBA")
    tiles = {}
    for s in g["sprites"]:
        if s["name"].startswith("floor "):
            tiles[s["name"]] = (im.crop((s["x"], s["y"], s["x"] + s["w"], s["y"] + s["h"])), s["ax"], s["ay"])
    period = g["period"]
    p = Image.new("RGBA", (w, h), (8, 6, 12, 255))
    for ty in range(-10, 11):
        for tx in range(-10, 11):
            sx = cx + (tx - ty) * 32
            sy = cy + (tx + ty) * 16
            if -64 < sx < w + 64 and -32 < sy < h + 32:
                t, ax, ay = tiles["floor %d,%d" % ((tx + 3) % period, (ty + 5) % period)]
                paste(p, t, sx - ax, sy - ay)
    arr = np.zeros((h, w, 4), np.uint8)
    yy, xx = np.mgrid[0:h, 0:w]
    dist = np.sqrt(((xx - cx) / 1.0) ** 2 + ((yy - cy) / 0.6) ** 2)
    arr[..., 3] = np.clip((dist - 52) * 2.0, 0, 200).astype(np.uint8)
    p.alpha_composite(Image.fromarray(arr, "RGBA"))
    return p


def paste(p, im, x, y):
    tmp = Image.new("RGBA", p.size, (0, 0, 0, 0))
    tmp.paste(im, (x, y))
    p.alpha_composite(tmp)


def shadow(p, x, y, rx, ry):
    s = Image.new("RGBA", p.size, (0, 0, 0, 0))
    ImageDraw.Draw(s).ellipse([x - rx, y - ry, x + rx, y + ry], fill=(0, 0, 0, 110))
    p.alpha_composite(s)


def game_view(fig, braw):
    """Her at the game's own size on floor 1, the Brawler beside her (to her left on the screen, a tile's half away)."""
    w, h = 132, 96
    cx, cy = 52, 76
    p = floor_panel(w, h, cx, cy)
    bim, ban = braw
    bx, by = cx + 40, cy - 10
    shadow(p, bx, by, 10, 4)
    paste(p, bim, bx - ban[0], by - ban[1])
    shadow(p, cx, cy, 13, 5)
    paste(p, fig, cx - 84, cy - 132)
    return p


def wrap(d, text, font, width):
    words, lines, cur = text.split(), [], ""
    for wd in words:
        t = (cur + " " + wd).strip()
        if d.textlength(t, font=font) <= width:
            cur = t
        else:
            lines.append(cur)
            cur = wd
    if cur:
        lines.append(cur)
    return lines


def cell(raw, look, braw):
    fr = Image.open(os.path.join(raw, look["id"] + "_front.png")).convert("RGBA")
    bk = Image.open(os.path.join(raw, look["id"] + "_back.png")).convert("RGBA")
    cw, ch = CROP[2] - CROP[0], CROP[3] - CROP[1]
    W = 24 + cw * BIG * 2 + 16 + 264 + 24
    H = 20 + ch * BIG + 100
    c = Image.new("RGBA", (W, H), PANEL)
    d = ImageDraw.Draw(c)
    x = 24
    for im, label in ((fr, "front"), (bk, "behind")):
        big = im.crop(CROP).resize((cw * BIG, ch * BIG), Image.NEAREST)
        c.alpha_composite(big, (x, 20))
        d.text((x + 4, 22), label, font=ImageFont.truetype(FONT, 13), fill=DIM)
        x += cw * BIG
    x += 16
    gv = game_view(fr, braw)
    c.alpha_composite(gv.resize((gv.width * 2, gv.height * 2), Image.NEAREST), (x, 20))
    d.text((x, 20 + gv.height * 2 + 4), "game size, floor 1, the Brawler beside (x2)", font=ImageFont.truetype(FONT, 12), fill=DIM)
    c.alpha_composite(gv, (x, 20 + gv.height * 2 + 24))
    d.text((x + gv.width + 8, 20 + gv.height * 2 + 30), "as in", font=ImageFont.truetype(FONT, 12), fill=DIM)
    d.text((x + gv.width + 8, 20 + gv.height * 2 + 46), "the game", font=ImageFont.truetype(FONT, 12), fill=DIM)
    ty = 20 + ch * BIG + 8
    d.text((24, ty), look["id"], font=ImageFont.truetype(FONT_B, 30), fill=CYAN)
    d.text((80, ty + 4), look["name"], font=ImageFont.truetype(FONT_B, 24), fill=INK)
    f = ImageFont.truetype(FONT, 16)
    for i, ln in enumerate(wrap(d, look["line"], f, W - 48)[:3]):
        d.text((24, ty + 42 + i * 20), ln, font=f, fill=DIM)
    return c


def main():
    raw, sheet_path, singles = sys.argv[1], sys.argv[2], sys.argv[3]
    os.makedirs(singles, exist_ok=True)
    looks = json.load(open(os.path.join(raw, "looks.json")))
    braw = brawler_frame()
    cells = [cell(raw, lk, braw) for lk in looks]
    for lk, c in zip(looks, cells):
        c.save(os.path.join(singles, lk["id"] + ".png"))
    cw, chh = cells[0].size
    cols = 2
    rows = (len(cells) + cols - 1) // cols
    pad = 16
    head = 70
    S = Image.new("RGBA", (cols * cw + (cols + 1) * pad, head + rows * chh + (rows + 1) * pad), BG)
    d = ImageDraw.Draw(S)
    d.text((pad, 14), "The Necromancer: ten looks of the Bone-Crown Queen, sculpted to the game's standard", font=ImageFont.truetype(FONT_B, 26), fill=INK)
    d.text((pad, 46), "Each facing down and to the right as the heroes do, enlarged three times and from behind; and at the game's own size beside the Brawler.", font=ImageFont.truetype(FONT, 15), fill=DIM)
    for i, c in enumerate(cells):
        r, k = divmod(i, cols)
        S.alpha_composite(c, (pad + k * (cw + pad), head + pad + r * (chh + pad)))
    S.convert("RGB").save(sheet_path)
    print(sheet_path, S.size)


if __name__ == "__main__":
    main()
