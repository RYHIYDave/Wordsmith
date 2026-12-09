#!/usr/bin/env python3
# THE CENTIPEDE'S PICTURES FOR THE OWNER (art/centipede.ts), from the frames tools/centipede_peek.ts paints:
#   python3 tools/centipede_pictures.py <frames dir> <out dir>
# look.png (beside the hero and the old crawler at game size, and all four sides close in), stand.mp4, strike.mp4, poses.png.
# The old crawler is taken from the game's own baked figure (godot/assets/monsters/crawler.json).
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
STAND_N, ATTACK_N = 16, 28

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

# ---------------------------------------------------------------- the hero where the fangs close (frame 11, the bite)
def hero_spot(side):
    im = cp('attack', side, 12).convert('RGB')
    a = Image.open(os.path.join(FR, 'cp-attack-%d-12.a.png' % side)).convert('L')
    sx = sy = n = 0
    px, pa = im.load(), a.load()
    for yy in range(im.height):
        for xx in range(im.width):
            r, g, b = px[xx, yy]
            if pa[xx, yy] > 128 and r > 235 and g > 190:
                sx += xx; sy += yy; n += 1
    fx, fy = sx / n, sy / n + 3.5  # the flash is at the shin, 3.5 above the floor
    # his feet a little past it, the way the strike goes
    return AX + (fx - AX) * 42 / 38, AY + (fy - AY) * 42 / 38

HERO_VIEW = {0: ('back', True), 1: ('front', True), 2: ('back', False), 3: ('front', False)}

def scene(which, side, i, box, hero=True):
    c = Image.new('RGBA', (CAN['w'] + 80, CAN['h'] + 80), FLOOR + (255,))
    ox, oy = 40, 40
    hx, hy = HERO[side]
    kn, kax, kay = knight(*HERO_VIEW[side])
    behind = side in (1, 3)
    if hero and behind: lay(c, kn, kax, kay, hx + ox, hy + oy)
    c.alpha_composite(cp(which, side, i), (ox, oy))
    if hero and not behind: lay(c, kn, kax, kay, hx + ox, hy + oy)
    return c.crop(box)

def scene_box(side):
    b = union_box(['cp-attack-%d-%d' % (side, i) for i in range(ATTACK_N)] + ['cp-stand-%d-%d' % (side, i) for i in range(STAND_N)])
    hx, hy = HERO[side]
    b = (min(b[0], hx - 30), min(b[1], hy - 66), max(b[2], hx + 30), max(b[3], hy + 10))
    return (b[0] + 40, b[1] + 40, b[2] + 40, b[3] + 40)

def strike_label(i):
    t = i / 30
    if t < 0.1: return 'READY: head down, fangs part'
    if t < 0.2: return 'REAR: the front half rears up high'
    if t < 0.29: return 'HOLD: up, trembling (the warning)'
    if t < 0.36: return 'STRIKE: drops onto you, lightning fast'
    if t < 0.4: return 'IMPACT: the fangs close on your shin'
    if t < 0.53: return 'HOLD-ON: grips and shakes'
    return 'RECOVER: lets go, back down low, skitters back'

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

# ---------------------------------------------------------------- strike.mp4 and poses.png
STRIKE_SIDES = (0, 1)
def strike():
    boxes = {v: scene_box(v) for v in STRIKE_SIDES}
    def cells(which, i):
        return [up(scene(which, v, i, boxes[v]), 3) for v in STRIKE_SIDES]
    frames = []
    names = [SIDE_NAME[v] for v in STRIKE_SIDES]
    def idle(n, start, title):
        for j in range(n):  # the stand at 10 a second, shown at 30
            f = side_by_side(cells('stand', (start + j // 3) % STAND_N), title, names=names)
            frames.append(f)
    for rep in range(2):
        idle(15, 0, 'The fang strike at game speed (3x)')
        for i in range(ATTACK_N):
            frames.append(side_by_side(cells('attack', i), 'The fang strike at game speed (3x)', names=names))
    idle(15, 0, 'The fang strike at game speed (3x)')
    for i in range(ATTACK_N):
        f = side_by_side(cells('attack', i), 'The same strike at half speed', strike_label(i), names=names)
        frames += [f, f]
    idle(20, 0, 'The same strike at half speed')
    film(frames, 'strike.mp4', 30)

POSE_FRAMES = [('Ready', 2), ('Rear', 5), ('Hold', 7), ('Strike', 10), ('Impact', 11), ('Hold-on', 14), ('Recover', 20)]
def poses():
    boxes = {v: scene_box(v) for v in STRIKE_SIDES}
    k = 3
    rows = [[up(scene('attack', v, i, boxes[v]), k) for (_, i) in POSE_FRAMES] for v in STRIKE_SIDES]
    cw = max(c.width for r in rows for c in r)
    cols = 4
    nrow = (len(POSE_FRAMES) + cols - 1) // cols
    W = cols * (cw + 10) + 30
    H = 60 + sum(nrow * (r[0].height + 34) + 40 for r in rows)
    o = Image.new('RGB', (W, H), (18, 16, 24))
    d = ImageDraw.Draw(o)
    text(d, (20, 14), 'The fang strike, its key poses (3x), from two sides', 22, b=True)
    y = 56
    for r, v in enumerate(STRIKE_SIDES):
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

HERO = {v: hero_spot(v) for v in STRIKE_SIDES}
what = sys.argv[3:] or ['look', 'stand', 'strike', 'poses']
for w in what:
    globals()[w]()
