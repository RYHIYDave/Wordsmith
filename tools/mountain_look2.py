# The fog wolf and the dust devil painted a second time, beside the first try: docs/audit/2026-12-23/small/a_look2.png
#   python3 tools/mountain_look2.py <folder of today's --part=look pictures> <commit of the first try>
import io, json, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
SHOTS, FIRST = sys.argv[1:3]
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
blob = lambda c, p: subprocess.run(['git', 'show', f'{c}:{p}'], capture_output=True, check=True).stdout if c else open(p, 'rb').read()
def figure(who, c, n=0):
    d = 'godot/assets/small/'; j = json.loads(blob(c, f'{d}small_{who}.json')); sh = [Image.open(io.BytesIO(blob(c, d + s))).convert('L') for s in j['sheets']]
    pal = list(Image.open(io.BytesIO(blob(c, f'{d}pal_{who}_{n}.png'))).convert('RGBA').get_flattened_data()); at = {tuple(j['at'][i:i + 3]): j['at'][i + 3] for i in range(0, len(j['at']), 4)}
    def pic(v, l, i):
        f = j['frames'][at[(v, l, i)]]; p = j['parts'][f[5]]; g = sh[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); im = Image.new('RGBA', g.size); im.putdata([pal[k] if k < len(pal) else (0, 0, 0, 0) for k in g.get_flattened_data()])
        return im, -round(p['ax'] * 2), -round(p['ay'] * 2)
    return pic
def hound():
    j = json.load(open('godot/assets/monsters/hound.json')); s = Image.open('godot/assets/monsters/' + j['sheets'][0]).convert('RGBA'); f = j['frames'][0]; p = j['parts'][f[5]]
    return s.crop((f[1], f[2], f[1] + f[3], f[2] + f[4])), -round(p['ax'] * 2), -round(p['ay'] * 2)
def horse():
    im = Image.new('RGBA', (92, 74)); D = ImageDraw.Draw(im); k = (0, 0, 0, 255)
    D.polygon([(16, 26), (30, 22), (50, 25), (60, 21), (72, 5), (77, 2), (79, 7), (89, 19), (85, 24), (77, 18), (70, 30), (66, 40), (50, 44), (30, 42), (18, 40)], k)
    for x, d in [(20, -2), (28, 3), (56, -1), (63, 4)]: D.polygon([(x - 4, 36), (x + 5, 36), (x + 2 + d, 54), (x + 2, 70), (x + 6, 73), (x - 2, 73), (x - 1 + d, 54)], k)
    D.polygon([(17, 26), (9, 32), (6, 54), (11, 52), (15, 36), (19, 33)], k); return im, -46, -73
def put(W, q, cx, cy, z, flat=None):
    im, x, y = q
    if flat: a = im.split()[3].point(lambda v: 255 if v > 100 else 0); im = Image.merge('RGBA', [Image.new('L', im.size, c) for c in flat] + [a])
    im = im.resize((im.width * z, im.height * z), 0); W.paste(im, (cx + x * z, cy + y * z), im)
PAPER, INK, CREAM = (200, 196, 190), (24, 20, 36), (255, 240, 200)
W = Image.new('RGB', (2540, 5 * 380 + 2 * 600), (23, 21, 31)); D = ImageDraw.Draw(W); y = 0
def text(x, y0, t, c=CREAM): D.text((x, y0), t, fill=c, font=F(17), stroke_width=2, stroke_fill=(20, 18, 28) if c == CREAM else PAPER)
w0, w1, d0, d1 = figure('wolf', FIRST), figure('wolf', None), figure('devil', FIRST), figure('devil', None)
D.rectangle((0, 0, 2540, 375), fill=PAPER)
for i, (t, q, z) in enumerate([('A HOUND (the game\'s, 16)', hound(), 3), ('A HORSE (drawn for this)', horse(), 3), ('WOLF, FIRST TRY', w0(7, 0, 0), 3), ('WOLF, NOW', w1(7, 0, 0), 3), ('NOW, RUNNING', w1(3, 1, 0), 3), ('DUST DEVIL, FIRST TRY', d0(0, 0, 0), 4), ('NOW', d1(0, 0, 0), 4)]): put(W, q, 190 + i * 360, 330, z, INK); text(20 + i * 360, 8, t, (60, 50, 70))
y = 380
for name, old, new, bg, z in [('THE FOG WOLF', w0, w1, (74, 82, 52), 4), ('THE DUST DEVIL', d0, d1, (107, 80, 62), 5)]:
    for r, (t, p) in enumerate([('FIRST TRY', old), ('NOW', new)]):
        for i, (v, l, f) in enumerate([(0, 0, 0), (1, 0, 0), (3, 0, 0), (5, 0, 0), (4, 1, 0), (0, 2, 18 if old is w0 else 12)]): D.rectangle((i * 423, y, i * 423 + 418, y + 374), fill=bg); put(W, p(v, l, f) if old is w0 or i in (0, 4, 5) else p(0, 0, i * 5), i * 423 + 210, y + 320, z)
        text(8, y + 6, f'{name}, {t}: ' + ('from four sides; running; ' if old is w0 else 'four moments of its turning; weaving; ') + ('its leap' if old is w0 else 'spinning up')); y += 380
first = Image.open(io.BytesIO(blob(FIRST, 'docs/audit/2026-12-23/small/a_crowd.png'))).convert('RGB')
for r, (w, k) in enumerate([('wolf', 3), ('devil', 2)]):
    W.paste(first.crop((1272, k * 591, 2538, k * 591 + 555)), (0, y)); W.paste(Image.open(f'{SHOTS}/{w}_20_new.png').convert('RGB').crop((0, 0, 1266, 555)), (1272, y)); text(500, y + 8, 'TWENTY, FIRST TRY'); text(1820, y + 8, 'TWENTY, NOW'); y += 600
W.save('docs/audit/2026-12-23/small/a_look2.png')
