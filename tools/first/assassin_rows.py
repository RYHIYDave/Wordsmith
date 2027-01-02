"""THE ASSASSIN'S POSES, landscape pages, three dots to a dot.  python3 tools/first/assassin_rows.py <dir of assassin_rows.ts> <CARD_BODY.txt> <out dir>"""
import json, re, sys
from PIL import Image, ImageDraw, ImageFont
src, card, out = sys.argv[1:4]
P = json.load(open(f'{src}/poses.json')); said = open(card).read()
def line(k):
    m = re.findall(r"^FORCE CARD, THE BODY ALONE: the Assassin's %s.*$" % k, said, re.M)
    return 'force card, the body alone: ' + m[-1].split('NEW: ')[1] if m else ''
T = {'tap1': ('STAB 1  right', line('Stab, one')), 'tap2': ('STAB 2  left', line('Stab, two')), 'tap3': ('STAB 3  right, upward', line('Stab, three')), 'tap4': ('STAB 4  both in, ripped apart', line('Stab, four')),
     'hold': ('DEATHBLOW  through the shadow', line('Deathblow')), 'storm': ('DAGGER STORM  out of the cloak', 'thrown from a cloak: no blade strikes, no card'), 'roll': ('ROLL, RUN', ''), 'fall': ('STRUCK, FALL, TOWN', '')}
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
K = 3
for n, rows in enumerate([['tap1', 'tap2', 'tap3', 'tap4'], ['hold', 'storm', 'roll', 'fall']]):
    lows = [max(max(p['h'] - p['ay'] for p in P[r]), 14) * K + 8 for r in rows]; hs = [max(p['ay'] for p in P[r]) * K + 44 for r in rows]
    im = Image.new('RGB', (2000, sum(hs) + sum(lows)), (92, 90, 104)); d = ImageDraw.Draw(im); y = 0
    for r, h, lo in zip(rows, hs, lows):
        d.rectangle([0, y, 2000, y + h + lo], fill=(92, 90, 104) if rows.index(r) % 2 else (82, 80, 94))
        wide = sum(p['w'] for p in P[r]) * K; gap = (1970 - wide) / max(1, len(P[r]) - 1); x = 15.0
        for p in P[r]:
            s = Image.open(f"{src}/{p['file']}").convert('RGBA').resize((p['w'] * K, p['h'] * K), Image.NEAREST)
            if p['pool']:
                cx, cy = x + p['ax'] * K, y + h; d.ellipse([cx - 31 * K, cy - 15 * K, cx + 31 * K, cy + 15 * K], fill=(40, 40, 62), outline=(108, 228, 232), width=K)
            im.paste(s, (round(x), y + h - p['ay'] * K), s); x += p['w'] * K + gap
        d.text((16, y + 8), T[r][0], font=F(24), fill=(240, 240, 250)); d.text((560, y + 13), T[r][1], font=F(16), fill=(190, 240, 244))
        y += h + lo
    im.save(f'{out}/poses_{n + 1}.jpg', quality=88); print(im.size)
