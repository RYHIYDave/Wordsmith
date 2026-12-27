# ALL THE SILENCE HE EVER SWALLOWED GOES UP OUT OF THE CRIER (godot/scripts/act2/crier_fight_fx.gd _pours), as his drawn page has it: a tall torn column, thin at his mouth and wide
# under the sky, rounded lobes of three clearly different sizes rolling outward, a light side and a shade side, five tones from violet grey to white; it tears off and drifts away.
#   python3 tools/crier_hush.py [look.png]      writes godot/assets/act2/crier_hush.png: N moments, FPS a second, COLS to a row
import math, random, sys
import numpy as np
from PIL import Image
sys.path.insert(0, 'tools'); import cantor_plumes as P
W, H, X, Y, N, COLS = 260, 380, 96, 372, 21, 7
P.W, P.H, P.X, P.Y = W, H, X, Y; P.YY, P.XX = np.mgrid[0:H, 0:W].astype(float)
P.TONES = np.array([(74, 66, 98), (74, 66, 98), (112, 104, 136), (152, 146, 174), (196, 193, 212), (236, 236, 244), (236, 236, 244)], float)
def moment(i):
    t = i / 8; R = random.Random(5); up = P.ease(-0.1, 0.55, t); off = P.ease(1.35, 2.7, t); blobs = []
    # (its middle: a slow bend, carried off to the right as it goes)
    mid = lambda q: X + 16 * math.sin(q * 5.2 - t * 1.9) * q + 34 * q * q + off * 46 * (0.4 + q); top = 306 * up
    lo = off * 0.62
    # THE STEM out of his mouth, close-set
    for n in range(26):
        q = ((n + (t * 5) % 1) / 26); 
        if q < lo: continue
        r = (4 + 58 * q ** 1.25) * (0.8 + 0.3 * R.random()) * (0.45 + 0.55 * up) * (1 - 0.45 * off); blobs.append((mid(q) + R.uniform(-1, 1) * 9 * q, Y - q * top, r, -4 + 4 * R.random(), 1.0))
    # LOBES that roll out of it on either side, three sizes, higher and wider, and over
    for n in range(17):
        a, side, size, w = R.random(), 1 if n % 2 else -1, (33, 19, 10)[n % 3], R.uniform(0.75, 1.25); q = 0.2 + 0.8 * ((a + t * 0.3) % 1.0)
        if q < lo + 0.06: continue
        g = P.ease(0.16, 0.42, q) * (1 - 0.5 * P.ease(0.93, 1.0, q)); r = size * w * g * (0.6 + 0.5 * q) * (0.45 + 0.55 * up) * (1 - 0.6 * off)
        if r > 2.5: blobs.append((mid(q) + side * (6 + 54 * q ** 1.2) * (0.72 + 0.32 * w) * (0.45 + 0.55 * up), Y - q * top - 6 * math.sin(t * 3 + n), r, -6 + 9 * (n % 3), 1.0))
    p, on, nz = P.bodies(blobs, 61, t * 0.5, 330, -0.12, 0.22, 0.62)
    # (a light side to the left, the right in shade)
    if off > 0:
        g = P.lattice(9); d = P.soft(P.XX / 23, P.YY / 26 + t * 1.5, g) * 0.5 + 0.5; p[on & (d < 1.5 * off ** 1.4 - 0.5 * nz), 3] = 0
    p[(p[..., 3] > 0) & (nz < 0.3 + 0.75 * off), 3] = 150; return Image.fromarray(p)
if __name__ == '__main__':
    out = Image.new('RGBA', (W * COLS, H * (N // COLS)))
    for i in range(N): out.paste(moment(i), (W * (i % COLS), H * (i // COLS)))
    if len(sys.argv) > 1: b = Image.new('RGB', out.size, (70, 78, 106)); b.paste(out, (0, 0), out); b.save(sys.argv[1])
    out.quantize(64, method=Image.Quantize.FASTOCTREE).save('godot/assets/act2/crier_hush.png', optimize=True); print(out.size)
