#!/usr/bin/env python3
"""THE CHIEFTAIN IN THE TROLLS' CITY, HIS STILLS: python3 tools/chief_city_sheet.py <hall.png> <roll.png> <tree.png> <out dir>
Three pictures of the phone's own screen as the running game drew them; made beside them: 4_beside_the_page.png, the hall and three pictures of his drawn page
(docs/audit/2026-12-23/chieftain-anew/his_fight_drawn.png); small.png, the three as a phone held away shows them; numbers.md: how light each is."""
import os, shutil, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
hall, roll, tree, out = sys.argv[1:5]; os.makedirs(out, exist_ok=True)
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
names = ['1_hall.png', '2_hill_rolls.png', '3_tree_torn_out.png']; P = [Image.open(f).convert('RGB') for f in (hall, roll, tree)]
for n, p in zip(names, P): p.save(f'{out}/{n}', optimize=True)
PAGE = Image.open('docs/audit/2026-12-23/chieftain-anew/his_fight_drawn.png').convert('RGB'); CW, CH, TOP, CAP, G, L = 792, 400, 34, 27, 8, 28
cell = lambda i: PAGE.crop(((i % 3) * (CW + 12), (i // 3) * (TOP + CH + CAP) + TOP, (i % 3) * (CW + 12) + CW, (i // 3) * (TOP + CH + CAP) + TOP + CH))
W, H = P[0].size; h = (H - 2 * G) // 3; w = CW * h // CH
o = Image.new('RGB', (w + G + W, L + H), (24, 20, 34)); d = ImageDraw.Draw(o); d.text((6, 5), 'HIS PAGE', font=F(15), fill=(255, 214, 124)); d.text((w + G + 6, 5), 'THE GAME: his hall in the jungle, before anything has happened', font=F(15), fill=(255, 214, 124))
for k, c in enumerate((3, 4, 7)): o.paste(cell(c).resize((w, h), Image.LANCZOS), (0, L + k * (h + G)))
o.paste(P[0], (w + G, L)); o.save(f'{out}/4_beside_the_page.png', optimize=True)
s = Image.new('RGB', (W // 3 * 3 + 2 * G, H // 3), (24, 20, 34))
for k, p in enumerate(P): s.paste(p.resize((W // 3, H // 3), Image.BOX), (k * (W // 3 + G), 0))
s.save(f'{out}/small.png', optimize=True)
r = ['| still | middle lightness | brightest tenth | darker than 40 |', '|---|---|---|---|']
for n, p in zip(names, P): g = np.array(p).astype(float) @ [.3, .59, .11]; r.append(f'| {n} | {np.median(g):.0f} | {np.percentile(g, 90):.0f} | {100 * (g < 40).mean():.0f}% |')
open(f'{out}/numbers.md', 'w').write('\n'.join(r) + '\n'); print('\n'.join(r))
