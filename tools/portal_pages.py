#!/usr/bin/env python3
"""THE PORTAL'S PAGES out of the game's own pictures (godot/scripts/check_portal.gd): python3 tools/portal_pages.py <shots dir> <out dir>"""
import glob, os, re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
S, O = sys.argv[1:3]
PAPER, INK, GREY = (243, 238, 226), (30, 26, 46), (92, 88, 108)
B = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
N = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', n)
pic = lambda n: Image.open(f'{S}/{n}.png').convert('RGB')
def big(i, k): return i.resize((i.width * k, i.height * k), 0)
def page(w, h, title):
    p = Image.new('RGB', (w, h), PAPER); ImageDraw.Draw(p).text((24, 16), title, fill=INK, font=B(34)); return p
def word(p, x, y, t, f=None, c=INK): ImageDraw.Draw(p).text((x, y), t, fill=c, font=f or B(18))
def save(p, n): p.save(f'{O}/{n}', quality=93) if n.endswith('jpg') else p.save(f'{O}/{n}'); print(n, p.size)
# where the wheel is on the screen when he stands before it (check_portal.gd `before`): its middle
MX, MY = 633 + 60, 292 - 125
def cut(i, x0=-110, y0=-150, x1=110, y1=110): return i.crop((MX + x0, MY + y0, MX + x1, MY + y1))

def hall():
    a, b = pic('hall_rest'), pic('hall_lock'); p = page(a.width + 48, a.height * 2 + 190, 'THE PORTAL IN THE CASTLE HALL')
    p.paste(a, (24, 74)); word(p, 24, 80 + a.height, 'It waits.')
    y = 80 + a.height + 36; p.paste(b, (24, y)); word(p, 24, y + b.height + 6, 'It has chosen: the Hollow Wood.')
    save(p, 'hall.jpg')
def wheel():
    L = [('hall_rest', 'AT REST'), (turning(), 'TURNING'), ('hall_lock', 'LOCKED')]; k = 3; c = [big(cut(pic(n)), k) for n, _ in L]
    p = page(sum(i.width for i in c) + 24 * 4, c[0].height + 130, 'THE WHEEL'); x = 24
    for i, (_, t) in zip(c, L): p.paste(i, (x, 74)); word(p, x, 82 + i.height, t); x += i.width + 24
    save(p, 'wheel.jpg')
TOLD = os.path.join(S, 'log')
def times():
    return [(int(a), float(b), float(c)) for a, b, c in re.findall(r'PORTAL AT (\d+) ([\d.]+) ([-\d.]+)', open(TOLD).read())]
def near(t): return 'spin_%03d' % min(times(), key=lambda q: abs(q[1] - t))[0]
def turning(): return near(0.8)
def chooses():
    M = [(0.0, 'it waits'), (0.5, 'it runs'), (1.05, 'places fly past'), (1.68, 'clack'), (2.02, 'clack'), (2.5, 'as if it had stopped'), (2.72, 'CLUNK'), (3.25, 'the Hollow Wood')]
    c = [cut(pic(near(t)), -90, -132, 92, 108) for t, _ in M]; w, h = c[0].size
    p = page(w * 8 + 48 + 7 * 8, 90 + h + 40 + (h * 2 + 40) * 2, 'IT CHOOSES')
    for i, q in enumerate(c): p.paste(q, (24 + i * (w + 8), 74))
    word(p, 24, 80 + h, 'as large as on the phone; below, twice', N(16), GREY); W = (p.width - 48 - 24) // 4
    for i, (q, (t, s)) in enumerate(zip(c, M)): x = 24 + (i % 4) * (w * 2 + 16); y = 112 + h + (i // 4) * (h * 2 + 38); p.paste(big(q, 2), (x, y)); word(p, x, y + h * 2 + 6, '%.1f s   %s' % (t, s))
    save(p, 'it_chooses.jpg')
NAMES = {1: 'the prison', 2: "the headsman's yard", 3: "the Stoker's fire", 4: 'the bone chapel', 5: 'THE FLESHMANCER', 6: 'the quarry', 7: "the Queen's eyrie", 8: 'the canyon', 9: 'the Hollow Wood', 10: 'THE DROWNED EYE',
         11: 'the gate ward', 12: 'the undercity', 13: 'the millrace', 14: 'the house of quiet', 15: 'THE CENSOR', 16: 'the swan gardens', 17: 'the masque', 18: 'the glass gallery', 19: 'the keep', 20: 'THE MOTH'}
def every(L, title, name, k=2, cols=4):
    c = [big(pic('all_%d' % f).crop((500, 14, 800, 330)), k) for f in L]; w, h = c[0].size; rows = (len(L) + cols - 1) // cols
    p = page(w * cols + 24 * (cols + 1), (h + 44) * rows + 80, title)
    for i, (q, f) in enumerate(zip(c, L)): x, y = 24 + (i % cols) * (w + 24), 74 + (i // cols) * (h + 44); p.paste(q, (x, y)); word(p, x, y + h + 8, NAMES[f])
    save(p, name)
def places():
    every([f for f in range(1, 21) if f % 5], 'WHERE IT LEADS: SIXTEEN PLACES', 'all_places.jpg')
def great():
    every([5, 10, 15, 20], 'WHO LOOKS OUT OF A FIFTH', 'the_great_four.jpg', 3, 4)
def small():
    # (as large as on the phone, all twenty: is it one glance?)
    c = [pic('all_%d' % f).crop((602, 60, 780, 262)) for f in range(1, 21)]; w, h = c[0].size; p = page(w * 10 + 24 * 2 + 9 * 8, (h + 34) * 2 + 80, 'ALL TWENTY, AS LARGE AS ON THE PHONE')
    for i, q in enumerate(c): x, y = 24 + (i % 10) * (w + 8), 74 + (i // 10) * (h + 34); p.paste(q, (x, y)); word(p, x, y + h + 6, '%d %s' % (i + 1, NAMES[i + 1].lower()), N(13))
    save(p, 'all_small.jpg')
def fifth():
    a = pic('fifth'); b = big(cut(a, -120, -150, 120, 130), 3); p = page(a.width + 48, a.height + b.height + 150, 'EVERY FIFTH LEVEL'); p.paste(a, (24, 74)); y = 74 + a.height + 24
    p.paste(b, (24, y)); word(p, 24, y + b.height + 8, 'One of the black stones. All others go out; the Moth looks back.'); d = big(a.crop((570, 6, 570 + (a.width - b.width - 24) // 2, 6 + b.height // 2)), 2); p.paste(d, (48 + b.width, y)); save(p, 'the_fifth.jpg')
def inout():
    I = sorted(glob.glob(f'{S}/in_*.png')); n = len(I); inn = [I[max(0, int(n * f))] for f in (0.3, 0.55, 0.78)]; out = [f'{S}/out_%03d.png' % k for k in (4, 12, 42)]
    c = [big(Image.open(f).convert('RGB').crop((500, 20, 860, 400)), 2) for f in inn + out]; w, h = c[0].size; p = page(w * 3 + 96, (h + 50) * 2 + 80, 'IN, AND OUT AGAIN'); T = ['The light has him.', 'Drawn out long.', 'Almost gone.', 'It spits him out.', 'Heels over head.', 'His loot after him, and the wheel smokes.']
    for i, q in enumerate(c): x, y = 24 + (i % 3) * (w + 24), 74 + (i // 3) * (h + 50); p.paste(q, (x, y)); word(p, x, y + h + 8, T[i])
    save(p, 'in_and_out.jpg')
def towns():
    L = [('camp_come_in', 'THE CAMP IN THE CITY, as one comes in'), ('camp_open', 'before it'), ('rim_come_in', "THE SHAFT'S RIM, as one comes in"), ('rim_open', 'before it')]; c = [pic(n) for n, _ in L]; w, h = c[0].size
    p = page(w * 2 + 72, (h + 44) * 2 + 80, 'THE WHEEL IN THE OTHER TWO TOWNS')
    for i, (q, (_, t)) in enumerate(zip(c, L)): x, y = 24 + (i % 2) * (w + 24), 74 + (i // 2) * (h + 44); p.paste(q, (x, y)); word(p, x, y + h + 8, t)
    save(p, 'camp_and_rim.jpg')
def flat():
    # (the portal's own shape: WS_FLAT=1 npx tsx tools/portal_look.ts hall, laid beside the shots; his: he_dark and he_bright)
    a, b = np.array(pic('he_dark')).astype(int), np.array(pic('he_bright')).astype(int); f = np.array(Image.open(f'{S}/hall_flat.png').convert('RGB')); h, w = f.shape[:2]
    o = np.zeros(a.shape, np.uint8); o[...] = (206, 204, 214); x, y = MX + 4 - 260, MY + 95 - 270; d = np.abs(a - b).sum(-1) > 90
    for yy in range(h):
        for xx in range(w):
            Y, X = y + yy, x + xx
            if 0 <= Y < o.shape[0] and 0 <= X < o.shape[1]:
                q = f[yy, xx]
                if q[1] == 255: o[Y, X] = (250, 250, 252)
                elif q[0] == 0: o[Y, X] = (28, 24, 48)
    # (what is left of its hind parts behind the armourer's fire pan: splinters, not its shape)
    seen = np.zeros(o.shape[:2], bool); dark = o[..., 0] == 28
    for Y, X in zip(*np.nonzero(dark)):
        if seen[Y, X]: continue
        bit, seen[Y, X] = [(Y, X)], True
        for q in bit:
            for r in ((q[0] + 1, q[1]), (q[0] - 1, q[1]), (q[0], q[1] + 1), (q[0], q[1] - 1)):
                if 0 <= r[0] < o.shape[0] and 0 <= r[1] < o.shape[1] and dark[r] and not seen[r]: seen[r] = True; bit.append(r)
        if len(bit) < 400:
            for q in bit: o[q] = (206, 204, 214)
    o[d] = (28, 24, 48); Image.fromarray(o).save(f'{O}/flat.png'); print('flat.png')
for f in (sys.argv[3].split(',') if len(sys.argv) > 3 else ['hall', 'wheel', 'chooses', 'places', 'great', 'small', 'fifth', 'inout', 'towns', 'flat']): globals()[f]()
