# HER BAKED PICTURES LOOKED AT: python3 tools/first/raven_sides.py <out.png> <list:picture,...> [sides 01234567] [k] [--over]   (reads godot/assets/first/necromancer)
import sys, json
from PIL import Image
D = 'godot/assets/first/necromancer/'; J = json.load(open(D + 'necromancer.json')); S = {}
ink = [tuple(int(c[i:i + 2], 16) for i in (1, 3, 5, 7)) for c in J['inks']]
def sheet(i):
    if i not in S: S[i] = Image.open(D + J['sheets'][i]).convert('L')
    return S[i]
def pic(n):
    s, x, y, w, h, ax, ay = J['frames'][n * 7:n * 7 + 7]; a = sheet(s).crop((x, y, x + w, y + h)); o = Image.new('RGBA', (w, h)); o.putdata([ink[v] if v else (0, 0, 0, 0) for v in a.getdata()]); return o, ax, ay
out, what = sys.argv[1:3]; sides = [int(c) for c in (sys.argv[3] if len(sys.argv) > 3 else '01234567')]; k = int(sys.argv[4]) if len(sys.argv) > 4 else 1
W, H, AX, AY = 250, 205, 125, 145; rows = what.split(','); o = Image.new('RGBA', (W * len(sides), H * len(rows)), (92, 90, 100, 255))
for r, q in enumerate(rows):
    l, i = q.split(':')
    for c, s in enumerate(sides):
        L = J['lists'][l]; ns = [L['at'][s][int(i)]] + ([L['over'][s][int(i)]] if 'over' in L else [])
        for n in ns:
            if n < 0: continue
            p, ax, ay = pic(n); g = Image.new('RGBA', o.size); g.paste(p, (c * W + AX - ax, r * H + AY - ay)); o.alpha_composite(g)
o.resize((o.width * k, o.height * k), 0).convert('RGB').save(out); print(o.size)
