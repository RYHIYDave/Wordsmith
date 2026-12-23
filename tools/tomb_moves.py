"""moves.png, FRAME BY FRAME: python3 tools/tomb_moves.py <out.png>: out of the baked pictures themselves (godot/assets/tombfolk), so what is seen is what
the game has. Each row one move from one side; the number is the frame (30 a second); the frame a blow lands on is marked."""
import json, sys
from PIL import Image, ImageDraw, ImageFont
D = 'godot/assets/tombfolk/'
F = ImageFont.load_default(13); B = ImageFont.load_default(18)
had = {}
def kind(k):
    if k not in had:
        j = json.load(open(D + k + '.json'))
        pal = Image.open(D + k + '-pal.png').convert('RGBA').tobytes()
        had[k] = (j, [Image.open(f'{D}{k}-{i}.png') for i in range(j['sheets'])], [pal[i:i + 4] for i in range(0, 1024, 4)])
    return had[k]
def pic(k, m, s, f):
    j, sh, pal = kind(k)
    q = j['pics'][j['moves'][m]['sides'][str(s)][f]]
    g = sh[q[0]].crop((q[1], q[2], q[1] + q[3], q[2] + q[4])).tobytes()
    return Image.frombytes('RGBA', (q[3], q[4]), b''.join(pal[v] for v in g)), q[5], q[6]
G = 'guardian'
ROWS = [
    ('MUMMY: out of the painted wall', 'mummy_bare', 'wall', 2, [6, 14, 18, 24, 30, 34, 38, 46, 58, 66, 76, 83], 1.5),
    ('its walk; the other gait', 'mummy_gilded', 'walk', 0, [0, 6, 12, 18, 24, 30, 36, 42], 1.5), ('', 'mummy_onearm', 'walk', 0, [0, 6, 15, 21, 27, 36, 42, 51], 1.5),
    ('the last two steps', 'mummy_bare', 'attack', 0, [0, 9, 16, 17, 18, 19, 20, 21, 22, 23, 24, 26, 33, 42, 53], 1.5), ('the same from behind', 'mummy_shroud', 'attack', 1, [0, 9, 16, 17, 18, 19, 20, 21, 22, 23, 24, 26, 33, 42, 53], 1.5),
    ('on him: at his arm; at his legs', 'mummy_gilded', 'hang', 0, [0, 2, 6, 10, 14, 16, 20, 24], 1.5), ('', 'mummy_shroud', 'cling', 3, [0, 2, 6, 10, 14, 16, 20, 24], 1.5),
    ('struck', 'mummy_dragger', 'hurt', 0, [0, 2, 4, 8, 12], 1.5), ('torn open', 'mummy_bare', 'die', 0, [0, 2, 4, 6, 8, 10, 14, 18, 24, 32, 40, 47], 1.5),
    ('in the sun', 'mummy_onearm', 'burn', 0, [0, 8, 16, 24, 32, 40], 1.5), ('pulled up by the priest', 'mummy_gilded', 'raised', 0, [0, 6, 9, 12, 18, 24, 30, 39, 48, 54, 60, 71], 1.5),
    ('COBRA: up', 'cobra', 'up', 0, [0, 6, 12, 18, 24, 30, 34, 36, 38, 45], 1.5), ('it sways (its back)', 'cobra', 'sway', 1, [0, 8, 16, 24, 32, 40, 48, 56], 1.5), ('it goes', 'cobra', 'walk', 0, [0, 4, 8, 12, 16, 20], 1.5),
    ('the strike', 'cobra', 'attack', 0, [0, 6, 12, 18, 22, 23, 24, 25, 28, 36, 44, 52, 63], 1.5), ('the spit', 'cobra', 'spit', 2, [0, 6, 12, 18, 22, 23, 24, 25, 27, 34, 49], 1.5), ('its end', 'cobra', 'die', 0, [0, 4, 8, 12, 16, 20, 24, 28, 51], 1.5),
    ('PRIEST: his walk', 'priest', 'walk', 0, [0, 9, 18, 27, 36, 45, 54], 1), ('the sign', 'priest', 'attack', 0, [0, 9, 15, 21, 36, 46, 47, 48, 49, 50, 51, 53, 66, 78, 91], 1), ('what he calls (it begins at his 20, takes at his 50)', 'sign', 'stand', 0, [2, 8, 14, 18, 22, 28, 30, 32, 36, 40, 46], 1),
    ('he raises them', 'priest', 'raise', 2, [0, 16, 24, 36, 48, 60, 72, 84], 1), ('struck', 'priest', 'hurt', 0, [0, 2, 4, 8, 12], 1), ('his end', 'priest', 'die', 0, [0, 3, 12, 21, 30, 39, 48, 57, 63, 66, 83], 1),
    ('THE GUARDIAN: waking', G, 'wake', 2, [0, 28, 52, 64, 72, 76, 84, 92, 104, 116, 131], 0.75), ('his walk', G, 'walk', 0, [0, 8, 16, 24, 32, 40, 48, 56], 0.75),
    ('the flat hand', G, 'attack', 0, [0, 15, 30, 40, 50, 54, 55, 56, 57, 59], 0.75), ('', G, 'attack', 0, [65, 80, 90, 100, 110, 127], 0.75), ('the same from behind', G, 'attack', 1, [0, 30, 50, 54, 55, 56, 59, 80, 100], 0.75),
    ("the pillar's drum", G, 'drum', 0, [0, 15, 30, 35, 40, 50, 60, 69, 70, 71], 0.75), ('', G, 'drum', 0, [72, 73, 74, 75, 85, 100, 123], 0.75), ('brought to his knees; his head follows', G, 'felled', 0, [0, 4, 12, 16, 24, 28, 43], 0.75), ('', G, 'looks', 0, list(range(9)), 0.75),
    ('a statue again', G, 'die', 2, [0, 5, 15, 25, 30, 45, 70, 90, 100, 119], 0.75),
]
done = []
W = 2400
for title, k, m, s, fs, z in ROWS:
    ps = [pic(k, m, s, f) for f in fs]
    l = max(-p[1] for p in ps) + 5; r = max(p[1] + p[0].width for p in ps) + 5; u = max(-p[2] for p in ps) + 4; d = max(p[2] + p[0].height for p in ps) + 4
    cw, ch = l + r, u + d
    per = min(len(fs), int(W / (cw * z)))
    n = -(-len(fs) // per)
    R = Image.new('RGBA', (cw * per, ch * n), '#3f3036')
    Q = ImageDraw.Draw(R)
    for i, p in enumerate(ps):
        x, y = (i % per) * cw, (i // per) * ch
        if (i + i // per) % 2: Q.rectangle((x, y, x + cw - 1, y + ch - 1), fill='#483a3e')
        R.alpha_composite(p[0], (x + l + p[1], y + u + p[2]))
    R = R.resize((int(R.width * z), int(R.height * z)), 0 if z == int(z) or z > 1 else 1)
    Q = ImageDraw.Draw(R)
    hit = kind(k)[0]['moves'][m].get('hit')
    for i, f in enumerate(fs):
        Q.text(((i % per) * cw * z + 4, (i // per) * ch * z + 2), str(f) + (' LANDS' if f == hit else ''), fill='#ff4f8a' if f == hit else '#c8b89a', font=F)
    done.append((title, R.convert('RGB')))
H = sum(r.height + (26 if t else 2) for t, r in done)
O = Image.new('RGB', (W, H), '#140c1e'); Q = ImageDraw.Draw(O); y = 0
for t, r in done:
    if t: Q.text((8, y + 3), t, fill='#f0d49a', font=B); y += 26
    else: y += 2
    O.paste(r, (0, y)); y += r.height
O.save(sys.argv[1], optimize=True)
print('MOVES', O.size)
