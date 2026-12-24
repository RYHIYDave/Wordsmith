# THE BRAWLER AS BAKED, put together from the files alone, as the game must: him, and a unique's wraps laid over him at the same foot.   python3 tools/brawler_moves_baked_look.py  -> docs/audit/2026-12-24/heroes6/brawler/baked.png
import json, os
import numpy as np
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = f'{ROOT}/godot/assets/heroes'; _f = {}; _s = {}
def picture(group, side, name, i, place=0):
    """(picture, where its corner is from his foot, picture dots)"""
    if group not in _f:
        d = json.load(open(f'{A}/{group}.json')); at = {}
        k = d['keys'][place]['at']; at.update({tuple(k[n:n + 3]): (d['sheets'][0], d['frames'][k[n + 3]][1:]) for n in range(0, len(k), 4)})
        for p in d['packs']: at.update({tuple(p['at'][n + 1:n + 4]): (p['sheet'], p['frames'][p['at'][n + 4]]) for n in range(0, len(p['at']), 5) if p['at'][n] == place})
        _f[group] = (d, at, np.array([[int(c[j:j + 2], 16) for j in (1, 3, 5, 7)] for c in d['inks']], np.uint8))
    d, at, inks = _f[group]; sheet, (x, y, w, h, p) = at[side, d['names'][name], i]
    if sheet not in _s: _s[sheet] = np.asarray(Image.open(f'{A}/{sheet}'))
    return Image.fromarray(inks[_s[sheet][y:y + h, x:x + w]], 'RGBA'), (round(-d['parts'][p]['ax'] * 2), round(-d['parts'][p]['ay'] * 2))
if __name__ == '__main__':
    rows = [('', [('stand', 0), ('run', 4), ('jab', 12), ('cross', 14), ('hook', 15), ('uppercut', 18), ('roundkick', 16), ('push', 17), ('spinkick', 15), ('roll', 3), ('big_on', 4), ('big_walk', 9), ('big_end', 14), ('kicks_on', 7), ('struck_f', 4), ('fall', 90)])] * 2
    wraps = ['', 'lastround', 'fourthglobe', 'winningstreak', 'tapedknuckles', 'butcherswraps', 'brassknuckles']; K = 2; W, H = 150, 150; o = Image.new('RGB', (W * 16 * K // 2, H * K * 3), (86, 92, 118)); d = ImageDraw.Draw(o)
    def put(cx, cy, side, name, i, wrap):
        c = Image.new('RGBA', (260, 240))
        for g in ['brawler_moves'] + ([f'brawler_moves-{wrap}'] if wrap else []): p, (x, y) = picture(g, side, name, i); c.alpha_composite(p, (130 + x, 160 + y))
        c = c.crop((130 - W // 2, 160 - 118, 130 + W // 2, 160 + 32)); o.paste(c, (cx, cy), c); d.text((cx + 4, cy + 2), f'{name} {i} {wrap}', fill=(236, 236, 246))
    for r, side in enumerate((7, 0)):
        for n, (m, i) in enumerate(rows[0][1]): put(n * W, r * H, side, m, i, '')
    for r, (m, i, side) in enumerate((('stand', 0, 0), ('cross', 14, 7), ('big_on', 4, 0), ('uppercut', 18, 2))):
        for n, w in enumerate(wraps): put((n + (r % 2) * 8) * W, (2 + r // 2) * H, side, m, i, w)
    o = o.crop((0, 0, W * 16, H * 4)); o.save(f'{ROOT}/docs/audit/2026-12-24/heroes6/brawler/baked.png', optimize=True); print(o.size)
