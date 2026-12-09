#!/usr/bin/env python3
# THE CENTIPEDE'S PICTURES FOR THE OWNER (art/centipede.ts), from the frames tools/centipede_peek.ts paints:
#   python3 tools/centipede_pictures.py <frames dir> <out dir>
#   python3 tools/centipede_pictures.py <frames dir> <out dir> [look stand strike poses walk reel death leap]
# look.png (beside the hero and the old crawler at game size, and all four sides close in), stand.mp4, strike.mp4, poses.png,
# walk.mp4, reel.mp4, death.mp4, leap.mp4: its frames painted with `meta`, `knight` and every list `all` (tools/centipede_peek.ts).
# Each film from its four sides, on the floor's tiles, carried over them as the game carries it (its walk, its skitter back), the
# hero where the game has him. The old crawler is taken from the game's own baked figure (godot/assets/monsters/crawler.json).
import json, os, subprocess, sys, shutil
from PIL import Image, ImageDraw, ImageFont

FR, OUT = sys.argv[1], sys.argv[2]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.makedirs(OUT, exist_ok=True)
CAN = json.load(open(os.path.join(FR, 'canvas.json')))
AX, AY = CAN['ax'], CAN['ay']
FLOOR = (54, 48, 60)
INK = (236, 230, 244)
DIM = (170, 162, 186)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def font(n, b=False):
    try: return ImageFont.truetype(BOLD if b else FONT, n)
    except Exception: return ImageFont.load_default()
SIDE_NAME = ['toward the camera, right', 'away, right', 'toward the camera, left', 'away, left']
META = json.load(open(os.path.join(FR, 'meta.json')))
STAND_N, ATTACK_N = META['lists']['stand']['frames'], META['lists']['attack']['frames']

def rgba(name):
    c = Image.open(os.path.join(FR, name + '.png')).convert('RGB')
    a = Image.open(os.path.join(FR, name + '.a.png')).convert('L')
    c.putalpha(a)
    return c

def cp(which, side, i):
    return rgba('cp-%s-%d-%d' % (which, side, i))

def knight(view, mirror):
    im = rgba('knight-' + view)
    k = json.load(open(os.path.join(FR, 'knight-%s.json' % view)))
    ax, ay = k['ax'], k['ay']
    if mirror:
        im = im.transpose(Image.FLIP_LEFT_RIGHT); ax = im.width - 1 - ax
    return im, ax, ay

def old_crawler(side, mirror):
    d = json.load(open(os.path.join(ROOT, 'godot/assets/monsters/crawler.json')))
    sheet = Image.open(os.path.join(ROOT, 'godot/assets/monsters', d['sheets'][0])).convert('RGBA')
    idx = None
    at = d['at']
    for j in range(0, len(at), 4):
        if at[j] == side and at[j + 1] == 0 and at[j + 2] == 0: idx = at[j + 3]
    s, x, y, w, h, part = d['frames'][idx]
    p = d['parts'][part]
    im = sheet.crop((x, y, x + w, y + h))
    den = p.get('density', 1)
    ax, ay = p['ax'] * den, p['ay'] * den
    if mirror:
        im = im.transpose(Image.FLIP_LEFT_RIGHT); ax = w - 1 - ax
    return im, ax, ay

def lay(dst, im, ax, ay, x, y):
    dst.alpha_composite(im, (int(round(x - ax)), int(round(y - ay))))

def union_box(names, pad=6):
    b = None
    for n in names:
        bb = Image.open(os.path.join(FR, n + '.a.png')).convert('L').getbbox()
        if bb is None: continue
        b = bb if b is None else (min(b[0], bb[0]), min(b[1], bb[1]), max(b[2], bb[2]), max(b[3], bb[3]))
    return (b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad)

def up(im, k):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)

def text(d, xy, s, n=16, fill=INK, b=False, anchor='la'):
    d.text(xy, s, font=font(n, b), fill=fill, anchor=anchor)

# ---------------------------------------------------------------- look.png
def look():
    k = 2
    # 1) at game size (each picture pixel shown k times, as on a big phone): the hero, the old crawler, the centipede
    kn, kax, kay = knight('front', False)
    oc, oax, oay = old_crawler(0, False)
    row = Image.new('RGBA', (400, 100), FLOOR + (255,))
    lay(row, kn, kax, kay, 40, 84)
    lay(row, oc, oax, oay, 125, 84)
    lay(row, cp('stand', 0, 0), AX, AY, 340, 84)
    small = row
    row = up(row, k)
    # 2) close in, all four sides, each truly turned
    box = union_box(['cp-stand-%d-%d' % (v, i) for v in range(4) for i in range(STAND_N)])
    cells = []
    for v in range(4):
        c = Image.new('RGBA', (CAN['w'], CAN['h']), FLOOR + (255,))
        c.alpha_composite(cp('stand', v, 0))
        cells.append(up(c.crop(box), 3))
    cw, ch = cells[0].size
    W = max(row.width + 24 + small.width, cw * 2 + 12) + 40
    H = 60 + row.height + 70 + (ch + 34) * 2 + 20
    o = Image.new('RGB', (W, H), (18, 16, 24))
    d = ImageDraw.Draw(o)
    text(d, (20, 16), 'The giant centipede (floor 7), beside the hero and the old crawler', 22, b=True)
    y = 56
    o.paste(row.convert('RGB'), (20, y))
    # (and as small as a phone shows it, one picture pixel to a screen pixel)
    o.paste(small.convert('RGB'), (20 + row.width + 24, y + row.height - small.height))
    text(d, (20 + row.width + 24, y + row.height + 6), 'the same, phone size', 15, DIM)
    text(d, (20 + 40 * k, y + row.height + 6), 'hero', 15, DIM, anchor='ma')
    text(d, (20 + 125 * k, y + row.height + 6), 'old crawler', 15, DIM, anchor='ma')
    text(d, (20 + 290 * k, y + row.height + 6), 'new: giant centipede (2x)', 15, INK, b=True, anchor='ma')
    y += row.height + 34
    text(d, (20, y), 'Close in (3x), painted truly from each of the four sides the game shows (none is another flipped):', 17)
    y += 30
    for v in range(4):
        cx = 20 + (v % 2) * (cw + 12)
        cy = y + (v // 2) * (ch + 34)
        o.paste(cells[v].convert('RGB'), (cx, cy))
        text(d, (cx + 8, cy + ch + 6), SIDE_NAME[v], 15, DIM)
    o.save(os.path.join(OUT, 'look.png'))

# ---------------------------------------------------------------- the floor, the hero, and where the game carries it
TILE = 32 / (2 / 3) ** 0.5 / 1.65  # a tile, in its own lengths (art/centipede.ts TILE_PX / SCALE)
SIDES4 = (0, 1, 2, 3)
HERO_VIEW = {0: ('back', True), 1: ('front', True), 2: ('back', False), 3: ('front', False)}

def fwd(side):
    return META['sides'][side]['fwd']

def hero_spot(side):
    # (his feet a little past the target, his shin's front where its fangs close: 42 picture pixels before it, the target 38)
    f = META['sides'][side]['foot']
    fx, fy = fwd(side)
    k = 4 / 1.65
    return f[0] + fx * k, f[1] + fy * k

HERO = {v: hero_spot(v) for v in SIDES4}

def floor_cell(w, h, ox, oy):
    # the floor's tiles, fixed to the rock (`ox`, `oy` where its floor point is on the cell): a tile is 32 by 16 on the screen
    c = Image.new('RGBA', (w, h), FLOOR + (255,))
    d = ImageDraw.Draw(c)
    line = (68, 62, 76, 255)
    for k in range(-30, 31):
        for (px, py), (dx, dy) in ((((32 * k), (-16 * k)), (32, 16)), (((32 * k), (16 * k)), (32, -16))):
            x0, y0 = ox + px, oy + py
            d.line([(x0 - dx * 30, y0 - dy * 30), (x0 + dx * 30, y0 + dy * 30)], fill=line, width=1)
    return c

# (from its bite till it lets go it is drawn over the hero it bites: act1/crawler.gd BITE_OVER)
BITE_OVER = {'attack': (0.36, 0.56), 'leap': (0.7, 0.84)}

def shot(which, side, i, off=(0, 0), hero=None, alpha=1.0):
    """One frame on its floor, its floor point carried `off` (picture pixels) over the rock; the hero at `hero` (or not)."""
    W, H = CAN['w'] + 160, CAN['h'] + 120
    ox, oy = 80, 60
    c = floor_cell(W, H, ox + AX, oy + AY)
    im = cp(which, side, i)
    if alpha < 1:
        a = im.getchannel('A').point(lambda p: int(p * alpha))
        im.putalpha(a)
    x, y = ox + off[0], oy + off[1]
    if hero is not None:
        kn, kax, kay = knight(*HERO_VIEW[side])
        hx, hy = hero
        # (whoever is nearer the eye, lower on the screen, drawn over: the game's own order; it over him while it bites him)
        w = BITE_OVER.get(which)
        if hy + oy > AY + y and not (w and w[0] <= i / 30 + 1e-6 < w[1]):
            c.alpha_composite(im, (int(round(x)), int(round(y))))
            lay(c, kn, kax, kay, hx + ox, hy + oy)
        else:
            lay(c, kn, kax, kay, hx + ox, hy + oy)
            c.alpha_composite(im, (int(round(x)), int(round(y))))
    else:
        c.alpha_composite(im, (int(round(x)), int(round(y))))
    return c

def box_of(items, pad=10):
    """The box round every frame given (which, side, i, off) and the hero where given, on the cell `shot` lays."""
    b = None
    for (which, side, i, off, hero) in items:
        bb = Image.open(os.path.join(FR, 'cp-%s-%d-%d.a.png' % (which, side, i))).convert('L').getbbox()
        if bb is None:
            continue
        bb = (bb[0] + 80 + off[0], bb[1] + 60 + off[1], bb[2] + 80 + off[0], bb[3] + 60 + off[1])
        if hero is not None:
            hx, hy = hero
            bb = (min(bb[0], hx + 80 - 22), min(bb[1], hy + 60 - 62), max(bb[2], hx + 80 + 22), max(bb[3], hy + 60 + 6))
        b = bb if b is None else (min(b[0], bb[0]), min(b[1], bb[1]), max(b[2], bb[2]), max(b[3], bb[3]))
    return (int(b[0] - pad), int(b[1] - pad), int(b[2] + pad), int(b[3] + pad))

def grid4(cells, top, bottom=None):
    cw = max(c.width for c in cells); ch = max(c.height for c in cells)
    W = cw * 2 + 12 + 40
    H = ch * 2 + 34 * 2 + 48 + (40 if bottom else 10)
    o = Image.new('RGB', (W, H), (18, 16, 24))
    d = ImageDraw.Draw(o)
    text(d, (20, 12), top, 20, b=True)
    for v, c in enumerate(cells):
        x = 20 + (v % 2) * (cw + 12)
        y = 44 + (v // 2) * (ch + 34)
        o.paste(c.convert('RGB'), (x, y))
        text(d, (x + 4, y + ch + 6), SIDE_NAME[v], 14, DIM)
    if bottom:
        text(d, (20, H - 34), bottom, 19, (255, 214, 150), b=True)
    return o

def back_off(side, lengths):
    # its floor point carried back `lengths` of its own (the rock carried forward under it as much)
    fx, fy = fwd(side)
    return (-fx * lengths, -fy * lengths)

# ---------------------------------------------------------------- stand.mp4
def stand():
    sides = (0, 1)
    boxes = {v: union_box(['cp-stand-%d-%d' % (v, i) for i in range(STAND_N)]) for v in sides}
    frames = []
    for loop in range(5):
        for i in range(STAND_N):
            cells = []
            for v in sides:
                c = Image.new('RGBA', (CAN['w'], CAN['h']), FLOOR + (255,))
                c.alpha_composite(cp('stand', v, i))
                cells.append(up(c.crop(boxes[v]), 4))
            frames.append(side_by_side(cells, 'Standing: never still (4x, game speed)', names=[SIDE_NAME[v] for v in sides]))
    film(frames, 'stand.mp4', 10)

def side_by_side(cells, top, bottom=None, names=None):
    cw = max(c.width for c in cells); ch = max(c.height for c in cells)
    W = cw * len(cells) + 12 * (len(cells) - 1) + 40
    H = ch + 100
    o = Image.new('RGB', (W, H), (18, 16, 24))
    d = ImageDraw.Draw(o)
    text(d, (20, 14), top, 20, b=True)
    for j, c in enumerate(cells):
        x = 20 + j * (cw + 12)
        o.paste(c.convert('RGB'), (x, 48))
        if names: text(d, (x + 6, 52), names[j], 14, DIM)
    if bottom: text(d, (20, 48 + ch + 12), bottom, 20, (255, 214, 150), b=True)
    return o

def encode(dirn, name, fps):
    out = os.path.join(OUT, name)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(fps), '-i', os.path.join(dirn, 'f%05d.png'),
                    '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', '-c:v', 'libx264', '-crf', '26', '-preset', 'slow',
                    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', out], check=True)
    shutil.rmtree(dirn)
    print(name, os.path.getsize(out) // 1024, 'KB')

def film(frames, name, fps):
    dirn = os.path.join(OUT, '_' + name)
    os.makedirs(dirn, exist_ok=True)
    for n, f in enumerate(frames):
        f.convert('RGB').save(os.path.join(dirn, 'f%05d.png' % n))
    encode(dirn, name, fps)

def film4(name, plan, top_of, k=2):
    """A film of the four sides at 30 a second: `plan` a list of (which, i, off_of(side), hero_of(side) or None, label, alpha)."""
    boxes = {v: box_of([(w, v, i, off(v), hero(v) if hero else None) for (w, i, off, hero, _, _) in plan]) for v in SIDES4}
    frames = []
    for n, (w, i, off, hero, label, alpha) in enumerate(plan):
        cells = [up(shot(w, v, i, off(v), hero(v) if hero else None, alpha).crop(boxes[v]), k) for v in SIDES4]
        frames.append(grid4(cells, top_of(n), label))
    film(frames, name, 30)

STILL = lambda v: (0, 0)

def held(which, i, n, label=None, top=None, off=STILL, hero=None, alpha=1.0):
    return [(which, i, off, hero, label, alpha)] * n

def stand_for(n, label=None, off=STILL, hero=None, start=0):
    # (the stand at 10 a second, shown at 30)
    return [('stand', (start + j // 3) % STAND_N, off, hero, label, 1.0) for j in range(n)]

# ---------------------------------------------------------------- walk.mp4
def walk():
    fps = META['lists']['walk']['fps']
    n = META['lists']['walk']['frames']
    secs = 2.0
    plan = []
    for speed, label in ((1.0, None), (0.5, 'Half speed: each foot grips the tile it is on until it lifts')):
        steps = int(round(secs * 30 / speed))
        for j in range(steps):
            t = j / 30 * speed
            i = int(t * fps + 1e-9) % n
            # (the game carries it on as it walks, 1.4 tiles a second; its picture changes 16 times a second)
            plan.append(('walk', i, (lambda tt: (lambda v: back_off(v, -1.4 * TILE * tt)))(t), None, label, 1.0))
        plan += held('walk', 0, 15, label, off=(lambda v: back_off(v, -1.4 * TILE * secs)))
    film4('walk.mp4', plan, lambda n: 'Its walk at the game\'s pace, 1.4 tiles a second (2x), from its four sides')

# ---------------------------------------------------------------- reel.mp4
def reel():
    n = META['lists']['reel']['frames']
    plan = []
    for rep in range(3):
        plan += stand_for(15)
        plan += [('reel', i, STILL, None, None, 1.0) for i in range(n)]
    plan += stand_for(12)
    lab = 'Half speed: its plates bunch, its head jerks back, its antennae flick'
    for i in range(n):
        plan += [('reel', i, STILL, None, lab, 1.0)] * 2
    plan += stand_for(20, lab)
    film4('reel.mp4', plan, lambda k: 'Struck: its reel (2x, game speed, then half)')

# ---------------------------------------------------------------- death.mp4
def death():
    n = META['lists']['die']['frames']
    plan = stand_for(15)
    for i in range(n):
        lab = 'It rolls onto its side and curls' if i < 12 else ('Its legs curl in' if i < 24 else 'Still; its eyes go out, its plates crack')
        plan.append(('die', i, STILL, None, lab, 1.0))
    plan += held('die', n - 1, 30, 'It lies there (30 s in the game)')
    for j in range(45):
        plan.append(('die', n - 1, STILL, None, 'Then fades, as every monster does (1.5 s)', 1 - (j + 1) / 45))
    plan += held('die', n - 1, 15, 'Then fades, as every monster does (1.5 s)', alpha=0.0)
    film4('death.mp4', plan, lambda k: 'Its death (2x, game speed)')

# ---------------------------------------------------------------- leap.mp4
LEAP_DRAG = (0.82, 1.3, 1.6)  # act1/crawler.gd LEAP: the hero dragged back 1.6 tiles from 0.82 s to 1.3 s

def leap_hero(t):
    a, b, tiles = LEAP_DRAG
    k = min(1.0, max(0.0, (t - a) / (b - a)))
    def at(v):
        hx, hy = HERO[v]
        dx, dy = back_off(v, tiles * TILE * k)
        return (hx + dx, hy + dy)
    return at

def leap_label(t):
    if t < 0.12: return 'GATHER: low, drawn in'
    if t < 0.35: return 'REAR: its front half up into a tower, as tall as the hero'
    if t < 0.5: return 'TOWER: swaying, tipping toward him'
    if t < 0.72: return 'DROP: it falls on him like a tree'
    if t < 0.82: return 'GRAB: its fangs shut on him as it lands'
    return 'HAUL: it hauls him back 1.6 tiles with it (as the game drags him), and comes to its stand'

def leap_off(i):
    g = META['ground']['leap'][i]
    return lambda v: back_off(v, g)

def leap():
    n = META['lists']['leap']['frames']
    end = META['ground']['leap'][n - 1]
    there = lambda v: back_off(v, end)
    plan = []
    for rep in range(2):
        plan += stand_for(15, hero=lambda v: HERO[v])
        plan += [('leap', i, leap_off(i), leap_hero(i / 30), None, 1.0) for i in range(n)]
        plan += held('leap', n - 1, 10, off=there, hero=leap_hero(9))
    plan += stand_for(12, hero=lambda v: HERO[v])
    for i in range(n):
        plan += [('leap', i, leap_off(i), leap_hero(i / 30), leap_label(i / 30), 1.0)] * 2
    plan += held('leap', n - 1, 20, leap_label(2), off=there, hero=leap_hero(9))
    film4('leap.mp4', plan, lambda k: 'Its leap, from its four sides (2x, game speed, then half)')

# ---------------------------------------------------------------- strike.mp4 and poses.png
def strike_label(i):
    t = i / 30
    if t < 0.07: return 'READY: head down, fangs part'
    if t < 0.2: return 'REAR: the front third rears up high'
    if t < 0.29: return 'HOLD: up, trembling (the warning)'
    if t < 0.36: return 'STRIKE: down onto you, lightning fast'
    if t < 0.4: return 'BITE: the fangs close on your shin'
    if t < 0.53: return 'HOLD-ON: grips and shakes'
    return 'RECOVER: lets go and skitters back half its length'

def strike_off(i):
    g = META['ground']['attack'][i]
    return lambda v: back_off(v, g)

def strike():
    hero = lambda v: HERO[v]
    plan = []
    end = META['ground']['attack'][ATTACK_N - 1]
    there = lambda v: back_off(v, end)
    for rep in range(2):
        plan += stand_for(15, hero=hero)
        plan += [('attack', i, strike_off(i), hero, None, 1.0) for i in range(ATTACK_N)]
        plan += stand_for(12, off=there, hero=hero)
    plan += stand_for(12, hero=hero)
    for i in range(ATTACK_N):
        plan += [('attack', i, strike_off(i), hero, strike_label(i), 1.0)] * 2
    plan += stand_for(20, strike_label(ATTACK_N), off=there, hero=hero)
    film4('strike.mp4', plan, lambda k: 'The fang strike, from its four sides (2x, game speed, then half)')

POSE_FRAMES = [('Ready', 2), ('Rear', 5), ('Hold', 7), ('Strike', 10), ('Bite', 11), ('Hold-on', 14), ('Skitter back', 24), ('Stand', 36)]
def poses():
    hero = lambda v: HERO[v]
    boxes = {v: box_of([('attack', v, i, strike_off(i)(v), hero(v)) for i in range(ATTACK_N)]) for v in SIDES4}
    k = 2
    rows = [[up(shot('attack', v, i, strike_off(i)(v), hero(v)).crop(boxes[v]), k) for (_, i) in POSE_FRAMES] for v in SIDES4]
    cw = max(c.width for r in rows for c in r)
    cols = 4
    nrow = (len(POSE_FRAMES) + cols - 1) // cols
    W = cols * (cw + 10) + 30
    H = 60 + sum(nrow * (r[0].height + 34) + 40 for r in rows)
    o = Image.new('RGB', (W, H), (18, 16, 24))
    d = ImageDraw.Draw(o)
    text(d, (20, 14), 'The fang strike, its key poses (2x), from its four sides', 22, b=True)
    y = 56
    for r, v in enumerate(SIDES4):
        text(d, (20, y), 'Seen ' + SIDE_NAME[v], 17, DIM)
        y += 28
        ch = rows[r][0].height
        for j, (nm, i) in enumerate(POSE_FRAMES):
            x = 20 + (j % cols) * (cw + 10)
            yy = y + (j // cols) * (ch + 34)
            o.paste(rows[r][j].convert('RGB'), (x, yy))
            text(d, (x + 4, yy + ch + 4), '%d. %s  (%.2f s)' % (j + 1, nm, i / 30), 15, INK, b=True)
        y += nrow * (ch + 34) + 12
    o.save(os.path.join(OUT, 'poses.png'))

# ---------------------------------------------------------------- bites.png: its head beside his legs, from the sides toward the eye
def bites():
    hero = lambda v: HERO[v]
    k = 4
    cells = []
    for v in (0, 2):
        box = box_of([('attack', v, i, strike_off(i)(v), hero(v)) for i in (11, 13, 15)], 8)
        cells.append([up(shot('attack', v, i, strike_off(i)(v), hero(v)).crop(box), k) for i in (11, 13, 15)])
    cw, ch = cells[0][0].size
    o = Image.new('RGB', (cw * 3 + 2 * 10 + 40, (ch + 34) * 2 + 60), (18, 16, 24))
    d = ImageDraw.Draw(o)
    text(d, (20, 14), 'The bite and its hold-on from the sides toward the eye (4x): its head beside his legs', 20, b=True)
    for r, v in enumerate((0, 2)):
        for j, i in enumerate((11, 13, 15)):
            x, y = 20 + j * (cw + 10), 50 + r * (ch + 34)
            o.paste(cells[r][j].convert('RGB'), (x, y))
            text(d, (x + 4, y + ch + 4), '%s, %.2f s' % (SIDE_NAME[v], i / 30), 14, DIM)
    o.save(os.path.join(OUT, 'bites.png'))

what = sys.argv[3:] or ['look', 'stand', 'strike', 'poses', 'walk', 'reel', 'death', 'leap']
for w in what:
    globals()[w]()
