# THE MAGE'S ARM, A OR B, side by side on one calm floor.   python3 tools/first/mage_arms.py <folder A> <folder B> <out.mp4> [sheet.jpg]     (the folders: tools/first/mage_arms.ts)
import json, subprocess, sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont
A, B, OUT = sys.argv[1:4]; SHEET = sys.argv[4] if len(sys.argv) > 4 else None
K, W, H = 3, 422, 194; FEET = ((112, 136), (312, 136))
R = [json.load(open(f + '/rows.json')) for f in (A, B)]; C = R[0]['canvas']; PACE = R[0]['pace'] / 39.19 / 30
def raw(f):
    try: return np.frombuffer(open(f, 'rb').read(), np.uint8).reshape(C['h'], C['w'], 4)
    except FileNotFoundError: return None
mem = {}
def pic(w, i):
    if (w, i) not in mem: mem[w, i] = (raw(f'{(A, B)[w]}/{i}.rgba'), raw(f'{(A, B)[w]}/{i}.over'))
    return mem[w, i]
PALE = np.array([[216, 196, 156], [211, 191, 152], [205, 186, 149], [221, 200, 156], [226, 199, 150]], float)
def floor(w, h, ox, oy):
    # pale quarry stone, laid in a bond, still and quiet; (ox, oy): the tile at the picture's corner
    x, y = np.meshgrid(np.arange(w), np.arange(h)); a, b = x / 32, y / 16; u, v = (a + b) / 2 + ox, (b - a) / 2 + oy
    r = np.floor(v); u2 = u / 1.5 + (r % 2) * 0.5; c = np.floor(u2)
    n = ((c * 73856093 + r * 19349663).astype(np.int64) ^ 0x5bd1e995) % 97; d = PALE[np.choose(n % 7, [0, 1, 0, 3, 1, 2, 4]).astype(int)]
    line = ((v - r) < 0.045) | ((u2 - c) < 0.03); d[line] = d[line] * 0.91
    return d
def lay(d, s, fx, fy):
    x0, y0 = fx - C['ax'], fy - C['ay']; h, w = d.shape[:2]; X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(w, x0 + C['w']), min(h, y0 + C['h'])
    q = s[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0]; a = q[..., 3:] / 255.0; d[Y0:Y1, X0:X1] = d[Y0:Y1, X0:X1] * (1 - a) + q[..., :3] * a
def shade(d, fx, fy):
    y, x = np.mgrid[0:d.shape[0], 0:d.shape[1]]; r = np.hypot((x - fx) / 27, (y - fy) / 12); d *= (1 - 0.42 * np.clip(1.25 - r, 0, 1))[..., None]
def font(n): return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
def letter(im, t, x, y, n): ImageDraw.Draw(im).text((x, y), t, font=font(n), fill=(44, 34, 66), anchor='mt')
WAY = {'side': (0.7071, -0.7071), 'frontL': (0, 1), 'front': (1, 0)}
if not OUT.endswith('.none'):
    p = subprocess.Popen(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W*K}x{H*K}', '-r', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
    ox = oy = 40.0; n = min(len(r['at']) for r in R); print([len(r['at']) for r in R])
    for f in range(n):
        name, _, side = R[0]['rows'][f]
        if name == 'run': ox += WAY[side][0] * PACE; oy += WAY[side][1] * PACE
        d = floor(W, H, ox, oy)
        for w in (0, 1): shade(d, *FEET[w])
        for w in (0, 1):
            for s in pic(w, R[w]['at'][f]):
                if s is not None: lay(d, s, *FEET[w])
        im = Image.fromarray(d.clip(0, 255).astype(np.uint8)).resize((W * K, H * K), Image.NEAREST)
        letter(im, 'A', 60, 22, 58); letter(im, 'B', W * K - 60, 22, 58); p.stdin.write(im.tobytes())
    p.stdin.close(); p.wait(); print(OUT, n / 30)
if SHEET:
    # four sides, standing and running: A above, B below
    S = json.load(open(A + '/sheet.json')); k, w, h = 4, 146, 112; out = Image.new('RGB', (w * k * 4, (h * k + 0) * 4))
    for a, f in enumerate((A, B)):
        for r in range(2):
            for c in range(4):
                d = floor(w, h, 40 + 3 * c, 40 + 2 * r + a); shade(d, 76, 92); lay(d, raw(f'{f}/s{r}{c}.rgba'), 76, 92)
                im = Image.fromarray(d.clip(0, 255).astype(np.uint8)).resize((w * k, h * k), Image.NEAREST); out.paste(im, (c * w * k, (a * 2 + r) * h * k))
        letter(out, 'AB'[a], 44, a * 2 * h * k + 16, 70)
    ImageDraw.Draw(out).rectangle((0, 2 * h * k - 4, out.width, 2 * h * k + 3), fill=(44, 34, 66)); out.save(SHEET, quality=90); print(SHEET, out.size)
