"""THE SPELLSLINGER STANDING, WALKING AND RUNNING: the films. PICTURES ONLY.

spellslinger_idle.ts draws every frame (front and back) and the Brawler as the game shows him; this lays them out:
    spellslinger_idle.gif        standing, facing you and from behind, four times over
    spellslinger_idle_game.gif   standing at the game's own scale on floor 1's tiles, beside the Brawler standing
    spellslinger_idle_frames.png eight frames of it, front and back
    spellslinger_walk.gif        his glide, facing you and from behind
    spellslinger_walk_game.gif   his glide at the game's scale, its floor going by at his own pace, beside the Brawler's run
    spellslinger_run.gif         running, facing you and from behind
    spellslinger_run_game.gif    running at the game's scale and speed, the floor going by under both, beside the Brawler's run

A floor that goes by goes back under them exactly as fast as they go (4.6 tiles a second for a run): a foot that is down
stays where it is on it.

    npx esbuild docs/mockups/heroes6_idles/spellslinger_idle.ts --bundle --platform=node --format=esm --outfile=<tmp>.mjs
    node <tmp>.mjs <outdir> idle,walk,run,brawler
    python3 docs/mockups/heroes6_idles/spellslinger_idle.py <outdir> <idles dir>
"""
import glob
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
DIM = (150, 150, 170)
NUM = (0x5F, 0xF0, 0xFF)
# 30 frames a second in a GIF's hundredths: 3, 4, 3 hundredths, a tenth of a second every three frames
DUR = [30, 40, 30]


def load(out, name, w, h):
    return Image.frombytes("RGBA", (w, h), open(os.path.join(out, name + ".raw"), "rb").read())


def halos(fig, glows):
    """A halo of the friend's cyan round each crystal and spark, laid under the figure (its own pixels stay as they are)."""
    w, h = fig.size
    a = np.zeros((h, w), dtype=np.float32)
    yy, xx = np.mgrid[0:h, 0:w]
    for gx, gy, r, strong in glows:
        if r <= 0:
            continue
        d = np.sqrt((xx - gx) ** 2 + (yy - gy) ** 2)
        a = np.maximum(a, np.clip(1 - d / r, 0, 1) ** 1.5 * strong)
    arr = np.zeros((h, w, 4), dtype=np.uint8)
    arr[..., :3] = CYAN
    arr[..., 3] = (a * 255).astype(np.uint8)
    out = Image.fromarray(arr, "RGBA")
    out.alpha_composite(fig)
    return out


def shadow(size, fx, fy, rx=13, ry=4, strong=0.7):
    """The soft dark oval under whoever stands (the art rulebook's Pixels 7), drawn in steps so its edge is soft."""
    w, h = size
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.sqrt(((xx - fx) / rx) ** 2 + ((yy - fy) / ry) ** 2)
    a = np.clip(1 - d, 0, 1) ** 0.7 * strong * 0.75
    arr = np.zeros((h, w, 4), dtype=np.uint8)
    arr[..., 3] = (np.round(a * 4) / 4 * 255).astype(np.uint8)
    return Image.fromarray(arr, "RGBA")


def floor_tiles():
    g = json.load(open(os.path.join(REPO, "godot/assets/floor1/ground.json")))
    im = Image.open(os.path.join(REPO, "godot/assets/floor1/ground.png")).convert("RGBA")
    return [im.crop((s["x"], s["y"], s["x"] + s["w"], s["y"] + s["h"])) for s in g["sprites"] if s["name"].startswith("floor")][:8]


# a unit of his forward on the picture (the game's view: a tile, 32/GRID units, is 64 by 32 picture pixels, corner to corner)
PX_PER_UNIT = (0.8166, 0.4083)
UNITS_PER_TILE = 39.19


def tiles_at(tiles, w, h, go):
    """Floor 1's tiles, laid as the game lays them, gone back `go` units (the way he faces: down and right on the picture).
    Each row of tiles along his way is one kind of tile, so that a tile's whole step back looks the same as none."""
    p = Image.new("RGBA", (w, h), (10, 8, 14, 255))
    tw, th = tiles[0].size
    g = go % UNITS_PER_TILE
    ox, oy = -g * PX_PER_UNIT[0], -g * PX_PER_UNIT[1]
    cells = []
    for a in range(-8, 12):
        for b in range(-8, 12):
            x = round(a * tw / 2 + b * tw / 2 + ox) - 7
            y = round(a * th / 2 - b * th / 2 + oy) + 40
            if -tw < x < w and -th < y < h:
                cells.append((y, x, b))
    for y, x, b in sorted(cells):
        p.alpha_composite(tiles[(b * 5 + 3) % len(tiles)], (x, y))
    return p


def floor(tiles, w, h, xs, feet_y, base=None):
    """Floor 1's tiles at the game's own scale, the friend's glow round each hero, the dark of a dungeon at the edges."""
    p = base if base is not None else tiles_at(tiles, w, h, 0)
    yy, xx = np.mgrid[0:h, 0:w]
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
    for fx in xs:
        p.alpha_composite(shadow((w, h), fx, feet_y))
    return p


GSUB = "the size he is in the game, shown bigger; the Brawler on the left"


def fits(d, text, font, width):
    """Every title and line inside the picture: a line that would run off its edge stops the film being made."""
    w = d.textlength(text, font=font)
    if w > width:
        raise SystemExit("a line runs off the picture (%d > %d px): %s" % (w, width, text))


def save_gif(frames, path):
    """One palette for the whole film (no flicker of colours between frames), no dithering: crisp pixels."""
    sample = Image.new("RGB", (frames[0].width, frames[0].height * 4))
    for i, k in enumerate(np.linspace(0, len(frames) - 1, 4).astype(int)):
        sample.paste(frames[k].convert("RGB"), (0, i * frames[0].height))
    pal = sample.quantize(colors=255, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    ps = [f.convert("RGB").quantize(palette=pal, dither=Image.Dither.NONE) for f in frames]
    ps[0].save(path, save_all=True, append_images=ps[1:], duration=[DUR[i % 3] for i in range(len(ps))], loop=0, disposal=1, optimize=False)


def save_game(frames, path):
    """A game-size film saved true. Its frames hold some 3,000 colours each (the floor, the glows), more than a gif's 256, so
    the film is saved twice: as an animated png beside the gif (`.png`), every pixel exact; and as the gif, each frame with a
    palette of its own, spread to cover every colour in it (not one shared with the Brawler, which pushed the gunslinger's own
    colours off: his hat and boots came out brown); in the gif no pixel is more than a few steps off its colour."""
    rgb = [f.convert("RGB") for f in frames]
    dur = [DUR[i % 3] for i in range(len(rgb))]
    rgb[0].save(path[:-4] + ".png", save_all=True, append_images=rgb[1:], duration=dur, loop=0, disposal=0, blend=0)
    ps = [f.quantize(colors=256, method=Image.Quantize.MAXCOVERAGE, dither=Image.Dither.NONE) for f in rgb]
    ps[0].save(path, save_all=True, append_images=ps[1:], duration=dur, loop=0, disposal=1, optimize=False)


def main():
    out, dest = sys.argv[1], sys.argv[2]
    os.makedirs(dest, exist_ok=True)
    meta = {}
    for m in sorted(glob.glob(os.path.join(out, "meta_*.json"))):
        meta.update(json.load(open(m)))
    W, H, ax, ay = meta["w"], meta["h"], meta["ax"], meta["ay"]
    tiles = floor_tiles()
    big = ImageFont.truetype(FONT_B, 26)
    sm = ImageFont.truetype(FONT, 15)

    def fig(kind, view, i):
        f = meta[kind]["frames"][i]
        made = halos(load(out, "%s_%s_%d" % (kind, view, i), W, H), f[view])
        tgt = os.path.join(out, "%s_target_%s_%d.raw" % (kind, view, i))
        if os.path.exists(tgt):
            # (the straw man he shoots at, behind him and his lights)
            under = load(out, "%s_target_%s_%d" % (kind, view, i), W, H)
            under.alpha_composite(made)
            made = under
        return made

    box = (ax - 48, ay - 96, ax + 48, ay + 12)  # round his feet: every frame of both films fits in it

    # (a move's figure reaches lower and further than a stand's: rolled, crouched or lying, the coat on the floor before his feet)
    mbox = (ax - 56, ay - 96, ax + 70, ay + 30)
    # (the tap's: wide enough for the straw man he shoots at)
    tbox = (ax - 40, ay - 96, ax + 90, ay + 16)

    def views_film(kind, title, sub, box=box):
        n = meta[kind]["n"]
        frames = []
        S = 4
        bw, bh = (box[2] - box[0]) * S, (box[3] - box[1]) * S
        cw, chh = bw * 2 + 60, bh + 110
        for i in range(n):
            c = Image.new("RGBA", (cw, chh), BG)
            d = ImageDraw.Draw(c)
            d.text((20, 12), title, font=big, fill=TEXT)
            d.text((20, 46), sub, font=sm, fill=DIM)
            for k, view in enumerate(["front", "back"]):
                f = fig(kind, view, i)
                panel = Image.new("RGBA", (W, H), BG)
                panel.alpha_composite(shadow((W, H), ax, ay, 12, 3.5, 0.55))
                panel.alpha_composite(f)
                panel = panel.crop(box).resize((bw, bh), Image.NEAREST)
                x = 20 + k * (bw + 20)
                c.alpha_composite(panel, (x, 74))
                d.text((x + 6, 74 + bh + 4), "facing you" if view == "front" else "from behind", font=sm, fill=DIM)
            d.text((cw - 86, chh - 24), "%2d / %d" % (i + 1, n), font=sm, fill=DIM)
            frames.append(c)
        return frames

    def game_film(kind, brawler_kind, title, n=None, lanes=None, sub="game size on floor 1, shown 3x; the Brawler on the left", low=0, wide=0):
        """At the game's own scale (a tile 64 by 32 picture pixels), on floor 1, beside the Brawler as the game shows him.
        `lanes`: how fast the floor goes by under each (units a second), the Brawler's and his; none, it stands still."""
        n = n or meta[kind]["n"]
        nk = meta[kind]["n"]
        b = meta["brawler"]
        # (the Brawler on a canvas of his own: where his feet are on it, and every how many of his run's frames were kept)
        BW, BH, bax, bay = b.get("w", W), b.get("h", H), b.get("ax", ax), b.get("ay", ay)
        step = b.get("runStep", 2)
        pw, ph, feet = 170 + wide, 118 + low, 102
        xs = [52, 118]
        S = 3
        frames = []
        for i in range(n):
            t = i / 30.0
            if brawler_kind == "idle":
                bi = int(t * b["idleFps"]) % b["idle"]
                bf = load(out, "brawler_idle_%d" % bi, BW, BH)
            else:
                bi = (int(round(t * b["runFps"])) % b["run"]) // step * step
                bf = load(out, "brawler_run_%d" % bi, BW, BH)
            if lanes is None:
                base = None
            elif lanes[0] == lanes[1]:
                base = tiles_at(tiles, pw, ph, lanes[0] * t)
            else:
                # two floors, each going by at its own hero's pace, parted down the middle
                base = tiles_at(tiles, pw, ph, lanes[0] * t)
                right = tiles_at(tiles, pw, ph, lanes[1] * t)
                half = pw // 2
                base.paste(right.crop((half, 0, pw, ph)), (half, 0))
                ImageDraw.Draw(base).line([(half, 0), (half, ph)], fill=(10, 8, 14, 255), width=1)
            p = floor(tiles, pw, ph, xs, feet, base)
            p.alpha_composite(bf.crop((bax - 44, bay - 96, bax + 44, bay + 8 + low)), (xs[0] - 44, feet - 96))
            p.alpha_composite(fig(kind, "front", i % nk).crop((ax - 44, ay - 96, ax + 44 + wide, ay + 8 + low)), (xs[1] - 44, feet - 96))
            p = p.resize((pw * S, ph * S), Image.NEAREST)
            c = Image.new("RGBA", (pw * S + 40, ph * S + 104), BG)
            d = ImageDraw.Draw(c)
            fits(d, title, ImageFont.truetype(FONT_B, 21), c.width - 40)
            fits(d, sub, sm, c.width - 40)
            d.text((20, 14), title, font=ImageFont.truetype(FONT_B, 21), fill=TEXT)
            d.text((20, 46), sub, font=sm, fill=DIM)
            c.alpha_composite(p, (20, 74))
            frames.append(c)
        return frames

    if "idle" in meta:
        fr = views_film("idle", "The Spellslinger: standing", "a dancer coiled at rest, his weight flowing; 2.6 s round, 30 frames a second")
        save_gif(fr, os.path.join(dest, "spellslinger_idle.gif"))
        # (5.2 s: the Brawler's stand once round, his twice, so that both join where the film goes round)
        save_game(game_film("idle", "idle", "Beside the Brawler: standing", n=156, sub=GSUB), os.path.join(dest, "spellslinger_idle_game.gif"))
        # eight frames, front over back, three times over, each with its number
        picks = [0, 20, 30, 36, 39, 48, 54, 66]
        S = 3
        bw, bh = (box[2] - box[0]) * S, (box[3] - box[1]) * S
        strip = Image.new("RGBA", (len(picks) * (bw + 8) + 12, 2 * bh + 80), BG)
        d = ImageDraw.Draw(strip)
        d.text((12, 8), "The Spellslinger, standing: eight of its 78 frames (frame number, seconds)", font=sm, fill=TEXT)
        for k, i in enumerate(picks):
            for r, view in enumerate(["front", "back"]):
                panel = Image.new("RGBA", (W, H), BG)
                panel.alpha_composite(shadow((W, H), ax, ay, 12, 3.5, 0.55))
                panel.alpha_composite(fig("idle", view, i))
                strip.alpha_composite(panel.crop(box).resize((bw, bh), Image.NEAREST), (12 + k * (bw + 8), 32 + r * (bh + 4)))
            d.text((16 + k * (bw + 8), 36 + 2 * bh + 6), "%d  (%.2f s)" % (i + 1, i / 30), font=sm, fill=NUM)
        strip.convert("RGB").save(os.path.join(dest, "spellslinger_idle_frames.png"))
    run_carry = meta["run"]["carry"] if "run" in meta else 180.2
    # (the Brawler's own pace as he runs today: his floor goes by at it)
    b_pace = meta.get("brawler", {}).get("pace", run_carry)
    if "walk" in meta:
        fr = views_film("walk", "The Spellslinger: the glide", "a gunslinger's glide, toe first, two steps in 1.0 s, 30 frames a second")
        save_gif(fr, os.path.join(dest, "spellslinger_walk.gif"))
        # two seconds: the Brawler's run five times round, the glide twice
        save_game(game_film("walk", "run", "Beside the Brawler: the glide", n=60, lanes=(b_pace, meta["walk"]["carry"]),
                           sub="his game size, shown bigger; each floor at its own man's pace"),
                 os.path.join(dest, "spellslinger_walk_game.gif"))
    if "run" in meta:
        fr = views_film("run", "The Spellslinger: running", "skimming low, two steps in 0.47 s at 4.6 tiles a second, 30 frames a second")
        save_gif(fr, os.path.join(dest, "spellslinger_run.gif"))
        # 2.8 seconds: the Brawler's run seven times round, his six
        save_game(game_film("run", "run", "Beside the Brawler: running", n=84, lanes=(b_pace, run_carry),
                           sub="his game size and speed, shown bigger; each floor at his own pace"),
                 os.path.join(dest, "spellslinger_run_game.gif"))
    def sheet(kind, title, picks, path, box=mbox):
        """Eight frames of a move, facing you above and from behind below, each with its number and its moment."""
        S = 3
        bw, bh = (box[2] - box[0]) * S, (box[3] - box[1]) * S
        strip = Image.new("RGBA", (len(picks) * (bw + 8) + 12, 2 * bh + 80), BG)
        d = ImageDraw.Draw(strip)
        d.text((12, 8), title, font=sm, fill=TEXT)
        for k, i in enumerate(picks):
            for r, view in enumerate(["front", "back"]):
                panel = Image.new("RGBA", (W, H), BG)
                panel.alpha_composite(shadow((W, H), ax, ay, 12, 3.5, 0.55))
                panel.alpha_composite(fig(kind, view, i))
                strip.alpha_composite(panel.crop(box).resize((bw, bh), Image.NEAREST), (12 + k * (bw + 8), 32 + r * (bh + 4)))
            d.text((16 + k * (bw + 8), 36 + 2 * bh + 6), "%d  (%.2f s)" % (i + 1, i / 30), font=sm, fill=NUM)
        strip.convert("RGB").save(path)

    # HIS FIGHTING: each move a film facing you and from behind, a film at the game's size on floor 1 by the Brawler standing,
    # and eight of its frames
    MOVES = {
        "tap": ("TAP: THE SNAP SHOT", "one tap, one shot: drawn from the hip, fired, kicked back; left wand, then right"),
    }
    for kind, (title, sub) in MOVES.items():
        if kind not in meta:
            continue
        n = meta[kind]["n"]
        bx = tbox if kind == "tap" else mbox
        # (his words, not our sketch number: he does not know it)
        name = "The Spellslinger: TAP, a spell-shot from each wand in turn" if kind == "tap" else "The Spellslinger: " + title
        save_gif(views_film(kind, name, sub, box=bx), os.path.join(dest, "spellslinger_%s.gif" % kind))
        gname = "Beside the Brawler: the tap" if kind == "tap" else "Beside the Brawler: " + title.split(":")[0].lower()
        gsub = GSUB
        save_game(game_film(kind, "idle", gname, n=n, low=18, wide=50 if kind == "tap" else 0, sub=gsub),
                 os.path.join(dest, "spellslinger_%s_game.gif" % kind))
        picks = sorted(set(int(round(x)) for x in np.linspace(0, n - 1, 8)))
        if "picks" in meta[kind]:
            picks = meta[kind]["picks"]
        sheet(kind, ("The Spellslinger, TAP (the snap shot): eight of its %d frames (frame number, seconds)" % n) if kind == "tap" else "The Spellslinger, %s: eight of its %d frames (frame number, seconds)" % (title, n), picks, os.path.join(dest, "spellslinger_%s_frames.png" % kind), box=bx)
        clips = [c for f in meta[kind]["frames"] for c in (f.get("clips") or [])]
        print(kind, "frames", n, "grip", meta[kind]["grip"], "clips", (max(clips, key=lambda c: c[1]) if clips else "none"), len(clips))
    print("done", sorted(k for k in meta if k in ("idle", "walk", "run", "brawler", "tap", "reload", "fan", "roll", "hit", "fall")))


if __name__ == "__main__":
    main()
