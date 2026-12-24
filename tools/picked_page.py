#!/usr/bin/env python3
"""THE PAGE A MONSTER PAINTED AS HE PICKED IT IS SHOWN ON (docs/audit/2026-12-24/briefs/monsters-as-picked.md, Two steps):
  python3 tools/picked_page.py <stills folder of tools/picked_stills.ts> <answers.json> <out.png> [<label>=<today.png>,<new.png>,<x>,<y>,<w>,<h> ...]
October above, new below, three times enlarged; the same four times small in grey; the flat shapes with their numbers; the game's own pictures (cut at
x, y, w, h: dot for dot); his answers with what is there for each."""
import json, sys
from PIL import Image, ImageDraw, ImageFont
st, ans, out, games = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3], sys.argv[4:]
J = json.load(open(f'{st}/stills.json')); w, h = J['w'], J['h']
Z, W = 3, 0
F = lambda n, b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), n)
def pic(name): return Image.open(f'{st}/{name}.png').convert('RGBA')
W = 4 * w * Z + 40
P = Image.new('RGB', (W, 9000), (21, 20, 28)); D = ImageDraw.Draw(P); y = 16
def line(t, n=22, b=False, c=(240, 236, 226), dy=8):
    global y
    D.text((20, y), t, font=F(n, b), fill=c); y += n + dy
line(ans['title'], 34, True); line(ans['under'], 20, c=(190, 184, 200)); y += 6
BG = (58, 60, 88)
for r, name in enumerate(['STANDING, his four sides', 'THE TOP OF THE WIND-UP', 'THE BLOW']):
    boxes = [pic(f'{k}_{r * 4 + v}').getbbox() for k in ('old', 'new') for v in range(4)]
    t, b = max(0, min(q[1] for q in boxes) - 4), min(h, max(q[3] for q in boxes) + 4)
    line(name + '   (above: October; below: new; three times enlarged)', 22, True)
    for k in ('old', 'new'):
        band = Image.new('RGB', (4 * w * Z, (b - t) * Z), BG)
        for v in range(4):
            p = pic(f'{k}_{r * 4 + v}').crop((0, t, w, b)).resize((w * Z, (b - t) * Z), 0); band.paste(p, (v * w * Z, 0), p)
        P.paste(band, (20, y)); D.text((28, y + 6), 'OCTOBER' if k == 'old' else 'NEW', font=F(20, True), fill=(240, 236, 226)); y += (b - t) * Z + 6
    y += 12
for g in games:
    label, q = g.split('=', 1); a, b, *n = q.split(','); X, Y, gw, gh = map(int, n)
    line(label, 22, True)
    x = 20
    for f, t in ((a, 'OCTOBER'), (b, 'NEW')):
        p = Image.open(f).convert('RGB').crop((X, Y, X + gw, Y + gh)); P.paste(p, (x, y)); D.text((x + 8, y + 6), t, font=F(18, True), fill=(255, 250, 235)); x += gw + 16
    y += gh + 18
line('THE FLAT SHAPES LAID OVER EACH OTHER   (grey: both; red: only October; blue: only new)', 22, True)
FZ = 2; x = 20; top = y
for r in range(3):
    for v in range(4):
        n = r * 4 + v
        if r == 0 or v in (0, 2):
            q = J['said'][n]; p = pic(f'flat_{n}').convert('RGB').resize((w * FZ, h * FZ), 0).crop((int(w * .16), 0, int(w * FZ * .92), h * FZ))
            if x + p.width > W - 10: x = 20; y += h * FZ + 48
            P.paste(p, (x, y)); D.text((x + 6, y + h * FZ + 6), f"{q['octoberCovered']*100:.0f}% of October's covered,\n{q['newInside']*100:.0f}% of the new inside it", font=F(14), fill=(225, 220, 230)); x += p.width + 10
y += h * FZ + 54
line('HIS ANSWERS OF OCTOBER, one by one', 22, True)
for a, b in ans['answers']:
    D.text((20, y), a, font=F(18, True), fill=(255, 214, 130)); D.text((430, y), b, font=F(18), fill=(236, 232, 224)); y += 29
P.crop((0, 0, W, y + 14)).save(out); print(out, W, y + 14)
