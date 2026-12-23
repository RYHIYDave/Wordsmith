# The other heroes' stills laid out: today above, new below, pictures round each blow (check_swipe_true.gd --film=all, film_swipe_heroes.gd).
#   python3 tools/swipe_heroes.py <dir of the stills> <out.png> [heroes, or hero:blow:way ...] [new only: 1]
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
src, out, want, only = sys.argv[1], sys.argv[2], (sys.argv[3] if len(sys.argv) > 3 and sys.argv[3] else 'brawler,demon,mage,tinkerer').split(','), len(sys.argv) > 4
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
# (the picture each blow lands in, by list: tools/swing_paths.ts)
HIT = {k: json.load(open(f'godot/assets/swings/{k}.json'))['clips'] for k in ('brawler', 'demon', 'mage', 'tinkerer')}
SAY = {'jab': 'JAB', 'cross': 'CROSS', 'hook': 'HOOK', 'roundkick': 'ROUND KICK', 'push': 'PUSH KICK', 'spinkick': 'SPINNING KICK', 'elbow': 'SPINNING ELBOW', 'uppercut': 'UPPERCUT', 'knee': 'JUMPING KNEE',
       'hammerfist': 'FLYING HAMMERFIST', 'flyknee': 'FLYING KNEE', 'tap': {'demon': 'HIS CLAWS', 'mage': 'HER WAVE'}, 'tap2': {'demon': 'HIS OTHER CLAWS'}, 'hold': {'mage': 'HER ORB', 'tinkerer': 'HER WRENCH, POINTED'}}
W, H, PAD, N = 330, 290, 6, 6
rows = []
for q in want:
    c = q.split(':')[0]
    log = json.load(open(f'{src}/{c}.json'))
    for key in [k for k in log if k.startswith('new|')]:
        _, way, mv = key.split('|')
        if ':' in q and q.split(':')[1:] != [mv, way]:
            continue
        seen = log[key]
        hit = next((k for k, s in enumerate(seen) if s and str(int(s[0])) in HIT[c] and s[1] >= (HIT[c][str(int(s[0]))][0] if isinstance(HIT[c][str(int(s[0]))], list) else HIT[c][str(int(s[0]))])['hit']), None)
        if hit is None:
            print('no blow seen', key, seen[:3]); continue
        name = SAY[mv] if isinstance(SAY[mv], str) else SAY[mv][c]
        for who in (['new'] if only else ['today', 'new']):
            cs = []
            for d in (-1, 0, 1, 2, 3, 5):
                k = min(max(hit + d, 0), len(seen) - 1)
                p = Image.open(f'{src}/{c}_{who}_{way}_{mv}_{k:02d}.png').convert('RGB')
                x, y = (p.width - W) // 2 + (70 if way == '0' else -40) * (c != 'tinkerer'), 290 - 200
                cs.append(p.crop((x, y, x + W, y + H)))
            rows.append((f'THE {c.upper()}: {name}' if who == 'today' or only else '', who, cs))
o = Image.new('RGB', (N * (W + PAD) + PAD, sum(H + PAD + (30 if r[0] else 0) for r in rows) + PAD), (14, 12, 36))
d, y = ImageDraw.Draw(o), PAD
for name, who, cs in rows:
    if name:
        d.text((PAD + 4, y + 2), name, font=F(20), fill=(255, 255, 255)); y += 30
    for i, p in enumerate(cs):
        o.paste(p, (PAD + i * (W + PAD), y))
    d.text((PAD + 8, y + 6), who.upper(), font=F(18), fill=(255, 255, 255), stroke_width=3, stroke_fill=(14, 12, 36)); y += H + PAD
o.save(out, optimize=True); print(out, o.size)
