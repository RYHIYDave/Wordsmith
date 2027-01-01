# Lays what tools/first/gladiator_crowd_sheet.ts painted:  python3 tools/first/gladiator_crowd_sheet.py <dir> <out, without its end>     a leaf each: <out>_1.jpg .., two or three dots to a dot, the weapons eight. Each picture is pushed up to the one before it as
# near as their shapes allow (not their boxes), so that twelve stand in a row; one whose weapon hangs far under the floor line stands a little higher.
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1:3]; S = json.load(open(f'{d}/sheet.json')); W, K, BG, AIR = 2000, 2, (62, 60, 72), 5
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
big = lambda i, k: i.resize((i.width * k, i.height * k), Image.NEAREST)
def cut(f, top=None):
    i = Image.open(f'{d}/{f}').convert('RGBA'); b = list(i.getbbox())
    if top is not None and b[1] < top:  # (a sword so high over him is left out whole, never cut through)
        a = np.array(i); m = a[:, :, 3] > 0; seen = np.zeros(m.shape, bool)
        for x0 in np.nonzero(m[top])[0]:
            if seen[top, x0]: continue
            bit, seen[top, x0] = [(top, x0)], True
            for y, x in bit:
                for yy, xx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                    if m[yy, xx] and not seen[yy, xx]: seen[yy, xx] = True; bit.append((yy, xx))
            if len(bit) < 1200:
                for y, x in bit: a[y, x] = 0
        i2 = a.copy(); i2[:top] = 0
        i = Image.fromarray(a if (a[top, :, 3] > 0).any() else i2); b = list(i.getbbox())
    return i.crop(b), b
def sides(a):  # the first and the last dot of each line, with air round it
    n = a.shape[0]; l = np.full(n, 10**6); r = np.full(n, -10**6)
    for y in range(n):
        w = np.nonzero(a[max(0, y - AIR):y + AIR + 1].any(axis=0))[0]
        if len(w): l[y], r[y] = w[0], w[-1]
    return l, r
def laid(row, K, over):
    pics, heads = [], []
    for g in row:
        heads.append((len(pics), g))
        for c in g['cells']:
            i, b = cut(c['file'], S['floor'] - over); up = max(0, b[3] - S['floor'] - 34); pics.append([i, b[1] - up, b[3] - up, c['hit'], 0])
    top = min(p[1] for p in pics); H = max(p[2] for p in pics) - top; edge = np.full(H, -10**6); x = 0
    for n, p in enumerate(pics):
        a = np.zeros((H, p[0].width), bool); y = p[1] - top; a[y:y + p[0].height] = np.array(p[0])[:, :, 3] > 0; l, r = sides(a)
        near = int(max(0 if n == 0 else pics[n - 1][4] + 34, np.max(edge - l) + AIR)) if n else 0
        if n and any(h[0] == n for h in heads): near += 14
        p[4] = near; edge = np.maximum(edge, np.where(r > -10**5, r + near, -10**6))
    wide = max(p[4] + p[0].width for p in pics); spare = (W - 40) / K - wide
    for n, p in enumerate(pics): p[4] += n * min(26, spare / max(1, len(pics) - 1))
    print([h[1]['title'][:24] for h in heads], 'dots', wide, 'of', (W - 40) // K, 'high', H)
    return pics, heads, top, H
WH = 384
for v, leaf in enumerate(S['leaves']):
    K = leaf['times']; ROWS = [laid(r, K, leaf.get('top') or 172) for r in leaf['rows']]; y = 46 + WH if v == 0 else 8
    im = Image.new('RGB', (W, y + sum(H * K + 54 for *_, H in ROWS)), BG); g = ImageDraw.Draw(im)
    if v == 0:
        g.text((20, 10), 'THE CROWD ARMS HIM', font=F(28), fill=(240, 238, 232)); g.text((400, 18), 'bare: no trails. The weapons and his own sword eight dots to a dot, he himself two. Where his sword is not seen, it is high over him', font=F(17), fill=(170, 168, 180))
        t, n, c, s = [big(cut(S['weapons'][k])[0], 8) for k in ('trident', 'net', 'chain', 'sword')]
        im.paste(t, (20, 56), t); im.paste(s, (900, 60), s); im.paste(c, (60, 46 + WH - 4 - c.height), c); im.paste(n, (W - 40 - n.width, 50 + (WH - n.height) // 2), n)
    for pics, heads, top, H in ROWS:
        for k, h in heads:
            x = 20 + pics[k][4] * K; said = '; '.join(h['said']); g.text((x, y + 4), h['title'], font=F(20), fill=(240, 238, 232))
            if said: g.text((x + g.textlength(h['title'], font=F(20)) + 14, y + 9), 'force card: ' + said, font=F(13), fill=(150, 220, 226) if 'FAIL' not in said else (240, 190, 120))
        for i, a, b, hit, x in pics:
            q = big(i, K); X = round(20 + x * K); im.paste(q, (X, y + 38 + (a - top) * K), q)
            if hit: g.rectangle((X + 6, y + 42 + H * K, X + q.width - 10, y + 45 + H * K), fill=(150, 220, 226))
        y += H * K + 54
    im.save(f'{out}_{v + 1}.jpg', quality=90); print(im.size)
