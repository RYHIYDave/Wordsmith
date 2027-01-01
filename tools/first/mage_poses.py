"""THE MAGE'S POSES, two landscape pages.  python3 tools/first/mage_poses.py <dir of mage_poses.ts> <dir of the cards> <out dir>"""
import json, re, sys
from PIL import Image, ImageDraw, ImageFont
src, cards, out = sys.argv[1:4]
P = json.load(open(f'{src}/poses.json'))
said = open(f'{cards}/CARD_BODY.txt').read()
def line(k):
    m = re.findall(r"^FORCE CARD, THE BODY ALONE: the Mage's %s,.*$" % k, said, re.M)
    return m[-1].split('drawn anew: ')[1] if m else ''
T = {'tap1': ('WAVE 1  to her left', line('tap1')), 'tap2': ('WAVE 2  to her right', line('tap2')), 'tap3': ('WAVE 3  right round', line('tap3')), 'nova': ('NOVA  hold', line('nova')),
     'orb': ('ORB  hold', line('orb')), 'beam': ('BEAM  swipe and hold', 'a channel: no strike, no card'), 'ball': ('BALL  a talent, for the tap', line('ball')), 'spear': ('SPEAR  a talent, for the tap', line('spear'))}
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
K = 2
for n, rows in enumerate([['tap1', 'tap2', 'tap3', 'nova'], ['orb', 'beam', 'ball', 'spear']]):
    lows = [max(p['h'] - p['ay'] for p in P[r]) * K + 6 for r in rows]; hs = [max(p['ay'] for p in P[r]) * K + 46 for r in rows]
    im = Image.new('RGB', (2000, sum(hs) + sum(lows)), (92, 90, 104))
    d = ImageDraw.Draw(im)
    y = 0
    for r, h, lo in zip(rows, hs, lows):
        d.rectangle([0, y, 2000, y + h + lo], fill=(92, 90, 104) if rows.index(r) % 2 else (84, 82, 96))
        d.text((16, y + 10), T[r][0], font=F(24), fill=(240, 240, 250)); d.text((440, y + 15), T[r][1], font=F(16), fill=(190, 240, 244))
        wide = sum(p['w'] for p in P[r]) * K; gap = min(60, (1960 - wide) / max(1, len(P[r]) - 1)); x = 20.0
        for p in P[r]:
            s = Image.open(f"{src}/{p['file']}").convert('RGBA').resize((p['w'] * K, p['h'] * K), Image.NEAREST)
            im.paste(s, (round(x), y + h - p['ay'] * K), s); x += p['w'] * K + gap
        y += h + lo
    im.save(f'{out}/poses_{n + 1}.jpg', quality=88); print(im.size)
