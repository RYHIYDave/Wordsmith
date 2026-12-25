#!/usr/bin/env python3
"""THE MENUS' OWN SHEET: assets/menus/kit.png and kit.json, what slate.gd draws with: the game's letters at 2 to 6 dots a font's dot, the
words' stones, the pack, the signs of the moves painted so far.   python3 tools/menus_anew/bake.py <raw pictures: tree.ts, slots.ts> <out dir>"""
import json, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from screens import satchel
out = sys.argv[1]
W0 = 1024
placed, x, y, rowh = [], 0, 0, 0
def put(im):
    global x, y, rowh
    if x + im.width + 2 > W0: x, y, rowh = 0, y + rowh + 2, 0
    p = (x, y); placed.append((im, p)); x += im.width + 2; rowh = max(rowh, im.height); return p
res = {'fonts': {}, 'pics': {}, 'alike': {k: str(v) for k, v in F['look_alikes'].items()}}
src = F['normal']
for n in (2, 3, 4, 5, 6):
    f = {'h': src['h'] * n, 'y': 0, 'glyphs': {}}
    for code, (gx, w, ink) in src['glyphs'].items():
        g, adv = glyph(chr(int(code)), n)
        if not ink: f['glyphs'][code] = [0, 0, w * n, 0]; continue
        im = Image.fromarray(np.dstack([np.full(g.shape, 255, 'uint8')] * 3 + [(g * 255).astype('uint8')]), 'RGBA')
        px, py = put(im); f['glyphs'][code] = [px, im.width, w * n, py]
    res['fonts'][str(n)] = f
def crop(im): return im
def pic(k, im): px, py = put(im); res['pics'][k] = [px, py, im.width, im.height]
for k in ('stone', 'meldstone'): pic(k + '2', it('st2_' + k)); pic(k + '15', it('st15_' + k)); pic(k + '6', it('st6_' + k))
pic('pack', satchel())
from screens import ground
def patch(rx, ry, seed):
    a = Cv(Image.new('RGB', (2 * rx + 8, 2 * ry + 40), '#ff00ff')); ground(a, rx + 4, ry + 4, rx, ry, seed)
    n = np.array(a.im); m = ~((n[..., 0] == 255) & (n[..., 1] == 0) & (n[..., 2] == 255)); m &= ~((n[..., 0] > 150) & (n[..., 1] < 20) & (n[..., 2] > 150))
    return Image.fromarray(np.dstack([n, (m * 255).astype('uint8')]), 'RGBA')
for k, g in (('ground', patch(138, 36, 1)), ('ground2', patch(186, 44, 3))): pic(k, g.crop(g.getbbox()))
for k in ('strike', 'whirl', 'lunge'):
    a = it('ab_' + k); pic('ab56:' + k, a.crop(a.getbbox())); a = it('ab40_' + k); pic('ab40:' + k, a.crop(a.getbbox()))
pic('flask', it('big_potion').crop(it('big_potion').getbbox()))
pic('flask40', it('potion40').crop(it('potion40').getbbox()))
sheet = Image.new('RGBA', (W0, y + rowh))
for im, p in placed: sheet.paste(im, p)
os.makedirs(out, exist_ok=True); sheet.save(out + '/kit.png', optimize=True); json.dump(res, open(out + '/kit.json', 'w'), separators=(',', ':'))
print('KIT', sheet.size, len(placed), 'pictures')
