#!/usr/bin/env python3
"""THE PAGE OF HIS POSES, a row to a move: its key poses from the front left, its strongest from behind, its force card's last line beside it.
      tools/first/ranger_poses.py <out.jpg> <folder of the force files> <rows: a|b>"""
import subprocess, sys, os, tempfile
from PIL import Image, ImageDraw, ImageFont
out, force, page = sys.argv[1:4]
F, B = 'frontL', 'back'
ROWS = {
 'a': [('SHOT, one', 'tap1', [('tap1', i) for i in (3, 6, 9, 10, 13)], ('tap1', 9)), ('SHOT, two', 'tap2', [('tap2', i) for i in (2, 4, 9, 10, 15)], ('tap2', 10)),
       ('SHOT, three:\nthe deep full draw', 'tap3', [('tap3', i) for i in (3, 6, 9, 10, 13)], ('tap3', 9)), ('VOLLEY\n(hold)', 'hold', [('hold', i) for i in (3, 6, 11, 12, 21)], ('hold', 12)),
       ('LONGSHOT\n(swipe and hold)', 'big', [('big_in', 4), ('big_in', 11), ('big_shake', 1), ('big_end', 1), ('big_end', 8)], ('big_shake', 1))],
 'b': [('BARRAGE\n(a talent, for\nLongshot)', 'bar', [('bar_in', 4), ('bar_on', 2), ('bar_on', 3), ('bar_on', 5), ('bar_on', 6)], ('bar_on', 3)), ('SNARE\n(a talent, for\nthe Shot)', 'snare', [('snare', i) for i in (4, 8, 9, 10, 13)], ('snare', 10)),
       ('RALLY\n(a talent, for\nVolley)', '', [('rally', i) for i in (5, 9, 11, 15, 19)], ('rally', 12)), ('THE ROLL', '', [('roll', i) for i in (1, 3, 5, 7, 9)], ('roll', 4)),
       ('STRUCK, and\nFALLING', '', [('struck_f', 2), ('struck_b', 2), ('fall', 15), ('fall', 25), ('fall', 48)], ('fall', 48))],
}[page]
d = tempfile.mkdtemp()
subprocess.run(['npx', 'tsx', 'tools/first/ranger_poses.ts', d] + sorted({f'{l}:{i}:{F}' for r in ROWS for l, i in r[2]} | {f'{r[3][0]}:{r[3][1]}:{B}' for r in ROWS}), check=True)
font = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
def cut(l, i, s):
    p = f'{d}/{l}_{i}_{s}'; im = Image.open(p + '.png').convert('RGBA'); ax, ay = map(int, open(p + '.txt').read().split())
    return im.resize((im.width * 3, im.height * 3), Image.NEAREST), ax * 3, ay * 3
W, LEFT, rows = 2000, 196, []
for name, card, poses, behind in ROWS:
    cells = [cut(l, i, F) for l, i in poses] + [cut(*behind, B)]
    last = ''
    if card:
        t = subprocess.run(['node', 'tools/force_card.mjs', '--body', f'{force}/new_{card}.json'], capture_output=True, text=True).stdout
        last = [q for q in t.split('\n') if q.startswith('FORCE CARD,')][-1].split(': NEW: ')[-1]
    rows.append((name, last, cells, max(c[2] for c in cells), max(c[0].height - c[2] for c in cells)))
H = sum(u + v + 16 for *_, u, v in rows)
im = Image.new('RGB', (W, H), (88, 86, 96)); g = ImageDraw.Draw(im); y = 0
for n, (name, last, cells, up, down) in enumerate(rows):
    h = up + down + 16
    if n % 2: g.rectangle((0, y, W, y + h), fill=(74, 72, 84))
    g.text((14, y + 20), name, font=font(20), fill=(255, 255, 255))
    g.multiline_text((14, y + 110), ('force card, body:\n' + last.replace('; ', '\n')) if last else 'no blow: no card', font=font(13), fill=(210, 240, 240), spacing=5)
    gap = (W - LEFT - 8 - sum(c[0].width for c in cells)) / (len(cells) - 1); x = LEFT
    for c, ax, ay in cells:
        im.paste(c, (round(x), y + 8 + up - ay), c); x += c.width + gap
    y += h
im.save(out, quality=88); print(out, im.size, 'gap', round(gap))
