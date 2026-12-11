#!/usr/bin/env python3
# THE FEN'S WALKWAYS REMADE, FLOOR 10: THE PICTURES FOR HIM (godot/scripts/act1/f10_walkways.gd; his words, 11 Dec 2026, 07:02: “Fix the
# walkways in level 10.  Too janky and too narrow, hard to navigate.  And they look bad.”). From what the check took
# (`--only=f10walk --shots=<dir>`: f10_<NN>_before.png, f10_<NN>_after.png, film_before/, film_after/) and the floor's files:
#   walk_<NN>.png        each walkway before and after, at the game's own size (the 960 by 540 the phone shows), each in a phone's frame
#   overview_before.png, overview_after.png   the floor's ground from above (its recorded look's ground, the walkways' pictures on it
#                        after), a fifth of its size, the way from where he comes in to the Colossus's ground
#   map.png              the floor's tiles from above, before and after: the ground a body may stand on, the walkways' middle lines
#   run_before.mp4, run_after.mp4, run_both.mp4   the film of the run over the first four walkways, 30 frames a second
#   python3 tools/f10walk_pictures.py <shots dir> <out dir>
import json
import os
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'godot', 'assets')
LOOKS = os.path.join(ROOT, 'looks')


def font(n):
    for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf']:
        if os.path.exists(f):
            return ImageFont.truetype(f, n)
    return ImageFont.load_default()


def phone(shot, label):
    """The shot at the game's own size (960 by 540) in a phone's frame, its label over it."""
    im = Image.open(shot).convert('RGB')
    if im.width != 960:
        im = im.resize((960, 540), Image.NEAREST)
    B = 34
    frame = Image.new('RGB', (960 + 2 * B + 40, 540 + 2 * B + 56), (236, 236, 240))
    d = ImageDraw.Draw(frame)
    d.text((20, 12), label, fill=(20, 20, 30), font=font(26))
    d.rounded_rectangle((20, 48, 20 + 960 + 2 * B, 48 + 540 + 2 * B), radius=46, fill=(14, 14, 18))
    d.ellipse((20 + 12, 48 + B + 270 - 7, 20 + 26, 48 + B + 270 + 7), fill=(40, 40, 48))
    frame.paste(im, (20 + B, 48 + B))
    return frame


def walk_pairs(shots, out):
    n = 0
    while os.path.exists(os.path.join(shots, 'f10_%02d_after.png' % n)):
        a = phone(os.path.join(shots, 'f10_%02d_before.png' % n), 'Walkway %d: before' % n) if os.path.exists(os.path.join(shots, 'f10_%02d_before.png' % n)) else None
        b = phone(os.path.join(shots, 'f10_%02d_after.png' % n), 'Walkway %d: after' % n)
        W = b.width
        H = b.height * (2 if a else 1)
        both = Image.new('RGB', (W, H), (236, 236, 240))
        if a:
            both.paste(a, (0, 0))
        both.paste(b, (0, H - b.height))
        both.save(os.path.join(out, 'walk_%02d.png' % n), optimize=True)
        n += 1
    return n


def overview(out, after, scale=5):
    look = json.load(open(os.path.join(LOOKS, 'floor10v3.json')))
    pics = json.load(open(os.path.join(LOOKS, 'floor10v3_pics.json')))
    blocks = look['blocks']['list']
    W = json.load(open(os.path.join(ROOT, 'floor10v3', 'walkways.json')))
    # (the way's bounds: the walkways' pictures, a margin round them)
    x0 = min(w['at'][0] for w in W['walks']) - 200
    y0 = min(w['at'][1] for w in W['walks']) - 200
    x1 = max(w['at'][0] + w['size'][0] for w in W['walks']) + 200
    y1 = max(w['at'][1] + w['size'][1] for w in W['walks']) + 200
    canvas = Image.new('RGBA', (int(x1 - x0), int(y1 - y0)), (8, 10, 12, 255))
    cache = {}

    def img(k):
        p = pics[k]
        if p[6] < 0:
            f = blocks[-1 - p[6]][2]
        else:
            f = look['sheets'][p[6]]
        if f not in cache:
            cache[f] = Image.open(os.path.join(LOOKS, f)).convert('RGBA')
        return cache[f].crop((p[0], p[1], p[0] + p[2], p[1] + p[3]))

    for run in look['ground']:
        for e in run['list']:
            if not isinstance(e, list) or e[0] not in pics:
                continue
            x = e[1] * 2 - x0
            y = e[2] * 2 - y0
            if x < -600 or y < -600 or x > canvas.width or y > canvas.height:
                continue
            canvas.alpha_composite(img(e[0]), (int(x), int(y)))
    if after:
        for w in W['walks']:
            p = Image.open(os.path.join(ROOT, 'floor10v3', w['png'])).convert('RGBA')
            canvas.alpha_composite(p, (int(w['at'][0] - x0), int(w['at'][1] - y0)))
    small = canvas.resize((canvas.width // scale, canvas.height // scale), Image.LANCZOS).convert('RGB')
    d = ImageDraw.Draw(small)
    d.text((16, 12), 'Floor 10, the Sunken Fen, from above: %s' % ('after (the walkways remade)' if after else 'before'), fill=(230, 230, 236), font=font(28))
    small.save(os.path.join(out, 'overview_%s.png' % ('after' if after else 'before')), optimize=True)


def tile_map(out):
    lay = json.load(open(os.path.join(ROOT, 'floor10v3', 'layout.json')))
    W = json.load(open(os.path.join(ROOT, 'floor10v3', 'walkways.json')))
    w, h = lay['w'], lay['h']
    k = 4
    xs = [p[0] for wk in W['walks'] for p in wk['pts']]
    ys = [p[1] for wk in W['walks'] for p in wk['pts']]
    bx0, bx1, by0, by1 = int(min(xs)) - 8, int(max(xs)) + 8, max(0, int(min(ys)) - 8), min(h, int(max(ys)) + 8)

    def draw(after):
        im = Image.new('RGB', ((bx1 - bx0) * k, (by1 - by0) * k), (16, 26, 30))
        px = im.load()
        t = lay['tiles']
        c = lay['cut']
        edits = {e[0] for e in W['edits']} if after else set()
        boards = set(W['boards'])
        for y in range(by0, by1):
            for x in range(bx0, bx1):
                i = y * w + x
                col = None
                if i in edits:
                    col = (150, 120, 80)
                elif t[i] == 1:
                    col = (150, 120, 80) if i in boards else (92, 104, 70)
                    if c[i] and not after:
                        col = (200, 90, 60)
                elif t[i] == 3:
                    col = (24, 44, 56)
                if col:
                    for a in range(k):
                        for b in range(k):
                            px[(x - bx0) * k + a, (y - by0) * k + b] = col
        d = ImageDraw.Draw(im)
        if after:
            for wk in W['walks']:
                d.line([((p[0] - bx0) * k, (p[1] - by0) * k) for p in wk['pts']], fill=(240, 220, 120), width=1)
        return im

    a = draw(False)
    b = draw(True)
    both = Image.new('RGB', (a.width, a.height * 2 + 80), (236, 236, 240))
    d = ImageDraw.Draw(both)
    d.text((10, 8), 'Floor 10 from above, before: islands (green), boardwalk tiles (brown), half tiles (red), water (blue)', fill=(20, 20, 30), font=font(22))
    both.paste(a, (0, 40))
    d.text((10, a.height + 46), 'After: each walkway 4 tiles wide along its middle line (yellow), no half tiles', fill=(20, 20, 30), font=font(22))
    both.paste(b, (0, a.height + 80))
    both.save(os.path.join(out, 'map.png'), optimize=True)


def films(shots, out):
    made = []
    for phase in ['before', 'after']:
        src = os.path.join(shots, 'film_%s' % phase)
        if not os.path.isdir(src) or not os.listdir(src):
            continue
        dst = os.path.join(out, 'run_%s.mp4' % phase)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', os.path.join(src, 'f_%04d.png'), '-vf', 'scale=960:540:flags=neighbor', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', dst], check=True)
        made.append(dst)
    if len(made) == 2:
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', made[0], '-i', made[1], '-filter_complex',
                        '[0:v]tpad=stop_mode=clone:stop_duration=30[a];[1:v]tpad=stop_mode=clone:stop_duration=30[b];[a][b]vstack=inputs=2,trim=duration=%d' % 40,
                        '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-shortest', os.path.join(out, 'run_both.mp4')], check=True)
    return made


if __name__ == '__main__':
    shots, out = sys.argv[1], sys.argv[2]
    os.makedirs(out, exist_ok=True)
    what = sys.argv[3] if len(sys.argv) > 3 else 'all'
    if what in ('all', 'walks'):
        print('walkways pictured:', walk_pairs(shots, out))
    if what in ('all', 'overview'):
        overview(out, False)
        overview(out, True)
        tile_map(out)
        print('overview made')
    if what in ('all', 'films'):
        print('films:', films(shots, out))
