#!/usr/bin/env python3
"""HIS FIGHT, DRAWN: python3 tools/chief_anew_fight_drawn.py <tools/chief_anew_fight.ts's folder> <clearing.png> <out.png>
Six moves, three moments each, in his own clearing (check_chief_anew.gd --what=plates), the hero beside him; a plain line under each; all of them as bare shapes at the foot."""
import json, math, random, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
src, plate, out = sys.argv[1:4]
S = json.load(open(src + '/spots.json')); P = Image.open(plate).convert('RGB').crop((150, 34, 942, 434)); CW, CH = P.size
F = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), n)
HJ = json.load(open('godot/assets/heroes/warrior.json')); HS = [Image.open('godot/assets/heroes/' + n).convert('RGBA') for n in HJ['sheets']]
def hero(px, py):
    f = next(f for f in HJ['frames'] if f[0] == 0 and f[1] <= px < f[1] + f[3] and f[2] <= py < f[2] + f[4]); return HS[0].crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
H = {'guard': hero(540, 530), 'slash': hero(60, 520), 'run': hero(250, 345), 'back': hero(270, 625), 'low': hero(825, 850), 'stand': hero(980, 40)}
HL = {k: v.transpose(Image.FLIP_LEFT_RIGHT) for k, v in H.items()}
STRAW = [(140, 84, 72), (192, 134, 74), (226, 178, 84), (246, 214, 124), (196, 78, 44), (232, 120, 44)]; SOIL = [(42, 28, 42), (70, 48, 46), (106, 74, 56), (146, 112, 80)]
class Cell:
    def __init__(s, seed): s.im = P.copy().convert('RGBA'); s.r = random.Random(seed)
    def shade(s, x, y, w, k=0.5):
        l = Image.new('RGBA', s.im.size); ImageDraw.Draw(l).ellipse((x - w, y - w * 0.42, x + w, y + w * 0.42), fill=(18, 12, 30, int(255 * k))); s.im.alpha_composite(l.filter(ImageFilter.GaussianBlur(4)))
    def put(s, n, x, y, w=70, a=1.0, sh=0.5, lift=0):
        if sh: s.shade(x, y, w, sh)
        i = Image.open(f'{src}/{n}.png').convert('RGBA')
        if a < 1: i.putalpha(i.split()[3].point(lambda v: int(v * a)))
        s.im.alpha_composite(i, (max(0, int(x - S[n][0])), max(0, int(y - lift - S[n][1])))) if x - S[n][0] >= 0 and y - lift - S[n][1] >= 0 else s.over(i, int(x - S[n][0]), int(y - lift - S[n][1]))
    def over(s, i, x, y): l = Image.new('RGBA', s.im.size); l.paste(i, (x, y)); s.im.alpha_composite(l)
    def drive(s, x, y): s.put('club', x, y, 20); s.bits(x, y - 4, 30, 8, 22, SOIL, (3, 8))
    def hero(s, k, x, y, left=False, turn=0):
        i = (HL if left else H)[k]; i = i.rotate(turn, expand=True) if turn else i
        s.shade(x, y - 3, 22); s.over(i, int(x - i.width / 2), int(y - i.height))
    def bits(s, x, y, w, h, n, cols=STRAW, big=(3, 7)):
        d = ImageDraw.Draw(s.im)
        for _ in range(n):
            q = s.r.gauss(x, w / 2), s.r.gauss(y, h / 2); a = s.r.random() * 6.3; L = s.r.uniform(*big); u = math.cos(a) * L, math.sin(a) * L * 0.8; o = -u[1] * 0.42, u[0] * 0.42
            d.polygon([(q[0] - u[0], q[1] - u[1]), (q[0] + o[0], q[1] + o[1]), (q[0] + u[0], q[1] + u[1]), (q[0] - o[0], q[1] - o[1])], fill=s.r.choice(cols))
    def planks(s, x, y, w, h, n):
        d = ImageDraw.Draw(s.im)
        for _ in range(n):
            q = x + s.r.uniform(-w, w), y + s.r.uniform(-h, h); a = s.r.random() * 3.2; L = s.r.uniform(9, 24); u = math.cos(a) * L, math.sin(a) * L; o = -math.sin(a) * 3.4, math.cos(a) * 3.4
            pts = [(q[0] - u[0] + o[0], q[1] - u[1] + o[1]), (q[0] + u[0] + o[0], q[1] + u[1] + o[1]), (q[0] + u[0] * 1.3, q[1] + u[1] * 1.3), (q[0] + u[0] - o[0], q[1] + u[1] - o[1]), (q[0] - u[0] - o[0], q[1] - u[1] - o[1])]
            d.polygon(pts, fill=s.r.choice([(112, 80, 62), (92, 64, 54), (134, 100, 74)]), outline=(26, 18, 36))
    def track(s, pts, w=26):
        for i in range(len(pts) - 1):
            (x0, y0), (x1, y1) = pts[i], pts[i + 1]
            for k in range(46):
                u = s.r.random(); x, y = x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + s.r.uniform(-w, w) * 0.28; r = w * (0.4 + 0.7 * s.r.random()); d = ImageDraw.Draw(s.im)
                d.polygon([(x + math.cos(j * 1.05) * r * (0.8 + 0.4 * s.r.random()), y + math.sin(j * 1.05) * r * 0.45) for j in range(6)], fill=s.r.choice(SOIL[1:3]))
        s.bits((pts[0][0] + pts[-1][0]) / 2, (pts[0][1] + pts[-1][1]) / 2, abs(pts[0][0] - pts[-1][0]) * 0.7, 26, 60, SOIL[2:] + STRAW[:4])
    def bare(s, box):  # (the palisade gone: grass laid over it from beside it)
        x0, y0, x1, y1 = box; w, h = x1 - x0, y1 - y0; g = P.crop((250, 330 - 0, 250 + 100, 330 + 60)).resize((100, 60)); t = Image.new('RGB', (w, h))
        for i in range(0, w, 100):
            for j in range(0, h, 60): t.paste(g if (i // 100 + j // 60) % 2 else g.transpose(Image.FLIP_LEFT_RIGHT), (i, j))
        m = Image.new('L', (w, h)); ImageDraw.Draw(m).ellipse((4, 4, w - 4, h - 4), fill=255); s.im.paste(t, (x0, y0), m.filter(ImageFilter.GaussianBlur(7)))
    def front(s, box):  # (what stands before the hero laid over him again: the wood of the palisade)
        c = P.crop(box); m = c.convert('RGB'); q = Image.new('L', c.size); a, b = m.load(), q.load()
        for y in range(c.height):
            for x in range(c.width): r, g, bl = a[x, y]; b[x, y] = 255 if r >= g + 6 and r < 170 or r + g + bl < 110 else 0
        s.im.paste(c, box[:2], q)
    def meat(s, x, y):
        i = Image.open(src + '/meat.png').convert('RGBA'); i = i.resize((int(i.width * 1.5), int(i.height * 1.5)), Image.NEAREST).rotate(-52, expand=True); s.shade(x + 10, 262, 16, 0.35); s.over(i, int(x - i.width / 2), int(y - i.height / 2))
    def life(s, x, y, k, up):
        d = ImageDraw.Draw(s.im); d.rectangle((x - 46, y, x + 46, y + 9), fill=(26, 14, 32)); d.rectangle((x - 44, y + 2, x - 44 + 88 * k, y + 7), fill=(255, 150, 60))
        if up: d.rectangle((x - 44 + 88 * k, y + 2, x - 44 + 88 * (k + 0.16), y + 7), fill=(255, 226, 150)); d.polygon([(x + 56, y + 9), (x + 62, y - 2), (x + 68, y + 9)], fill=(255, 226, 150))
def cells():
    c = Cell(1); c.hero('guard', 372, 322); c.put('swipe0', 520, 290); yield 'swipe0', c
    c = Cell(2); c.put('swipe1', 520, 290); c.hero('stand', 366, 334, True, 18); c.bits(400, 280, 60, 40, 16); yield 'swipe1', c
    c = Cell(3); c.put('swipe2', 520, 290); c.hero('back', 606, 322, True); c.bits(590, 250, 40, 40, 14); yield 'swipe2', c
    c = Cell(4); c.put('hillstill', 560, 300, 84); c.hero('stand', 300, 330); c.bits(560, 215, 120, 60, 26); yield 'hillstill', c
    c = Cell(5); c.track([(640, 306), (330, 330)]); c.put('hill1', 560, 300, 60, 0.28, 0); c.put('hill1', 440, 312, 60, 0.5, 0); c.put('hill1', 300, 326, 78); c.planks(206, 292, 70, 60, 26); c.bits(330, 300, 170, 60, 40); c.hero('low', 420, 392); yield 'hill1', c
    c = Cell(6); c.bare((112, 232, 250, 372)); c.track([(640, 306), (250, 330)]); c.planks(210, 330, 110, 44, 22); c.put('hill2', 240, 318, 84); c.bits(240, 210, 130, 120, 54); c.hero('slash', 356, 350, True); yield 'hill2', c
    c = Cell(7); c.put('tree0', 420, 176); c.bits(360, 184, 60, 20, 34, SOIL); c.hero('run', 330, 340, True); c.drive(590, 262); yield 'tree0', c
    c = Cell(8); c.drive(590, 262); c.bits(352, 176, 46, 14, 60, SOIL[:2], (5, 11)); c.put('tree1', 440, 244); c.bits(380, 200, 80, 120, 30, SOIL); c.hero('run', 270, 372, True); yield 'tree1', c
    c = Cell(9); c.bits(352, 176, 46, 14, 60, SOIL[:2], (5, 11)); c.drive(590, 262); c.put('tree2', 470, 250); c.shade(262, 280, 40, 0.4); c.put('pine', 250, 330, 1, 1, 0); c.bits(330, 220, 130, 60, 34, SOIL + [(56, 96, 64), (84, 128, 72)]); c.hero('low', 176, 352); c.front((112, 232, 262, 372)); yield 'tree2', c
    c = Cell(10); c.put('meal0', 520, 268); c.life(520, 96, 0.5, True); c.hero('run', 690, 330, True); yield 'meal0', c
    c = Cell(11); c.put('meal1', 500, 262); c.meat(628, 188); c.bits(608, 172, 40, 30, 10, [(152, 64, 58), (220, 152, 108)]); c.hero('back', 588, 306, True); c.life(500, 74, 0.66, False); yield 'meal1', c
    c = Cell(12); c.track([(650, 300), (520, 306)], 14); c.put('meal2', 470, 306, 80); c.bits(560, 210, 120, 90, 46); c.hero('run', 320, 372, True); c.planks(610, 300, 40, 20, 8); yield 'meal2', c
    c = Cell(13); c.put('slam0', 560, 300); c.hero('guard', 330, 330); yield 'slam0', c
    c = Cell(14); c.shade(500, 336, 84, 0.42); c.shade(410, 342, 26, 0.4); c.put('slam1', 500, 356, 1, 1, 0); c.bits(500, 180, 150, 120, 40); c.hero('run', 340, 392, True); yield 'slam1', c
    c = Cell(15); c.put('slam2', 460, 300, 80); c.bits(372, 300, 90, 46, 60, SOIL, (4, 12)); c.bits(470, 170, 160, 70, 34); c.hero('slash', 560, 350, True); yield 'slam2', c
    c = Cell(16); c.put('rush0', 620, 290, 84); c.bits(560, 304, 60, 16, 30, SOIL); c.hero('guard', 300, 326); yield 'rush0', c
    c = Cell(17); c.track([(660, 296), (430, 312)], 12); c.put('rush1', 560, 298, 60, 0.3, 0); c.put('rush1', 400, 312, 80); c.bits(540, 240, 160, 60, 44); c.hero('low', 440, 392); yield 'rush1', c
    c = Cell(18); c.put('rush2', 240, 320, 80); c.bits(170, 220, 90, 90, 40); c.hero('slash', 380, 356, True); yield 'rush2', c
ROWS = [('THE SWIPE', 'his plain everyday blow, about half of all he does', ['The tree comes off his shoulder and back.', 'Flat across, one hand, quick. Nothing hits the ground.', 'Worked out: go round with it, and you are at his open side.']),
    ('THE HILL', 'he is a hill, and it rolls', ['Head, arms and legs drawn in: only a hill of dry grass.', 'It rolls at you. Turf flies, the palisade goes down.', 'Worked out: stand by the river or the great stone, step aside. He sits dazed 2 s.']),
    ('THE UPROOTING', 'he throws a tree, whole', ['He drives his own tree in, and takes hold of another.', 'Out with its roots and a ball of earth. A hole stays.', 'Worked out: behind the palisade you are safe. Once; then it is gone.']),
    ('THE MEAL', 'at half his life', ['He sits down by his fire and eats. Every bite gives life back.', 'Knock the meat out of his hand.', 'Worked out: then he comes in fury, blind. Lead him into the stone.']),
    ('THE SOMERSAULT SLAM', 'as it is, never twice within 14 s', ['Gathered low over his knees.', 'Head over heels, the tree going round with him.', 'Worked out: run under him. He is stuck a moment, his back to you.']),
    ('THE RUSH', 'as it is, never twice within 14 s; his tree now lies along his back, not on the ground', ['He beats the ground and gathers his haunches.', 'On his knuckles, antlers first.', 'Worked out: step out late, follow him, and strike as he rears.'])]
GAP, W, CAP, TOP, FOOT = 6, 2400, 27, 34, 228
im = Image.new('RGB', (W, 6 * (TOP + CH + CAP) + FOOT), (24, 20, 34)); d = ImageDraw.Draw(im); flats = []
def fit(t, n, w, b=True):
    while F(n, b).getlength(t) > w: n -= 1
    return F(n, b)
for i, (n, c) in enumerate(cells()):
    r, k = i // 3, i % 3; y = r * (TOP + CH + CAP); x = k * (CW + 12); t, s, ls = ROWS[r]; flats.append(n)
    if k == 0: d.text((10, y + 4), t, font=F(23), fill=(255, 214, 124)); d.text((26 + F(23).getlength(t), y + 9), s, font=F(17, False), fill=(214, 204, 216))
    im.paste(c.im.convert('RGB'), (x, y + TOP)); d.text((x + 6, y + TOP + CH + 3), ls[k], font=fit(ls[k], 18, CW - 12, False), fill=(240, 234, 226))
y = 6 * (TOP + CH + CAP); d.rectangle((0, y, W, y + FOOT), fill=(206, 200, 186)); d.text((10, y + 4), 'All of it as bare shapes', font=F(16), fill=(60, 50, 60))
for i, n in enumerate(flats):
    f = Image.open(f'{src}/{n}_flat.png').convert('RGBA'); z = min(124 / f.width, 180 / f.height, 0.62); f = f.resize((max(1, int(f.width * z)), max(1, int(f.height * z)))); im.paste(f, (int(133 * i + 66 - f.width / 2), y + FOOT - 14 - f.height), f)
im.quantize(256, dither=Image.Dither.NONE).save(out, optimize=True); print(out, im.size)
