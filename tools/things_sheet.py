#!/usr/bin/env python3
"""The last old things side by side, today and new, and six of them as the phone shows them: tools/things_sheet.py <folder of today's shots> <folder of the new> <out folder> [phone's name]
(the shots: --only=lastthings, its parts body, little and hall, and --only=altarrooms --cases=tour, with --thingsanew=0 and without)"""
import sys
from PIL import Image, ImageDraw, ImageFont
O, N, OUT = sys.argv[1:4]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
# what, its shot (the word after it is today or new, but for the gates), the middle of the piece shown, how much it is enlarged
P = [('the fallen wordsmith (floor 19)', 'body_19', (560, 285), 3), ('his other body (floor 6)', 'body_06', (560, 285), 3), ('searched (floor 2)', 'searched_02', (560, 285), 3), ('gold in three sizes, the drop of life (floor 6)', 'body_06', (530, 345), 3),
     ("the strongholds' hall (floor 9)", 'hall_09', (650, 320), 1), ("the cult's gate at the map's edge (floor 3)", 't_floor3_gate1', (640, 235), 2), ('the same, floor 19', 't_floor19_gate0', (640, 235), 2), ('the same, floor 17', 't_floor17_gate0', (590, 235), 2),
     ('spikes, floor 2', 'spikes_02', (560, 270), 3), ('spikes, floor 6', 'spikes_06', (590, 270), 3), ('spikes, floor 10', 'spikes_10', (590, 270), 3), ('spikes, floor 19', 'spikes_19', (590, 270), 3),
     ('the dead in irons, the turnkey (floor 2)', 'little_02', (690, 310), 3), ("the mist at floor 10's far gate", 'little_10', (633, 170), 2), ("the muffled bell's rings (floor 12)", 'little_12', (570, 240), 3), ("the songbird's pieces, their light (floor 19)", 'little_19', (640, 320), 3), ('pots, crates and chests (floor 7)', 'little_07', (440, 230), 3)]
W, H = 620, 330
def shot(d, name, tag):
    for n in ([f'{name}.png'] if name.startswith('t_') else [f'{name}_{tag}.png', f'{name}_{tag}_wave1.png']):
        try: return Image.open(f'{d}/{n}').convert('RGB')
        except FileNotFoundError: pass
    return Image.new('RGB', (1266, 585), (80, 0, 0))
o = Image.new('RGB', (4 * W + 60, ((len(P) + 1) // 2) * (H + 40) + 10), (16, 14, 26))
d = ImageDraw.Draw(o)
def small(im): return im.resize((1266, 584), 0) if im.width > 1300 else im
for i, (what, name, (cx, cy), k) in enumerate(P):
    X, Y = (i % 2) * (2 * W + 30) + 10, (i // 2) * (H + 40) + 6
    d.text((X + 4, Y + 4), f'{what}:  today  |  new', fill=(255, 226, 138), font=F)
    for j, (f, tag) in enumerate([(O, 'today'), (N, 'new')]):
        im = shot(f, name, tag)
        im = small(im)
        w, h = W // k + 1, H // k + 1
        x, y = max(0, min(1266 - w, cx - w // 2)), max(0, min(585 - h, cy - h // 2))
        c = im.crop((x, y, x + w, y + h)).resize((w * k, h * k), 0).crop((0, 0, W, H))
        o.paste(c, (X + j * (W + 5), Y + 32))
o.save(f'{OUT}/old_new.png', optimize=True)
A = sys.argv[5:] or ['body_19_new', 'searched_06_new', 'hall_09_new_wave1', 't_floor3_gate1', 'spikes_10_new', 'little_02_new']
p = Image.new('RGB', (2 * 1266 + 10, 3 * 595), (16, 14, 26))
for i, n in enumerate(A): p.paste(small(Image.open(f'{N}/{n}.png').convert('RGB')), ((i % 2) * 1276, (i // 2) * 595))
p.save(f'{OUT}/{sys.argv[4] if len(sys.argv) > 4 else "phone"}.png', optimize=True)
