"""What every heroes6 idle shares: the loop's clock, and the frames, the strip and the two films made from it.

An idle is 60 frames at 30 fps (two seconds); frame i is the time t = i / 60 in a loop that runs from 0 to 1 and back to 0,
so the last frame flows into the first. Every motion is a wave of that loop, rounded to whole picture pixels: a part moves
by one pixel at a time, all of it at once, so nothing blurs and nothing shimmers.

    write_all(name, frame, outdir)    frame(t) gives the figure (64 x 96, RGBA) at time t
"""
import math
import os
import shutil
import subprocess
import tempfile

import numpy as np
from PIL import Image, ImageDraw, ImageFont

import sk

N = 60
FPS = 30
TAU = 2 * math.pi
BG = (30, 27, 38, 255)


def wave(t, lag=0.0):
    """-1 .. 1, a sine wave, `lag` (a part of the loop) behind the breath."""
    return math.sin(TAU * (t - lag))


def rise(t, lag=0.0):
    """0 .. 1: 0 at rest, 1 at the top of the breath, `lag` behind it."""
    return 0.5 - 0.5 * math.cos(TAU * (t - lag))


def px(v):
    """To a whole pixel (halves away from zero, so a wave is the same going up as coming down)."""
    return int(math.floor(abs(v) + 0.5)) * (1 if v >= 0 else -1)


def mv(pts, dx=0, dy=0):
    return [(x + dx, y + dy) for x, y in pts]


def ref_poly(f, rest, dx=0, dy=0):
    """The box a part is shaded by (sk.Fig._put's `ref`): the box of its shape at rest, carried by (dx, dy). A part that
    bends (a torso whose shoulders rise, an arm whose hand lags) keeps its light and shade where they were, and only its
    edge moves, instead of every band of tone inside it sliding about."""
    m = f._mask(lambda d: d.polygon([tuple(p) for p in rest], fill=255))
    ys, xs = np.nonzero(m)
    return (xs.min() + dx, ys.min() + dy, xs.max() + dx, ys.max() + dy)


def ref_line(f, rest, w, dx=0, dy=0):
    """ref_poly for a line of width w (drawn as sk.Fig.line draws it)."""
    def dr(d):
        d.line([tuple(p) for p in rest], fill=255, width=w, joint="curve")
        if w >= 3:
            for p in rest:
                r = (w - 1) / 2.0
                d.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=255)
    ys, xs = np.nonzero(f._mask(dr))
    return (xs.min() + dx, ys.min() + dy, xs.max() + dx, ys.max() + dy)


def arm(f, sleeve, skin, rest, pts, w, fist, dx=0, dy=0):
    """sk.Fig.arm, the sleeve shaded by its box at rest carried by (dx, dy)."""
    f.line(pts, w, sleeve, seam=w >= 4, ref=ref_line(f, rest, w, dx, dy))
    f.hand(pts[-1][0], pts[-1][1], skin, fist)


def game_panel(fig, tiles, w=390, h=300):
    """The figure at the game's own size (one picture pixel to a point, a phone 390 points wide), on floor 1's tiles, with
    the dark toward the edges and a shadow under the feet (sk.game_panel, widened to a phone's width)."""
    p = Image.new("RGBA", (w, h), (10, 8, 14, 255))
    tw, th = tiles[0].size
    k = 0
    for j in range(-2, h // (th // 2) + 3):
        for i in range(-2, w // tw + 3):
            x = i * tw + (tw // 2 if j % 2 else 0) - 10
            y = j * (th // 2) - 10
            if 0 <= x + tw and x < w:
                p.alpha_composite(tiles[k % len(tiles)], (x, y))
            k += 1
    arr = np.zeros((h, w, 4), dtype=np.uint8)
    yy, xx = np.mgrid[0:h, 0:w]
    dist = np.sqrt((xx - w / 2) ** 2 + ((yy - h * 0.62) / 0.6) ** 2)
    arr[..., 3] = np.clip((dist - w * 0.25) * 2.2, 0, 200).astype(np.uint8)
    p.alpha_composite(Image.fromarray(arr, "RGBA"))
    sh = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gy = h * 0.62 + sk.GROUND - 96 + 4
    ImageDraw.Draw(sh).ellipse([w / 2 - 14, gy - 4, w / 2 + 12, gy + 4], fill=(0, 0, 0, 110))
    p.alpha_composite(sh)
    p.alpha_composite(fig, (int(w / 2 - 30), int(h * 0.62 - 96 + 4)))
    return p


def film(frames, path, loops=4):
    """An mp4 for a phone: H.264, yuv420p, 30 fps, the loop played `loops` times. The frames are whole multiples of the
    picture's pixels at even sizes, so the colour (kept at half size by yuv420p) never bleeds over a pixel's edge."""
    tmp = tempfile.mkdtemp(prefix="idle_", dir=os.path.dirname(os.path.abspath(path)))
    try:
        n = 0
        for _ in range(loops):
            for im in frames:
                im.convert("RGB").save(os.path.join(tmp, "%04d.png" % n), compress_level=1)
                n += 1
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", os.path.join(tmp, "%04d.png"),
                        "-c:v", "libx264", "-preset", "slow", "-crf", "12", "-tune", "animation", "-pix_fmt", "yuv420p",
                        "-movflags", "+faststart", path], check=True)
    finally:
        shutil.rmtree(tmp)


def strip(figs, path, every=6, k=4):
    """Every 6th frame, enlarged 4 times (nearest-neighbour), side by side, each numbered."""
    pick = list(range(0, len(figs), every))
    cw, ch, gap, top = sk.W * k, sk.H * k, 8, 26
    s = Image.new("RGBA", (len(pick) * (cw + gap) + gap, ch + top + gap), (16, 14, 22, 255))
    d = ImageDraw.Draw(s)
    f = ImageFont.truetype(sk.FONT, 15)
    for n, i in enumerate(pick):
        x = gap + n * (cw + gap)
        cell = Image.new("RGBA", (cw, ch), BG)
        cell.alpha_composite(figs[i].resize((cw, ch), Image.NEAREST))
        s.alpha_composite(cell, (x, top))
        d.text((x + 4, 5), "frame %02d" % i, font=f, fill=(170, 166, 184))
    s.convert("RGB").save(path)


def write_all(name, frame, outdir, repo_dir):
    """The frames, the strip and the two films, in outdir and in repo_dir."""
    figs = [frame(i / N) for i in range(N)]
    for d in (outdir, repo_dir):
        os.makedirs(os.path.join(d, "frames"), exist_ok=True)
        for i, im in enumerate(figs):
            im.save(os.path.join(d, "frames", "%03d.png" % i))
        strip(figs, os.path.join(d, "%s_idle_strip.png" % name))
    big = []
    for im in figs:
        c = Image.new("RGBA", (sk.W * 4, sk.H * 4), BG)
        c.alpha_composite(im.resize((sk.W * 4, sk.H * 4), Image.NEAREST))
        big.append(c)
    film(big, os.path.join(outdir, "%s_idle_x4.mp4" % name))
    tiles = sk.floor_tiles()
    game = [game_panel(im, tiles).resize((390 * 2, 300 * 2), Image.NEAREST) for im in figs]
    film(game, os.path.join(outdir, "%s_idle_game.mp4" % name))
    for f in ("x4", "game"):     # the films are small (tens of kilobytes): a copy goes beside the frames too
        shutil.copy(os.path.join(outdir, "%s_idle_%s.mp4" % (name, f)), repo_dir)
    return figs
