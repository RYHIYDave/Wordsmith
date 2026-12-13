#!/usr/bin/env python3
"""Audit (art-heroes): each hero's moves frame by frame, from the baked sheets, one strip per move (side 'toward', down-right),
every frame (or every k-th for long lists), anchored on his feet. python3 tools/audit/hero_strips.py <group> <out.png> [side]"""
import sys, os, json
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
import hero_frames as HF
NAMES = {0: 'stand', 2: 'run', 14: 'attack', 19: 'attack 2', 20: 'heavy', 39: 'leap/dodge', 40: 'roll', 41: 'hold', 42: 'hold start',
         43: 'release', 44: 'whirl', 45: 'land', 46: 'reel', 56: 'change', 57: 'fall', 129: 'move 129', 130: 'move 130', 131: 'move 131', 132: 'move 132'}
g, out = sys.argv[1], sys.argv[2]
sidename = sys.argv[3] if len(sys.argv) > 3 else 'toward'
d = json.load(open(os.path.join(HF.D, g + '.json')))
keys = d['keys']; key = None; ki = -1
for n, k in enumerate(keys):
    if k['place'] == 'dungeon' and (key is None or (key['vet'] and not k['vet'])): key, ki = k, n
side = HF.SIDES.index(sidename) if len(key['lens']) == 8 else 0
lists = [[None] * int(n) for n in key['lens'][side]]
at = key['at']
for i in range(0, len(at), 4):
    if at[i] == side: lists[at[i + 1]][at[i + 2]] = ('f', at[i + 3])
for pi, pk in enumerate(d.get('packs', [])):
    pat = pk['at']
    for n in range(0, len(pat), 5):
        if pat[n] == ki and pat[n + 1] == side: lists[pat[n + 2]][pat[n + 3]] = ('p', pi, pat[n + 4])
def pic(ref):
    if ref[0] == 'f':
        f = d['frames'][ref[1]]; p = d['parts'][f[5]]; im = HF.sheet(d['sheets'][f[0]]).crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
    else:
        pk = d['packs'][ref[1]]; f = pk['frames'][ref[2]]; p = d['parts'][f[4]]; im = HF.sheet(pk['sheet']).crop((f[0], f[1], f[0] + f[2], f[1] + f[3]))
    dd = p.get('density', 1)
    return im, p['ax'] * dd, p['ay'] * dd
want = [li for li in NAMES if li < len(lists) and lists[li]] if g.split('-')[0] != 'brawler' else [li for li in range(len(lists)) if lists[li] and (li in NAMES or 58 <= li <= 70)]
CW, CH, MAXF = int(os.environ.get("CW", 90)), int(os.environ.get("CH", 110)), int(os.environ.get("MAXF", 40))
rows = []
for li in want:
    refs = lists[li]; step = max(1, -(-len(refs) // MAXF))
    rows.append((li, refs[::step], step, len(refs)))
W = 150 + MAXF * CW
sheet = Image.new('RGBA', (W, len(rows) * CH), (30, 28, 56, 255))
dr = ImageDraw.Draw(sheet)
for r, (li, refs, step, n) in enumerate(rows):
    y0 = r * CH
    dr.text((4, y0 + 40), f'{NAMES.get(li, "list %d" % li)}', fill=(255, 255, 255, 255))
    dr.text((4, y0 + 56), f'{n} frames' + (f', every {step}' if step > 1 else ''), fill=(200, 200, 200, 255))
    for i, ref in enumerate(refs):
        if ref is None: continue
        im, ax, ay = pic(ref)
        x = 150 + i * CW + CW // 2 - int(ax); y = y0 + CH - 12 - int(ay)
        sheet.alpha_composite(im, (max(0, x), max(0, y)))
    dr.line([(150, y0 + CH - 12), (W, y0 + CH - 12)], fill=(80, 80, 120, 255))
K=int(os.environ.get('K',1))
if K>1: sheet=sheet.resize((sheet.width*K, sheet.height*K), Image.NEAREST)
sheet.save(out)
print(out, sheet.size)
