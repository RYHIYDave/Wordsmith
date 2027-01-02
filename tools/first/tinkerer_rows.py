"""THE TINKERER'S POSES, a landscape page.  python3 tools/first/tinkerer_rows.py <dir of tinkerer_poses.ts> <out.jpg> <dots to a dot> [row=words] ..."""
import json, sys
from PIL import Image, ImageDraw, ImageFont
src, out, K = sys.argv[1], sys.argv[2], int(sys.argv[3]); W = 2000
words = dict(a.split('=', 1) for a in sys.argv[4:]); P = json.load(open(f'{src}/poses.json'))
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
rows = [(r, max(p['ay'] for p in P[r]) * K + 14, max(max(p['h'] - p['ay'] for p in P[r]), 16) * K + 6) for r in P]
im = Image.new('RGB', (W, sum(h + l for _, h, l in rows)), (92, 90, 104)); d = ImageDraw.Draw(im); y = 0
for i, (r, h, lo) in enumerate(rows):
    d.rectangle([0, y, W, y + h + lo], fill=(92, 90, 104) if i % 2 else (82, 80, 94))
    wide = sum(p['w'] for p in P[r]) * K; gap = (W - 30 - wide) / max(1, len(P[r]) - 1); x = 15.0
    for p in P[r]:
        s = Image.open(f"{src}/{p['file']}").convert('RGBA').resize((p['w'] * K, p['h'] * K), Image.NEAREST)
        cx, cy = x + p['ax'] * K, y + h; d.ellipse([cx - 24 * K, cy - 11 * K, cx + 24 * K, cy + 11 * K], fill=(62, 60, 74))
        im.paste(s, (round(x), y + h - p['ay'] * K), s); x += p['w'] * K + gap
    if words.get(r): d.text((14, y + 6), words[r], font=F(20), fill=(240, 240, 250))
    y += h + lo
im.save(out, quality=88); print(im.size)
