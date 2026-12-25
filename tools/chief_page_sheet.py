#!/usr/bin/env python3
"""THE CHIEFTAIN'S PAGE BESIDE THE GAME: python3 tools/chief_page_sheet.py <before dir> <now dir> <out dir>
Each dir: the pictures of `--only=chiefanew --what=page` and its print-out, log.txt. Made: <out>/<moment>.png, the page | the game before | the game now, each 792 by 400 of the phone's own dots;
whole/, the phone's whole picture of each now; moments.png, all eight; moments_small_grey.png, that sheet four times smaller and grey; signs.jpg, every move at half its warning, the phone's whole picture; numbers.md, what differs, measured."""
import os, re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
before, now, out = sys.argv[1:4]; os.makedirs(out, exist_ok=True)
PAGE = Image.open('docs/audit/2026-12-23/chieftain-anew/his_fight_drawn.png').convert('RGB')
CW, CH, TOP, CAP = 792, 400, 34, 27
cell = lambda i: PAGE.crop(((i % 3) * (CW + 12), (i // 3) * (TOP + CH + CAP) + TOP, (i % 3) * (CW + 12) + CW, (i // 3) * (TOP + CH + CAP) + TOP + CH))
F = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), n)
# (the picture's name, its cell on the page, what it is; where he stands in that cell: his floor point, tools/chief_anew_fight_drawn.py)
M = [('1_swipe', 1, 'The swipe', (520, 290)), ('2_hill', 3, 'The hill: he draws himself in', (560, 300)), ('3_hill_rolls', 4, 'The hill rolls', (300, 326)), ('4_dazed', 5, 'Dazed', (240, 318)),
     ('5_uproot', 7, 'The uprooting', (440, 244)), ('6_meal', 10, 'The meal', (500, 262)), ('7_slam', 13, 'The somersault slam', (500, 300)), ('8_rush', 16, 'The rush', (400, 312))]
def where(d):
    r = {}
    for l in open(d + '/log.txt', errors='ignore'):
        m = re.match(r'CHIEFAT (\S+) he \(([-\d.]+), ([-\d.]+)\) his picture \(([-\d.]+), ([-\d.]+)\) scale \(([-\d.]+), ([-\d.]+)\) hero \(([-\d.]+), ([-\d.]+)\)', l)
        if m: v = list(map(float, m.groups()[1:])); r[m.group(1)] = {'he': v[0:2], 'pic': v[2:4], 'z': v[4], 'hero': v[6:8]}
    return r
W = {before: where(before), now: where(now)}
def shot(d, n): f = f'{d}/{n}.png'; return Image.open(f).convert('RGB') if os.path.exists(f) else None
def cut(d, n):
    i = shot(d, n)
    if i is None: return Image.new('RGB', (CW, CH), (40, 30, 50))
    q = W[d].get(n); x = q['he'][0] if q else i.width / 2; y = q['he'][1] if q else i.height * .6
    x0 = int(min(max(0, x - CW / 2), i.width - CW)); y0 = int(min(max(0, y - (330 if n[0] in '57' else 285)), i.height - CH)); return i.crop((x0, y0, x0 + CW, y0 + CH))
# --- the eight
L, G = 26, 6; rows = []
for n, c, t, _ in M:
    im = Image.new('RGB', (CW * 3 + G * 2, L + CH), (24, 20, 34)); d = ImageDraw.Draw(im)
    for k, (h, p) in enumerate((('THE PAGE', cell(c)), ('THE GAME BEFORE' + ('' if os.path.exists(f'{before}/{n}_him.png') else '   (he could no longer do it; out of the film of 24 December)'), cut(before, n)), ('THE GAME NOW', cut(now, n)))): im.paste(p, (k * (CW + G), L)); d.text((k * (CW + G) + 6, 3), f'{t}   {h}' if k == 0 else h, font=F(16), fill=(255, 214, 124))
    im.save(f'{out}/{n}.png', optimize=True); rows.append(im)
sheet = Image.new('RGB', (rows[0].width, sum(r.height + 4 for r in rows)), (24, 20, 34)); y = 0
for r in rows: sheet.paste(r, (0, y)); y += r.height + 4
os.makedirs(f'{out}/whole', exist_ok=True)
for n, *_ in M: shot(now, n).save(f'{out}/whole/{n}.jpg', quality=93)
sheet.save(f'{out}/moments.png', optimize=True); sheet.convert('L').resize((sheet.width // 4, sheet.height // 4), Image.BOX).save(f'{out}/moments_small_grey.png')
# --- the signs
S = [('sign_swipe', 'The swipe: his tree is back, its shade falls first; the grass bows as far as it reaches'), ('sign_slam', 'The slam: he is in the air; the turf heaves and tears where he will come down'), ('sign_rush', 'The rush: he gathers himself; the grass lies down before him'), ('sign_hill', 'The hill: he draws himself in; the grass lies down the way he will roll'), ('sign_fury', 'The fury: he roars; the grass lies down the way he will run'), ('sign_uproot', "The uprooting: the tree over his head; its shade falls over the place, twigs first")]
S = [s for s in S if shot(now, s[0])]
# (how much of what a blow strikes its sign covers, just before it: the dots of that place that are not as they were before he began; he, the hero and what stands there left out)
def covered(d, n):
    a, z = shot(d, 'late_' + n), shot(d, 'zero_' + n); L = open(d + '/log.txt', errors='ignore').read(); m = re.findall(r'CHIEFSTRUCK late_%s \[(.*)\]' % n, L)
    if a is None or z is None or not m: return None
    v = [tuple(map(float, q)) for q in re.findall(r'\(([-\d.]+), ([-\d.]+)\)', m[-1])]; A, Z = np.array(a).astype(int), np.array(z).astype(int); w0, w1 = W[d]['zero_' + n], W[d]['late_' + n]
    dx, dy = int(round(w1['hero'][0] - w0['hero'][0])), int(round(w1['hero'][1] - w0['hero'][1]))
    if w1['z'] != 1 or w0['z'] != 1: return None
    p = Image.new('L', a.size); ImageDraw.Draw(p).polygon(v, fill=255); p = np.array(p) > 0; Z = np.roll(Z, (dy, dx), (0, 1)); ch = np.abs(A - Z).sum(2) > 18
    out = np.zeros_like(p); hx, hy = w1['hero']; out[max(0, int(hy) - 80):int(hy) + 12, max(0, int(hx) - 40):int(hx) + 40] = True
    for k, sh in (('late_' + n, (0, 0)), ('zero_' + n, (dx, dy))):
        h = Image.open(f'{d}/{k}_him.png'); q = W[d][k]; x, y = int(q['pic'][0]) + sh[0], int(q['pic'][1]) + sh[1]; out[max(0, y):max(0, y + h.height), max(0, x):max(0, x + h.width)] = True
    p &= ~out; return 100 * ch[p].mean() if p.any() else None
if S:
    w, h = shot(now, S[0][0]).size; im = Image.new('RGB', (w * 2 + G, (h + L) * ((len(S) + 1) // 2)), (24, 20, 34)); d = ImageDraw.Draw(im)
    for i, (n, t) in enumerate(S): x, y = (i % 2) * (w + G), (i // 2) * (h + L); d.text((x + 6, y + 3), t, font=F(16), fill=(255, 214, 124)); im.paste(shot(now, n), (x, y + L)); shot(now, n).save(f'{out}/{n}.png', optimize=True)
    im.save(f'{out}/signs.jpg', quality=93)
# --- the numbers: he, cut out where he is on the picture; the floor round him (as far as 130 dots from him, not under him)
lum = lambda a: a[..., 0] * .3 + a[..., 1] * .59 + a[..., 2] * .11
def warm(p):
    p = p.astype(float) / 255; mx, mn = p.max(1), p.min(1); e = mx - mn + 1e-6; r, g, b = p.T
    h = np.where(mx == r, ((g - b) / e) % 6, np.where(mx == g, (b - r) / e + 2, (r - g) / e + 4)) * 60; on = (e / (mx + 1e-6) > .35) & (mx > .45)
    return [100 * (on & (h >= 30) & (h < 60)).mean(), 100 * (on & (h >= 15) & (h < 30)).mean(), 100 * (on & ((h < 15) | (h > 340))).mean()]
def look(a, mask):
    g = lum(a.astype(float)); H, Wd = g.shape; ys, xs = np.nonzero(mask); f = np.zeros_like(mask); f[max(0, ys.min() - 60):ys.max() + 60, max(0, xs.min() - 130):xs.max() + 130] = True; f &= ~mask; p = a[mask]
    return {'he': np.median(g[mask]), 'floor': np.median(g[f]), 'bright': np.percentile(g[mask], 90), 'warm': warm(p), 'tall': ys.max() - ys.min() + 1, 'mid': np.median(g), 'tenth': np.percentile(g, 90), 'dark': 100 * (g < 40).mean()}
def of_game(d, n):
    i = shot(d, n); q = W[d].get(n)
    if i is None or q is None or not os.path.exists(f'{d}/{n}_him.png'): return None
    a = np.array(i); h = Image.open(f'{d}/{n}_him.png').convert('RGBA'); h = h.resize((int(h.width * q['z']), int(h.height * q['z'])), 0); al = np.array(h)[..., 3] > 128; mask = np.zeros(a.shape[:2], bool); x0, y0 = int(round(q['pic'][0])), int(round(q['pic'][1]))
    for y in range(al.shape[0]):
        Y = y + y0
        if 0 <= Y < mask.shape[0]:
            s0, e0 = max(0, -x0), min(al.shape[1], mask.shape[1] - x0)
            if e0 > s0: mask[Y, x0 + s0:x0 + e0] = al[y, s0:e0]
    return look(a, mask) if mask.any() else None
def of_page(c, at):
    # (he is on it where it is not the empty meadow: any two cells differ but there)
    a = np.array(cell(c)).astype(int); e = np.median(np.stack([np.array(cell(k)).astype(int) for k in range(18)]), axis=0); mask = (np.abs(a - e).sum(2) > 60); yy, xx = np.indices(mask.shape); mask &= (np.abs(xx - at[0]) < 115) & (yy < at[1] + 20) & (yy > at[1] - 235)
    return look(a.astype(np.uint8), mask)
o = ['| moment | | he, middle lightness | floor round him | apart | his brightest tenth | gold, orange, red of him, % | he, dots high | the picture: middle, brightest tenth, darker than 40 |', '|---|---|---|---|---|---|---|---|---|']
for n, c, t, at in M:
    for w, v in (('page', of_page(c, at)), ('before', of_game(before, n)), ('now', of_game(now, n))):
        if v: o.append(f"| {t if w == 'page' else ''} | {w} | {v['he']:.0f} | {v['floor']:.0f} | {abs(v['he'] - v['floor']):.0f} | {v['bright']:.0f} | {', '.join('%.0f' % q for q in v['warm'])} | {v['tall']} | {v['mid']:.0f}, {v['tenth']:.0f}, {v['dark']:.0f}% |")
o += ['', '| just before the blow | how much of what it strikes its sign covers |', '|---|---|'] + [f'| {t} | {c:.0f}% |' for t, c in ((t, covered(now, n)) for n, t in (('slam', 'the slam'), ('rush', 'the rush'), ('hill', 'the hill'), ('fury', 'the fury'))) if c is not None]
open(f'{out}/numbers.md', 'w').write('\n'.join(o) + '\n'); print('\n'.join(o))
