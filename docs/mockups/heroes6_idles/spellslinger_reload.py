"""THE SPELLSLINGER: THE RELOAD, its films. PICTURES ONLY.

spellslinger_idle.ts draws its every frame (facing you and from behind) on a canvas of its own, wide enough for the nova's
ring (2.2 tiles round him, the kit's); this lays them out:
    spellslinger_reload.gif             the reload, facing you and from behind, three times over
    spellslinger_reload_game.gif        at the game's own size on floor 1's tiles, beside the Brawler standing, shown 3x
    spellslinger_reload_frames.png      eight of its frames, facing you above, from behind below
    review_reload_front.png             every frame facing you, twice over
    review_reload_back.png              every frame from behind, twice over

    npx esbuild docs/mockups/heroes6_idles/spellslinger_idle.ts --bundle --platform=node --format=esm --outfile=<tmp>.mjs
    node <tmp>.mjs <reload dir> reload           (the reload alone: it has a canvas of its own)
    node <tmp>.mjs <other dir> brawler           (the Brawler as the game shows him)
    python3 docs/mockups/heroes6_idles/spellslinger_reload.py <reload dir> <other dir> <dest>
"""
import glob
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from spellslinger_idle import BG, DIM, FONT, FONT_B, GSUB, NUM, TEXT, fits, floor, floor_tiles, halos, load, save_game, save_gif, shadow  # noqa: E402

TITLE = "The Spellslinger: the reload"
SUB = "six shots, then: tipped up, the spent shaken out, spun, cocked, snapped level, and the nova out to 2.2 tiles; 1.5 s, 30 frames a second"


def main():
    rdir, bdir, dest = sys.argv[1], sys.argv[2], sys.argv[3]
    os.makedirs(dest, exist_ok=True)
    meta = {}
    for m in sorted(glob.glob(os.path.join(rdir, "meta_*.json"))):
        meta.update(json.load(open(m)))
    bmeta = {}
    for m in sorted(glob.glob(os.path.join(bdir, "meta_*.json"))):
        bmeta.update(json.load(open(m)))
    W, H, ax, ay = meta["w"], meta["h"], meta["ax"], meta["ay"]
    # (the Brawler on a canvas of his own, as the game shows him today)
    bb = bmeta["brawler"]
    BW, BH, bax, bay = bb.get("w", bmeta["w"]), bb.get("h", bmeta["h"]), bb.get("ax", bmeta["ax"]), bb.get("ay", bmeta["ay"])
    r = meta["reload"]
    n = r["n"]
    big = ImageFont.truetype(FONT_B, 26)
    sm = ImageFont.truetype(FONT, 15)

    def fig(view, i):
        f = r["frames"][i]
        made = halos(load(rdir, "reload_%s_%d" % (view, i), W, H), f[view])
        under = load(rdir, "reload_target_%s_%d" % (view, i), W, H)
        under.alpha_composite(made)
        return under

    def panel(view, i):
        p = Image.new("RGBA", (W, H), BG)
        p.alpha_composite(shadow((W, H), ax, ay, 12, 3.5, 0.55))
        p.alpha_composite(fig(view, i))
        return p

    # THE FILM, both views, three times over
    S = 3
    frames = []
    cw, chh = 2 * W * S + 60, H * S + 110
    for i in range(n):
        c = Image.new("RGBA", (cw, chh), BG)
        d = ImageDraw.Draw(c)
        fits(d, TITLE, big, cw - 40)
        fits(d, SUB, sm, cw - 40)
        d.text((20, 12), TITLE, font=big, fill=TEXT)
        d.text((20, 46), SUB, font=sm, fill=DIM)
        for k, view in enumerate(["front", "back"]):
            x = 20 + k * (W * S + 20)
            c.alpha_composite(panel(view, i).resize((W * S, H * S), Image.NEAREST), (x, 74))
            d.text((x + 6, 74 + H * S + 4), "facing you" if view == "front" else "from behind", font=sm, fill=DIM)
        d.text((cw - 86, chh - 24), "%2d / %d" % (i + 1, n), font=sm, fill=DIM)
        frames.append(c)
    save_gif(frames, os.path.join(dest, "spellslinger_reload.gif"))

    # AT THE GAME'S SIZE, on floor 1 beside the Brawler standing (his ring is drawn at the game's own size round him)
    b = bmeta["brawler"]
    tiles = floor_tiles()
    pw, ph, feet = 330, 196, 138
    xs = [58, 212]
    frames = []
    for i in range(n):
        t = i / 30.0
        bi = int(t * b["idleFps"]) % b["idle"]
        bf = load(bdir, "brawler_idle_%d" % bi, BW, BH)
        p = floor(tiles, pw, ph, xs, feet)
        p.alpha_composite(bf.crop((bax - 44, bay - 96, bax + 44, bay + 8)), (xs[0] - 44, feet - 96))
        him = fig("front", i)
        # (his canvas laid so that his feet are at his place on the floor; what would fall off the picture is cut)
        ox, oy = xs[1] - ax, feet - ay
        x0, y0 = max(0, -ox), max(0, -oy)
        x1, y1 = min(W, pw - ox), min(H, ph - oy)
        p.alpha_composite(him.crop((x0, y0, x1, y1)), (ox + x0, oy + y0))
        p = p.resize((pw * S, ph * S), Image.NEAREST)
        c = Image.new("RGBA", (pw * S + 40, ph * S + 104), BG)
        d = ImageDraw.Draw(c)
        gt, gs = "Beside the Brawler: the reload", GSUB + "; the ring at its full reach"
        fits(d, gt, ImageFont.truetype(FONT_B, 21), c.width - 40)
        fits(d, gs, sm, c.width - 40)
        d.text((20, 14), gt, font=ImageFont.truetype(FONT_B, 21), fill=TEXT)
        d.text((20, 46), gs, font=sm, fill=DIM)
        c.alpha_composite(p, (20, 74))
        frames.append(c)
    save_game(frames, os.path.join(dest, "spellslinger_reload_game.gif"))

    # EIGHT OF ITS FRAMES, facing you above and from behind below
    picks = r.get("picks") or [int(round(x)) for x in np.linspace(0, n - 1, 8)]
    S = 2
    strip = Image.new("RGBA", (len(picks) * (W * S + 8) + 12, 2 * H * S + 80), BG)
    d = ImageDraw.Draw(strip)
    d.text((12, 8), "The Spellslinger, the reload: eight of its %d frames (frame number, seconds)" % n, font=sm, fill=TEXT)
    for k, i in enumerate(picks):
        for row, view in enumerate(["front", "back"]):
            strip.alpha_composite(panel(view, i).resize((W * S, H * S), Image.NEAREST), (12 + k * (W * S + 8), 32 + row * (H * S + 4)))
        d.text((16 + k * (W * S + 8), 36 + 2 * H * S + 6), "%d  (%.2f s)" % (i + 1, i / 30), font=sm, fill=NUM)
    strip.convert("RGB").save(os.path.join(dest, "spellslinger_reload_frames.png"))

    # EVERY FRAME, each view on a sheet of its own, twice over
    for view, name in [("front", "facing you"), ("back", "from behind")]:
        cols = 8
        rows = (n + cols - 1) // cols
        sh = Image.new("RGBA", (cols * (W * S + 8) + 16, rows * (H * S + 24) + 50), BG)
        d = ImageDraw.Draw(sh)
        d.text((12, 10), "The Spellslinger, the reload, %s: every one of its %d frames, twice the game's size" % (name, n), font=ImageFont.truetype(FONT_B, 22), fill=TEXT)
        for i in range(n):
            x = 12 + (i % cols) * (W * S + 8)
            y = 46 + (i // cols) * (H * S + 24)
            sh.alpha_composite(panel(view, i).resize((W * S, H * S), Image.NEAREST), (x, y))
            d.text((x + 4, y + H * S + 2), "%d" % (i + 1), font=sm, fill=NUM)
        sh.convert("RGB").save(os.path.join(dest, "review_reload_%s.png" % view))
    # THE CHECKS of every frame and view (as spellslinger_review.py makes them): half pixels, the enemy's pink or gold, black
    worst = {"half": 0, "enemy": 0, "black": 0}
    for i in range(n):
        for view in ["front", "back"]:
            a = np.asarray(load(rdir, "reload_%s_%d" % (view, i), W, H))
            alpha = a[..., 3]
            half = int(((alpha > 0) & (alpha < 255) & (np.abs(alpha.astype(int) - 110) > 2)).sum())
            rgb = a[..., :3].astype(np.float32) / 255
            mx, mn = rgb.max(-1), rgb.min(-1)
            sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
            r_, g_, b_ = rgb[..., 0], rgb[..., 1], rgb[..., 2]
            pink = (r_ > g_ + 0.25) & (b_ > g_) & (sat > 0.45) & (mx > 0.6)
            gold = (r_ > 0.75) & (g_ > 0.55) & (b_ < g_ - 0.3) & (sat > 0.5)
            enemy = int(((pink | gold) & (alpha > 0)).sum())
            black = int(((mx < 0.035) & (alpha > 0)).sum())
            worst = {k: max(worst[k], v) for k, v in (("half", half), ("enemy", enemy), ("black", black))}
    print("reload", n, "frames; grip", r["grip"], "; worst frame:", worst)


if __name__ == "__main__":
    main()
