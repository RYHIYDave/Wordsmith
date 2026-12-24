# THE NECROMANCER AS THE QUEEN: THE PAGE. python3 tools/heroes6_queen_page.py <scratch> <out.jpg>
#   <scratch>/necromancer_pick.png  his pick (docs/mockups/heroes6_art of design/heroes6-necromancer-scythe)
#   <scratch>/cuts/   her figures (tools/heroes6_queen_look.ts, CUTS=)       <scratch>/act/  her dead and the wheel (tools/heroes6_necromancer_actors.ts)
#   <scratch>/plates/ the floors, empty and with the Brawler and the Mage (godot --only=queenplate)
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
S, OUT = sys.argv[1:3]
W = 2400; PAPER, INK, SOFT, TEAL = (236, 234, 240), (28, 24, 40), (84, 80, 98), (12, 110, 130)
F = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
CUT = json.load(open(f'{S}/cuts/cuts.json')); ACT = json.load(open(f'{S}/act/actors.json'))
def her(n): return Image.open(f'{S}/cuts/{n}.png').convert('RGBA'), *CUT[n]
def act(n): a = ACT[n]; return Image.open(f'{S}/act/{n}.png').convert('RGBA'), a['ax'], a['ay']
def plate(f, who='empty'): i = Image.open(f'{S}/plates/f{f}_{who}.png').convert('RGB'); return i.resize((i.width // 2, i.height // 2), 0) if i.width > 2000 else i
def lay(bg, things, lights=()):
    """Figures on a floor, at the phone's own dots: the shade each throws (up and to the right, as the game's), the light of what burns, then they, the furthest first."""
    a = np.asarray(bg).astype(np.float32); h, w = a.shape[:2]; yy, xx = np.mgrid[:h, :w]; dark = np.zeros((h, w), bool)
    for (im, ax, ay), x, y, *o in things:
        if o and o[0].get('air'): continue
        t = Image.new('L', (w, h)); t.paste(im.split()[3].point(lambda v: 255 if v > 200 else 0), (round(x - ax), round(y - ay))); s = np.asarray(t) > 0
        u = (y - yy) / 0.24; sx = np.round(xx - u * 0.6).astype(int); sy = np.round(y - u).astype(int); ok = (u >= -14) & (sx >= 0) & (sx < w) & (sy >= 0) & (sy < h); q = np.zeros_like(s); q[ok] = s[sy[ok], sx[ok]]; dark |= q
    a[dark] = a[dark] * 0.55 + np.array([10, 7, 24]) * 0.45
    for x, y, r, k in lights:
        d = np.hypot((xx - x) / r, (yy - y) / r * 2); n = np.clip(np.floor((1.0 - d) * 5), 0, 5)[..., None] / 5 * k; a = a * (1 - 0.3 * n) + np.array([40, 190, 210]) * n * 0.7
    out = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert('RGBA')
    for (im, ax, ay), x, y, *o in sorted(things, key=lambda t: t[2] + (t[3].get('z', 0) if len(t) > 3 else 0)):
        t = Image.new('RGBA', out.size); t.paste(im, (round(x - ax), round(y - ay))); out.alpha_composite(t)
    return out.convert('RGB')
up = lambda im, k: im.resize((im.width * k, im.height * k), 0)
page = Image.new('RGB', (W, 6000), PAPER); d = ImageDraw.Draw(page); y = 18
def head(a, b=''):
    global y
    d.text((24, y), a, font=F(42), fill=TEAL); d.text((24 + d.textlength(a, font=F(42)) + 24, y + 10), b, font=F(29, False), fill=SOFT); y += 64
# --- (a) his pick and she
DK = (34, 32, 46); pick = Image.open(f'{S}/necromancer_pick.png').convert('RGB'); PH = 108
head('THE NECROMANCER, THE QUEEN', 'left your pick, right the new painting, the same size')
def pane(im, x, k=6, wide=96): page.paste(up(im, k), (x, y))
def picked(x0): p = pick.crop((x0, 96, x0 + 384, 480)).resize((96, 96), 0); o = Image.new('RGB', (96, PH), DK); o.paste(p, (0, PH - 96)); q = ImageDraw.Draw(o); q.rectangle((0, PH - 96, 34, PH - 90), fill=DK); return o
def shown(n, w, hgt, foot, bg=DK, cx=None):
    im, ax, ay = her(n); b = im.getbbox(); o = Image.new('RGBA', (w, hgt), bg + (255,)); t = Image.new('RGBA', (w, hgt)); t.paste(im, (w // 2 - (b[0] + b[2]) // 2 if cx is None else cx - ax, foot - ay)); o.alpha_composite(t); return o.convert('RGB')
for i, im in enumerate((picked(24), picked(408), shown('rest_front', 96, PH, PH - 7), shown('rest_backL', 96, PH, PH - 7))):
    pane(im, 24 + i * 590 + (6 if i > 1 else 0))
for i, t in enumerate(('your pick, front', 'your pick, behind', 'new, front', 'new, behind')): d.text((32 + i * 590 + (6 if i > 1 else 0), y + PH * 6 + 6), t, font=F(28), fill=INK)
y += PH * 6 + 58
# --- (b) eight sides
head('ALL EIGHT SIDES', 'one scythe, always in her right hand')
for i, s in enumerate(('front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side')): page.paste(up(shown(f'rest_{s}', 98, 138, 124), 3), (8 + i * 298, y))
y += 138 * 3 + 26
# --- (c) at one times, on three floors
head('ON THE PHONE, TRUE SIZE', 'the Brawler, she, the Mage, on a dark, a warm and a pale floor')
def hero(f, who):
    a, b = np.asarray(plate(f, who)).astype(int), np.asarray(plate(f)).astype(int); H, Wd = a.shape[:2]; cx, cy = Wd // 2, H // 2; m = np.abs(a - b).max(-1) > 7; k = np.zeros_like(m); k[cy - 84:cy + 26, cx - 46:cx + 46] = 1; m &= k
    im = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3)); return Image.merge('RGBA', (*plate(f, who).split(), im)), cx, FOOT
FOOT = 0
def at_one():
    global FOOT
    for i, (f, w) in enumerate(((2, 'floor 2'), (4, 'floor 4'), (18, 'floor 18'))):
        bg = plate(f); FOOT = json.load(open(f'{S}/plates/foot.json'))[str(f)]; cx = bg.width // 2; p = lay(bg, [(her('rest_front'), cx, FOOT)], [(cx + 12, FOOT, 44, 0.22)]).convert('RGBA')
        for who, dx in (('brawler', -96), ('mage', 92)): im, ax, ay = hero(f, who); p.alpha_composite(Image.new('RGBA', p.size)); t = Image.new('RGBA', p.size); t.paste(im, (dx, 0)); p.alpha_composite(t)
        c = p.convert('RGB').crop((cx - 389, FOOT - 210, cx + 389, FOOT + 110)); page.paste(c, (24 + i * 787, y)); d.text((32 + i * 787, y + 326), w, font=F(28), fill=INK)
at_one(); y += 384
# --- (d) what she does
head('WHAT SHE DOES', 'her moves as they are, held as a queen holds herself')
K = 4; w, h = 194, 146; BG = plate(4); fx = BG.width // 2; FY = json.load(open(f'{S}/plates/foot.json'))['4']
def scene(things, lights, dx=0, dy=0, k=K): ww, hh = w * K // k, h * K // k; b = BG.crop((fx - ww // 2 + dx, FY - hh * 3 // 4 + dy, fx - ww // 2 + dx + ww, FY - hh * 3 // 4 + dy + hh)); return up(lay(b, things, lights), k)
P = [
    ('She glides, upright, her gown drawn after her.', scene([(her('run_5_front'), 104, 116)], [(118, 116, 50, 0.3)])),
    ('The first reap.', scene([(her('tap1_8_front'), 80, 100)], [(112, 112, 60, 0.35)], 20)),
    ('She flings out her hand, and her dead charge.', scene([(her('hold_7_front_3_1.6'), 52, 106), (act('dead1'), 124, 92), (act('dead2'), 168, 112), (act('dead3'), 116, 134)], [(74, 106, 50, 0.35), (124, 92, 26, 0.2), (168, 112, 26, 0.2), (116, 134, 26, 0.2)], -30, 10)),
    ('The Harvest wound up, her dead on the blade.', scene([(her('big_3_0_side'), 90, 128)], [(90, 124, 80, 0.3)], 0, 14)),
    ('The wheel thrown.', scene([(her('big_go3_11_front'), 30, 112), (act('wheel'), 164, 152, {'z': 30})], [(166, 146, 80, 0.4)], 16, 4, 3)),
    ('Her fall: she sits down on nothing, as on a throne.', scene([(her('fall_27_front'), 92, 116)], [(104, 122, 44, 0.25)], -14)),
]
for i, (t, im) in enumerate(P):
    x, yy = 24 + (i % 3) * 787, y + (i // 3) * (h * K + 56); page.paste(im, (x, yy)); d.text((x + 6, yy + h * K + 8), t, font=F(25), fill=INK)
y += 2 * (h * K + 56) + 8
# --- her crown counts
page.crop((0, 0, W, y)).save(OUT, quality=93, subsampling=0); print(OUT, W, y)
