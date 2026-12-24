# THE RAT KING DRAWN ANEW: the pages. python3 tools/ratking_anew_page.py <dir of plates and act/> <out dir> [peek name,name]
#   godot ... --only=undercity --part=plates --placesanew=12 --shots=<dir>;  node --import tsx tools/ratking_anew_page.ts <dir>/act;  then this.
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
S, OUT = sys.argv[1:3]
HD = 'godot/assets/heroes/'
FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
def plate():
    f = f'{S}/hall_plate.png'
    if not os.path.exists(f):
        P = {(x, y): np.asarray(Image.open(f'{S}/plate_{x}_{y}.png').convert('RGB')) for x in range(3) for y in range(3)}
        h, w, _ = P[1, 1].shape; W, H = w + 1280, h + 512; out = np.zeros((H, W, 3), np.uint8)
        for k in [(0, 0), (2, 0), (0, 2), (2, 2), (1, 0), (1, 2), (0, 1), (2, 1), (1, 1)]: out[k[1] * 256:k[1] * 256 + h, k[0] * 640:k[0] * 640 + w] = P[k]
        Image.fromarray(out).save(f)
    return np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
HALL = plate()
MID = (1130, 612)   # (the middle of the round floor, in the plate)
def nz(x, y, s):
    v = np.sin(np.floor(x) * 12.9898 + np.floor(y) * 78.233 + s * 37.7) * 43758.5453
    return v - np.floor(v)
HJ, HL, HS = {}, {}, {}
def hero_pic(c, d, l, f):
    if c not in HJ:
        J = HJ[c] = json.load(open(HD + c + '.json')); HS[c] = [Image.open(HD + n).convert('RGBA') for n in J['sheets']]
        at = [k for k in J['keys'] if k['place'] == 'dungeon'][0]['at']; D = HL[c] = {}
        for i in range(0, len(at), 4): D.setdefault((at[i], at[i + 1]), {})[at[i + 2]] = at[i + 3]
    J, v = HJ[c], HL[c][d, l]; ks = sorted(v); q = J['frames'][v[ks[int(f * (len(ks) - 1))]]]; p = J['parts'][q[5]]
    return HS[c][q[0]].crop((q[1], q[2], q[1] + q[3], q[2] + q[4])), round(p['ax'] * 2), round(p['ay'] * 2)
HONEY = [np.array(c, np.float32) for c in ((125, 60, 26), (226, 147, 46), (255, 214, 130))]
def shot(name, black=False):
    J = json.load(open(f'{S}/act/{name}.json')); w, h = J['w'], J['h']; R = lambda k: np.frombuffer(open(f'{S}/act/{name}.{k}', 'rb').read(), np.uint8)
    back, front, sh = Image.frombytes('RGBA', (w, h), R('back').tobytes()), Image.frombytes('RGBA', (w, h), R('front').tobytes()), R('shade').reshape(h, w) > 0
    sc = J.get('sc', 1); w0, h0 = w // sc, h // sc
    x0, y0 = MID[0] - J['o'][0] // sc + J['plate'][0], MID[1] - J['o'][1] // sc + J['plate'][1]; yy, xx = np.mgrid[0:h, 0:w]
    if black:
        im = Image.new('RGB', (w, h), (222, 220, 228)); bg = np.asarray(im).copy(); bg[(yy > J['o'][1] - 30)] = (206, 204, 214); im = Image.fromarray(bg)
        fl = lambda q, c: Image.merge('RGBA', [Image.new('L', q.size, v) for v in c] + [q.split()[3].point(lambda a: 255 if a > 120 else 0)])
    else:
        g = HALL[np.clip(yy // sc + y0, 0, HALL.shape[0] - 1), np.clip(xx // sc + x0, 0, HALL.shape[1] - 1)].copy()
        lit = np.ones((h, w, 3), np.float32) * J['amb']; add = np.zeros((h, w, 3), np.float32)
        lit[sh] *= np.array([0.5, 0.47, 0.6], np.float32)
        for gx, gy, r, k in J['glow']:
            dx, dy = (xx - gx) / r, (yy - gy) / r; d = np.sqrt(dx * dx + (dy / 0.52) ** 2) + 0.12 * (nz(xx / 7, yy / 3, 3) - 0.5) + 0.1 * (nz(xx / 19, yy / 8, 5) - 0.5)
            n = np.clip(np.floor((1.05 - d) * 5), 0, 4) / 4 * k; n = np.where(sh, n * 0.75, n); lit += n[..., None] * np.array([0.85, 0.52, 0.12], np.float32); add += n[..., None] * np.array([30, 14, 0], np.float32)
        im = Image.fromarray(np.clip(g * lit + add, 0, 255).astype(np.uint8)); fl = lambda q, c: q
    im = im.convert('RGBA'); im.alpha_composite(fl(back, (24, 20, 34))); q = J['hero']
    if q:
        p, ax, ay = hero_pic(q.get('c', 'warrior'), q['dir'], q['list'], q['f']); X, Y = round(q['x']), round(q['y'])
        if not black:
            e = Image.new('RGBA', (w, h)); u = q['up']; ImageDraw.Draw(e).ellipse([X - 17 + u * .1, Y - 7, X + 17 - u * .1, Y + 7], fill=(14, 9, 26, 130)); im.alpha_composite(e)
        t = Image.new('RGBA', (w, h)); t.paste(fl(p, (190, 24, 70)), (round(X - ax), round(Y - ay - q['up']))); im.alpha_composite(t)
    im.alpha_composite(fl(front, (24, 20, 34))); im = im.convert('RGB'); z = J['z']
    return im.resize((round(w * z), round(h * z)), 0) if z != 1 else im
if len(sys.argv) > 3 and sys.argv[3] == 'peek':
    names = sys.argv[4].split(','); P = [shot(n, len(sys.argv) > 5) for n in names]; c = int(os.environ.get('COLS', 2)); W = max(p.width for p in P); H = max(p.height for p in P)
    A = Image.new('RGB', (W * c + 6 * (c - 1), (H + 6) * math.ceil(len(P) / c)))
    for i, p in enumerate(P): A.paste(p, ((i % c) * (W + 6), (i // c) * (H + 6)))
    A.save(OUT); sys.exit()

# --- the pages ---
INK, SOFT, RED, TEAL, PAPER = (24, 20, 36), (96, 92, 108), (168, 24, 72), (0, 104, 116), (236, 235, 240)
PW, GAP, PAD = 790, 7, 8
def rows(title, sub, R, foot=None):
    """R: ('bar', text, line) or (name, line, work out, build, [(shot, words)])."""
    IM = {}; K = lambda n: n if isinstance(n, str) else id(n); y = 62; L = []
    for q in R:
        L.append(y)
        if q[0] == 'bar': y += 46
        else:
            for n, _ in q[4]: IM[K(n)] = shot(n) if isinstance(n, str) else n
            y += (74 if q[2] or q[3] else 44 if q[0] else 2) + max(IM[K(n)].height for n, _ in q[4]) + 34
    H = y + (0 if not foot else 60 + 34 * math.ceil(len(foot) / 2)) + 6
    A = Image.new('RGB', (2400, H), PAPER); d = ImageDraw.Draw(A); d.text((PAD, 10), title, font=FN(34), fill=INK); d.text((PAD + d.textlength(title, FN(34)) + 22, 22), sub, font=FN(21, False), fill=SOFT)
    for q, y in zip(R, L):
        if q[0] == 'bar':
            d.rectangle([0, y + 2, 2400, y + 38], fill=INK); d.text((PAD, y + 7), q[1], font=FN(22), fill=(255, 205, 96)); d.text((PAD + d.textlength(q[1], FN(22)) + 26, y + 9), q[2], font=FN(20, False), fill=(236, 234, 244)); continue
        d.text((PAD, y + 4), q[0], font=FN(26), fill=RED); d.text((PAD + d.textlength(q[0], FN(26)) + 22, y + 8), q[1], font=FN(21), fill=INK); yy = y + (42 if q[0] else 0)
        if q[2] or q[3]:
            x = PAD
            if q[2]: d.text((x, yy), 'What you work out:', font=FN(19), fill=TEAL); x += d.textlength('What you work out:', FN(19)) + 10; d.text((x, yy), q[2], font=FN(19, False), fill=INK); x += d.textlength(q[2], FN(19, False)) + 50
            if q[3]: d.text((x, yy), 'To build:', font=FN(19), fill=SOFT); d.text((x + d.textlength('To build:', FN(19)) + 10, yy), q[3], font=FN(19, False), fill=SOFT)
            yy += 30
        x = PAD; g = (2400 - 2 * PAD - sum(IM[K(n)].width for n, _ in q[4])) / max(1, len(q[4]) - 1) if len(q[4]) > 1 else 0
        for n, w in q[4]:
            A.paste(IM[K(n)], (round(x), yy)); assert d.textlength(w, FN(19, False)) <= IM[K(n)].width + g, w; d.text((x + 2, yy + IM[K(n)].height + 4), w, font=FN(19, False), fill=INK); x += IM[K(n)].width + g
    if foot:
        y = H - 60 - 34 * math.ceil(len(foot) / 2); d.rectangle([0, y, 2400, H], fill=(218, 232, 234)); d.text((PAD, y + 10), 'WHAT YOU WORK OUT', font=FN(24), fill=TEAL); k = math.ceil(len(foot) / 2)
        for i, (a, b) in enumerate(foot): x, yy = PAD + (i // k) * 1200, y + 50 + (i % k) * 34; d.text((x, yy), a, font=FN(21), fill=RED); d.text((x + 270, yy), b, font=FN(21, False), fill=INK)
    return A
T = Image.open(f'{S}/today_bare.png').convert('RGB')
def today(w, h, cx, cy, z): return T.crop((cx, cy, cx + w, cy + h)).resize((round(w * z), round(h * z)), 0)
WORK = [('The paw', 'That arm is gone now. Go in.'), ('The great tail', 'Roll over it, towards him.'), ('The roll', 'Let him hit two walls. Then he unwinds.'), ('Flung rats', 'Each throw bares his side. Hit the light.'), ('The sluices', 'Stand behind the water. He comes through it.'), ('The river', 'Strike the little king, not the rats.'), ('The tower', 'Go round it, never away from it.'), ('All of it', 'Fewer rats on him: more light to hit.')]
W_ = dict(WORK)
def pages():
    sz = Image.new('RGB', (1590, 430), PAPER); x = 0
    for n in ('size1', 'size2', 'size3'): q = shot(n); sz.paste(q, (x, 0)); x += q.width + 7
    P1 = rows('THE RAT KING', 'His look and his fight, drawn. Everything he does costs him rats, and they run home. Nothing of this is built.  1 of 2', [
        ('HE HIMSELF', 'One enormous rat, held together by real ones. The lamp jars he swallowed burn inside him.', '', '', [(today(526, 287, 215, 62, 1.5), 'Today.'), ('new_whole', 'New. The same King, the same little rider.'), ('close', 'Close: a small mean king, and a crown too big for him.')]),
        ('bar', 'THE WHOLE OF HIM', 'As long as most of his rats are on him.'),
        ('1  THE PAW', 'Rats in a chain, swatted flat and wide. His everyday blow.', W_['The paw'], 'middling: a new body and a new arm; the chain, the rats that fall off and run home', [('paw1', 'Drawn far back, flat over the floor.'), ('paw2', 'All the way round, and some lose hold.'), ('paw3', 'They run back to him. Till then he has a stump.')]),
        ('2  THE GREAT TAIL', 'A hundred tails wound into one rope, dragged once round the hall at knee height.', W_['The great tail'], 'middling: the rope and its turn are new', [('tail1', 'He looks round at you. The tail lifts and draws tight.'), ('tail2', 'Once round the whole hall. Over it, close to him.'), ('tail3', 'It winds round his own legs. He is tied.')]),
        ('3  HIS ROLL', 'Back, and bigger: the whole of him one wheel of rats, off the walls and on.', W_['The roll'], 'middling: his roll stands; the wheel, the bounce and the track are new', [('roll1', 'He curls up. The rats run round and round, faster.'), ('roll2', 'Straight through the hall, a track of rats behind him.'), ('roll3', 'The second wall is one too many. He lies open.')]),
        ('4  FLUNG RATS', 'You keep your distance? He shakes himself like a wet dog.', W_['Flung rats'], 'small: rats in the air, and the bare side they leave', [('shake1', 'Nose to tail he shakes.'), ('shake2', 'They fly at you, teeth first, and follow a little.'), ('shake3', 'Where they sat he is bare, till they are home.')]),
    ])
    P2 = rows('THE RAT KING', 'His fight, drawn.  2 of 2', [
        ('5  THE SLUICES', 'Not his: the hall opens them by itself, now and then, the whole fight long.', W_['The sluices'], 'middling: today\'s sluices stand; the wave, the wheel, and that it takes rats are new', [('sluice1', 'The wheel turns, the grille lifts, water runs ahead.'), ('sluice2', 'Lead him into its way as it comes.'), ('sluice3', 'It washes a third of him down the drain.')]),
        ('', '', '', '', [('sluice4', 'A size smaller, his light bare, till they are back out of the pipes.'), (sz, 'His three sizes: whole, half, and hardly taller than you. The same rats, only fewer. The smaller he is, the quicker.')]),
        ('bar', 'HALF OF HIM', 'So many are gone for good that he does not hold together so well any more. Now he comes apart on purpose.'),
        ('6  THE RIVER', 'All of him pours over the floor and closes round you. One gap, and it moves.', W_['The river'], 'large: a stream of rats round the hero, and the little king to be struck in it', [('river1', 'He sinks down and runs out over the floor.'), ('river2', 'Round you, closer and closer. See the crown?'), ('river3', 'Hit him, and every one of them tumbles.')]),
        ('7  THE TOWER', 'They climb one another up to the vault, and fall over along a line.', W_['The tower'], 'large: the climb, the lean and the fall are new', [('tower1', 'They run together and climb.'), ('tower2', 'It leans. Its shadow lies where it will fall.'), ('tower3', 'Down, the whole length of it. Now they lie there.')]),
        ('bar', 'THE LAST OF HIM', 'Hardly taller than you, and twice as quick: the paw, the roll, the river, one upon the other. The water would take him whole.'),
        ('HIS END', 'They let go of one another.', '', 'middling: one scene, his own rats and jars', [('end1', 'Everything runs for the pipes.'), ('end2', 'The jars lie there shining. He looks about him.'), ('end3', 'And goes, dragging his crown behind him.')]),
    ], WORK)
    P1.save(f'{OUT}/his_fight_drawn.png', optimize=True); P2.save(f'{OUT}/his_fight_drawn_2.png', optimize=True); print(P1.size, P2.size)
def others():
    # his look: today and new, large; the king's face
    A = rows('THE RAT KING: HIS LOOK', 'Today and new, on the same floor, at the same nearness. Nothing of this is built.', [
        ('TODAY  |  NEW', 'The giant made of rats stays, and the little king on his head stays.', '', '', [(today(474, 330, 235, 50, 2.5), 'Today: three hundred small ones.'), ('look_new', 'New: one enormous rat, held together by rats you can see.')]),
        ('CLOSE', 'Every rat is a rat. The lamp jars he swallowed burn inside him.', '', '', [('look_side', 'His haunch, his ears, his cheeks: rats curled up. The great tail: tails.'), ('look_face', 'The little king. One torn ear, and a crown too big for him.')]),
        ('FROM OTHER SIDES', 'And bare, when many are gone.', '', '', [('turn_a', ''), ('turn_b', ''), ('turn_c', '')]),
    ]); A.save(f'{OUT}/look.png', optimize=True)
    # as black shapes
    names = ['new_whole', 'size2', 'size3', 'paw1', 'paw2', 'tail1', 'tail2', 'roll1', 'roll2', 'shake1', 'shake2', 'sluice2', 'sluice3', 'river2', 'river3', 'tower1', 'tower2', 'tower3', 'end1', 'end3']
    words = ['whole', 'half', 'small', 'the paw, back', 'the paw, round', 'the tail, up', 'the tail, round', 'the roll begins', 'the roll', 'he shakes', 'flung rats', 'the flood comes', 'it takes him', 'the river', 'struck', 'the tower climbs', 'it leans', 'down', 'they let go', 'he goes']
    G = Image.new('RGB', (2400, 5 * 312 + 60), PAPER); d = ImageDraw.Draw(G); d.text((PAD, 10), 'THE RAT KING IN BLACK SHAPES', font=FN(30), fill=INK)
    for i, (n, w) in enumerate(zip(names, words)):
        q = shot(n, True); k = min(590 / q.width, 276 / q.height); q = q.resize((round(q.width * k), round(q.height * k)), Image.LANCZOS); x, y = PAD + (i % 4) * 598, 58 + (i // 4) * 312; G.paste(q, (x, y)); d.text((x + 2, y + 280), w, font=FN(20), fill=INK)
    G.save(f'{OUT}/shapes.png', optimize=True)
def line_up(eye):
    # beside the four with his yes: their pictures out of the Drowned Eye's own line-up (art/eye-fight a095aaad3, eye-fight/line_up.png), on its ground
    E = Image.open(eye).convert('RGB'); gr = E.getpixel((5, 5)); L = Image.new('RGB', (2400, 1210), gr); d = ImageDraw.Draw(L)
    def me(q): a = np.asarray(q.convert('RGB')).astype(np.float32) / 255; m = np.abs(a - np.array(gr) / 255).max(-1) > 0.02; c = (a.max(-1) - a.min(-1))[m]; return f'mean {c.mean():.2f}   strong {100 * (c > 0.45).mean():.1f} in 100'
    def fig(n):
        J = json.load(open(f'{S}/act/{n}.json')); q = Image.frombytes('RGBA', (J['w'], J['h']), open(f'{S}/act/{n}.back', 'rb').read()); q = q.crop(q.getbbox()); b = Image.new('RGB', q.size, gr); b.paste(q, (0, 0), q); return b.resize((b.width * 2, b.height * 2), 0)
    x = 24
    for box, n in (((24, 20, 370, 490), 'THE STOKER'), ((414, 20, 880, 490), 'THE STAG'), ((24, 590, 540, 1062), 'THE WARDEN'), ((584, 590, 944, 1040), 'THE MOTH')):
        q = E.crop(box); L.paste(q, (x, 20 + 480 - q.height)); d.text((x, 510), n, font=FN(20), fill=(240, 238, 246)); d.text((x, 536), me(q), font=FN(17, False), fill=(200, 196, 212)); x += q.width + 60
    x = 24
    for n, t in (('line_whole', 'THE RAT KING, WHOLE'), ('line_half', 'HALF'), ('line_small', 'SMALL'), ('line_king', 'THE LITTLE KING, AND ONE OF HIS')):
        q = fig(n); L.paste(q, (x, 1130 - q.height)); d.text((x, 1138), t, font=FN(20), fill=(240, 238, 246)); d.text((x, 1164), me(q), font=FN(17, False), fill=(200, 196, 212)); print(t, q.size, me(q)); x += q.width + 40
    L.save(f'{OUT}/line_up.png', optimize=True)
if __name__ == '__main__' and len(sys.argv) >= 3:
    if len(sys.argv) == 3: pages(); others()
    elif sys.argv[3] == 'line': line_up(sys.argv[4])
