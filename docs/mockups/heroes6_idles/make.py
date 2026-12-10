"""A new hero's idle, made whole: its frames, its sprite sheet (with the numbers the game would want), a film and a still sheet.

    python3 make.py <class> <outdir> [loops]

  <outdir>/frames/NN.png    every frame, all the same size, the anchor (the ground point under the hero) at the same place
  <outdir>/sheet.png, .json the frames in rows of twelve; per frame its rect; the anchor in game pixels, density 2, 30 a second
  <outdir>/film.mp4         30 a second, crf 26, `loops` loops: the hero enlarged four times (nearest neighbour), and beside
                            it the hero at the game's own scale on floor 1's tiles beside the Brawler's idle (shown twice as
                            large, nearest neighbour, so it can be seen)
  <outdir>/stills.png       key frames enlarged, the loop's poses side by side, and the game-scale view
"""
import importlib
import json
import os
import shutil
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from px import Frame  # noqa: E402

REPO = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
BG = (24, 22, 32, 255)


def render_all(mod):
    frames = []
    for i in range(mod.N):
        f = Frame(mod.W, mod.H)
        mod.paint(f, i / mod.N)
        frames.append(f.render())
    box = None
    for im in frames:
        b = im.getbbox()
        box = b if box is None else (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
    x0, y0, x1, y1 = box
    # even sizes, the anchor on a whole game pixel
    if (mod.AX - x0) % 2:
        x0 -= 1
    if (x1 - x0) % 2:
        x1 += 1
    if (mod.GY - y0) % 2:
        y0 -= 1
    if (y1 - y0) % 2:
        y1 += 1
    crop = [im.crop((x0, y0, x1, y1)) for im in frames]
    return crop, (mod.AX - x0, mod.GY - y0)


def brawler_idle():
    """The Brawler's idle as the game has it (front: down and to the right), each frame placed on its anchor."""
    d = json.load(open(os.path.join(REPO, "godot/assets/heroes/brawler.json")))
    k = [k for k in d["keys"] if k["place"] == "dungeon"][0]
    at = k["at"]
    idx = [at[i + 3] for i in range(0, len(at), 4) if at[i] == 0 and at[i + 1] == 0]
    sh = Image.open(os.path.join(REPO, "godot/assets/heroes", d["sheets"][0])).convert("RGBA")
    out = []
    for j in idx:
        fr = d["frames"][j]
        p = d["parts"][fr[5]]
        im = sh.crop((fr[1], fr[2], fr[1] + fr[3], fr[2] + fr[4]))
        out.append((im, (int(p["ax"] * p["density"]), int(p["ay"] * p["density"]))))
    return out


def floor_tiles():
    g = json.load(open(os.path.join(REPO, "godot/assets/floor1/ground.json")))
    im = Image.open(os.path.join(REPO, "godot/assets/floor1/ground.png")).convert("RGBA")
    out = {}
    for s in g["sprites"]:
        if s["name"].startswith("floor "):
            out[s["name"]] = (im.crop((s["x"], s["y"], s["x"] + s["w"], s["y"] + s["h"])), s["ax"], s["ay"])
    return out, g["period"]


_FLOORS = {}


def floor_panel(w, h, cx, cy):
    key = (w, h, cx, cy)
    if key not in _FLOORS:
        _FLOORS[key] = _floor_panel(w, h, cx, cy)
    return _FLOORS[key].copy()


def _floor_panel(w, h, cx, cy):
    """Floor 1's flagstones laid as the game lays them (a diamond 64 x 32 picture pixels), the dark toward the edges."""
    tiles, period = floor_tiles()
    p = Image.new("RGBA", (w, h), (8, 6, 12, 255))
    for ty in range(-12, 13):
        for tx in range(-12, 13):
            sx = cx + (tx - ty) * 32
            sy = cy + (tx + ty) * 16
            if -64 < sx < w + 64 and -32 < sy < h + 32:
                im, ax, ay = tiles["floor %d,%d" % (tx % period, ty % period)]
                _paste(p, im, sx - ax, sy - ay)
    arr = np.zeros((h, w, 4), np.uint8)
    yy, xx = np.mgrid[0:h, 0:w]
    dist = np.sqrt(((xx - cx) / 1.0) ** 2 + ((yy - cy) / 0.6) ** 2)
    arr[..., 3] = np.clip((dist - 60) * 1.8, 0, 210).astype(np.uint8)
    p.alpha_composite(Image.fromarray(arr, "RGBA"))
    return p


def _paste(p, im, x, y):
    tmp = Image.new("RGBA", p.size, (0, 0, 0, 0))
    tmp.paste(im, (x, y))
    p.alpha_composite(tmp)


def shadow(p, x, y, rx, ry):
    s = Image.new("RGBA", p.size, (0, 0, 0, 0))
    ImageDraw.Draw(s).ellipse([x - rx, y - ry, x + rx, y + ry], fill=(0, 0, 0, 120))
    p.alpha_composite(s)


def game_view(fig, anchor, braw, w=190, h=150):
    """The hero at the game's own scale (a picture pixel to a pixel, as the floor's tiles are), the Brawler beside."""
    cx, cy = w // 2 - 8, int(h * 0.70)
    p = floor_panel(w, h, cx, cy)
    bx, by = cx + 46, cy - 8
    bim, ban = braw
    shadow(p, bx, by, 11, 4)
    _paste(p, bim, bx - ban[0], by - ban[1])
    shadow(p, cx, cy, 13, 4)
    _paste(p, fig, cx - anchor[0], cy - anchor[1])
    return p


def film_frame(mod, fig, anchor, braw, big=4, gz=2):
    fw, fh = fig.size
    gw, gh = 190, 150
    W = 24 + fw * big + 30 + gw * gz + 24
    H = max(fh * big, gh * gz + 40) + 90
    W += W % 2
    H += H % 2
    c = Image.new("RGBA", (W, H), BG)
    d = ImageDraw.Draw(c)
    d.text((24, 14), mod.TITLE, font=ImageFont.truetype(FONT_B, 26), fill=(240, 236, 226))
    d.text((24, 48), "idle, %d frames at 30 a second (%.1f s a loop), facing down and to the right" % (mod.N, mod.N / 30),
           font=ImageFont.truetype(FONT, 15), fill=(170, 166, 184))
    c.alpha_composite(fig.resize((fw * big, fh * big), Image.NEAREST), (24, 80))
    g = game_view(fig, anchor, braw, gw, gh).resize((gw * gz, gh * gz), Image.NEAREST)
    gx = 24 + fw * big + 30
    c.alpha_composite(g, (gx, 80))
    d.text((gx, 80 + gh * gz + 8), "game scale on floor 1, beside the Brawler (shown x2)", font=ImageFont.truetype(FONT, 14),
           fill=(150, 150, 170))
    return c


def main():
    cls, out = sys.argv[1], sys.argv[2]
    loops = int(sys.argv[3]) if len(sys.argv) > 3 else 4
    mod = importlib.import_module(cls)
    os.makedirs(os.path.join(out, "frames"), exist_ok=True)
    frames, anchor = render_all(mod)
    fw, fh = frames[0].size
    for i, im in enumerate(frames):
        im.save(os.path.join(out, "frames", "%02d.png" % i), optimize=True)
    # the sprite sheet
    cols = 12
    rows = (len(frames) + cols - 1) // cols
    sheet = Image.new("RGBA", (cols * fw, rows * fh), (0, 0, 0, 0))
    rects = []
    for i, im in enumerate(frames):
        x, y = (i % cols) * fw, (i // cols) * fh
        sheet.paste(im, (x, y))
        rects.append([x, y, fw, fh])
    sheet.save(os.path.join(out, "sheet.png"), optimize=True)
    meta = {"hero": cls, "title": mod.TITLE, "side": "front (down and to the right)", "list": "idle", "fps": 30,
            "loop": True, "n": len(frames), "seconds": round(len(frames) / 30.0, 3), "sheet": "sheet.png", "frames": rects,
            "part": {"w": fw // 2, "h": fh // 2, "ax": anchor[0] // 2, "ay": anchor[1] // 2, "density": 2,
                     "aura": {"x": anchor[0] // 2 - 2, "y": anchor[1] // 2 - 16, "r": 23, "color": "#28dcf0", "a": 0.2},
                     "lights": mod.lights()}}
    json.dump(meta, open(os.path.join(out, "sheet.json"), "w"), indent=1)
    # the film
    braw = brawler_idle()
    tmp = os.path.join(out, "_film")
    os.makedirs(tmp, exist_ok=True)
    total = len(frames) * loops
    for k in range(total):
        im = frames[k % len(frames)]
        b = braw[k % len(braw)]
        film_frame(mod, im, anchor, b).convert("RGB").save(os.path.join(tmp, "%04d.png" % k))
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", "30", "-i", os.path.join(tmp, "%04d.png"),
                    "-c:v", "libx264", "-crf", "26", "-pix_fmt", "yuv420p", "-r", "30", os.path.join(out, "film.mp4")],
                   check=True)
    shutil.rmtree(tmp)
    # the stills: eight poses through the loop, enlarged four times; and the game-scale view
    picks = [round(i * len(frames) / 8) for i in range(8)]
    big = 4
    head = 70
    gw, gh = 190, 150
    SW = 8 * (fw * big + 10) + 30
    SH = head + fh * big + 40 + gh * 2 + 50
    st = Image.new("RGBA", (SW, SH), BG)
    d = ImageDraw.Draw(st)
    d.text((16, 12), mod.TITLE + ": idle", font=ImageFont.truetype(FONT_B, 28), fill=(240, 236, 226))
    d.text((16, 46), "%d frames at 30 a second, %.1f s a loop, seamless. Eight frames through the loop, x4; below, at game "
                     "scale beside the Brawler (x2)." % (len(frames), len(frames) / 30.0),
           font=ImageFont.truetype(FONT, 15), fill=(170, 166, 184))
    for j, i in enumerate(picks):
        x = 16 + j * (fw * big + 10)
        st.alpha_composite(frames[i].resize((fw * big, fh * big), Image.NEAREST), (x, head))
        d.text((x, head + fh * big + 6), "frame %d" % i, font=ImageFont.truetype(FONT, 13), fill=(150, 150, 170))
    gy = head + fh * big + 34
    for j, i in enumerate(picks[:4]):
        g = game_view(frames[i], anchor, braw[0], gw, gh).resize((gw * 2, gh * 2), Image.NEAREST)
        st.alpha_composite(g, (16 + j * (gw * 2 + 12), gy))
    st.convert("RGB").save(os.path.join(out, "stills.png"), optimize=True)
    print("%s: %d frames, %dx%d, anchor %s, loop %.2f s" % (cls, len(frames), fw, fh, anchor, len(frames) / 30.0))


if __name__ == "__main__":
    main()
