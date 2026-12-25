# The fire's stills laid out: today above, new below (check_swipe_true.gd --film=fire).
#   python3 tools/fire_stills.py <dir of the stills> <out.png> [case,case]
import glob, json, sys
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
blows = {}
for f in glob.glob(src + '/blows_*.json'): blows.update(json.load(open(f)))
# (what, its case, which blow, the pictures after the blow landed)
ROWS = [('FLAME, THE FIRST CUT', 'cuts', 0, (0, 1, 3, 5, 8, 12)), ('FLAME, THE SECOND CUT', 'cuts', 1, (0, 1, 3, 5, 8, 12)), ('FLAME, THE THIRD CUT', 'cuts', 2, (0, 1, 3, 5, 8, 12)),
        ('FLAME, THE WHIRL', 'whirl', 0, (0, 2, 4, 8, 14, 22)), ('FLAME, THE LEAP', 'lunge', 0, (-4, 0, 2, 5, 10, 16)), ('ERUPTION', 'erupt', 0, (1, 4, 7, 13, 24)), ('FLAME, THE WHIRL AMONG TWELVE', 'crowd', 0, (1, 5, 12))]
want = sys.argv[3].split(',') if len(sys.argv) > 3 else None
W, PAD, rows, y = 2100, 6, [], 0
for name, c, n, ks in ROWS:
    if want and c not in want: continue
    w = (W - PAD * (len(ks) + 1)) // len(ks)
    for who in ('today', 'new'):
        cs = []
        for k in ks:
            p = Image.open(f'{src}/{who}_{c}_{blows[who + "|" + c][n] + k:03d}.png').convert('RGB')
            if c in ('erupt', 'crowd'): h = 500; q = p.crop((60, 20, 700, 540)); k2 = w / q.width; q = q.resize((w, int(q.height * k2)), Image.LANCZOS if k2 < 1 else Image.NEAREST)
            else: x = (p.width - w) // 2 - 10; q = p.crop((x, 130, x + w, 500))
            cs.append(q)
        rows.append((name if who == 'today' else '', who, cs))
H = PAD + sum(r[2][0].height + PAD + (32 if r[0] else 0) for r in rows)
o = Image.new('RGB', (W, H), (14, 12, 36)); d = ImageDraw.Draw(o); y = PAD
for name, who, cs in rows:
    if name: d.text((PAD + 4, y + 3), name, font=F(20), fill=(255, 255, 255)); y += 32
    for i, c in enumerate(cs): o.paste(c, (PAD + i * (cs[0].width + PAD), y))
    d.text((PAD + 8, y + 6), who.upper(), font=F(18), fill=(255, 255, 255), stroke_width=3, stroke_fill=(14, 12, 36)); y += cs[0].height + PAD
o.save(out, optimize=True); print(out, o.size)
