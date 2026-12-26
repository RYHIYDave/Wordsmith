# THE MIST WOLF'S FOG BESIDE ITS DRAWN PAGE (docs/audit/2026-12-23/wolf-fight/): five moments (check_wolf_anew.gd `--what=page --pose=walk,sign_snap,ring,howl,deep,glade`),
# each beside the page at one size; the fog of both dot for dot; the glade whole:  python3 tools/mist_wolf_fog_beside.py <dir of the game's pictures> <out dir>
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont
N, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
P1, P2 = (Image.open(f'docs/audit/2026-12-23/wolf-fight/{n}.png').convert('RGB') for n in ('fight_drawn', 'fight_drawn_2'))
FN = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n); BG = (24, 22, 34); INK = (240, 236, 248); W, H = 1266, 585
M = [('1_it_walks', P1, (8, 96, 798, 492), 'walk', 'IT WALKS'), ('2_the_snaps_sign', P1, (8, 566, 598, 962), 'sign_snap', "THE SNAP'S SIGN"), ('3_ring_of_eyes', P1, (805, 1036, 1595, 1432), 'ring', 'THE RING OF EYES'),
     ('4_the_howl', P1, (8, 1506, 798, 1902), 'howl', 'THE HOWL'), ('5_chest_high', P2, (8, 603, 798, 999), 'deep', 'THE FOG CHEST-HIGH')]
light = lambda im: np.asarray(im.convert('L')).astype(float)
def num(im): l = light(im); return 'lightness: middle %.0f, brightest tenth over %.0f' % (np.median(l), np.percentile(l, 90))
rows = []
for n, page, box, g, what in M:
    a = page.crop(box); a = a.resize((round(a.width * H / a.height), H), Image.Resampling.LANCZOS); b = Image.open(f'{N}/{g}.png').convert('RGB'); o = Image.new('RGB', (1167 + 20 + W, H + 40), BG); d = ImageDraw.Draw(o)
    o.paste(a, ((1167 - a.width) // 2, 40)); o.paste(b, (1187, 40))
    for x, t, im in ((0, f'{what}: THE PAGE', a), (1187, 'THE GAME', b)): d.text((x + 4, 8), t, font=FN(22), fill=INK); d.text((x + 470, 13), num(im), font=FN(15), fill=(170, 166, 190))
    o.save(f'{OUT}/{n}.jpg', quality=92); rows.append(o); print(f'{n:18s} page {num(a)} | game {num(b)}')
o = Image.new('RGB', (rows[0].width, sum(r.height + 8 for r in rows)), BG); y = 0
for r in rows: o.paste(r, (0, y)); y += r.height + 8
o.save(f'{OUT}/all_five.jpg', quality=88)
# (the page is shown at one and a half: so many of its dots, and so many of the game's, each three wide)
def dots(im, x, y, page): w, h = 380, 200; im = im.resize((round(im.width / 1.5), round(im.height / 1.5)), Image.Resampling.BOX) if page else im; return im.crop((x, y, x + w, y + h)).resize((w * 3, h * 3), 0)
o = Image.new('RGB', (2 * 1140 + 20, 2 * 640 + 8), BG); d = ImageDraw.Draw(o)
for j, (pg, box, px, g, gx, what) in enumerate(((P1, (805, 96, 1595, 492), (140, 62), 'lane', (640, 190), 'One stroke: a lane'), (P2, (8, 603, 798, 999), (130, 0), 'deep', (700, 80), 'Chest-high'))):
    for i, (im, at, t) in enumerate(((pg.crop(box), px, 'THE PAGE'), (Image.open(f'{N}/{g}.png').convert('RGB'), gx, 'THE GAME'))): d.text((i * 1160 + 4, j * 648 + 8), f'{what}, dot for dot: {t}', font=FN(22), fill=INK); o.paste(dots(im, *at, i == 0), (i * 1160, j * 648 + 40))
o.save(f'{OUT}/dot_for_dot.jpg', quality=92)
os.makedirs(f'{OUT}/whole', exist_ok=True)
for *_, g, _t in M: Image.open(f'{N}/{g}.png').convert('RGB').save(f'{OUT}/whole/{g}.png', optimize=True)
Image.open(f'{N}/glade.png').convert('RGB').save(f'{OUT}/6_the_whole_glade.png', optimize=True)
