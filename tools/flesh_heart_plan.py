# The hall of the Fleshmancer's last act from straight above, one flat dark colour: does it say ribs? python3 tools/flesh_heart_plan.py <out.png>
import json, re, sys, math
from PIL import Image, ImageDraw
J = json.load(open('godot/assets/fx/fleshheart.json')); src = open('godot/scripts/flesh_heart_fx.gd').read()
num = lambda name: [float(v) for v in re.search(name + r' := \[([^\]]*)\]', src).group(1).split(',')]
FEET = [tuple(float(v) for v in m) for m in re.findall(r'Vector2\((-?[\d.]+), (-?[\d.]+)\)', re.search(r'const FEET := \[(.*?)\]', src, re.S).group(1))]
REACH = num('const REACH'); BROAD = num('const BROAD'); LEFT = num('const LEFT'); F = [0.35, 0.3, 0.42, 0.36, 0.3, 0.38] + [0.3] * 8; T3 = 39.19; S = 60; W = 17 * S; H = 16 * S
im = Image.new('RGB', (W * 2 + 40, H + 60), (232, 228, 220)); d = ImageDraw.Draw(im); INK = (38, 28, 60)
def P(r, u, o): return (W / 2 + r * S + o, H / 2 - u * S + 30)
def line(L, w0, w1, o, col):
    for i in range(len(L) - 1):
        w = w0 + (w1 - w0) * i / len(L); a, b = P(*L[i], o), P(*L[i + 1], o); d.line([a, b], fill=col, width=max(1, round(w))); d.ellipse([b[0] - w / 2, b[1] - w / 2, b[0] + w / 2, b[1] + w / 2], fill=col)
def curve(Q, n=36):
    out = []; m = len(Q) - 1
    for k in range(n + 1):
        u = k / n * m; a = min(m - 1, int(u)); v = u - a; A, B, C, E = Q[max(0, a - 1)], Q[a], Q[a + 1], Q[min(m, a + 2)]
        out.append(tuple(0.5 * (2 * B[i] + (C[i] - A[i]) * v + (2 * A[i] - 5 * B[i] + 4 * C[i] - E[i]) * v * v + (3 * B[i] - A[i] - 3 * C[i] + E[i]) * v ** 3) for i in range(2)))
    return out
for o, vessels in ((0, True), (W + 40, False)):
    if vessels:
        for q in J['paths']: L = [((x - y) * math.sqrt(.5), (-x - y) * math.sqrt(.5)) for x, y in q['p']]; line(L, 16 if q['main'] else 10, 4, o, INK)
    for i in range(20): u = 6.55 - i * 0.625; x, y = P(-0.32, u, o); d.polygon([(x - 28, y - 5), (x - 10, y - 13), (x + 10, y - 13), (x + 28, y - 5), (x + 26, y + 6), (x + 9, y + 12), (x - 9, y + 12), (x - 26, y + 6)], fill=INK)
    for i, (r, u) in enumerate(FEET):
        s = -1 if r > 0 else 1; L = REACH[i]; f = F[i]
        Q = [(8, 0), (-9, 0), (-13, 0), (4, f * .1), (L * .36, f * .35), (L * .72, f * .75), (L, f * 1.1)]
        line(curve([(r + s * a / T3, u - b) for a, b in Q])[:max(4, int(37 * LEFT[i]))], BROAD[i] * 1.6, BROAD[i] * (0.5 if LEFT[i] == 1 else 1.5), o, INK); line([(-0.3, u + 0.2), (r * 0.94, u)], 13, 11, o, INK)
im.save(sys.argv[1])
