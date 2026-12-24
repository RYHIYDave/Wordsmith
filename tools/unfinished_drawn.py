"""THE UNFINISHED'S PAGES (docs/audit/2026-12-24/unfinished): the hall's plates and the hero's pictures as plain dots, then the pages.
  godot ... --only=places --floor=6 --placesanew=6 --part=plates --shots=<plates>   the hall with nobody in it
  python3 tools/unfinished_drawn.py prep <dir> <plates> <the new Warrior's sheets>
  node --import tsx tools/unfinished_drawn.ts <dir> [--shapes]
  python3 tools/unfinished_drawn.py pages <dir> <out>"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

def prep(D, PL, HR):
    os.makedirs(f'{D}/prep', exist_ok=True)
    M = np.array(Image.open(f'{PL}/mos_out.png').convert('RGB')).astype(np.int16); H, W, _ = M.shape
    # the terrace: what the sun and his marks may lie on
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    d.polygon([(425, 470), (600, 355), (640, 300), (700, 300), (820, 200), (930, 190), (1010, 255), (1130, 292), (1230, 318), (1330, 372), (1420, 440), (1370, 520), (1260, 640), (1110, 676), (1104, 616), (1035, 588), (1000, 560), (925, 600), (920, 690), (800, 700), (700, 690), (560, 640), (430, 560)], fill=255)
    for b in [[(575, 520), (575, 470), (620, 445), (655, 470), (655, 520)], [(560, 575), (580, 530), (650, 530), (665, 590), (700, 600), (680, 650), (580, 640)], [(905, 285), (905, 240), (945, 222), (975, 245), (975, 290), (940, 300)]]: d.polygon(b, fill=0)
    F = np.array(m); L = M @ np.array([.3, .5, .2])
    # his own shape in sunlight on the floor, laid back into the shade
    dark = M.copy(); pool = (L > 140) & (F > 0)
    # (the hoist's rail and the stone before it stand over the pool: they stay)
    R = np.array([[44, 58, 94], [50, 66, 101], [58, 76, 109], [66, 84, 117]]); k = np.digitize(L, [182, 200, 222]); dark[pool] = R[k[pool]]
    # (the cut stones that lie on the terrace in front are left out of the pictures: the paving beside them is laid there)
    for b, sx, sy in [([(535, 600), (545, 520), (650, 505), (735, 520), (740, 610), (700, 665), (570, 665)], 192, 96), ([(550, 540), (550, 455), (600, 430), (680, 440), (725, 480), (720, 545)], 192, 96)]:
        g = Image.new('L', (W, H), 0); ImageDraw.Draw(g).polygon(b, fill=255); y, x = np.nonzero(np.array(g))
        for A in (M, dark): A[y, x] = dark[y - sy, x + sx]
        F[y, x] = 255
    # (the far wall, seen through the gap, from one plate: it moves with the camera)
    q = np.array(Image.open(f'{PL}/plate_in_0_0.png').convert('RGB'))
    for A in (M, dark): A[91:91 + 584, 1376:640 + 1266] = q[:, 1376 - 640:]
    M.astype(np.uint8).tofile(f'{D}/prep/sun.rgb'); dark.astype(np.uint8).tofile(f'{D}/prep/dark.rgb'); F.tofile(f'{D}/prep/floor.a')
    shut = M.copy(); q = np.array(Image.open(f'{PL}/plate_in_0_0.png').convert('RGB')); shut[91:91 + 584, 640:640 + 1266] = q
    shut.astype(np.uint8).tofile(f'{D}/prep/shut.rgb')
    J = json.load(open(f'{HR}/warrior-anew.json')); HS = [Image.open(f'{HR}/{n}').convert('RGBA') for n in J['sheets']]; o = {'w': W, 'h': H, 'hero': {}}
    for n, i in {'guard': 2450, 'guardL': 2394, 'back': 2100, 'backoff': 2268, 'look': 2156, 'strike': 462, 'strikeR': 1050, 'tumble': 1092, 'dodge': 1078, 'dodge2': 1134, 'runback': 1106, 'runR': 2436, 'runL': 2408, 'hide': 1764, 'hide2': 1484, 'leap': 910}.items():
        f = J['frames'][i]; p = J['parts'][f[5]]; im = HS[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); open(f'{D}/prep/hero_{n}.rgba', 'wb').write(im.tobytes()); o['hero'][n] = {'w': im.width, 'h': im.height, 'ax': round(p['ax'] * 2), 'ay': round(p['ay'] * 2)}
    json.dump(o, open(f'{D}/prep/prep.json', 'w'))

FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
PW, GAP, INK, BG, GREY = 2400, 12, (26, 24, 38), (236, 235, 240), (90, 88, 104)

class Page:
    def __init__(p, title, sub):
        p.im = Image.new('RGB', (PW, 3400), BG); p.d = ImageDraw.Draw(p.im); p.d.text((10, 8), title, INK, FN(34)); p.d.text((10 + p.d.textlength(title, FN(34)) + 30, 19), sub, GREY, FN(22, False)); p.y = 58
    def bar(p, a, b):
        p.d.rectangle([0, p.y, PW, p.y + 38], fill=INK); p.d.text((10, p.y + 6), a, (255, 190, 120), FN(23)); p.d.text((10 + p.d.textlength(a, FN(23)) + 26, p.y + 8), b, (224, 222, 232), FN(20, False)); p.y += 46
    def row(p, name, line, work, build, pans):
        d = p.d; x = 10; d.text((x, p.y), name, (176, 44, 52), FN(24)); d.text((x + d.textlength(name, FN(24)) + 22, p.y + 3), line, INK, FN(20)); p.y += 32
        if work: assert len(work.rstrip('.').split()) <= 8, work; d.text((x, p.y), 'What you work out:', (20, 110, 120), FN(19)); x += d.textlength('What you work out:', FN(19)) + 9; d.text((x, p.y), work, INK, FN(19, False)); x += d.textlength(work, FN(19, False)) + 40
        if build: d.text((x, p.y), 'To build:', GREY, FN(19)); x += d.textlength('To build:', FN(19)) + 9; d.text((x, p.y), build, GREY, FN(19, False)); assert x + d.textlength(build, FN(19, False)) < PW, build
        p.y += 29; X = 0; hh = 0
        for im, cap in pans:
            assert len(cap.split()) <= 12, cap; assert d.textlength(cap, FN(18, False)) < im.width - 6, (cap, im.width)
            p.im.paste(im, (X, p.y)); d.text((X + 5, p.y + im.height + 4), cap, INK, FN(18, False)); X += im.width + GAP; hh = max(hh, im.height)
        assert X - GAP <= PW, (name, X); p.y += hh + 38
    def save(p, f): im = p.im.crop((0, 0, PW, p.y)); assert p.y <= 3400, p.y; im.save(f, optimize=True); print(f, im.size)

def pages(D, out):
    os.makedirs(out, exist_ok=True); P = lambda n: Image.open(f'{D}/pan/{n}.png').convert('RGBA').convert('RGB')
    top = [0, 420]; three = lambda n, *c: [((lambda a: a.crop((0, top[0], a.width, top[1])))(P(f'{n}{i + 1}')), t) for i, t in enumerate(c)]
    p = Page('THE UNFINISHED', 'He was never finished. The fight finishes him. A drawing: nothing of this is built. 1 of 2.')
    p.bar('RAW', 'One arm, one shoulder and half his face are carved. All the rest is still the cliff.')
    p.row('HE COMES OUT OF THE CLIFF', 'As today: he sleeps in the wall, and the fight begins when he tears himself out of it.', '', 'small: his opening stays; his new body in it', three('wall', 'The sun finds one half of a face. The rest is wall.', 'He tears loose, and the cliff comes with him.', 'His hole lets the sun in. It lies there in his shape.'))
    p.row('THE BACKHAND', 'His everyday blow. Flat and wide, and the knuckles plough up the floor.', 'Step in behind the hand as it passes.', 'middling: one new swing, the groove, the chips', three('back', 'The great fist goes back and down, his whole back with it.', 'It ploughs round through the stone. Chips fly along with it.', 'It pulls him round with it. Now his side is open.'))
    p.row('THE BLOCK', '"Catch." He rips a block out of the floor and throws it.', 'Where it lands, you have a shelter.', 'small: his throw stays; new body, new block', three('hurl', 'Fingers in, and the floor cracks round them.', 'All the way back, one arm pointing at you.', 'Off to the side. The block stays where it fell.'))
    p.row('BOTH HANDS', '"The mountain falls with me." Two fists, and the cliffs let go.', 'Only behind a block are you safe.', 'small: the blow and the full lines stay; new boulders', three('both', 'From the front, back behind his head.', 'Down. The cliffs shake loose.', 'Full lines roll down. They break on the block you hide behind.'))
    p.row('THE SHOVE', 'You hide too well? He puts his shoulder to your block and pushes it across the whole floor.', 'Slip aside, and the cliff stops him.', 'large: a new run, the furrow, his crash, rock that breaks off him', three('shove', 'He drives your shelter at you like a plough.', 'Aside! He runs into the cliff with it.', 'Rock breaks off him along a glowing line. Now hit him.'))
    p.save(f'{out}/his_fight_drawn.png')
    p = Page('THE UNFINISHED', 'What breaks off him stays off. The more you hit, the more king there is. A drawing: nothing of this is built. 2 of 2.')
    top[:] = [27, 401]  # (six rows: a little lower each)
    p.bar('HALF DONE', 'Both arms, his chest and his crown are free. He stands up straight, and he is quicker.')
    p.row('THE WEDGES', 'He drives his fingers into the floor, and a piece of it tips up like a trapdoor.', 'Run to him, across the glowing line.', 'large: the slab that tips, and the hole under it', three('wedge', 'A straight line runs out from his fingers and glows.', 'Up it goes. You stand on the right side of it.', 'It falls back with a boom. His hands are still down there.'))
    p.row('THE STOMP', '"Be still. Be stone." One foot, and the whole floor jumps.', 'Look where your block comes down.', 'middling: his stomp stays; blocks that hop are new', three('stomp', 'The knee comes up to his chest.', 'Everything that lies on the floor is in the air.', 'Your shelter has moved. Get to it before he does.'))
    p.row('THE SKIMMING STONE', 'You keep far away? He skims a slab across the floor like a flat stone over water.', 'It bounces. Stand between the bounces.', 'middling: one new throw, the slab, the rings of dust', three('skim', 'Low and to the side, the way you skim a stone.', 'It touches three times. Between two touches it flies over you.'))
    p.bar('FINISHED', 'The last rock falls. The same stone, now polished. Twice as quick, and he wastes nothing any more.')
    p.row('THE STRAIGHT HAND', 'His everyday blow now. The hand is his chisel: one, two, three, right where you stand.', 'The third one sticks. Then hit him.', 'middling: one new thrust, the clean square holes', three('hand', 'One hand measures you. The other goes back.', 'In and out again. It leaves a clean, square hole.', 'The third goes in too deep. He has to pull it out.'))
    p.row('HE TAKES YOUR SHELTER', 'He picks your block up between finger and thumb and puts it down on you.', 'Go to him. Under his arm is room.', 'middling: one new move; the block is there already', three('take', 'You hid behind it. He just takes it away.', 'He holds it over you and looks where you go.', 'Down, exactly there. You are already under his arm.'))
    p.row('HIS END', 'He turns away from you and walks back to the hole he came out of. Now it fits him.', '', 'middling: his walk back, the light that goes, the statue that stays', three('end', 'He leaves you standing there and goes home.', 'He steps in, and the sunlight on the floor goes out.', 'Last his eyes. A finished king stands there for ever.'))
    p.save(f'{out}/his_fight_drawn_2.png')
    look(D, out, P); line(D, out); shapes(D, out, P)

def cut(im): b = im.getbbox(); return im.crop(b)
def today(D, v='toward'): return cut(Image.open(f'{D}/today_{v}/000.png').convert('RGBA'))
def look(D, out, P):
    im = Image.new('RGB', (PW, 3000), BG); d = ImageDraw.Draw(im); d.text((10, 8), 'THE UNFINISHED: HIS LOOK', INK, FN(34)); d.text((640, 19), 'One king and one stone, from the wall to the statue. Nothing of this is built.', GREY, FN(22, False)); y = 60
    def big(n, x, y, w, h, box, z):
        q = (n if isinstance(n, Image.Image) else P(n)).crop(box); q = q.resize((q.width * z, q.height * z), 0).crop((0, 0, w, h)); im.paste(q, (x, y))
    # today, on the same floor
    e = P('empty'); t = today(D); e2 = e.copy(); e2.paste(t, (296 - t.width // 2 + 4, 342 - t.height + 6), t); hs = P('look_raw').crop((60, 250, 190, 420))
    big(e2, 0, y, 1194, 840, (0, 0, 597, 420), 2); big('look_raw', 1206, y, 1194, 840, (0, 0, 597, 420), 2); y += 844
    d.text((5, y), 'Today.', INK, FN(20)); d.text((1211, y), 'New, as he comes out of the wall. The same height.', INK, FN(20)); y += 42
    for i, (n, c) in enumerate([('look_raw', 'Raw. The straight glowing lines are the cuts still to be made.'), ('look_half', 'Half done. He has broken along those lines.'), ('look_done', 'Finished. The same stone, polished.')]): im.paste(P(n), (i * 804 + 100, y)); d.text((i * 804 + 105, y + 424), c, INK, FN(19, False))
    d.rectangle([0, 0, 0, 0]); y += 462
    from_box = {'raw': 0, 'half': 0, 'done': 0}
    for i, n in enumerate(['raw', 'half', 'done']):
        c = Image.open(f'{D}/pan/cut_{n}.png').convert('RGBA'); g = Image.new('RGBA', c.size, (58, 76, 109, 255)); g.alpha_composite(c); x0, y0 = {'raw': (88, 62), 'half': (108, 38), 'done': (112, 18)}[n]
        q = g.crop((x0, y0, x0 + 132, y0 + 126)).resize((792, 756), 0).convert('RGB'); im.paste(q, (i * 804, y))
    d.text((5, y + 760), 'His face, close: raw, half done, finished. One carved cheek and one eye; then both; then the stone shines.', INK, FN(20)); y += 800
    im = im.crop((0, 0, PW, y)); im.save(f'{out}/look.png', optimize=True); print('look', im.size)

def sat(im):
    a = np.asarray(im).astype(float); m = a[..., 3] > 128; c = a[..., :3][m] / 255; s = c.max(1) - c.min(1); return s.mean(), (s > .45).mean() * 100, ((c @ np.array([.3, .5, .2])) < .33).mean() * 100
def line(D, out):
    """The four with his yes, out of the Drowned Eye's own line-up (art/eye-fight), and his three states, one height on one ground."""
    R = Image.open(f'{D}/eye_line.png').convert('RGB'); G = (60, 55, 74); L = []
    for n, b in [('THE STOKER', (20, 18, 385, 492)), ('THE STAG', (410, 18, 770, 492)), ('THE WARDEN', (20, 588, 545, 1062)), ('THE MOTH', (580, 588, 948, 1062))]:
        a = np.asarray(R.crop(b)).astype(int); bg = np.asarray(R)[2, 2].astype(int); m = (np.abs(a - bg).sum(2) > 14); L.append((n, cut(Image.fromarray(np.dstack([a, m * 255]).astype(np.uint8), 'RGBA'))))
    for n, q in [('RAW', 'raw'), ('HALF DONE', 'half'), ('FINISHED', 'done')]: L.append((n, cut(Image.open(f'{D}/pan/cut_{q}.png').convert('RGBA'))))
    L.append(('TODAY', today(D)))
    im = Image.new('RGB', (PW, 1330), G); d = ImageDraw.Draw(im); d.text((14, 10), 'THE LINE: did one hand draw them all?', (240, 238, 246), FN(28)); H = 520
    for r, row in enumerate([L[:4], L[4:]]):
        X = 30; y = 70 + r * 630; step = (PW - 60) // 4
        for n, c in row:
            s = sat(c); z = H / c.height; q = c.resize((round(c.width * z), H), 0 if z >= 1 else Image.LANCZOS); q = q if q.width < step - 10 else q.resize((step - 10, round(q.height * (step - 10) / q.width)), Image.LANCZOS); im.paste(q, (X, y + H - q.height), q)
            d.text((X, y + H + 8), n, (240, 238, 246), FN(22)); d.text((X, y + H + 38), f'colour {s[0]:.2f}   strong {s[1]:.1f} in 100   dark {s[2]:.0f} in 100', (196, 192, 210), FN(18, False)); print(n, [round(float(v), 3) for v in s]); X += step
    im.save(f'{out}/line_up.png', optimize=True)
def shapes(D, out, P):
    SH = (226, 224, 232); im = Image.new('RGB', (PW, 3400), SH); d = ImageDraw.Draw(im); d.text((14, 10), 'HIS SHAPES: black, no light, no words of help', INK, FN(28)); y = 60; x = 10
    def blk(c, k=1.0): m = np.asarray(c)[..., 3] > 128; q = Image.fromarray(np.dstack([np.full(m.shape, 22), np.full(m.shape, 20), np.full(m.shape, 34), m * 255]).astype(np.uint8), 'RGBA'); return q.resize((round(q.width * k), round(q.height * k)), Image.LANCZOS)
    for n, c in [('TODAY', today(D))] + [(a, cut(Image.open(f'{D}/pan/cut_{q}.png').convert('RGBA'))) for a, q in [('RAW', 'raw'), ('HALF DONE', 'half'), ('FINISHED', 'done')]]: q = blk(c); im.paste(q, (x + 120, y + 300 - q.height), q); d.text((x + 120, y + 306), n, INK, FN(20)); x += 590
    y += 344
    for a, q in [('RAW', 'raw'), ('HALF DONE', 'half'), ('FINISHED', 'done')]:
        d.text((10, y + 70), a, INK, FN(18))
        for i in range(8): c = blk(cut(Image.open(f"{D}/pan/cut_{q}{f'_{i}' if i else ''}.png").convert('RGBA')), .56); im.paste(c, (190 + i * 275, y + 164 - c.height), c)
        y += 178
    y += 8; R = [('OUT OF THE CLIFF', 'wall', 3), ('THE BACKHAND', 'back', 3), ('THE BLOCK', 'hurl', 3), ('BOTH HANDS', 'both', 3), ('THE SHOVE', 'shove', 3), ('THE WEDGES', 'wedge', 3), ('THE STOMP', 'stomp', 3), ('THE SKIMMING STONE', 'skim', 2), ('THE STRAIGHT HAND', 'hand', 3), ('HE TAKES YOUR SHELTER', 'take', 3), ('HIS END', 'end', 3)]
    for i, (n, k, c) in enumerate(R):
        X = 10 + (i % 2) * 1200; Y = y + (i // 2) * 268; d.text((X, Y), n, INK, FN(18)); q = [P(f'shape_{k}{j + 1}') for j in range(c)]; w = sum(a.width for a in q); z = min(1170 / w, 230 / 420)
        for a in q: b = a.resize((round(a.width * z), round(a.height * z)), Image.LANCZOS); im.paste(b, (X, Y + 26)); X += b.width + 8
    y += 6 * 268; im.crop((0, 0, PW, y)).save(f'{out}/shapes.png', optimize=True); print('shapes', y)

if __name__ == '__main__':
    if sys.argv[1] == 'prep': prep(*sys.argv[2:5])
    else: pages(*sys.argv[2:4])
