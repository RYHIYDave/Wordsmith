# THE CANTOR: HIS FIGHT, DRAWN, as two pages and his moves as black shapes. Nothing of it is built.
#   godot ... --only=cantoranew --cantoranew=1 --what=hall --lay=floor8v3_n2 --shots=<dir>/hall;  npx tsx tools/cantor_fight_drawn.ts <dir>/act;  python3 tools/cantor_fight_drawn.py <dir> <out dir> [1,2,s]
import sys
from cantor_fight_drawn_kit import *
import cantor_fight_drawn_kit as kit
OUT = sys.argv[2]; WHICH = sys.argv[3].split(',') if len(sys.argv) > 3 else ['1', '2', 's']
# (places are said in the picture of the gorge whose middle stands at MID; OFF: how far the picture used lies from it)
FLOOR = [(0, 190), (250, 243), (318, 250), (345, 222), (420, 158), (500, 134), (640, 112), (780, 130), (900, 172), (975, 215), (985, 300), (1020, 335), (940, 392), (800, 438), (640, 446), (480, 428), (370, 378), (250, 362), (0, 360)]
def load(path, off):
    # (the phone's glass takes two dots for one of the game's: back to one)
    im = Image.open(path).convert('RGB'); im = im.resize((im.width // 2, im.height // 2), 0) if im.width > 2000 else im; g = np.asarray(im).astype(np.float32); m = Image.new('L', (g.shape[1], g.shape[0]), 0); ImageDraw.Draw(m).polygon([(x + off[0], y + off[1]) for x, y in FLOOR], fill=1); return g, np.asarray(m).astype(np.float32)
import os
OFF = (-40, 45); kit.HALL.append(load(f'{S}/hall/hall_0.png', OFF))
W, H = 790, 430
class Q(Panel):
    """A panel whose places are said in the gorge's own picture."""
    def __init__(p, k, at, dusk=0.0, seed=1, W=W, H=H): super().__init__(W, H, k, (at[0] + OFF[0], at[1] + OFF[1]), dusk, seed); p.x0 -= OFF[0]; p.y0 -= OFF[1]
def _w(name):
    f = getattr(Panel, name)
    def g(p, x, y, *a, **k): return f(p, x - p.x0, y - p.y0, *a, **k)
    return g
for n in ('arcs', 'dance', 'light', 'stone', 'spout', 'front', 'haze', 'drawn', 'rags', 'bones'): setattr(Q, n + '_', _w(n))
def put(p, n, x, y, **k): q = p.put(n, x - p.x0, y - p.y0, **k); return {a: (b[0] + p.x0, b[1] + p.y0) for a, b in q.items()}
def hero(p, i, x, y, up=0): p.hero(i, x - p.x0, y - p.y0, up)
Q.at = put; Q.he = hero
def singer(p, i, x, y, side='front', on=True, h=20): p.stone_(x, y + 6, 46, h, 40 + i); q = p.at(f"{'s' if on else 'q'}{i}_{side}", x, y - h + 1, order=y - p.y0 + 7, cast=False); (p.light_(q['top'][0], y + 4, 46, 0.5) if on and p.dusk else None); return q
def settled(p):
    """What his shout broke out of the wall lies there from then on."""
    for x, y, w, h, s in ((396, 292, 54, 40, 3), (452, 268, 38, 26, 5), (360, 262, 40, 30, 8)): p.stone_(x, y, w, h, s, 0.06)
# ---- the pattern the sand makes: a plate's, struck (Chladni's figures) ----
C = (650, 285)
def plate(p, kind=0):
    X, Y = (p.xx + p.x0 - C[0]) / 372, (p.yy + p.y0 - C[1]) / 186; n, m = ((2, 3), (1, 3))[kind]
    def f(X, Y): x, y = (X + Y) * 0.92, (Y - X) * 0.92; c = lambda k, q: np.cos(k * math.pi * q); return c(n, x) * c(m, y) + c(m, x) * c(n, y) - 0.12
    v = f(X, Y); e = 1e-2; gx, gy = (f(X + e, Y) - v) / e, (f(X, Y + e) - v) / e
    return v, np.abs(v) / np.maximum(np.hypot(gx / 372, gy / 186 * 0.62), 6e-3)
def ridges(p, high=6.5, wide=6.5, kind=0): v, d = plate(p, kind); p.heap(high * np.clip(1.25 - d / wide, 0, 1) ** 0.8 * (0.75 + 0.5 * fbm(p.xx / 9, p.yy / 6, 8))); return v, d
def bare(p, gap=62, seed=3, keep=()):
    """Where the ground lies bare: the middles of the plate's fields, as places, the farthest from any ridge first."""
    v, d = plate(p); d = np.where(p.floor > 0, d, 0); fl = np.asarray(Image.fromarray((p.floor * 255).astype(np.uint8)).resize((p.w, p.h))); out = []; d = d.copy()
    for x, y, r in keep: d[np.hypot(p.xx + p.x0 - x, (p.yy + p.y0 - y) * 2) < r] = 0
    for _ in range(40):
        i = np.unravel_index(np.argmax(d), d.shape)
        if d[i] < 9: break
        x, y = i[1] + p.x0, i[0] + p.y0; out.append((x, y, float(d[i]))); d[np.hypot(p.xx + p.x0 - x, (p.yy + p.y0 - y) * 1.7) < gap] = 0
    return out
def toll():
    a = Q(1.5, (590, 236), seed=1); a.dance_(466, 334, 52, 2); a.at('toll1L', 712, 344, up=36); a.he(2331, 468, 336)
    b = Q(1.5, (590, 236), seed=2); q = b.at('toll2L', 640, 344); L = q['bell']; b.arcs_(L[0], 336, (56, 74, 92, 110), -180, 180, 4, 6, falls=0.5); b.sweep(338 - b.y0, (640 - b.x0, 250 - b.y0), 100, 176, -36, -212, 3); b.front_(L[0], 332, 46, 0, 360, 58, 0.9, 4, near=0.24); b.he(1134, 580, 374)
    c = Q(1.5, (590, 236), seed=3); c.arcs_(330, 214, (60, 82, 104, 126, 148), 0, 66, 5, 7, falls=-0.6); c.at('toll3L', 652, 344); c.spout_(462, 341, 104, 34, 5, 1.0, 10); c.he(1143, 578, 372)
    return ('1', 'THE TOLL', 'His everyday blow. He throws the great bell over his head and flies after it. A beat later the canyon tolls it back.', 'The echo strikes where the bell fell, not where you are. Go in past the bell, not away from it.', 'middling. The strike and its echo are there; new are the great bell, the leap and the sand that hops.',
            [(a, 'Off his feet. Where the sand hops, the bell comes down.'), (b, 'Bong. The rock jumps. The hero goes past it.'), (c, 'The echo strikes the empty spot. He still hauls at the bell.')])
def sand():
    a = Q(2, (600, 262), seed=4); a.arcs_(640, 340, (34, 52, 72, 94, 118, 144, 172), -180, 180, 4.5, 6, falls=0.4); a.at('sand2', 640, 338); a.haze_(640, 342, 70, 16, 3, 0.5, order=330 - a.y0); a.he(2331, 500, 344)
    b = Q(1, (650, 276), seed=5); ridges(b); [b.dance_(x, y, min(30, 12 + r * 0.7), i) for i, (x, y, r) in enumerate(bare(b))]; b.at('sand3', 650, 285); b.he(1278, 548, 352)
    c = Q(1, (650, 276), seed=5); v, dd = ridges(c, 8, 7); R = random.Random(5); spots = bare(c, 40, keep=((486, 330, 46), (650, 290, 56)))
    # (each bare field boils up whole, low: over it one still sees which ground is quiet)
    for i, (x, y, r) in enumerate(spots):
        X, Y = x - c.x0 + R.uniform(-5, 5), y - c.y0 + R.uniform(-3, 3); lo = 0.5 if abs(x - 486) < 60 and 330 < y < 400 else 1.0; w = min(27, 9 + r * 0.62); t = lo * R.choice([34, 46, 62]); q = R.uniform(-0.35, 0.35) * w; c._throw([(X + q, Y, t, w * 0.62, q / w * 0.5), (X - w * 0.6, Y + 1, t * 0.4, w * 0.6, -0.3), (X + w * 0.6, Y - 1, t * R.uniform(0.3, 0.55), w * 0.6, 0.3)], Y, i, 1.0); [c.chip(X + R.uniform(-w, w), Y - lo * R.uniform(20, 62), R.uniform(1.5, 4), Y + 1, R) for _ in range(4)]
    c.at('sand3', 650, 285); c.he(2331, 486, 330)
    return ('2', 'THE SAND SINGS', 'Nobody else does this. He plants the bell, sings into the rock, and the whole gorge becomes one great drawing.', 'Run onto a ridge and stand still. Where the sand lies thick the ground is quiet; where it is bare it bursts.', 'large. The pattern in the sand, the bursts, and a new pattern for each note.',
            [(a, 'Both arms up. The sand begins to walk.'), (b, 'It runs together into ridges. Two breaths to reach one.'), (c, 'All the bare ground bursts. The ridges stay till his next note.')])
def shout():
    a = Q(1.5, (520, 252), seed=6); a.arcs_(585, 322, (60, 78, 96, 114, 132, 150, 168, 186), 158, 202, 2.6, 5); a.dance_(430, 318, 60, 4, k=0.8); a.at('shout1L', 612, 330); a.drawn_(596, 318, 44, 230, 2); a.he(2331, 440, 326)
    b = Q(1.5, (520, 252), seed=7); b.arcs_(590, 322, (70, 96, 122, 148, 174, 200), 152, 204, 7, 8, falls=-0.3); b.at('shout2L', 625, 330); b.front_(590, 322, 236, 150, 200, 78, 1.0, 7)
    R = random.Random(4)
    for i in range(13): x, y = 318 + R.uniform(-34, 70), 176 + R.uniform(-50, 70); b.stone_(x, 262 + R.uniform(0, 34), R.uniform(14, 36), R.uniform(12, 28), i, up=max(0, 270 - y), small=True)
    b.haze_(312, 190, 60, 62, 5, 0.9); b.he(1278, 520, 384)
    c = Q(1.5, (520, 252), seed=8); settled(c); c.arcs_(322, 262, (120, 146, 172, 198, 222), -14, 34, 7, 8, falls=-0.4); c.at('shout4L', 640, 330); c.front_(322, 262, 250, 2, 26, 60, 0.9, 11); c.bones_(668, 200, 5, 30, 3); c.he(1143, 548, 366)
    return ('3', 'THE SHOUT', 'All nine pipes at once, and a wall of sand runs out of his mouth. It strikes the canyon, breaks stones out of it, and comes back.', 'Stand with the wall close behind you, then slip aside. It comes back into his own face.', 'middling. The shout and its return are there; new are that it can hit him, and stones that stay.',
            [(a, 'He leans back and breathes in. The sand creeps toward him.'), (b, 'Out it goes. It takes a piece of the wall down.'), (c, 'Back in his own face. The stones lie there from now on.')])
D = 0.86
def choir():
    P4 = [(378, 252), (482, 182), (628, 158), (752, 172)]; order = [3, 2, 1, 0]
    a = Q(1, (610, 262), D, 9); settled(a) if False else None
    for (x, y), i in zip(P4, order): singer(a, i, x, y, 'front' if x < 600 else 'frontL')
    a.light_(610, 316, 190, 0.8); a.breath(a.at('choir1L', 610, 322)); a.he(2331, 478, 356)
    b = Q(1.5, (520, 222), D, 10); q = singer(b, 3, *P4[0]); singer(b, 2, *P4[1]); v = math.atan2(356 - 256, 575 - 378); n = 7; b.light_(655, 316, 150, 0.8)
    b.arcs_(378, 256, (44, 68, 92, 116, 140), 6, 50, 8, 9, rag=0.7); b.light_(440, 292, 120, 0.7); b.front_(378, 256, 166, 6, 50, 58, 1.0, 13); b.breath(b.at('choir2', 672, 322)); b.he(1134, 584, 354)
    c = Q(2, (470, 262), D, 11); c.stone_(P4[0][0], P4[0][1] + 6, 46, 20, 43); c.at('sfall', 366, 262); c.light_(590, 322, 120, 0.7); c.breath(c.at('choir3', 590, 334), (0, 1), up=28); c.he(1098, 446, 300)
    return ('4', 'THE CHOIR', 'Four singers climb onto the stones, low voice to high. He leads them: whoever his hand points at rolls a ridge of sand across the gorge.', 'Watch his hand, not the singers. And every singer you strike down darkens two of his pipes.', 'middling. Singers come at half his life today; new are their look, the pointing hand and the rolling ridge.',
            [(a, 'Tall pipe, deep voice. Each keeps two of his pipes alight.'), (b, 'He points: this one. Its note comes rolling.'), (c, 'One down. Two pipes on his back go dark, and stay dark.')])
def chord():
    a = Q(1, (620, 262), D, 12); settled(a); a.light_(650, 318, 260, 1.0); a.drawn_(640, 318, 56, 400, 5, twigs=26); a.at('chord1L', 650, 330); a.he(1278, 500, 340); a.haze_(640, 334, 60, 12, 2, 0.5, order=326 - a.y0)
    b = Q(1, (640, 236), D, 13); settled(b); b.at('sfall', 352, 300) if False else None; x, y = 650, 296; b.light_(x, y, 330, 1.25)
    # (seven of the nine sound, each a roll of its own: deep ones wide apart, high ones close; two are silent, and there the sand lies still)
    for i in range(7):
        m = -128 + i * 38 + 19 + 2; gap = 40 - 3.6 * i; b.arcs_(x, y, [54 + gap * j for j in range(int(270 / gap))], m - 16, m + 16, 6.5, 4 + gap * 0.16, rag=0.6)
        b.front_(x, y, 232 + 16 * (i % 2), m - 14, m + 14, 62 + 6 * (i % 3), 1.0, 30 + i, n=5)
    b.breath(b.at('chord2', x, y), (0, 1), up=34); b.he(2331, 500, 308)
    c = Q(2, (592, 268), D * 0.94, 14); c.light_(630, 326, 90, 0.35); c.at('chord3L', 640, 340); c.haze_(560, 300, 30, 16, 6, 0.75, order=341 - c.y0); c.haze_(690, 342, 60, 9, 8, 0.6, order=342 - c.y0); c.he(1341, 552, 366)
    return ('5', 'THE CHORD', 'His greatest. The pipes rise out of his back twice as high, he draws in half the gorge, and everything sounds at once.', 'It has a hole for every voice you silenced. If they all still sing, get behind a stone he shouted down.', 'large. Rising pipes, the pull, the great wave with its gaps. The singers and the stones decide it.',
            [(a, 'He breathes in. Dust, brush and hero are dragged toward him.'), (b, 'Seven notes sound. Where the two are missing, the sand lies still.'), (c, 'Empty. He hangs on his staff and coughs sand. Now!')])
def end():
    a = Q(1.5, (600, 236), 0.8, 15); a.light_(640, 330, 230, 1.2); q = a.at('end1', 640, 342); a.bones_(596, 150, 22, 82, 4); [a.spout_(q[k][0], q[k][1] + 4, 24, 7, i + 3, 1.0, 1) for i, k in enumerate(('p3', 'p5'))]; a.arcs_(640, 338, (70, 96, 122, 150, 180), -180, 180, 4, 6); a.he(2331, 470, 350)
    b = Q(1.5, (600, 236), 0.6, 16); b.light_(640, 330, 250, 1.5); b.arcs_(640, 338, (60, 84, 108, 134, 162, 192), -180, 180, 7, 8); b.at('end2', 640, 340); b.bones_(630, 210, 26, 130, 9); b.rags_(650, 250, 40, 120, [(122, 74, 168), (83, 47, 134), (168, 120, 196), (220, 42, 118)], 5); b.front_(640, 338, 78, 0, 360, 30, 0.9, 21); b.he(1386, 452, 356)
    c = Q(2, (612, 306), 0.12, 17); q = c.at('end3', 600, 330); B0 = q['bell']; c.arcs_(B0[0], B0[1] + 8, (26, 44, 64, 88, 116), -180, 180, 3.4, 5, falls=0.8); c.bones_(610, 330, 15, 130, 6, True); c.he(0, 496, 366)
    for x, y, s in ((560, 330, 1), (640, 372, 2), (700, 312, 5)): c.haze_(x, y, 34, 6, s, 0.45, order=1, tones=(1, 2, 3, 3, 4))
    return ('', 'HIS END', 'He holds his last note too long.', None, 'small. It is there and stays as it was passed; the great bell and the light that comes back are new.',
            [(a, 'The pipes burst, one after another, from the outside in.'), (b, 'His own voice tears the robe off him, and him with it.'), (c, 'The dust settles, the sun comes back. The bell tolls once more.')])
def strip():
    p = Q(2, (640, 262), 0.0, 20, 2384, 560)
    for x in (640,): pass
    p.at('today', 270 if False else 160, 350); p.he(2331, 262, 352); p.at('new', 470, 352); p.at('newwalkL', 700, 372); p.at('newsing', 985, 380) if False else p.at('chord2', 925, 372)
    return p.done()
INK, GREY = (28, 24, 40), (90, 86, 104)
def bar(d, y, a, b): d.rectangle([0, y, 2400, y + 33], fill=INK); d.text((8, y + 5), a, font=FN(20), fill=(255, 208, 110)); d.text((8 + d.textlength(a, font=FN(20)) + 26, y + 7), b, font=FN(17, False), fill=(236, 232, 240)); return y + 37
def row(o, d, y, r):
    no, nm, what, trick, cost, ps = r; t = (no + '  ' if no else '') + nm; d.text((8, y + 2), t, font=FN(22), fill=(168, 28, 80)); x = 8 + d.textlength(t, font=FN(22)) + 18; d.text((x, y + 6), what, font=FN(17), fill=INK); assert x + d.textlength(what, font=FN(17)) < 2396, nm; y += 31; x = 8
    if trick: d.text((x, y), 'What you work out:', font=FN(16), fill=(14, 104, 120)); x += d.textlength('What you work out:', font=FN(16)) + 7; d.text((x, y), trick, font=FN(16, False), fill=INK); x += d.textlength(trick, font=FN(16, False)) + 34
    d.text((x, y), 'To build:', font=FN(16), fill=(110, 100, 120)); x += d.textlength('To build:', font=FN(16)) + 7; d.text((x, y), cost, font=FN(16, False), fill=GREY); assert x + d.textlength(cost, font=FN(16, False)) < 2396, (nm, x + d.textlength(cost, font=FN(16, False))); y += 24
    for i, (p, cap) in enumerate(ps): X = 8 + i * (W + 7); o.paste(p.done(), (X, y)); d.text((X + 2, y + H + 3), cap, font=FN(17, False), fill=INK); (print('LONG', cap) if len(cap.split()) > 12 else None)
    return y + H + 32
def page(no):
    o = Image.new('RGB', (2400, 3000), (236, 235, 240)); d = ImageDraw.Draw(o); d.text((8, 8), 'THE CANTOR: HIS FIGHT, DRAWN', font=FN(28), fill=INK); d.text((560, 17), f'The choirmaster of the gorge. Everything he does comes back off its walls. Nothing of this is built.  {no} of 2.', font=FN(18, False), fill=GREY); y = 50
    if no == 1:
        o.paste(strip(), (8, y)); y += 560; n = lambda x, a, b: (d.text((x, y + 4), a, font=FN(18), fill=(168, 28, 80)), d.text((x + d.textlength(a, font=FN(18)) + 10, y + 5), b, font=FN(17, False), fill=INK))
        n(210, 'TODAY', 'in the game'); n(720, 'NEW', 'a bell as big as a man\'s chest'); n(1290, 'NEW', 'on the march'); n(1690, 'NEW', 'when he sings with all he has, the organ rises'); y += 34
        y = bar(d, y, 'DAY', 'One rule for all he does: where the sand hops, it will strike. Where it lies still, you are safe.')
        for r in (toll(), sand(), shout()): y = row(o, d, y, r)
    else:
        y = bar(d, y, 'THE SUN GOES', 'From half his life. His singing has hung so much dust over the gorge that the day is gone. His pipes are the lamp now.')
        for r in (choir(), chord()): y = row(o, d, y, r)
        y = bar(d, y, 'THE LAST NOTE', 'And after it, for the first time, silence.'); y = row(o, d, y, end())
    o = o.crop((0, 0, 2400, y)); o.save(f"{OUT}/fight_drawn{'' if no == 1 else '_2'}.png", optimize=True); print('page', no, o.size)
def shapes():
    N = [('today', 'today', ()), ('new', 'new', ()), ('1 the toll', 'toll1L', ()), ('1 it lands', 'toll2L', ()), ('2 the sand sings', 'sand2', ()), ('3 the shout: breath', 'shout1L', ()), ('3 the shout', 'shout2L', ()), ('4 the choir', 'choir2', ()), ('5 the chord', 'chord2', ()), ('5 empty', 'chord3L', ()), ('the end', 'end2', ())]
    cw, ch = 300, 300; o = Image.new('RGB', (2400, 44 + 2 * (ch + 8) + 200), (236, 235, 240)); d = ImageDraw.Draw(o); d.text((8, 8), 'THE CANTOR, AS BLACK SHAPES', font=FN(24), fill=INK); d.text((470, 14), 'The lower row: about as small as the phone shows him; the hero first.', font=FN(17, False), fill=GREY)
    def blk(n): im = Image.open(f'{S}/act/{n}.png').convert('RGBA'); return im.split()[3].point(lambda v: 255 if v > 90 else 0)
    hf = HJ['frames'][2331]; hm = HS[hf[0]].crop((hf[1], hf[2], hf[1] + hf[3], hf[2] + hf[4])).split()[3].point(lambda v: 255 if v > 90 else 0); hm = hm.resize((round(hm.width * 0.62), round(hm.height * 0.62)), 0); o.paste((14, 11, 20), (20, o.height - 14 - hm.height), hm)
    for i, (t, n, _) in enumerate(N):
        x, y = 8 + i % 6 * 398, 44 + i // 6 * (ch + 8); d.rectangle([x, y, x + 390, y + ch], fill=(196, 192, 206)); m = blk(n); k = 1.35 if m.height < 190 else 1.0; m = m.resize((round(m.width * k), round(m.height * k)), 0); o.paste((14, 11, 20), (x + (390 - m.width) // 2, y + ch - 30 - m.height), m); d.text((x + 8, y + ch - 25), t, font=FN(17), fill=(120, 20, 60))
        X = 78 + i * 208; m = blk(n).resize((round(blk(n).width * 0.62), round(blk(n).height * 0.62)), 0); o.paste((14, 11, 20), (X + 90 - round(A[n]['ax'] * 0.62), o.height - 12 - round(A[n]['ay'] * 0.62)), m)
    o.save(f'{OUT}/shapes.png', optimize=True); print('shapes', o.size)
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    if '1' in WHICH: page(1)
    if '2' in WHICH: page(2)
    if 's' in WHICH: shapes()
