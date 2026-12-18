"""The Necromancer's idle and walk, as films and strips (her pictures painted by necromancer_idle.ts).

    npx -y tsx docs/mockups/heroes6_idles/necromancer_idle.ts <raw>
    python3 docs/mockups/heroes6_idles/necromancer_idle.py <raw> <outdir>

<outdir>/necromancer_idle.gif         her idle, from in front and from behind side by side, enlarged three times (30 a second)
<outdir>/necromancer_idle_game.gif    at the game's size on floor 1's tiles beside the Brawler's own idle as the game plays it
                                      (his baked pictures, 30 a second), doubled so it can be seen, and as it is under that
<outdir>/necromancer_idle_frames.png  eight pictures of her idle, in front and behind
<outdir>/necromancer_walk.gif, necromancer_walk_game.gif, necromancer_walk_frames.png   the same of her walk (her glide);
                                      at the game's size the floor goes by under both of them at a hero's speed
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
# (her canvas, 176 x 176, her floor point at (84, 132): the part of it she stands in, the scythe's blade and her halo included)
CROP = (26, 28, 136, 146)
ANCHOR = (84, 132)
# (a GIF counts in hundredths of a second: thirty a second as 3, 3 and 4 hundredths in turn)
def durations(n):
    return [40 if i % 3 == 2 else 30 for i in range(n)]


def font(size, bold=False):
    return ImageFont.truetype(FONT_B if bold else FONT, size)


# ---------------------------------------------------------------------------------------------
# THE BRAWLER AS THE GAME HAS HIM (godot/assets/heroes/brawler.json: his baked pictures; lists: 0 standing, 2 walking; sides:
# 0 front, 1 back), played at 30 a second as godot/scripts/hero.gd plays them

class Brawler:
    def __init__(self):
        d = json.load(open(os.path.join(REPO, "godot/assets/heroes/brawler.json")))
        k = [k for k in d["keys"] if k["place"] == "dungeon"][0]
        at = k["at"]
        self.q = {}
        for i in range(0, len(at), 4):
            side, lst, fr, idx = at[i:i + 4]
            self.q.setdefault((side, lst), {})[fr] = idx
        self.d = d
        self.sheets = [Image.open(os.path.join(REPO, "godot/assets/heroes", s)).convert("RGBA") for s in d["sheets"]]

    def count(self, side, lst):
        return len(self.q[(side, lst)])

    def frame(self, side, lst, i):
        idx = self.q[(side, lst)][i % self.count(side, lst)]
        fr = self.d["frames"][idx]
        p = self.d["parts"][fr[5]]
        im = self.sheets[fr[0]].crop((fr[1], fr[2], fr[1] + fr[3], fr[2] + fr[4]))
        return im, (int(p["ax"] * p["density"]), int(p["ay"] * p["density"]))


# ---------------------------------------------------------------------------------------------
# FLOOR 1, AS THE GAME LAYS IT (a diamond 64 x 32 picture pixels; ten tiles to its pattern), gone by `go` tiles along (dx, dy)

GROUND = None


def tiles():
    global GROUND
    if GROUND is None:
        g = json.load(open(os.path.join(REPO, "godot/assets/floor1/ground.json")))
        im = Image.open(os.path.join(REPO, "godot/assets/floor1/ground.png")).convert("RGBA")
        t = {}
        for s in g["sprites"]:
            if s["name"].startswith("floor "):
                t[s["name"]] = (im.crop((s["x"], s["y"], s["x"] + s["w"], s["y"] + s["h"])), s["ax"], s["ay"])
        GROUND = (t, g["period"])
    return GROUND


def floor(w, h, cx, cy, go=0.0, way=(1, 0)):
    t, period = tiles()
    p = Image.new("RGBA", (w, h), (8, 6, 12, 255))
    ox, oy = go * way[0], go * way[1]
    for ty in range(-12, 13):
        for tx in range(-12, 13):
            fx, fy = tx - ox, ty - oy
            sx = cx + round((fx - fy) * 32)
            sy = cy + round((fx + fy) * 16)
            if -64 < sx < w + 64 and -32 < sy < h + 32:
                im, ax, ay = t["floor %d,%d" % ((tx + 3) % period, (ty + 5) % period)]
                paste(p, im, sx - ax, sy - ay)
    arr = np.zeros((h, w, 4), np.uint8)
    yy, xx = np.mgrid[0:h, 0:w]
    dist = np.sqrt(((xx - w / 2) / 1.0) ** 2 + ((yy - cy) / 0.6) ** 2)
    arr[..., 3] = np.clip((dist - 70) * 2.0, 0, 200).astype(np.uint8)
    p.alpha_composite(Image.fromarray(arr, "RGBA"))
    return p


def paste(p, im, x, y):
    tmp = Image.new("RGBA", p.size, (0, 0, 0, 0))
    tmp.paste(im, (x, y))
    p.alpha_composite(tmp)


def shadow(p, x, y, rx, ry, a=178):
    """A soft dark oval under her (the rulebook's Pixels 7: soft, never hard-edged), as strong as the game's own (render.ts SHADOW,
    0.7: 178 of 255): dark through its middle half, fading to nothing over its outer half. (A fade over the whole of it, 110
    strong, could not be made out on floor 1's dark tiles: the second check, 18 Dec 2026.)"""
    w, h = p.size
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.sqrt(((xx - x) / max(rx, 1)) ** 2 + ((yy - y) / max(ry, 1)) ** 2)
    k = np.clip((1.0 - d) / 0.5, 0.0, 1.0)
    al = (a * (k * k * (3 - 2 * k))).astype(np.uint8)
    s = np.zeros((h, w, 4), np.uint8)
    s[..., 3] = al
    p.alpha_composite(Image.fromarray(s, "RGBA"))


# ---------------------------------------------------------------------------------------------

def hers(raw, kind, view, i):
    return Image.open(os.path.join(raw, "%s_%s_%02d.png" % (kind, view, i))).convert("RGBA")


def film(raw, kind, n, title, line, path):
    """Both views side by side, enlarged three times, on her panel."""
    Z = 3
    cw, ch = CROP[2] - CROP[0], CROP[3] - CROP[1]
    pad, head = 16, 64
    W = pad * 3 + cw * Z * 2
    H = head + ch * Z + pad + 22
    frames = []
    for i in range(n):
        S = Image.new("RGBA", (W, H), BG)
        d = ImageDraw.Draw(S)
        d.text((pad, 10), title, font=font(20, True), fill=INK)
        d.text((pad, 38), line, font=font(13), fill=DIM)
        for k, view in enumerate(("front", "back")):
            v = Image.new("RGBA", (cw, ch), PANEL)
            im = hers(raw, kind, view, i)
            if kind == "walk":
                # (a soft shadow on the floor under her, the floor's own line, so her hover is seen)
                shadow(v, ANCHOR[0] - CROP[0], ANCHOR[1] - CROP[1] + 1, 22, 8)
            v.alpha_composite(im.crop(CROP))
            x = pad + k * (cw * Z + pad)
            S.alpha_composite(v.resize((cw * Z, ch * Z), Image.NEAREST), (x, head))
            d.text((x + 6, head + 4), "facing you" if view == "front" else "facing away", font=font(13), fill=DIM)
        d.text((pad, head + ch * Z + 6), "picture %2d of %d, 30 a second" % (i + 1, n), font=font(12), fill=DIM)
        frames.append(S.convert("RGB"))
    frames[0].save(path, save_all=True, append_images=frames[1:], duration=durations(len(frames)), loop=0, disposal=1)
    print(path, len(frames))


def game(raw, kind, n_her, n_gif, path, title):
    """At the game's size on floor 1, she and the Brawler side by side (her on the left), from in front and from behind:
    doubled so it can be seen, and as it is under that."""
    br = Brawler()
    lst = 0 if kind == "idle" else 2
    w, h = 150, 116
    # (walking, the floor goes by a whole ten tiles, its pattern's length, over the film: a hero's 4.6 tiles a second, to a
    # hair; from in front she goes down and to the right on the screen, from behind up and to the right)
    tiles_over = 10.0 if kind == "walk" else 0.0
    frames = []
    pad, head = 12, 54
    W = pad * 3 + w * 4
    H = head + h * 2 + 26 + h + pad + 20
    for i in range(n_gif):
        S = Image.new("RGBA", (W, H), BG)
        d = ImageDraw.Draw(S)
        d.text((pad, 8), title, font=font(18, True), fill=INK)
        d.text((pad, 32), "Floor 1, at the game's own size, doubled so it can be seen (the row under: as it is). Her on the left; the Brawler's own, as the game plays it.", font=font(11), fill=DIM)
        for k, (view, side, way) in enumerate((("front", 0, (1, 0)), ("back", 1, (0, -1)))):
            cx, cy = 46, h - 26
            go = tiles_over * i / n_gif
            p = floor(w, h, w // 2, cy, go, way)
            bim, ban = br.frame(side, lst, i)
            bx, by = cx + 62, cy - 4
            shadow(p, bx, by, 10, 4)
            paste(p, bim, bx - ban[0], by - ban[1])
            shadow(p, cx, cy + 1, 22, 8)
            paste(p, hers(raw, kind, view, i % n_her), cx - ANCHOR[0], cy - ANCHOR[1])
            x = pad + k * (w * 2 + pad)
            S.alpha_composite(p.resize((w * 2, h * 2), Image.NEAREST), (x, head))
            d.text((x + 4, head + 4), "facing you" if view == "front" else "facing away", font=font(12), fill=INK)
            S.alpha_composite(p, (x, head + h * 2 + 22))
        d.text((pad, head + h * 2 + 6), "x2", font=font(11), fill=DIM)
        d.text((pad + w + 8, head + h * 2 + 26), "x1, as in the game", font=font(11), fill=DIM)
        frames.append(S.convert("RGB"))
    frames[0].save(path, save_all=True, append_images=frames[1:], duration=durations(len(frames)), loop=0, disposal=1)
    print(path, len(frames))


def strip(raw, kind, n, path, title):
    """Eight pictures of the loop, evenly through it, from in front and from behind (x3)."""
    Z = 3
    cw, ch = CROP[2] - CROP[0], CROP[3] - CROP[1]
    idx = [round(j * n / 8) for j in range(8)]
    pad, head = 12, 44
    W = pad + 8 * (cw * Z // 1 + 4)
    H = head + 2 * (ch * Z + 22) + pad
    S = Image.new("RGBA", (W, H), BG)
    d = ImageDraw.Draw(S)
    d.text((pad, 10), title, font=font(18, True), fill=INK)
    for r, view in enumerate(("front", "back")):
        for j, i in enumerate(idx):
            v = Image.new("RGBA", (cw, ch), PANEL)
            if kind == "walk":
                shadow(v, ANCHOR[0] - CROP[0], ANCHOR[1] - CROP[1] + 1, 22, 8)
            v.alpha_composite(hers(raw, kind, view, i).crop(CROP))
            x = pad + j * (cw * Z + 4)
            y = head + r * (ch * Z + 22)
            S.alpha_composite(v.resize((cw * Z, ch * Z), Image.NEAREST), (x, y))
            d.text((x + 4, y + ch * Z + 3), "%d / %d" % (i + 1, n), font=font(12), fill=DIM)
    S.convert("RGB").save(path)
    print(path, S.size)


def main():
    raw, out = sys.argv[1], sys.argv[2]
    os.makedirs(out, exist_ok=True)
    meta = json.load(open(os.path.join(raw, "loops.json")))
    ni, nw = meta["idle"]["frames"], meta["walk"]["frames"]
    film(raw, "idle", ni, "The Necromancer standing: her idle (3 s, 90 pictures, a loop)",
         "Her breath, her weight swaying, the soul swelling in her turning hand; her habit: the bones of her halo drifting.",
         os.path.join(out, "necromancer_idle.gif"))
    film(raw, "walk", nw, "The Necromancer going: her walk is a glide (32 pictures, a loop)",
         "Borne an inch over the floor, leaning into it, the soul leading; gown, feathers and halo streaming back.",
         os.path.join(out, "necromancer_walk.gif"))
    # (the idle beside his: her loop twice to his 60 pictures once; the walk: her loop twice, his four times, the floor ten tiles)
    game(raw, "idle", ni, 180, os.path.join(out, "necromancer_idle_game.gif"), "The Necromancer's idle beside the Brawler's")
    game(raw, "walk", nw, nw * 2, os.path.join(out, "necromancer_walk_game.gif"), "The Necromancer's glide beside the Brawler's run")
    strip(raw, "idle", ni, os.path.join(out, "necromancer_idle_frames.png"), "Her idle: eight of its ninety pictures (x3)")
    strip(raw, "walk", nw, os.path.join(out, "necromancer_walk_frames.png"), "Her glide: eight of its thirty-two pictures (x3)")


if __name__ == "__main__":
    main()
