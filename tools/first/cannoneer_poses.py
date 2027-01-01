#!/usr/bin/env python3
"""THE CANNONEER: HIS KEY POSES, a row a move, seen from the front left, the strongest from behind last; three dots to a dot, bare (no fire, no light laid over).
   python3 -I tools/first/cannoneer_poses.py <folder for cuts> <out.jpg> <page 1 or 2>"""
import json, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
cuts, out, page = sys.argv[1:4]
def card(n):
    if not n: return ''
    o = subprocess.run(['node', 'tools/force_card.mjs', '--body', f'docs/art/attacks/cannoneer_first/{n}.json'], capture_output=True, text=True).stdout
    d = json.loads(subprocess.run(['node', 'tools/force_card.mjs', '--numbers', f'docs/art/attacks/cannoneer_first/{n}.json'], capture_output=True, text=True).stdout)
    last = [l for l in o.splitlines() if l.startswith('FORCE CARD, ')][0].split(': NEW: ')[1]
    return f"{last}   strike {d['strikePath']}, fastest {d['strikePeak']}, body {d['bodyRange']}, runs on {d['followPath']}"
B = 'back'
PAGES = {'1': [
    ('CANNONBALL 1: it shoves him back a step', 'tap1', [0, 9, 10, 12, 14], (10, B), 'tap1'),
    ('CANNONBALL 2: out of a swing at the hip; the kick turns him, he laughs', 'tap2', [3, 8, 10, 12, 15, 18], (10, B), 'tap2'),
    ('BARREL: a bear hug, and down at his feet', 'hold', [4, 7, 10, 12, 14, 20], (10, B), ''),
    ('HARD BOOT: and his boot in it', 'hold_boot', [12, 14, 16, 18, 22], (16, B), 'hold_boot')],
 '2': [
    ('BROADSIDE, he loads and digs in', 'big_2', [0, 14, 18], None, ''),
    ('BROADSIDE, steps 1 and 2: it ploughs him back', 'big_go', [2, 4, 6, 10, 16], (6, B), 'big_go'),
    ('BROADSIDE, the last step: almost off his feet, then he has caught it, and laughs', 'big_go_3', [2, 4, 6, 10, 15], (10, B), 'big_go_3'),
    ('BELLY FLOP (Kickback), low; STRUCK; FALL', 'cannonball', [14, 18, 23], None, '')]}[page]
K, W = 3, 2000
extra = {'big_2': [('big_walk', 4), ('big_walk_3', 12), ('big_3', 0)], 'big_go_3': [('big_end', 10)], 'cannonball': [('struck_f', 3), ('fall', 50)]}
rows, f = [], ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
for title, mv, fs, behind, c in PAGES:
    spec = [(mv + ('l' if mv == 'tap2' else ''), 'frontL', x) for x in fs] + [(m, 'frontL', x) for m, x in extra.get(mv, [])] + ([(mv, behind[1], behind[0])] if behind else [])
    said = subprocess.run(['npx', 'tsx', 'tools/first/cannoneer_cuts.ts', cuts] + [f'new:{m}:{s}:{x}' for m, s, x in spec], capture_output=True, text=True).stdout.splitlines()
    ims = [(Image.open(l.split()[0]).convert('RGBA'), int(l.split()[5])) for l in said if 'floor' in l]
    rows.append((title, card(c), ims))
high = [max(a for _, a in r[2]) * K + max(i.height - a for i, a in r[2]) * K + 76 for r in rows]
page_ = Image.new('RGB', (W, sum(high)), (82, 78, 92)); dr = ImageDraw.Draw(page_); y = 0
for (title, c, ims), h in zip(rows, high):
    dr.text((18, y + 8), title, font=f, fill=(248, 240, 220)); dr.text((18, y + 40), c, font=f.font_variant(size=20), fill=(160, 220, 224))
    up = max(a for _, a in ims) * K + y + 70; wide = sum(i.width for i, _ in ims) * K; gap = (W - wide) / (len(ims) + 1); x = gap
    for i, a in ims: b = i.resize((i.width * K, i.height * K), Image.NEAREST); page_.paste(b, (int(x), up - a * K), b); x += b.width + gap
    y += h
page_.save(out, quality=90); print(page_.size)
