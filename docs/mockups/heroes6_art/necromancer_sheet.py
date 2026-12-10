"""The sheet of the ten looks of the Bone-Crown Queen, and each look on its own.

    npx -y tsx docs/mockups/heroes6_art/necromancer.ts <raw>
    python3 docs/mockups/heroes6_art/necromancer_sheet.py <raw> <sheet.png> <singles dir> [<faces.png>]
    python3 docs/mockups/heroes6_art/necromancer_sheet.py --pick <raw> <pick.png> <singles dir>   (his pick alone: `pick`)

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


def game_view(fig, braw, h=96):
    """Her at the game's own size on floor 1, the Brawler beside her (to her left on the screen, a tile's half away); `h`
    taller to show what she wears high over her head."""
    w = 132
    cx, cy = 52, h - 20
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


# (each face close up: a square this many picture pixels across round the middle of her face, a little more above it than
# under, for her brow and crown's band; the Brawler's the same size round his)
FACE_W, FACE_H = 26, 26
BRAWLER_FACE = (84, 78)
FACE_BIG = 6


def face_crop(cx, cy):
    x0, y0 = cx - FACE_W // 2, cy - FACE_H // 2 - 2
    return (x0, y0, x0 + FACE_W, y0 + FACE_H)


def faces(raw, looks, path):
    """Her ten faces close up (x6, nearest neighbour), each under its number and name; and the sculpted Brawler's beside them,
    the measure (his rulebook's Heroes: "Heads are about a third bigger than life, so faces and helms read")."""
    tiles = []
    for lk in looks:
        im = Image.open(os.path.join(raw, lk["id"] + "_front.png")).convert("RGBA").crop(face_crop(*lk["face"]))
        tiles.append((lk["id"], lk["name"], im))
    tiles.append(("", "the Brawler (the measure)", Image.open(os.path.join(raw, "brawler_front.png")).convert("RGBA").crop(face_crop(*BRAWLER_FACE))))
    tw = FACE_W * FACE_BIG
    th = FACE_H * FACE_BIG
    pad, lab, head = 18, 30, 64
    cols = 6
    rows = (len(tiles) + cols - 1) // cols
    S = Image.new("RGBA", (pad + cols * (tw + pad), head + rows * (th + lab + pad) + pad), BG)
    d = ImageDraw.Draw(S)
    d.text((pad, 12), "The Necromancer's ten faces, close up (x6)", font=ImageFont.truetype(FONT_B, 24), fill=INK)
    d.text((pad, 42), "Lit from the upper left in three tones of her skin; her eyes lit cyan or dark-lidded; her brows, nose, lips. The Brawler last, to measure by.", font=ImageFont.truetype(FONT, 14), fill=DIM)
    for i, (num, name, im) in enumerate(tiles):
        r, k = divmod(i, cols)
        x = pad + k * (tw + pad)
        y = head + r * (th + lab + pad)
        bg = Image.new("RGBA", im.size, PANEL)
        bg.alpha_composite(im)
        S.alpha_composite(bg.resize((tw, th), Image.NEAREST), (x, y))
        if num:
            d.text((x, y + th + 4), num, font=ImageFont.truetype(FONT_B, 18), fill=CYAN)
        d.text((x + (30 if num else 0), y + th + 7), name, font=ImageFont.truetype(FONT, 13), fill=INK)
    S.convert("RGB").save(path)
    print(path, S.size)


def pick_sheet(raw, path, singles):
    """His pick alone (the look `pick`, painted by necromancer.ts with the id `pick`): her from the front and from behind
    enlarged four times; at the game's own size on floor 1's tiles beside the Brawler, doubled and as it is; her face close
    up (x6) beside the Brawler's. Each part also saved alone in the singles dir."""
    os.makedirs(singles, exist_ok=True)
    looks = {lk["id"]: lk for lk in json.load(open(os.path.join(raw, "looks.json")))}
    lk = looks["pick"]
    braw = brawler_frame()
    fr = Image.open(os.path.join(raw, "pick_front.png")).convert("RGBA")
    bk = Image.open(os.path.join(raw, "pick_back.png")).convert("RGBA")
    B4 = 4
    cw, ch = CROP[2] - CROP[0], CROP[3] - CROP[1]
    views = []
    for im, label, name in ((fr, "front", "front_x4"), (bk, "behind", "back_x4")):
        v = Image.new("RGBA", (cw * B4, ch * B4), PANEL)
        v.alpha_composite(im.crop(CROP).resize((cw * B4, ch * B4), Image.NEAREST))
        v.save(os.path.join(singles, name + ".png"))
        views.append((v, label))
    # (taller than the ten looks' panel: her halo stands over her head)
    gv = game_view(fr, braw, 112)
    gv.save(os.path.join(singles, "game_x1.png"))
    gv2 = gv.resize((gv.width * 2, gv.height * 2), Image.NEAREST)
    gv2.save(os.path.join(singles, "game_x2.png"))
    fw, fh = FACE_W * FACE_BIG, FACE_H * FACE_BIG
    face_tiles = [("her face", fr.crop(face_crop(*lk["face"])))]
    # (the sculpted Brawler's head, its middle: his face sits low in the square round BRAWLER_FACE)
    face_tiles.append(("the Brawler's (the measure)", Image.open(os.path.join(raw, "brawler_front.png")).convert("RGBA").crop(face_crop(86, 83))))
    for i, (lab, im) in enumerate(face_tiles):
        bg = Image.new("RGBA", im.size, PANEL)
        bg.alpha_composite(im)
        face_tiles[i] = (lab, bg.resize((fw, fh), Image.NEAREST))
    face_tiles[0][1].save(os.path.join(singles, "face_x6.png"))

    pad, head = 24, 96
    W = pad + cw * B4 * 2 + pad + max(gv2.width, fw * 2 + pad + 60) + pad
    H = head + max(ch * B4 + 30, gv2.height + 30 + gv.height + 24 + fh + 30) + pad
    S = Image.new("RGBA", (W, H), BG)
    d = ImageDraw.Draw(S)
    d.text((pad, 14), "The Necromancer: his pick, \u201c6 with 9\u2019s head dress\u201d", font=ImageFont.truetype(FONT_B, 26), fill=INK)
    f = ImageFont.truetype(FONT, 15)
    for i, ln in enumerate(wrap(d, lk["line"], f, W - 2 * pad)[:2]):
        d.text((pad, 50 + i * 20), ln, font=f, fill=DIM)
    x = pad
    for v, label in views:
        S.alpha_composite(v, (x, head))
        d.text((x + 6, head + 4), label + " (x4)", font=ImageFont.truetype(FONT, 14), fill=DIM)
        x += v.width
    x += pad
    y = head
    S.alpha_composite(gv2, (x, y))
    d.text((x, y + gv2.height + 4), "game size, floor 1, the Brawler beside (x2)", font=ImageFont.truetype(FONT, 13), fill=DIM)
    y += gv2.height + 30
    S.alpha_composite(gv, (x, y))
    d.text((x + gv.width + 10, y + 6), "as in the game (x1)", font=ImageFont.truetype(FONT, 13), fill=DIM)
    y += gv.height + 24
    for k, (lab, t) in enumerate(face_tiles):
        S.alpha_composite(t, (x + k * (fw + pad), y))
        d.text((x + k * (fw + pad), y + fh + 6), lab + " (x6)", font=ImageFont.truetype(FONT, 13), fill=INK if k == 0 else DIM)
    S.convert("RGB").save(path)
    print(path, S.size)


def main():
    if sys.argv[1] == "--pick":
        pick_sheet(sys.argv[2], sys.argv[3], sys.argv[4])
        return
    raw, sheet_path, singles = sys.argv[1], sys.argv[2], sys.argv[3]
    faces_path = sys.argv[4] if len(sys.argv) > 4 else None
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
    d.text((pad, 46), "Each facing down and to the right as the heroes do, enlarged three times and from behind; and at the game's own size beside the Brawler. Her face drawn: eyes, brows, nose, lips.", font=ImageFont.truetype(FONT, 15), fill=DIM)
    for i, c in enumerate(cells):
        r, k = divmod(i, cols)
        S.alpha_composite(c, (pad + k * (cw + pad), head + pad + r * (chh + pad)))
    S.convert("RGB").save(sheet_path)
    print(sheet_path, S.size)
    if faces_path:
        faces(raw, looks, faces_path)


if __name__ == "__main__":
    main()
