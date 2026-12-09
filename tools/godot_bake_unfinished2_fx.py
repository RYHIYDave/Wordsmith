# THE GODOT PORT: FLOOR 6'S UNFINISHED MADE AGAIN, WHAT HE LAYS ON THE FLOOR AND THROWS (his word, 8 Dec 2026: “Redo means redo, not
# reuse”), on a sheet of his own: godot/assets/fx/uf2fx.png and uf2fx.json ({pics: {name: [x, y, w, h, ox, oy]}}, picture pixels,
# (ox, oy) where the picture's top left is from its floor point), read by scripts/act1/unfinished_marks.gd.
#   - his block and his boulder, sculpted as he is (tools/unfinished2_fx_pics.ts, into /tmp/uf2fx);
#   - THE TERRACE CRACKED where his foot or his fists came down: cracks running out from a hollow, their fire still in them as they
#     open, cooling to dark (`cracks_<n>`: four as they open, four as they cool; `cracks_s_<n>` the fist's, smaller);
#   - HIS WARNINGS, the same cracks glowing in the floor before it splits (`warn_<n>`, `warn_s_<n>`, four as they race out);
#   - THE CRASH where a block comes down or a boulder breaks: a ring of the cliff's dust thrown out low, chips of it flying and falling,
#     thinning away (`crash_<n>`, 15 a second).
# Painted on the game's grain (two picture pixels to a game pixel), lit from the upper left; the floor's tile 64 by 32 picture pixels.
#   python3 tools/godot_bake_unfinished2_fx.py [/tmp/uf2fx] [godot/assets/fx]
import json, math, os, sys
from PIL import Image

SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/uf2fx'
DST = sys.argv[2] if len(sys.argv) > 2 else 'godot/assets/fx'
TILE_X, TILE_Y = 32.0, 16.0  # a tile's step on the screen along x and y (picture pixels): to_screen(x, y) = ((x - y) * 32, (x + y) * 16)
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
DARK = (0x2a, 0x26, 0x32)
CRACK = (0x46, 0x3f, 0x52)
LIP = (0xa3, 0x9b, 0xae)
HOLLOW = (0x62, 0x5a, 0x6e)
FIRE = [(0x4e, 0x0c, 0x26), (0xc0, 0x20, 0x6a), (0xff, 0x4f, 0x8a), (0xff, 0xb0, 0x70), (0xff, 0xf0, 0xa0)]
DUST = [(0x6e, 0x66, 0x7c), (0x93, 0x8b, 0xa0), (0xbc, 0xb4, 0xc4), (0xd8, 0xd2, 0xde)]
CHIPS = [(0x2e, 0x29, 0x36), (0x4a, 0x43, 0x56), (0x7e, 0x74, 0x89), (0xa3, 0x9b, 0xae)]


def h(*a):
    v = math.sin(a[0] * 127.1 + (a[1] if len(a) > 1 else 0) * 311.7 + (a[2] if len(a) > 2 else 0) * 74.7) * 43758.5453
    return v - math.floor(v)


def scr(x, y):
    return ((x - y) * TILE_X, (x + y) * TILE_Y)


class Canvas:
    def __init__(self, w, h, ox, oy):
        self.im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        self.px = self.im.load()
        self.w, self.h, self.ox, self.oy = w, h, ox, oy

    def cell(self, x, y, c, k=2):
        x0 = int((x + self.ox) // k) * k
        y0 = int((y + self.oy) // k) * k
        for yy in range(y0, y0 + k):
            for xx in range(x0, x0 + k):
                if 0 <= xx < self.w and 0 <= yy < self.h:
                    self.px[xx, yy] = c + (255,)

    def line(self, a, b, c, k=2):
        n = max(1, int(math.hypot(b[0] - a[0], b[1] - a[1]) / (k * 0.7)))
        for i in range(n + 1):
            u = i / n
            self.cell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, c, k)


def crack_paths(R, seed, n):
    # cracks running out from where it struck, wandering, forking: floor points (tiles), each path a list of points
    paths = []
    for i in range(n):
        a = (i + h(seed, i, 1) * 0.7) / n * math.tau
        pts = [(math.cos(a) * 0.25, math.sin(a) * 0.25)]
        r = 0.25
        x, y = pts[0]
        while r < R * (0.7 + 0.3 * h(seed, i, 2)):
            a += (h(seed, i, len(pts) + 3) - 0.5) * 0.7
            step = 0.16 + 0.1 * h(seed, i, len(pts) + 40)
            x += math.cos(a) * step
            y += math.sin(a) * step
            r = math.hypot(x, y)
            pts.append((x, y))
        paths.append(pts)
        # (a fork off it, part way out)
        if h(seed, i, 99) < 0.6 and len(pts) > 6:
            k = int(len(pts) * (0.3 + 0.3 * h(seed, i, 98)))
            fx, fy = pts[k]
            b = a + (0.6 if h(seed, i, 97) < 0.5 else -0.6)
            fork = [(fx, fy)]
            for j in range(int(len(pts) * 0.4)):
                b += (h(seed, i, j + 200) - 0.5) * 0.6
                fx += math.cos(b) * 0.17
                fy += math.sin(b) * 0.17
                fork.append((fx, fy))
            paths.append(fork)
    return paths


def cracks(R, seed, grow, heat, warn=False):
    # THE TERRACE CRACKED: a hollow where it struck, cracks out from it (as far as `grow` of each), their fire (`heat`, 1 fresh to 0 cold)
    W = int(R * 2 * TILE_X * 2 + 40)
    H = int(R * 2 * TILE_Y * 2 + 40)
    C = Canvas(W, H, W // 2, H // 2)
    # (the hollow: a dished oval, its rim of chips)
    rr = 0.42 + 0.08 * R / 3.3
    for gy in range(-int(rr * TILE_Y * 2) - 4, int(rr * TILE_Y * 2) + 5, 2):
        for gx in range(-int(rr * TILE_X * 2) - 4, int(rr * TILE_X * 2) + 5, 2):
            d = math.hypot(gx / (rr * TILE_X * 2), gy / (rr * TILE_Y * 2))
            if d < 1:
                if warn:
                    # (HIS WARNING: no hollow yet, only the floor glowing where his foot will drive it in)
                    if (gx // 2 + gy // 2) % 2 == 0 or d < 0.5:
                        C.cell(gx, gy, FIRE[3] if d < 0.45 else FIRE[2])
                else:
                    C.cell(gx, gy, DARK if d < 0.55 else HOLLOW if gy > 0 else LIP)
    if heat > 0.3:
        for k in range(14):
            a = h(seed, k, 7) * math.tau
            C.cell(math.cos(a) * rr * TILE_X * 0.8, math.sin(a) * rr * TILE_Y * 0.8, FIRE[3 if heat > 0.7 else 2])
    for pts in crack_paths(R, seed, 8 if R > 2 else 6):
        m = max(2, int(len(pts) * grow))
        for j in range(1, m):
            a = scr(*pts[j - 1])
            b = scr(*pts[j])
            out = j / len(pts)
            # (a main crack wide near the hollow, narrowing out; its far lip catching the light)
            k = 4 if (out < 0.55 and len(pts) > 8) else 2
            if warn:
                # (HIS WARNING: where the cracks will run, glowing in the floor before it splits, hottest near where his foot comes down)
                C.line(a, b, FIRE[3] if out < 0.3 else FIRE[2] if out < 0.7 else FIRE[1], k)
                continue
            C.line((a[0], a[1] - k), (b[0], b[1] - k), LIP, 2)
            C.line(a, b, CRACK if out > 0.75 else DARK, k)
            if heat > 0 and out < 0.2 + 0.8 * heat:
                hot = heat * (1 - out * 0.6)
                c = FIRE[4] if hot > 0.8 else FIRE[3] if hot > 0.55 else FIRE[2] if hot > 0.3 else FIRE[1]
                if j % 2 == 0 or hot > 0.5:
                    C.cell((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, c)
    return C


def crash(k, seed):
    # THE CRASH: a ring of the cliff's dust thrown out low along the floor, chips flung up and falling back, thinning (k: 0 to 1)
    R = 1.5
    W = int(R * 2 * TILE_X * 2 + 60)
    H = int(R * 2 * TILE_Y * 2 + 140)
    C = Canvas(W, H, W // 2, H - int(R * TILE_Y * 2) - 30)
    n = 14
    for i in range(n):
        a = (i + h(seed, i, 1) * 0.5) / n * math.tau
        go = R * (0.25 + 0.75 * (1 - (1 - k) ** 2.4)) * (0.8 + 0.3 * h(seed, i, 2))
        x, y = scr(math.cos(a) * go, math.sin(a) * go)
        y -= 6 + 10 * k * h(seed, i, 3)
        pr = (8 + 10 * h(seed, i, 4)) * (0.6 + 0.8 * k)
        fade = max(0.0, (k - 0.35) / 0.65)
        for gy in range(int(-pr) - 2, int(pr) + 3, 2):
            for gx in range(int(-pr) - 2, int(pr) + 3, 2):
                ang = math.atan2(gy, gx)
                rad = pr * (0.82 + 0.18 * math.sin(ang * 3 + i))
                d = math.hypot(gx, gy)
                if d > rad:
                    continue
                if fade > 0 and BAYER[int((y + gy) // 2) % 4][int((x + gx) // 2) % 4] / 16 < fade:
                    continue
                lit = (-gx * 0.6 - gy * 0.8) / max(1, rad)
                t = 2 if lit > 0.25 else 1 if lit > -0.35 else 0
                C.cell(x + gx, y + gy, DUST[t + (1 if lit > 0.6 else 0)])
    # (the burst at its middle: a puff of the dust, thinning as the ring goes out)
    if k < 0.6:
        pr = 16 + 22 * k
        for gy in range(int(-pr), int(pr) + 1, 2):
            for gx in range(int(-pr * 1.6), int(pr * 1.6) + 1, 2):
                if math.hypot(gx / 1.6, gy) > pr or BAYER[(gy // 2) % 4][(gx // 2) % 4] / 16 < k / 0.6:
                    continue
                C.cell(gx, gy - 10, DUST[2 if gy < 0 else 1])
    for i in range(18):
        a = h(seed, i, 11) * math.tau
        sp = 60 + 90 * h(seed, i, 12)
        up = 120 + 160 * h(seed, i, 13)
        t = k * 1.0
        z = up * t - 0.5 * 900 * t * t
        if z < 0:
            continue
        x, y = scr(math.cos(a) * sp * t / 40, math.sin(a) * sp * t / 40)
        big = 2 if h(seed, i, 14) < 0.6 else 4
        C.cell(x, y - z, CHIPS[int(h(seed, i, 15) * 3) + (1 if i % 3 == 0 else 0)], big)
    return C


def main():
    pics = {}
    ims = []
    info = json.load(open(os.path.join(SRC, 'info.json')))
    for name, a in info.items():
        im = Image.open(os.path.join(SRC, name + '.png')).convert('RGBA')
        ims.append((name, im, a['ax'], a['ay']))
    for g in range(4):
        C = cracks(3.3, 17, (g + 1) / 4, 1.0)
        ims.append(('cracks_%d' % g, C.im, C.ox, C.oy))
        C = cracks(1.4, 23, (g + 1) / 4, 1.0)
        ims.append(('cracks_s_%d' % g, C.im, C.ox, C.oy))
    for c in range(4):
        C = cracks(3.3, 17, 1.0, 0.75 - c * 0.25)
        ims.append(('cracks_%d' % (4 + c), C.im, C.ox, C.oy))
        C = cracks(1.4, 23, 1.0, 0.75 - c * 0.25)
        ims.append(('cracks_s_%d' % (4 + c), C.im, C.ox, C.oy))
    for g in range(4):
        C = cracks(3.3, 17, (g + 1) / 4, 0, True)
        ims.append(('warn_%d' % g, C.im, C.ox, C.oy))
        C = cracks(1.4, 23, (g + 1) / 4, 0, True)
        ims.append(('warn_s_%d' % g, C.im, C.ox, C.oy))
    for f in range(21):
        C = crash(f / 20, 31)
        ims.append(('crash_%d' % f, C.im, C.ox, C.oy))
    # (laid on one sheet, a shelf at a time, each cut to what is drawn in it)
    SHEET = 2048
    sheet = Image.new('RGBA', (SHEET, SHEET), (0, 0, 0, 0))
    x = y = row = wide = 0
    for name, im, ax, ay in ims:
        bb = im.getbbox() or (0, 0, 2, 2)
        x0, y0, x1, y1 = bb[0] - bb[0] % 2, bb[1] - bb[1] % 2, bb[2] + bb[2] % 2, bb[3] + bb[3] % 2
        cut = im.crop((x0, y0, x1, y1))
        w, hh = cut.size
        if x + w > SHEET:
            x, y, row = 0, y + row, 0
        sheet.paste(cut, (x, y))
        pics[name] = [x, y, w, hh, x0 - ax, y0 - ay]
        x += w
        row = max(row, hh)
        wide = max(wide, x)
    sheet = sheet.crop((0, 0, wide, y + row))
    sheet.save(os.path.join(DST, 'uf2fx.png'), optimize=True)
    json.dump({'pics': pics, 'cracksFps': 0, 'crashFps': 15}, open(os.path.join(DST, 'uf2fx.json'), 'w'), separators=(',', ':'))
    print('uf2fx: %d pictures, sheet %dx%d' % (len(pics), sheet.width, sheet.height))


main()
