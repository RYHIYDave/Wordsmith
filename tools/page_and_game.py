# THE PAGE BESIDE THE GAME, one row a move, the same moment, the same size: what the owner says yes to, what the game drew before, what it draws now.
#   python3 tools/page_and_game.py <pages: <hero>.png> <before: <hero>/..> <now: <hero>/..> <out.jpg> [heroes, commas; `hero:MOVE` that move alone]; <before> `-`: page and game only       (the game's pictures: godot/scripts/film_pages.gd)
import os, sys
from PIL import Image, ImageDraw, ImageFont
PAGES, WAS, NOW, OUT = sys.argv[1:5]; ONLY = dict((q + ':').split(':')[:2] for q in sys.argv[5].split(',')) if len(sys.argv) > 5 else None
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
# hero: (his page's pictures were measured on a copy so many times smaller, [(move, box there, how many times enlarged on the page, the game's picture)])
ROWS = {
    'mage': (1.782, [('TAP 1', (11, 86, 447, 350), 3, 'tap_012', 40), ('TAP 3', (899, 86, 1335, 350), 3, 'tap_036', 40), ('HOLD', (1010, 413, 1335, 659), 3, 'hold_016', 110), ('BIG MOVE', (11, 1384, 1335, 1955), 4, 'big0_080', 100)]),
    'ranger': (1.630, [('TAP 1', (7, 350, 489, 566), 3, 'tap_016', 60), ('HOLD', (986, 638, 1468, 880), 3, 'hold_028', 60), ('BIG MOVE', (7, 1448, 1464, 2128), 4, 'big_008', 90)]),
    'warrior': (2.344, [('TAP 1', (10, 60, 257, 200), 3, 'tap_010'), ('HOLD', (767, 60, 1014, 200), 3, 'hold_008'), ('BIG MOVE', (10, 1080, 1014, 1428), 4, 'big_006', -60)]),
    'brawler': (1.558, [('TAP 1', (15, 85, 387, 312), 3, 'tap_014'), ('TAP 3', (774, 85, 1145, 312), 3, 'tap_040'), ('HOLD', (15, 378, 387, 593), 3, 'hold_016'), ('BIG MOVE HELD', (774, 897, 1145, 1112), 3, 'big0_040'), ('LET GO', (15, 1148, 1524, 1856), 4, 'big_006')]),
    'tinkerer': (1.512, [('HOLD', (797, 373, 1567, 655), 3, 'hold_024', 60), ('BIG MOVE', (16, 1266, 1571, 1958), 4, 'big_028', 60)]),
    'demon': (1.848, [('TAP 1', (13, 71, 431, 351), 3, 'tap_058'), ('HOLD', (862, 406, 1280, 700), 3, 'hold_016'), ('BIG MOVE HELD', (862, 995, 1279, 1273), 3, 'big0_080', 60), ('LET GO', (13, 1304, 1286, 1868), 3, 'big_014', -60)]),
    'gladiator': (3.136, [('TAP 3', (511, 60, 761, 202), 3, 'tap_062'), ('HOLD', (6, 248, 256, 412), 3, 'hold_012'), ('BIG MOVE', (6, 780, 758, 1102), 4, 'big_016', 60)]),
    'necromancer': (3.136, [('TAP 1', (6, 50, 254, 202), 3, 'tap_010'), ('BIG MOVE', (6, 934, 758, 1251), 4, 'big_012', 60)]),
    'cannoneer': (3.0, [('TAP 1', (8, 44, 201, 154), 3, 'tap_012', 40), ('BIG MOVE', (8, 562, 792, 860), 4, 'big_020', 80)]),
    'assassin': (3.0, [('TAP 1', (13, 61, 266, 230), 3, 'tap_004'), ('HOLD', (403, 274, 786, 474), 3, 'hold_012', -80), ('BIG MOVE', (13, 924, 786, 1210), 4, 'big_006', 80)]),
    'spellslinger': (3.136, [('TAP 1', (2, 51, 254, 189), 3, 'tap_008', 30), ('HOLD', (258, 227, 510, 366), 3, 'hold_020', 30), ('BIG MOVE', (2, 717, 762, 1095), 4, 'big0_020')]),
    'cleric': (3.0, [('TAP 1', (13, 54, 269, 211), 3, 'tap_012'), ('HOLD', (531, 247, 786, 398), 3, 'hold_014', 30), ('LET GO', (13, 768, 786, 1028), 4, 'big_012', 90)]),
}
NAMES = {'spellslinger': 'GUNSLINGER'}
W = 620; cells = []; SHOWN = [d for d in (WAS, NOW) if d != '-']; TITLES = [t for t, d in (('THE GAME BEFORE', WAS), ('THE GAME NOW', NOW)) if d != '-']
def fit(im): return im.resize((W, round(im.height * W / im.width)), Image.LANCZOS if im.width > W else Image.NEAREST)
def game(d, h, name, dots, off=0):
    p = f'{d}_{h}/{h}_{name}.jpg'
    if not os.path.exists(p): return None
    im = Image.open(p); w, t = dots; x0 = max(0, min(im.width - w, 170 + off - int(w * 0.27))); y0 = max(0, min(im.height - t, 262 - int(t * 0.66))); return im.crop((x0, y0, x0 + min(w, im.width), y0 + min(t, im.height)))
for h, (z, rows) in ROWS.items():
    if ONLY and h not in ONLY: continue
    pg = Image.open(f'{PAGES}/{h}.png').convert('RGB')
    for move, box, k, name, *off in rows:
        if ONLY and ONLY[h] not in ('', move): continue
        a = pg.crop(tuple(round(v * z) for v in box)); dots = (min(700, round(a.width / k)), min(420, round(a.height / k))); cells.append((f'{NAMES.get(h, h.upper())}: {move}', fit(a), *[(lambda g: fit(g) if g else None)(game(d, h, name, dots, *off)) for d in SHOWN]))
H = sum(max(i.height for i in c[1:] if i) + 34 for c in cells) + 44; o = Image.new('RGB', ((1 + len(SHOWN)) * (W + 10) + 10, H), (24, 20, 36)); d = ImageDraw.Draw(o); y = 40
for i, t in enumerate(['HIS PAGE'] + TITLES): d.text((10 + i * (W + 10), 6), t, '#7af8f0', F(24))
for t, *pics in cells:
    d.text((10, y), t, '#ffffff', F(20)); y += 28
    for i, p in enumerate(pics):
        if p: o.paste(p, (10 + i * (W + 10), y))
    y += max(p.height for p in pics if p) + 6
o.crop((0, 0, o.width, y)).save(OUT, quality=88); print(OUT, o.size)
