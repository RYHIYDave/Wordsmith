# ALL HER MOVES AS POSES: every list, its pictures in order, from the side a player sees most and from behind; the picture in which a blow lands has a cyan bar over it.
#   python3 tools/heroes6_necromancer_poses.py list <scratch>  ;  npx tsx tools/heroes6_necromancer_actors.ts <scratch>/act3 <scratch>/poses.json  ;  python3 tools/heroes6_necromancer_poses.py draw <scratch> <out dir>
import json, sys
from PIL import Image, ImageDraw, ImageFont
R = [('stand', [0, 15, 30, 45], 0), ('habit1', [10, 20, 27, 34, 46], 0), ('habit2', [12, 24, 40, 50], 0), ('run', [0, 5, 10, 15], 0), ('town_stand', [0, 30], 0), ('town_walk', [0, 6, 12, 18], 0),
     ('tap1', [0, 2, 4, 6, 7, 8, 9, 11, 18, 24], 8), ('tap2', [0, 2, 4, 6, 7, 8, 9, 11, 19, 25], 9), ('tap3', [0, 3, 5, 7, 8, 9, 10, 12, 14, 26], 9), ('hold', [0, 2, 4, 5, 6, 8, 14, 18], 6), ('roll', [0, 1, 2, 3, 4, 5, 6, 7, 9, 11], 0),
     ('struck_f', [1, 2, 3, 5, 7, 9], 0), ('struck_b', [1, 2, 3, 5, 7, 9], 0), ('fall', [2, 6, 12, 26, 36, 40, 44, 48, 52, 58], 0)]
B = [('big_in', [0, 4, 8], 0), ('big_1', [0, 8], 0), ('big_2', [0, 8], 0), ('big_3', [0, 8], 0), ('big_go3', [0, 4, 7, 8, 10, 14], 8), ('big_wait', [0], 0), ('big_end', [0, 1, 3, 7, 12], 1)]
DD = [('dead_rise', [0, 6, 9, 12, 15, 20], 0), ('dead_stand', [0, 15], 0), ('dead_run', [0, 3, 7, 10], 0), ('dead_strike', [0, 5, 7, 8, 10, 14], 8), ('dead_leap', [0, 3, 5, 8, 11], 11), ('dead_burst', [0, 2, 5, 11], 0), ('dead_crumble', [0, 3, 6, 11], 0)]
S = sys.argv[2]
if sys.argv[1] == 'list':
    json.dump([[f'{m}_{f}_{s}', 'her', m, f, s, {'dead': 3 if not m.startswith('big') and m != 'fall' else 0}] for m, fs, _ in R + B for f in fs for s in ('side', 'back')] + [[f'{m}_{f}_{s}', 'dead', m, f, s, 1] for m, fs, _ in DD for f in fs for s in ('side', 'back')], open(f'{S}/poses.json', 'w')); sys.exit()
A = json.load(open(f'{S}/act3/actors.json')); F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
def sheet(rows, cw, ch, foot, name, k=2):
    n = max(len(fs) for _, fs, _ in rows); W = 150 + 2 * n * cw * k + 20; H = len(rows) * ch * k; o = Image.new('RGB', (W, H), (58, 56, 84)); d = ImageDraw.Draw(o)
    for r, (m, fs, hit) in enumerate(rows):
        y = r * ch * k; d.line((0, y, W, y), fill=(90, 90, 110)); d.text((8, y + 8), m, font=F, fill=(240, 236, 220))
        for q, s in enumerate(('side', 'back')):
            for i, f in enumerate(fs):
                a = A[f'{m}_{f}_{s}']; im = Image.open(f'{S}/act3/{m}_{f}_{s}.png').convert('RGBA'); im = im.resize((im.width * k, im.height * k), 0); x = 150 + q * (n * cw * k + 20) + i * cw * k; o.paste(im, (x + (cw // 2 - a['ax']) * k, y + (foot - a['ay']) * k), im)
                if hit and f == hit: d.rectangle((x + 10, y + 4, x + cw * k - 10, y + 8), fill=(60, 220, 232))
                d.text((x + 6, y + ch * k - 26), str(f), font=F, fill=(130, 128, 160))
    o.save(f'{sys.argv[3]}/{name}.png', optimize=True); print(name, o.size)
sheet(R, 124, 116, 90, 'poses'); sheet(B, 220, 170, 140, 'poses_harvest', 1); sheet(DD, 104, 92, 68, 'poses_dead')
