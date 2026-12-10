"""THE HEROES6 SHEETS (10 Dec 2026): ten looks of a new hero, each numbered with its name and line, standing facing down and
to the right, enlarged (front and back, truly turned), and at the game's own size beside the Brawler on floor 1's tiles.

  python3 tools/heroes6_sheet.py <raw dir> <out dir> <sheet name> "<title>" [<singles dir>]
  (with <singles dir>: one look alone, as one cell, its views enlarged into <out dir>/<singles dir>/<id>_front.png, _back.png)

<raw dir> holds what the hero's render script painted (tools/heroes6_render_crest.ts): looks.json, NN_front.png and
NN_back.png for each look (and NN_sword.png, a weapon alone, if it has one: shown six times as big beside it; and sheet.json,
{"sub": "<the line under the title>"}, if the sheet has a line of its own), brawler_front.png and brawler_back.png, each
on the Brawler's own canvas (dev/sculpt_veteran.ts VET_CANVAS, his feet at (110, 160)). Writes <out dir>/<sheet name>.png and one picture of each look, <out dir>/<kind>/NN.png.

AT THE GAME'S OWN SIZE: one picture pixel to a pixel, the floor's tiles as the Godot game lays them (godot/scripts/iso.gd: a
tile 64 x 32 picture pixels, the grain the heroes are baked at; godot/scripts/baked_hero.gd: a hero's picture drawn at its own
picture pixels), each figure with the pool of cyan light the game puts behind a hero (the Brawler's `aura`, 46 picture pixels,
0.2 strong) and a soft shadow under him.
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
AX, AY = 110, 160
CYAN = (0x5F, 0xF0, 0xFF)
BG = (16, 14, 26)
PANEL = (30, 27, 46)


def floor_tiles():
    g = json.load(open(os.path.join(REPO, "godot/assets/floor1/ground.json")))
    im = Image.open(os.path.join(REPO, "godot/assets/floor1/ground.png")).convert("RGBA")
    tiles = {}
    for s in g["sprites"]:
        if s["name"].startswith("floor "):
            tiles[s["name"]] = im.crop((s["x"], s["y"], s["x"] + s["w"], s["y"] + s["h"]))
    return tiles, int(g["period"])


def game_panel(figs, tiles, period, w=240, h=130, feet_y=104, gap=58):
    """Figures (each a picture on the Brawler's canvas) standing side by side on floor 1 at one picture pixel to a pixel."""
    p = Image.new("RGBA", (w, h), (6, 5, 10, 255))
    # the floor: tile (tx, ty)'s diamond top at ((tx - ty) * 32, (tx + ty) * 16), laid back to front
    ox, oy = w // 2, -120
    for s in range(0, 40):
        for tx in range(0, s + 1):
            ty = s - tx
            x = (tx - ty) * 32 + ox - 32
            y = (tx + ty) * 16 + oy
            if x < -64 or x > w or y < -32 or y > h:
                continue
            t = tiles["floor %d,%d" % (tx % period, ty % period)]
            p.alpha_composite(t, (x, y))
    # the dark toward the edges (a dungeon's), the pool of light where they stand
    yy, xx = np.mgrid[0:h, 0:w]
    dist = np.sqrt(((xx - w / 2) / 1.25) ** 2 + ((yy - feet_y + 10) / 0.75) ** 2)
    dark = np.zeros((h, w, 4), dtype=np.uint8)
    dark[..., 3] = np.clip((dist - 46) * 2.6, 0, 170).astype(np.uint8)
    p.alpha_composite(Image.fromarray(dark, "RGBA"))
    n = len(figs)
    for i, fig in enumerate(figs):
        cx = int(w / 2 + (i - (n - 1) / 2) * gap)
        # the friend's pool of light behind him (art/kit.ts AURA: #28dcf0, 46 picture pixels, 0.2), and a soft shadow
        a = np.sqrt(((xx - (cx - 4)) ** 2 + (yy - (feet_y - 30)) ** 2)) / 46.0
        glow = np.zeros((h, w, 4), dtype=np.uint8)
        glow[..., 0], glow[..., 1], glow[..., 2] = 0x28, 0xDC, 0xF0
        glow[..., 3] = (np.clip(1 - a, 0, 1) ** 2 * 0.2 * 255).astype(np.uint8)
        p.alpha_composite(Image.fromarray(glow, "RGBA"))
        sh = np.sqrt(((xx - cx) / 13.0) ** 2 + ((yy - feet_y) / 4.5) ** 2)
        shadow = np.zeros((h, w, 4), dtype=np.uint8)
        shadow[..., 3] = (np.clip(1 - sh, 0, 1) ** 0.8 * 0.7 * 255).astype(np.uint8)
        p.alpha_composite(Image.fromarray(shadow, "RGBA"))
        p.alpha_composite(fig, (cx - AX, feet_y - AY))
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


def union_box(ims, pad=3):
    bb = None
    for im in ims:
        b = im.getbbox()
        if b:
            bb = b if bb is None else (min(bb[0], b[0]), min(bb[1], b[1]), max(bb[2], b[2]), max(bb[3], b[3]))
    return (bb[0] - pad, bb[1] - pad, bb[2] + pad, bb[3] + pad)


def cell(look, front, back, brawler, box, tiles, period, big=4, sword=None, sbox=None):
    bw, bh = box[2] - box[0], box[3] - box[1]
    gp = game_panel([brawler, front], tiles, period)
    cw = 16 + bw * big * 2 + 12 + 16 + gp.width * 2 + 16
    SW = 6
    if sword is not None:
        sw, shh = sbox[2] - sbox[0], sbox[3] - sbox[1]
        cw += sw * SW + 16
    ch = 96 + max(bh * big + 16, 18 + gp.height * 3 + 28 + 12)
    c = Image.new("RGBA", (cw, ch), PANEL + (255,))
    d = ImageDraw.Draw(c)
    d.text((16, 10), look.get("num", look["id"]), font=ImageFont.truetype(FONT_B, 40), fill=CYAN)
    d.text((86, 12), look["name"], font=ImageFont.truetype(FONT_B, 24), fill=(240, 236, 226))
    f = ImageFont.truetype(FONT, 15)
    for i, ln in enumerate(wrap(look["line"], f, cw - 102, d)[:2]):
        d.text((86, 44 + i * 19), ln, font=f, fill=(196, 192, 206))
    y0 = 96
    for k, im in enumerate((front, back)):
        x = 16 + k * (bw * big + 12)
        c.alpha_composite(im.crop(box).resize((bw * big, bh * big), Image.NEAREST), (x, y0))
    sm = ImageFont.truetype(FONT, 13)
    d.text((16, y0 + bh * big - 2), "front", font=sm, fill=(150, 146, 172))
    d.text((16 + bw * big + 12, y0 + bh * big - 2), "back", font=sm, fill=(150, 146, 172))
    gx = 16 + bw * big * 2 + 12 + 16
    d.text((gx, y0 - 2), "at the game's own size, floor 1, beside the Brawler:", font=sm, fill=(150, 146, 172))
    c.alpha_composite(gp, (gx, y0 + 18))
    d.text((gx, y0 + 18 + gp.height + 8), "the same, twice as big:", font=sm, fill=(150, 146, 172))
    c.alpha_composite(gp.resize((gp.width * 2, gp.height * 2), Image.NEAREST), (gx, y0 + 18 + gp.height + 28))
    if sword is not None:
        # THE WEAPON ALONE, six times as big: at his own grain, its flat to the eye
        sx = gx + gp.width * 2 + 16
        d.text((sx, y0 - 2), "the sword alone, x6:", font=sm, fill=(150, 146, 172))
        bgc = Image.new("RGBA", (sw, shh), (24, 22, 36, 255))
        bgc.alpha_composite(sword.crop(sbox))
        c.alpha_composite(bgc.resize((sw * SW, shh * SW), Image.NEAREST), (sx, y0 + 18))
    return c


def main():
    raw, out, name, title = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
    looks = json.load(open(os.path.join(raw, "looks.json")))
    kind = name.replace("_sheet", "")
    os.makedirs(os.path.join(out, kind), exist_ok=True)
    tiles, period = floor_tiles()
    load = lambda f: Image.open(os.path.join(raw, f)).convert("RGBA")
    brawler = load("brawler_front.png")
    pics = [(lk, load("%s_front.png" % lk["id"]), load("%s_back.png" % lk["id"])) for lk in looks]
    box = union_box([im for _, a, b in pics for im in (a, b)])
    swords = {lk["id"]: load("%s_sword.png" % lk["id"]) for lk in looks if os.path.exists(os.path.join(raw, "%s_sword.png" % lk["id"]))}
    sbox = union_box(list(swords.values()), pad=2) if swords else None
    sub = "Sculpted on the heroes' bones as the Brawler is; each standing as he will in the game, facing down and to the right."
    if os.path.exists(os.path.join(raw, "sheet.json")):
        sub = json.load(open(os.path.join(raw, "sheet.json"))).get("sub", sub)
    if len(sys.argv) > 5:
        # ONE LOOK ALONE (his pick): its cell is the picture, and each view enlarged four times beside it, <singles>/<id>_front.png
        # and <id>_back.png
        singles = os.path.join(out, sys.argv[5])
        os.makedirs(singles, exist_ok=True)
        lk, fr, bk = pics[0]
        cell(lk, fr, bk, brawler, box, tiles, period).convert("RGB").save(os.path.join(out, name + ".png"))
        bw, bh = box[2] - box[0], box[3] - box[1]
        for view, im in (("front", fr), ("back", bk)):
            big = Image.new("RGBA", (bw * 4, bh * 4), PANEL + (255,))
            big.alpha_composite(im.crop(box).resize((bw * 4, bh * 4), Image.NEAREST))
            big.convert("RGB").save(os.path.join(singles, "%s_%s.png" % (lk["id"], view)))
        print("saved", os.path.join(out, name + ".png"), "and", singles)
        return
    cells = []
    for lk, fr, bk in pics:
        c = cell(lk, fr, bk, brawler, box, tiles, period, sword=swords.get(lk["id"]), sbox=sbox)
        c.convert("RGB").save(os.path.join(out, kind, "%s.png" % lk["id"]))
        cells.append(c)
    cols = 1 if len(cells) <= 3 else 2
    rows = (len(cells) + cols - 1) // cols
    cw, ch = cells[0].size
    head = 70
    sheet = Image.new("RGB", (cols * cw + (cols + 1) * 12, head + rows * ch + (rows + 1) * 12), BG)
    d = ImageDraw.Draw(sheet)
    d.text((16, 14), title, font=ImageFont.truetype(FONT_B, 30), fill=(240, 236, 226))
    d.text((16, 48), sub, font=ImageFont.truetype(FONT, 16), fill=(170, 166, 184))
    for i, c in enumerate(cells):
        sheet.paste(c.convert("RGB"), (12 + (i % cols) * (cw + 12), head + 12 + (i // cols) * (ch + 12)))
    sheet.save(os.path.join(out, name + ".png"))
    print("saved", os.path.join(out, name + ".png"), sheet.size)


if __name__ == "__main__":
    main()
