# THE PRINCESS: HER ENTRANCE, DRAWN, one page of eight pictures. Nothing of it is built. The panels, the lawn and the figures are tools/princess_fight_drawn.py's and .ts's.
#   npx tsx tools/princess_fight_drawn.ts <dir>/act;  python3 tools/princess_entrance_drawn.py <dir> <out dir>
import math, sys
sys.path.insert(0, 'tools')
import princess_fight_drawn as D
from princess_fight_drawn import Panel, FN, birds, LAMP, FAR
from PIL import Image, ImageDraw
OUT = sys.argv[2]
SEE = ['side', 'front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back']
def view(x, y, to): return SEE[round(math.degrees(math.atan2((to[1] - y) * 2, to[0] - x)) / 45) % 8]
# (where the eleven lie, from the middle, tiles of the picture near by; no two alike far off nor turned alike)
LIE = [(-196, -74, 'side'), (-70, -104, 'frontL'), (92, -98, 'sideL'), (214, -58, 'backL'), (-262, 6, 'back'), (268, 28, 'front'), (-190, 82, 'frontL'), (-62, 112, 'side'), (112, 104, 'backL'), (228, 100, 'sideL'), (-318, -52, 'toward')]
def bed(p, x, y, hero, up=(), big='heap0', small=False, hiss=False, her=None, only=None, k=1.0):
    """The eleven round the middle, from behind to before: asleep, or awake (`up`) with their necks on him; in the middle the largest heap, in its two halves, and she between them."""
    e = '_s' if small else ''; f = 0.67 if small else 1.0
    L = [(x + a * f * k, y + b * f * k, v, i) for i, (a, b, v) in enumerate(LIE)]; L.append((x, y, None, -1))
    for a, b, v, i in sorted(L, key=lambda q: q[1]):
        if i < 0:
            p.blob(a, b + 4, 70 * f); p.put(big + 'B' + e, a, b, sh=None)
            if her: p.put(her[0], a, b + her[1], sh=None, up=her[2])
            p.put(big + 'F' + e, a, b, sh=None); continue
        if only is not None and i not in only: continue
        p.blob(a, b, 24 * f); w = view(a, b, hero)
        p.put((f'hissing_{w}' if hiss else f'awake_{w}') + e if i in up else (f'dazed_{v}' if not small else f'asleep_{v}_s'), a, b, sh=None)
def size(w, h): D.W, D.H = w, h
ALL = range(11)
def pictures():
    size(1189, 470); MID1 = (30, -40)
    a = Panel(at=MID1, zoom='1', seed=1, amb=0.9, tint=(0.93, 0.98, 1.15)); a.light(560, 250, 330, 0.8); bed(a, 560, 250, (0, 0), small=True); a.hero(1914, 940, 372); a.feathers(560, 300, 10, 260, 60)
    b = Panel(at=(-240, -110), seed=2, amb=0.9, tint=(0.93, 0.98, 1.15)); b.light(560, 240, 460, 0.8); bed(b, 540, 230, (0, 0), k=1.35); b.hero(400, 772, 326, True); b.feathers(600, 300, 8, 300, 60)
    size(790, 470)
    HE = (690, 350)
    c = Panel(at=LAMP, seed=3, amb=0.88, tint=(0.92, 0.98, 1.18)); c.light(370, 250, 330, 0.8); bed(c, 350, 236, HE, up=(9, 8, 5, 3, 7)); c.hero(0, HE[0] + 6, HE[1] + 14, True)
    d = Panel(at=LAMP, seed=4, amb=0.84, tint=(0.9, 0.97, 1.2)); d.light(370, 250, 330, 0.8); bed(d, 350, 236, HE, up=ALL); d.hero(1914, HE[0] + 6, HE[1] + 14)
    e = Panel(at=LAMP, seed=5, amb=0.76, tint=(0.88, 0.96, 1.25)); e.light(350, 250, 300, 1.0); bed(e, 350, 250, HE, up=ALL, big='heap2', her=('lips', 6, 14)); e.hero(1914, HE[0] + 6, HE[1] + 14); e.feathers(350, 190, 26, 150, 80)
    f = Panel(at=LAMP, seed=6, amb=0.72, tint=(0.86, 0.95, 1.28)); f.light(350, 250, 300, 1.1); bed(f, 350, 250, HE, up=ALL, hiss=True, big='heap3', her=('lips', 6, 0), k=1.12); f.hero(1914, HE[0] + 30, HE[1] + 60)
    g = Panel(at=LAMP, seed=7, amb=0.72, tint=(0.86, 0.95, 1.28)); g.light(350, 260, 300, 1.0); g.put('lips', 372, 330, sh=None); g.hero(1914, 640, 420)
    for n, x, y, k in [('up1_sideL_b', 120, 130, 1), ('up2_side_b', 690, 110, 1), ('up1_frontL_b', 150, 420, 1), ('up2_toward_b', 410, 120, 1), ('up1_side_b', 560, 270, .8), ('up2_frontL_b', 60, 270, .8), ('up1_front_b', 740, 470, 1.1), ('up2_sideL_b', 330, 480, 1.1)]: g.put(n, x, y, sh=None, k=k)
    g.feathers(395, 240, 70, 420, 240, big=1.8)
    h = Panel(at=LAMP, seed=8); h.light(400, 280, 290, 0.75); birds(h, 'circB', 350, 270); h.put('still', 350, 278); birds(h, 'circF', 350, 270); h.hero(1914, 650, 400); h.feathers(400, 220, 34, 360, 180)
    return [[(a, 'Night on the lawn. White heaps, asleep. He comes to the edge of them.'), (b, 'The way goes through between them. The largest lies in the middle.')],
            [(c, 'A neck goes up. Then another. Then another.'), (d, 'All eleven, all on him. The largest heap does not stir.'), (e, 'Then it opens: wings upon wings, and someone in it.')],
            [(f, 'She stands up out of it, a finger on her lips. They hiss, all together.'), (g, 'And up they go: wings, the whole picture.'), (h, 'Her ring closes round her. The fight begins.')]]
def page():
    rows = pictures(); o = Image.new('RGB', (2400, 1700), (236, 235, 240)); d = ImageDraw.Draw(o); d.text((8, 8), 'THE PRINCESS: HER ENTRANCE, DRAWN', font=FN(28), fill=(28, 24, 40)); d.text((690, 17), 'About nine seconds, without a word. Nothing of this is built.', font=FN(18, False), fill=(90, 86, 104)); y = 50; no = 1
    for r in rows:
        x = 8
        for p, cap in r:
            im = p.done(); o.paste(im, (x, y)); d.text((x + 2, y + im.height + 4), str(no), font=FN(19), fill=(168, 28, 80)); d.text((x + 24, y + im.height + 6), cap, font=FN(17, False), fill=(28, 24, 40)); no += 1; x += im.width + 7
            if d.textlength(cap, font=FN(17, False)) + 24 > im.width: print('LONG', cap)
        y += im.height + 34
    o = o.crop((0, 0, 2400, y)); o.save(f'{OUT}/entrance_drawn.png', optimize=True); print(o.size)
page()
