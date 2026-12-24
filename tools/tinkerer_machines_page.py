# THE TINKERER'S MACHINES: the owner's page.   python3 tools/tinkerer_machines_page.py <raw pictures> <today's things> <dark floor.png> <x,y> <pale floor.png> <x,y> <out.jpg>
#   <raw pictures>: tools/tinkerer_machines_frames.ts; <today's things>: tools/tinkerer_moves_hers.ts; a floor: the phone's whole picture (633 x 292 dots), and where on it the room's middle lies
import sys
from tinkerer_machines_scene import *
from PIL import ImageFont
RAW, HERS_DIR, D0, DM, P0, PM, OUT = sys.argv[1:8]; mid = lambda v: tuple(int(k) for k in v.split(','))
def dots(p): i = Image.open(p).convert('RGB'); return i.resize((W, H), Image.NEAREST) if i.width != W else i
dark, pale, dm, pm = dots(D0), dots(P0), mid(DM), mid(PM)
GROUND, INK, RED, SOFT = (236, 235, 240), (24, 20, 40), (14, 126, 148), (92, 86, 112)
F = lambda n, b=False: ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/DejaVuSans{'-Bold' if b else ''}.ttf", n)
I = Image.new('RGB', (2400, 6000), GROUND); d = ImageDraw.Draw(I)
big = lambda im, k: im.resize((im.width * k, im.height * k), Image.NEAREST)
def crop(im, cx, cy, w, h):
    x, y = int(min(max(0, cx - w / 2), im.width - w)), int(min(max(0, cy - h / 2), im.height - h)); return im.crop((x, y, x + w, y + h))
def head(y, a, b=''): d.text((24, y), a, RED, F(38, True)); d.text((48 + d.textlength(a, F(38, True)), y + 8), b, INK, F(28))
def word(x, y, s): d.text((x, y), s, INK, F(26))
SHE = lambda im, x, y: (shade(im, (x + 2, y), 17, 7), put(im, img(f'{RAW}/she_26.png'), json.load(open(f'{RAW}/she.json'))['foot'], (x, y)))
fights = {n: Show(RAW, n, dark, dm) for n in ('roller', 'boxer', 'hound')}
def machine(im, n, f, x, y, w=24): g = fights[n]; shade(im, (x + 2, y), w, w * .4); put(im, img(f'{RAW}/{n}/g{f}.png'), g.t['foot'], (x, y))
# ---- the head: today, small; the three turrets beside her as large as on the phone
d.text((24, 20), "THE TINKERER'S MACHINES", INK, F(50, True)); word(24, 92, 'One workshop: blue shells, copper joints, one eye, one nut, legs of spring steel.')
T = pale.copy(); x, y = pm; q = json.load(open(f'{A}/heroes/golem_wheel.json'))['pics']['front:idle:0']; h = json.load(open(f'{HERS_DIR}/hers.json'))['turret_bombs_front']
shade(T, (x - 62, y), 22, 9); put(T, Image.open(f'{A}/heroes/golem_wheel-{q[6]}.png').convert('RGBA').crop((q[0], q[1], q[0] + q[2], q[1] + q[3])), (q[4], q[5]), (x - 62, y)); shade(T, (x + 46, y + 2), 16, 7); put(T, img(f'{HERS_DIR}/turret_bombs_front.png'), h[:2], (x + 46, y + 2)); SHE(T, x, y)
t = big(crop(T, x - 6, y - 34, 180, 96), 2); I.paste(t, (2376 - t.width, 24)); d.text((2376 - t.width - 118, 176), 'TODAY', SOFT, F(28, True))
yard = Show(RAW, 'roller', pale, pm, False, True); base = json.load(open(f'{RAW}/roller.json')); B = {k: v for k, v in base['turrets'].items()}
O = pale.copy(); SHE(O, x - 62, y)
for k, ox in (('bombs', -20), ('bolts', 18), ('flames', 56)): t0 = next(v for v in yard.all[0]['turrets'] if v['kind'] == k); shade(O, (x + ox, y), 16, 6.5); put(O, img(f"{RAW}/t_{t0['id']}.png"), base['foot'], (x + ox, y)); yard.arc(O, {**t0, 'at': [x + ox - pm[0], y - pm[1]]}, 1)
t = big(crop(O, x - 4, y - 34, 180, 96), 2); I.paste(t, (1310, 24)); d.text((1310 - 90, 176), 'NEW', RED, F(28, True))
# ---- the turrets, three times as large
Y = 250; head(Y, 'THE TURRETS', 'standing, and firing'); Y += 60; X = 24
for k, name, f, dx, dy in (('bombs', 'BOMBS: it squats on its springs.', 4, 17, -10), ('bolts', 'BOLTS: the mast whips.', 1, 18, -4), ('flames', 'FLAMES: it digs in and slides back.', 9, 17, 2)):
    c = B[k]; yard.only = k; s0 = yard.frame(0); a = crop(s0, yard.mid[0] + c[0] + 2, yard.mid[1] + c[1] - 20, 50, 64); shot = next(b['f'] for b in base['shots'] if b['by'] == k and (k != 'bolts' or b['f'] < 40)); g1 = Show(RAW, 'roller', dark, dm, False, True); g1.only = k; g1.t['shots'] = [b for b in base['shots'] if b['by'] == k and b['f'] == shot]; g1.warmed = []; s1 = g1.frame(shot + f)
    b = crop(s1, dm[0] + c[0] + dx, dm[1] + c[1] - 20 + dy * .4, 78, 64); I.paste(big(a, 6), (X, Y)); I.paste(big(b, 6), (X + 300, Y)); word(X, Y + 392, name); X += 768 + 24
Y += 392 + 60
# ---- the golems
for n, name, line, cap in (('roller', 'THE ROLLER', 'He rolls through them as a wheel, springs open, hits six times in a second, folds up and is gone.', 'The sixth punch.'), ('boxer', 'THE BOXER', 'He never stands still: a jab on a telescope, a spinning back-fist, an uppercut.', 'The uppercut: that one does not come down.'), ('hound', 'THE HOUND', 'He runs one down, takes him by the leg, swings round once and lets go.', 'Once round, and into the turrets.')):
    g = closer(fights[n], {'roller': 72, 'boxer': 92, 'hound': 52}[n], 2); f = g.t['still']; head(Y, name, line); Y += 58
    a = pale.copy(); hx = x - (2 if n == 'hound' else 26); SHE(a, x + (34 if n == 'hound' else 46), y - (20 if n == 'hound' else 0)); shade(a, (hx, y), *{'roller': (24, 10), 'boxer': (17, 7), 'hound': (34, 11)}[n]); put(a, img(f'{RAW}/rest_{n}.png'), base['foot'], (hx, y)); I.paste(big(crop(a, x + 2, y - 44, 138, 150), 4), (24, Y))
    s = g.frame(f); cx = dm[0] + {'roller': 6, 'boxer': 24, 'hound': -2}[n]; I.paste(big(crop(s, cx, dm[1] - {'roller': 42, 'boxer': 62, 'hound': 34}[n], 296, 150), 4), (588, Y)); one = crop(s, cx, 146, 296, 292); I.paste(big(one, 2), (1784, Y + 8)); word(24, Y + 606, 'Beside her.'); word(588, Y + 606, cap); word(1784, Y + 606, 'The same, as large as on the phone.'); Y += 652
    for i, k in enumerate(g.t['strip']):
        o = dark.copy(); sx, sy = dm; machine(o, n, k, sx, sy, 24 if n != 'boxer' else 17); bb = img(f'{RAW}/{n}/g{k}.png').getbbox(); mx = sx + (bb[0] + bb[2]) // 2 - g.t['foot'][0]; I.paste(big(o.crop((mx - 64, (t0 := min(sy - 98, sy + bb[1] - g.t['foot'][1] - 4)), mx + 64, t0 + 120)), 3), (24 + i * 396 - i * 1, Y))
    Y += 360 + 34
I = I.crop((0, 0, 2400, Y)); I.save(OUT, quality=88, optimize=True); print(I.size, os.path.getsize(OUT) // 1000, 'kB')
