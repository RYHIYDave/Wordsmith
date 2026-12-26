#!/usr/bin/env python3
"""THE UNFINISHED, BEFORE AND AFTER (docs/audit/2026-12-24/unfinished/before_after.png): six moments of his fight, each before | after, three
times enlarged, and him alone from four sides beside the Stoker, both out of the game's own sheets.
   python3 tools/unfinished_page.py <out.png> <moment>...     a moment: name:before.png:x,y:after.png:x,y   (x, y: the piece's corner in the still)"""
import json, sys
from PIL import Image, ImageDraw, ImageFont
M, K, PW, PH, GAP = 'godot/assets/monsters/', 3, 300, 220, 14
BG = (24, 26, 48)
def one(name, side, lst, i=0, row=None):
    d = json.load(open(f'{M}{name}.json')); at = d['at']
    fr = next(at[k + 3] for k in range(0, len(at), 4) if at[k] == side and at[k + 1] == lst and at[k + 2] == i)
    n, x, y, w, h = d['frames'][fr][:5]; s = Image.open(f"{M}{d['sheets'][n]}").crop((x, y, x + w, y + h))
    if s.mode in ('L', 'P', 'I') or name.startswith('unfinished'):
        ink = Image.open(f'{M}{name}_ink.png').convert('RGBA'); r = row if row is not None else 0; g = s.convert('L'); o = Image.new('RGBA', g.size)
        o.putdata([ink.getpixel((v, r)) if v else (0, 0, 0, 0) for v in g.getdata()]); return o
    return s.convert('RGBA')
def index(name, want):
    L = json.load(open(f'{M}{name}_lists.json'))[name]['lists']; return next(k for k, q in enumerate(L) if q['name'] == want)
if __name__ == '__main__':
    out, moments = sys.argv[1], [m.split(':') for m in sys.argv[2:]]
    font = ImageFont.load_default(26); W = (PW * K * 2 + GAP) + 2 * GAP; rows = []
    for name, b, bp, a, ap in moments:
        r = Image.new('RGB', (PW * K * 2 + GAP, PH * K + 40), BG); ImageDraw.Draw(r).text((4, 4), f'{name}: before | after', font=font, fill=(230, 220, 200))
        for q, (f, p) in enumerate([(b, bp), (a, ap)]):
            x, y = map(int, p.split(',')); r.paste(Image.open(f).convert('RGB').crop((x, y, x + PW, y + PH)).resize((PW * K, PH * K), Image.NEAREST), (q * (PW * K + GAP), 40))
        rows.append(r)
    U, S = index('unfinished_fight', 'idleD'), index('stoker_anew', 'idle')
    for title, name, l, row, bg in [('him alone, four sides, in the sun', 'unfinished_fight', U, 1, (206, 176, 138)), ('and in the shade', 'unfinished_fight', U, 2, (58, 68, 104)), ('the Stoker, the same four sides, as large', 'stoker_anew', S, 0, (40, 34, 58))]:
        r = Image.new('RGB', (PW * K * 2 + GAP, 760), bg); ImageDraw.Draw(r).text((4, 4), title, font=font, fill=(255, 250, 230) if row != 1 else (40, 30, 60))
        for q, side in enumerate([0, 1, 3, 5]):
            p = one(name, side, l, 0, row); p = p.resize((p.width * 2, p.height * 2), Image.NEAREST); r.paste(p, ((2 * q + 1) * r.width // 8 - p.width // 2, 750 - p.height), p)
        rows.append(r)
    o = Image.new('RGB', (W, sum(r.height + GAP for r in rows) + GAP), BG); y = GAP
    for r in rows: o.paste(r, (GAP, y)); y += r.height + GAP
    o.save(out)
