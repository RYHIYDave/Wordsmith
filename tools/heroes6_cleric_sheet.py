# ALL THE CLERIC'S MOVES as poses, bare, from the front at an angle, from the side and from behind: python3 tools/heroes6_cleric_sheet.py <scratch> <out.png>
import subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFont
SC, OUT = sys.argv[1:3]
R = [('stand', '0,15,30', 'STANDING: she breathes, the iron swings a hand'), ('stand_coals', '6,14,18,24,34,46', 'NOW AND THEN: she blows on the coals'), ('stand_chain', '3,6,12,17,22,30', 'NOW AND THEN: she winds the chain tight'), ('run', '0,3,6,8,11,14', 'RUNNING'), ('town_stand', '0,30', 'IN TOWN'), ('town_walk', '0,4,8,12,16,20', 'IN TOWN, WALKING'),
     ('tap1', '0,3,6,7,8,9,11,13', 'TAP, ONE (lands in picture 8)'), ('tap2', '0,3,6,7,8,9,11,13', 'TAP, TWO (8)'), ('tap3', '0,3,6,7,8,9,11,17', 'TAP, THREE (8)'), ('hold', '0,1,2,3,4,5,8', 'HOLD'), ('hold_end', '0,2,3,4,6,10,14', 'HOLD, LET GO (4)'), ('roll', '0,1,2,4,5,7,9,11', 'THE ROLL'),
     ('big_in', '0,3,6,10,16,22', 'JUDGEMENT, BEGUN'), ('big_1', '0,2,4,6,8,10', 'FIRST CIRCLE'), ('big_2', '0,2,4,6,8,10', 'SECOND'), ('big_3', '0,2,4,6,8,10', 'THIRD'), ('big_go', '0,3,5,7,8,9,12,17', 'LET GO (9)'), ('big_end', '0,3,6,9,13,18', 'HEAVED FREE'), ('struck_f', '0,2,4,7,11', 'STRUCK'), ('struck_b', '0,2,4,7,11', 'STRUCK FROM BEHIND'), ('fall', '0,3,8,16,21,25,42,80', 'SHE DIES STANDING')]
WIDE = {'tap1', 'tap2', 'tap3', 'big_in', 'big_1', 'big_2', 'big_3', 'big_go', 'big_end'}
import os
def one(r):
    m, f, t = r; w = (240, 190, 56) if m in WIDE else (100, 92, 22); f1 = f'{SC}/sheet_{m}.png'
    subprocess.run(['node', '--import', 'tsx', 'tools/heroes6_cleric_look.ts', f1, '1', *[f'{m}:{s}:{f}' for s in ('front', 'side', 'back')]], check=True, stdout=subprocess.DEVNULL, env=dict(os.environ, W=str(w[0]), H=str(w[1]), DY=str(w[2])))
    im = Image.open(f1).convert('RGB'); n = len(f.split(',')); out = Image.new('RGB', (im.width, im.height)); out.paste(im); k = 2 if m not in WIDE else 1
    return t, out.resize((out.width * k, out.height * k), Image.NEAREST)
with ThreadPoolExecutor(4) as ex: got = list(ex.map(one, R))
small = [g for g in got if g[1].height == 552]; big = [g for g in got if g[1].height != 552]; W = 3240; fnt = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
at, x, y, h = [], 10, 10, 0
for t, im in small + big:
    if x + im.width > W: x, y = 10, y + h + 44; h = 0
    at.append((t, im, x, y)); x += im.width + 16; h = max(h, im.height)
o = Image.new('RGB', (W, y + h + 44), (236, 234, 238)); d = ImageDraw.Draw(o)
for t, im, x, y in at: d.text((x, y), t, font=fnt, fill=(28, 26, 44)); o.paste(im, (x, y + 30))
o.save(OUT); print(o.size)
