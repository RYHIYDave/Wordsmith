#!/usr/bin/env python3
"""Art-monsters audit: contact sheets of every baked monster figure (one standing frame per side, at the phone's own size and
at twice it, beside the Brawler for scale, on the game's dark floor) and an attack strip each; plus per-frame picture checks.
Run from the repo root: python3 tools/audit/monster_gallery.py <outdir> <inventory.json>"""
import json, sys, os, colorsys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
G = 'godot/assets'
OUT = sys.argv[1]; INV = json.load(open(sys.argv[2]))
os.makedirs(OUT, exist_ok=True)
FLOOR = (21, 18, 27, 255)
EIGHT = ["front", "back", "toward", "frontL", "sideL", "backL", "away", "side"]
FOUR = ["front", "back", "frontL", "backL"]
font = ImageFont.load_default()
_sheets = {}
def sheet(path):
    if path not in _sheets:
        _sheets[path] = Image.open(path).convert('RGBA')
    return _sheets[path]
def load(fig):
    d = json.load(open(f'{G}/monsters/{fig}.json'))
    return d
def frame_img(d, idx):
    f = d['frames'][idx]
    im = sheet(f"{G}/monsters/{d['sheets'][f[0]]}").crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
    return im, d['parts'][f[5]]
def list_index(fig, name):
    for i, l in enumerate(next(x for x in INV if x['figure'] == fig)['lists']):
        if l['name'] == name: return i
    return None
def frames_of(d, side, li):
    lens = d['lens']; at = d['at']
    n = lens[side][li] if li < len(lens[side]) else 0
    out = [None] * n
    for i in range(0, len(at), 4):
        if at[i] == side and at[i + 1] == li: out[at[i + 2]] = at[i + 3]
    return out
def side_views(fig, d, sides):
    """[(label, side, mirrored)] in the order the game turns through."""
    if sides == 8: return [(EIGHT[s], s, False) for s in [0, 2, 3, 4, 5, 6, 1, 7] if s < len(d['lens'])]
    if sides == 4: return [("front", 0, False), ("frontL", 2, False), ("back", 1, False), ("backL", 3, False)]
    return [("front", 0, False), ("front mirrored", 0, True), ("back", 1, False), ("back mirrored", 1, True)]
def placed(im, part, mirror):
    """the frame placed on its anchor: returns (img, anchor x, anchor y) in sheet px"""
    dn = part.get('density', 2); ax, ay = part['ax'] * dn, part['ay'] * dn
    if mirror:
        im = im.transpose(Image.FLIP_LEFT_RIGHT); ax = im.width - ax
    return im, ax, ay
def compose(cells, scale, label, extra=''):
    """cells: [(img, ax, ay, text)], all standing on one floor line"""
    pad = 10
    up = max([c[2] for c in cells] + [10]); down = max([c[0].height - c[2] for c in cells] + [4])
    wid = sum(max(c[0].width, 60) + pad for c in cells) + pad
    H = int((up + down) * scale) + 30; W = int(wid * scale) + 150
    can = Image.new('RGBA', (W, H), FLOOR); dr = ImageDraw.Draw(can)
    dr.text((4, 4), label, fill=(240, 230, 210, 255), font=font)
    if extra: dr.text((4, 16), extra, fill=(170, 160, 150, 255), font=font)
    x = 150
    for im, ax, ay, t in cells:
        cw = max(im.width, 60)
        ox = x + int((cw / 2 - ax + ax - im.width / 2 + (im.width / 2 - ax) * 0) * scale)
        px = x + int((cw - im.width) / 2 * scale); py = 22 + int((up - ay) * scale)
        im2 = im.resize((im.width * scale, im.height * scale), Image.NEAREST) if scale != 1 else im
        can.alpha_composite(im2, (px, py))
        dr.text((x, H - 10), t, fill=(150, 200, 210, 255), font=font)
        x += int((cw + pad) * scale)
    return can
# the Brawler, for scale
hb = json.load(open(f'{G}/heroes/brawler.json')); f0 = hb['frames'][0]
HERO = Image.open(f"{G}/heroes/{hb['sheets'][0]}").convert('RGBA').crop((f0[1], f0[2], f0[1] + f0[3], f0[2] + f0[4]))
hp = hb['parts'][f0[5]]; HERO_A = (hp['ax'] * 2, hp['ay'] * 2)
checks = []
rows1, rows2, strips = [], [], []
for f in INV:
    fig = f['figure']
    if not f['lists']: continue
    _sheets.clear()
    d = load(fig)
    li_idle = list_index(fig, 'idle'); li_att = list_index(fig, 'attack')
    views = side_views(fig, d, f['sides'])
    cells = [(HERO, HERO_A[0], HERO_A[1], 'Brawler')]
    for lab, s, mir in views:
        fr = frames_of(d, s, li_idle) if li_idle is not None else []
        if not fr or fr[0] is None:
            fr = frames_of(d, 0, li_idle)
            lab += ' (=front)'
        im, part = frame_img(d, fr[0])
        im, ax, ay = placed(im, part, mir)
        cells.append((im, ax, ay, lab))
    lab = f"{fig}  {f['sides']} sides  {f['w']}x{f['h']} game px"
    ex = ', '.join(n.replace('BOSS:', 'BOSS ') for n in f['names'][:2])
    rows1.append((fig, compose(cells, 1, lab, ex)))
    if f['h'] <= 110: rows2.append((fig, compose(cells, 2, lab, ex)))
    # attack strip, side 0, up to 14 frames evenly
    if li_att is not None:
        fr = [x for x in frames_of(d, 0, li_att) if x is not None]
        if fr:
            k = max(1, len(fr) // 14); pick = list(range(0, len(fr), k))[:14]
            cs = [(HERO, HERO_A[0], HERO_A[1], 'Brawler')]
            for i in pick:
                im, part = frame_img(d, fr[i]); im, ax, ay = placed(im, part, False)
                cs.append((im, ax, ay, f'{i + 1}/{len(fr)}'))
            strips.append((fig, compose(cs, 1, f"{fig} attack ({len(fr)} frames at {f['lists'][li_att]['fps']}/s = {len(fr)/f['lists'][li_att]['fps']:.2f}s), every {k}", '')))
    # per-frame picture checks, every list, every side
    for s in range(len(d['lens'])):
        for li, l in enumerate(f['lists']):
            fr = frames_of(d, s, li)
            prev = None
            for i, idx in enumerate(fr):
                if idx is None:
                    checks.append([fig, s, l['name'], i, 'missing index']); continue
                im, part = frame_img(d, idx)
                a = im.getchannel('A')
                bb = a.getbbox()
                if bb is None:
                    checks.append([fig, s, l['name'], i, 'blank']); prev = None; continue
                # cut off: an edge of the picture with a long run of solid pixels (a straight cut)
                W, H = im.size; px = a.load()
                for edge, pts in (('top', [(x, 0) for x in range(W)]), ('bottom', [(x, H - 1) for x in range(W)]),
                                  ('left', [(0, y) for y in range(H)]), ('right', [(W - 1, y) for y in range(H)])):
                    run = best = 0
                    for p in pts:
                        run = run + 1 if px[p] > 200 else 0; best = max(best, run)
                    if best >= 14 and best >= 0.5 * len(pts):
                        checks.append([fig, s, l['name'], i, f'straight cut on {edge} edge ({best} px)'])
                # cyan pixels (a friend's glow on an enemy)
                if l['name'] in ('idle', 'attack'):
                    A = np.asarray(im).astype(np.int16); R, Gc, B, Al = A[..., 0], A[..., 1], A[..., 2], A[..., 3]
                    # cyan: green and blue both high, red well below them (the friend's #28dcf0 family)
                    cy = int(((Al > 128) & (Gc > 170) & (B > 170) & (R < 0.55 * np.minimum(Gc, B)) & (np.abs(Gc - B) < 60)).sum())
                    if cy >= 6: checks.append([fig, s, l['name'], i, f'cyan pixels {cy}'])
                # jump between two frames: where the figure's feet stand (anchor-relative bbox bottom) and its height
                dn = part.get('density', 2)
                top = bb[1] - part['ay'] * dn; bot = bb[3] - part['ay'] * dn; cx = (bb[0] + bb[2]) / 2 - part['ax'] * dn
                cur = (top, bot, cx, bb[3] - bb[1])
                if prev is not None and l['name'] in ('idle', 'walk'):
                    if abs(cur[3] - prev[3]) > max(8, 0.2 * prev[3]) or abs(cur[2] - prev[2]) > max(8, 0.2 * (bb[2] - bb[0])):
                        checks.append([fig, s, l['name'], i, f'jump from frame {i}: height {prev[3]}->{cur[3]}, centre x {prev[2]:.0f}->{cur[2]:.0f}'])
                prev = cur
json.dump(checks, open(f'{OUT}/../art-monsters-frame-checks.json', 'w'), indent=0)
def stack(rows, name, maxh=9000):
    n = 0; cur = []; h = 0
    def flush():
        nonlocal n, cur, h
        if not cur: return
        W = max(r.width for r in cur); can = Image.new('RGBA', (W, sum(r.height for r in cur)), FLOOR); y = 0
        for r in cur: can.alpha_composite(r, (0, y)); y += r.height
        can.convert('RGB').quantize(255).save(f'{OUT}/{name}-{n:02d}.png', optimize=True); n += 1; cur = []; h = 0
    for fig, r in rows:
        if h + r.height > maxh: flush()
        cur.append(r); h += r.height
    flush()
stack(rows1, 'sides-1x'); stack(rows2, 'sides-2x'); stack(strips, 'attack')
print('checks', len(checks))
