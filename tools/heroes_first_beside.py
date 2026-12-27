#!/usr/bin/env python3
"""THE HEROES DRAWN LARGE: now and new side by side, for a phone (2556 x 1179): the same spot of the same level, the same light, three dots of the phone to a dot of the game.
   python3 -I tools/heroes_first_beside.py <folder of film_heroes_first.gd --stills=1> <out.jpg> [run picture] [stand picture] [peak picture of now] [of new]
Of each: he stands, he runs, the last of his three blows goes through a crowd. NOW and NEW is all that is written."""
import sys, glob, os, json
from PIL import Image
D, out = sys.argv[1], sys.argv[2]
RUN = sys.argv[3] if len(sys.argv) > 3 else '05'
STAND = sys.argv[4] if len(sys.argv) > 4 else '00'
PEAK = {'now': sys.argv[5] if len(sys.argv) > 5 else '10', 'new': sys.argv[6] if len(sys.argv) > 6 else '10'}
W, H, K, HEAD, GAP = 2556, 1179, 3, 117, 6
o = Image.new('RGB', (W, H), (16, 13, 28))
FONT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/godot/assets/font/'
def word(t, k, col):
    # (the game's own letters, each of their dots k of the phone's)
    f = json.load(open(FONT + 'font.json')); g, sheet = f['normal']['glyphs'], Image.open(FONT + 'normal.png').convert('RGBA').getchannel('A')
    cut = [sheet.crop((g[str(ord(c))][0] * 2, 0, (g[str(ord(c))][0] + g[str(ord(c))][1]) * 2, 16)) for c in t]
    m = Image.new('L', (sum(c.width + 2 for c in cut) - 2, 16)); x = 0
    for c in cut: m.paste(c, (x, 0)); x += c.width + 2
    m = m.resize((m.width * k, m.height * k), 0); r = Image.new('RGBA', m.size, col + (0,)); r.putalpha(m)
    return r
half = (W - GAP) // 2
TOP, LOW = 453, 1179 - 117 - 453 - GAP
def cell(name, cx, cy, w, h):
    im = Image.open(sorted(glob.glob(f'{D}/{name}'))[0]).convert('RGB'); a, b = -(-w // K), -(-h // K)
    return im.crop((cx - a // 2, cy, cx - a // 2 + a, cy + b)).resize((a * K, b * K), 0).crop((0, 0, w, h))
for i, who in enumerate(('now', 'new')):
    x = i * (half + GAP); q = (half - GAP) // 2
    o.paste(cell(f'{who}_stand{STAND}.png', 633, 196, q, TOP), (x, HEAD))
    o.paste(cell(f'{who}_run{RUN}.png', 623, 196, half - GAP - q, TOP), (x + q + GAP, HEAD))
    o.paste(cell(f'{who}_peak_frontL_{PEAK[who]}_*.png', 588, 171, half, LOW), (x, HEAD + TOP + GAP))
    t = word(who.upper(), 6, (240, 232, 214) if who == 'now' else (122, 240, 240)); o.paste(t, (x + (half - t.width) // 2, (HEAD - t.height) // 2), t)
o.save(out, quality=94, subsampling=0); print(o.size, os.path.getsize(out) // 1024, 'KB')
