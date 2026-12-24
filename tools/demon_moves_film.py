# HIS ROLL AND HIS GREATEST BLOW IN MOTION, from two sides, at the true speed (thirty pictures a second), on a floor.   python3 tools/demon_moves_film.py <scratch: d/ raw, plate_clean.png, fire.png, fire.json> <out.mp4>
# Only the pictures that are baked are shown, as long as the game shows them.
import sys, os, json, gzip, base64, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from demon_moves_fx import gate, thrown, rgba, Fire, lit, shade
S, OUT = sys.argv[1:3]; FL = Image.open(f'{S}/plate_clean.png').convert('RGB'); FR = Fire(f'{S}/fire.png', f'{S}/fire.json'); FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
W, H = 780, 414; plate = FL.crop((0, 100, W, 100 + H)); RAW = {}
def pic(side, m, i):
    if side not in RAW:
        RAW[side] = {}
        for p in json.loads(gzip.open(f'{S}/d/{side}.json.gz').read()): RAW[side].setdefault(p['list'], {})[p['i']] = p
    L = RAW[side][m]; p = L[max(k for k in L if k <= i)]
    if 'im' not in p: p['im'] = Image.frombytes('RGBA', (p['w'], p['h']), base64.b64decode(p['d']))
    return p
ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
def put(img, t, org, x, y): p = rgba(t); img.paste(p, (int(x - org[0]), int(y - org[1])), p)
SOFT = {r: gate(r, 3, 0, 5, 4 if r > 48 else 0, .35, 1) for r in range(10, 57, 4)}; FAR = {r: gate(r, 4, .4, 4, 7, .5, .7) for r in (30, 46, 62)}; OPEN = [gate(136, 14, .3 + k * .1, 3, 11, .7 - k * .08) for k in range(4)]; TH = {}
def show(side, m, i, x, y, words, under=None, over=None, wet=None):
    img = plate.copy()
    if under: img = under(img) or img
    else: img = shade(img, (x + 4, y + 1), 34, 14)
    p = pic(side, m, i); img.paste(p['im'], (int(x - p['ax']), int(y - p['ay'])), p['im'])
    if over: over(img)
    ImageDraw.Draw(img).text((12, 8), words, (240, 238, 246), FONT); ff.stdin.write(img.tobytes())
def rest(side, x, y, words, n):
    for i in range(n): show(side, 'tap1', 0, x, y, words)
WAY = {7: (1, 0), 0: (.894, .447), 1: (.894, -.447)}
for side, x0, y0 in ((7, 300, 280), (1, 260, 330)):
    # (the three rakes, each into the next)
    rest(side, x0, y0, 'TAP, TAP, TAP', 12)
    for m, n in (('tap1', 22), ('tap2', 22), ('tap3', 32)):
        for i in range(n): show(side, m, i, x0, y0, 'TAP, TAP, TAP')
    rest(side, x0, y0, 'TAP, TAP, TAP', 10)
for side, x0, y0 in ((7, 180, 280), (1, 160, 360)):
    for go in range(2):
        rest(side, x0, y0, 'THE DODGE', 10); dx, dy = WAY[side]; far = 3 * (45.25 * 2 if side == 7 else 71.5)
        for i in range(13): k = min(1, i / 9) * far; show(side, 'roll', i, x0 + dx * k, y0 + dy * k, 'THE DODGE')
        rest(side, x0 + dx * far, y0 + dy * far, 'THE DODGE', 8)
for side, x0, y0, X, Y in ((0, 210, 180, 450, 290), (7, 150, 270, 470, 270)):
    rest(side, x0, y0, 'HELLGATE', 10); w = 'HELLGATE'
    def held(r, far):
        def f(img):
            img = lit(img, (x0, y0), 90, .8); img = lit(img, (X, Y), far * 1.7, .8); put(img, *FAR[far], X, Y)
            if r: put(img, *SOFT[r], x0, y0)
            return img
        return f
    for i in range(24): show(side, 'big_in', i, x0, y0, w, held(0 if i < 11 else min(42, 10 + 4 * (i - 11)), 30))
    for i in range(24): show(side, 'big_1', i, x0, y0, w, held(46, 46))
    for i in range(24): show(side, 'big_2', i, x0, y0, w, held(54, 62))
    for i in range(16): show(side, 'big_3', i, x0, y0, w, held(54, 62))
    for i in range(16 + 28 + 12):
        t = i - 8
        if t < 0: show(side, 'big_go', i, x0, y0, w, held(max(10, 54 - i * 8 // 4 * 4), 62)); continue
        def under(img):
            img = lit(img, (X, Y), 330, max(.3, 1.2 - t * .03)); put(img, *OPEN[min(3, t // 8)], X, Y)
            for n, fx, fy, k, fl in (('column', -84, -22, .9, False), ('column', 90, -20, .94, True), ('column', 4, -40, .8, False)):
                if t * 22 // 30 < 12: a, o = FR.pic(n, t * 22 // 30, fl, k); put(img, a, o, X + fx, Y + fy)
            return img
        def over(img):
            if t < 22:
                if t not in TH: TH[t] = thrown(140, (t + 1) / 23, 26, 13, 150, 12, .4, 74)
                put(img, TH[t][0], TH[t][2], X, Y)
            for n, fx, fy, k in (('blast0', -104, 34, .9), ('blast1', 112, 30, .95), ('blast0', 2, 66, .5)):
                if t * 24 // 30 < 12: a, o = FR.pic(n, t * 24 // 30, fx > 0, k); put(img, a, o, X + fx, Y + fy)
        if i < 16: show(side, 'big_go', i, X, Y + 4, w, under, over)
        elif i < 44: show(side, 'big_end', i - 16, X, Y + 4, w, under, over)
        else: show(side, 'tap1', 0, X, Y + 4, w, under)
for i in range(78): show(0, 'fall', min(51, i * 20 // 30), 330, 240, 'HIS FALL', lambda img: (lambda q: (put(q, *SOFT[min(54, max(10, 10 + 4 * (i - 8)))], 330, 240) if 8 < i < 74 else None, q)[1])(img.copy() if i > 8 else shade(img, (334, 241), 34, 14)))
ff.stdin.close(); ff.wait(); print(OUT, os.path.getsize(OUT) // 1024, 'KB')
