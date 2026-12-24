# The mountain's small ones, the stills: <a_outline.png>, <a_look.png>, <a_crowd.png> into docs/audit/2026-12-23/small/.
#   python3 tools/mountain_stills.py <folder of --only=smallanew --part=look pictures>
import base64, json, os, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS, OUT, TMP = sys.argv[1], ROOT + '/docs/audit/2026-12-23/small', tempfile.mkdtemp()
os.makedirs(OUT, exist_ok=True)
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
WHO = [('rubbling', 'THE RUBBLING (6, 8)', 'rubbling4', (168, 164, 166)), ('vulture', 'THE VULTURE (7)', 'vulture', (104, 98, 112)), ('devil', 'THE DUST DEVIL (8)', 'devil4', (178, 124, 88)), ('wolf', 'THE FOG WOLF (9)', 'wolf4', (112, 128, 72)), ('leech', 'THE BOG LEECH (10)', 'leech4', (62, 58, 60))]
MOVES = {'rubbling': ['idle:0', 'walk:1', 'attack:10', 'attack:13', 'emerge:0', 'down:10', 'die:12'], 'vulture': ['idle:0', 'walk:0', 'attack:12', 'attack:21', 'walk:8', 'down:9', 'die:24'], 'devil': ['idle:0', 'walk:4', 'attack:22', 'attack:30', 'sleep:0', 'reel:2', 'die:40'],
         'wolf': ['idle:0', 'walk:0', 'attack:12', 'attack:18', 'sleep:0', 'down:12', 'die:14'], 'leech': ['idle:0', 'walk:2', 'attack:12', 'attack:18', 'attack:34', 'down:8', 'die:14']}
SIDES = [0, 2, 3, 4, 5, 6, 1, 7]
def new(who):
    jobs = subprocess.run(['node', '--import', 'tsx', 'tools/mountain_sheet.ts', who, f'{TMP}/{who}.png', '1', 'raw', *MOVES[who]], cwd=ROOT, capture_output=True, text=True)
    if jobs.returncode: raise SystemExit(jobs.stderr)
    return [[(Image.frombytes('RGBA', (w, h), base64.b64decode(d)), x, y) for w, h, x, y, d in row] for row in json.load(open(f'{TMP}/{who}.json'))]
def old(fig):
    j = json.load(open(f'{ROOT}/godot/assets/monsters/{fig}.json')); sh = [Image.open(f'{ROOT}/godot/assets/monsters/{s}').convert('RGBA') for s in j['sheets']]
    at = {tuple(j['at'][i:i + 3]): j['at'][i + 3] for i in range(0, len(j['at']), 4)}
    def pic(v, l, i):
        f = j['frames'][at[(v, l, i)]]; p = j['parts'][f[5]]
        return sh[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])), -round(p['ax'] * 2), -round(p['ay'] * 2)
    return pic
def put(W, pic, cx, cy, z, flat=None):
    im, x, y = pic
    if flat: a = im.split()[3].point(lambda v: 255 if v > 100 else 0); im = Image.merge('RGBA', [Image.new('L', im.size, c) for c in flat] + [a])
    im = im.resize((im.width * z, im.height * z), 0); W.paste(im, (cx + x * z, cy + y * z), im)
def knight():
    j = json.load(open(f'{ROOT}/godot/assets/heroes/warrior.json')); f = j['frames'][0]; im = Image.open(f'{ROOT}/godot/assets/heroes/{j["sheets"][f[0]]}').convert('RGBA').crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); p = j['parts'][f[5]]
    d = p.get('density', 1); im = im.resize((round(im.width * 2 / d), round(im.height * 2 / d)), 0) if d != 2 else im
    return im, -round(p['ax'] * 2), -round(p['ay'] * 2)
P = {w[0]: new(w[0]) for w in WHO}
K = knight()
# --- outlines, one colour, at one times and at three ---
W = Image.new('RGB', (1860, 5 * 330 + 40), (200, 196, 190)); D = ImageDraw.Draw(W); INK = (24, 20, 36)
D.text((12, 10), 'ONE FLAT COLOUR. AT ONE TIMES: BESIDE THE KNIGHT, STANDING, MOVING, STRIKING, EIGHT IN A HEAP (as large as on the phone); THEN THREE TIMES: STANDING FROM FOUR SIDES, MOVING, THE BLOW', fill=(60, 50, 70), font=F(14))
for r, (w, name, _, _) in enumerate(WHO):
    y = 40 + r * 330; D.text((12, y + 6), name, fill=(60, 50, 70), font=F(15)); b = y + 190
    put(W, K, 60, b, 1, INK)
    for i, m in enumerate([0, 1, 2, 3]): put(W, P[w][m][0], 150 + i * 100, b, 1, INK)
    for i, (x, q) in enumerate([(0, 0), (46, 12), (88, -6), (20, 34), (66, 40), (108, 30), (-26, 22), (130, 6)]): put(W, P[w][i % 2][[0, 2, 4, 1, 3, 7, 5, 6][i]], 600 + x, b - 20 + q, 1, INK)
    z = 2 if w == 'vulture' else 3
    for i, (m, v) in enumerate([(0, 0), (0, 3), (0, 6), (1, 7), (3, 0)]): put(W, P[w][m][v], 880 + i * 205, y + 240, z if not (w == 'devil' and m == 3) else 2, INK)
W.save(f'{OUT}/a_outline.png')
# --- looks ---
Z, CW, BIG = 4, 420, 900
HS = {'rubbling': (62, 44), 'vulture': (110, 84), 'devil': (74, 58), 'wolf': (78, 58), 'leech': (60, 42)}
GH = 460
W = Image.new('RGB', (CW * 4 + BIG, sum(HS[w[0]][0] * Z * 2 + 210 for w in WHO) + 40 + GH * 5), (23, 21, 31)); D = ImageDraw.Draw(W); y = 0
for w, name, fig, bg in WHO:
    h, foot = HS[w][0] * Z, HS[w][1] * Z; o = old(fig); back = tuple(c // 2 + 18 for c in bg)
    for i, (vo, vn) in enumerate([(0, 0), (1, 6), (2, 2), (3, 4)]):
        if fig == 'vulture': vo = [0, 4, 2, 3][i]
        D.rectangle((i * CW, y, i * CW + CW - 5, y + h - 5), fill=back); D.rectangle((i * CW, y + h, i * CW + CW - 5, y + 2 * h - 5), fill=back)
        put(W, o(vo, 0, 0), i * CW + CW // 2, y + foot, Z); put(W, P[w][0][vn], i * CW + CW // 2, y + h + foot, Z)
    D.rectangle((CW * 4, y, CW * 4 + BIG, y + 2 * h - 5), fill=back)
    im, x0, y0 = P[w][2 if w == 'leech' else 0][0]; z = min(12, (2 * h - 40) // im.height); put(W, (im, 0, 0), CW * 4 + (BIG - im.width * z) // 2, y + (2 * h - im.height * z) // 2 + 8, z)
    D.text((8, y + 6), name + ': TODAY', fill=(255, 240, 200), font=F(18)); D.text((8, y + h + 6), 'NEW', fill=(255, 240, 200), font=F(18)); D.text((CW * 4 + 8, y + 6), f'NEW, {"TWELVE" if z == 12 else z} TIMES' + (', reared' if w == 'leech' else ''), fill=(255, 240, 200), font=F(18))
    y += 2 * h; n = len(MOVES[w]); c = (CW * 4 + BIG) // n
    for i in range(n):
        D.rectangle((i * c, y, i * c + c - 5, y + 205), fill=back); q = P[w][i][0]; z = 2 if q[0].height * 2 < 196 and q[0].width * 2 < c else 1; put(W, (q[0], 0, 0), i * c + (c - q[0].width * z) // 2, y + 102 - q[0].height * z // 2, z); D.text((i * c + 8, y + 186), MOVES[w][i].replace(':', ', picture '), fill=(220, 206, 180), font=F(12))
    y += 210
D.text((8, y + 10), 'AS LARGE AS ON THE PHONE, EACH ON ITS FLOOR: TODAY, NEW', fill=(255, 240, 200), font=F(18)); y += 40
half = (CW * 4 + BIG) // 2
def shot(w, n, s): return Image.open(f'{SHOTS}/{w}_{n}_{s}.png').convert('RGB')
for w, *_ in WHO:
    for i, s in enumerate(['today', 'new']): im = shot(w, 8, s); a = (im.width - half) // 2; W.paste(im.crop((max(0, a), 64, min(im.width, a + half), 64 + GH - 5)), (i * half + max(0, -a), y))
    y += GH
W.save(f'{OUT}/a_look.png')
# --- crowds ---
W = Image.new('RGB', (1266 * 2 + 6, 5 * 591), (23, 21, 31)); D = ImageDraw.Draw(W)
for r, (w, name, *_) in enumerate(WHO):
    for i, s in enumerate(['today', 'new']): W.paste(shot(w, 20, s), (i * 1272, r * 591)); D.text((i * 1272 + 420, r * 591 + 560), f'{name}: TWENTY, {s.upper()}', fill=(255, 240, 200), font=F(16), stroke_width=2, stroke_fill=(0, 0, 0))
W.save(f'{OUT}/a_crowd.png')
