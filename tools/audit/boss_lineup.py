#!/usr/bin/env python3
"""Art-monsters audit: every boss's standing front, side by side with the Brawler, on the game's floor, at the phone's size; and the
Warped Wordsmith's eight sides as the game reads them (a side with no picture for a frame reads picture 0: baked_figure.gd)."""
import json, sys
from PIL import Image, ImageDraw
G = 'godot/assets'; OUT = sys.argv[1]
FLOOR = (21, 18, 27, 255)
BOSSES = [('warden', 1), ('headsman', 2), ('chained', 3), ('amalgam', 4), ('fleshmancer', 5), ('unfinished2', 6), ('queen', 7),
          ('cantor', 8), ('stag', 9), ('warchief8', 9), ('mistwolf', 9), ('crier', 11), ('ratking', 12), ('scraper', 13), ('quill', 13),
          ('physician', 14), ('censor', 15), ('princess', 16), ('prince', 17), ('gqueen', 18), ('gking', 19), ('moth', 20), ('wsboss', 'final')]
def pic(fig, side, li, i):
    d = json.load(open(f'{G}/monsters/{fig}.json')); at = d['at']; idx = 0
    for k in range(0, len(at), 4):
        if at[k] == side and at[k + 1] == li and at[k + 2] == i: idx = at[k + 3]
    f = d['frames'][idx]; p = d['parts'][f[5]]
    im = Image.open(f"{G}/monsters/{d['sheets'][f[0]]}").convert('RGBA').crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
    return im, p['ax'] * 2, p['ay'] * 2, idx
hb = json.load(open(f'{G}/heroes/brawler.json')); f0 = hb['frames'][0]
HERO = Image.open(f"{G}/heroes/{hb['sheets'][0]}").convert('RGBA').crop((f0[1], f0[2], f0[1] + f0[3], f0[2] + f0[4]))
def row(cells, title, scale=1.0):
    up = max(c[2] for c in cells); dn = max(c[0].height - c[2] for c in cells)
    W = sum(c[0].width + 16 for c in cells) + 16; H = up + dn + 40
    can = Image.new('RGBA', (W, H), FLOOR); dr = ImageDraw.Draw(can); dr.text((4, 2), title, fill=(240, 230, 210, 255)); x = 8
    for im, ax, ay, lab in cells:
        can.alpha_composite(im, (x, 16 + up - int(ay))); dr.text((x, H - 12), lab, fill=(150, 200, 210, 255)); x += im.width + 16
    if scale != 1.0: can = can.resize((int(W * scale), int(H * scale)), Image.NEAREST)
    return can
rows = []
for fig, fl in BOSSES:
    im, ax, ay, _ = pic(fig, 0, 0, 0)
    rows.append((im, ax, ay, f'{fig} f{fl}'))
# two lines of bosses
half = len(rows) // 2 + 1
a = row([(HERO, 18, 60, 'Brawler')] + rows[:half], 'Bosses, standing front, phone size (1/2 scale)', 0.5)
b = row([(HERO, 18, 60, 'Brawler')] + rows[half:], '', 0.5)
can = Image.new('RGBA', (max(a.width, b.width), a.height + b.height), FLOOR); can.alpha_composite(a, (0, 0)); can.alpha_composite(b, (0, a.height))
can.convert('RGB').save(f'{OUT}/bosses-lineup.png', optimize=True)
EIGHT = ["front", "back", "toward", "frontL", "sideL", "backL", "away", "side"]
for li, name in ((0, 'idle'), (4, 'charge')):
    cells = []
    for s in [0, 2, 3, 4, 5, 6, 1, 7]:
        im, ax, ay, idx = pic('wsboss', s, li, 6 if li == 0 else 40)
        cells.append((im, ax, ay, f'{EIGHT[s]} -> picture {idx}'))
    row(cells, f"The Warped Wordsmith's {name} (frame {6 if li == 0 else 40}) from each of his 8 sides, as the game reads them").convert('RGB').save(f'{OUT}/wsboss-eight-sides-{name}.png', optimize=True)
