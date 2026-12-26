"""THE MOTH'S ENTRANCE: THE SHAPE OF THE TOWER'S TOP AS FLOOR 20 HAS IT, cut out of the black it stands in, so that the scene can put the
grey, and then her, behind it (godot/scripts/boss_cines/moth.gd `tower`); and THE TOP OF ITS WALL, which the floor leaves black: stone laid on
it for the scene, so that against a pale sky it is a wall and not a black band. Read from the floor's own recorded look; nothing of it changed.
  python3 tools/moth_tower_shape.py <out dir>     -> tower.png (white: tower), coping.png; the lectern's foot at (550, 430) on both, two dots
                                                     to a game pixel. Needs numpy, scipy, Pillow."""
import json, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.spatial import ConvexHull
out = sys.argv[1]
L = 'godot/assets/looks/'
look = json.load(open(L + 'floor20.json')); pics = json.load(open(L + 'floor20_pics.json'))
W, H, AX, AY = 1100, 800, 550, 430
at = look['variants']['lectern']['at']; cx, cy = (at['x'] - at['y']) * 16, (at['x'] + at['y']) * 8
ox, oy = int(cx * 2) - AX, int(cy * 2) - AY
im = Image.new('RGBA', (W, H), (0, 0, 0, 255))
for x, y, f in look['blocks']['list']:
    if -512 < x * 512 - ox < W and -512 < y * 512 - oy < H:
        im.paste(Image.open(L + f).convert('RGBA'), (x * 512 - ox, y * 512 - oy))
ground = np.asarray(im.convert('RGB')).astype(int).max(2)
sheet = Image.open(L + 'floor20.png').convert('RGBA')
for i in sorted(look['items'], key=lambda i: i['d']):
    if abs(i['x'] - cx) < 330 and abs(i['y'] - cy) < 220:
        for f, x, y in (i.get('g') or [[i['f'][0], i['x'], i['y']]]):
            q = pics[f]; t = Image.new('RGBA', (W, H))
            t.paste(sheet.crop((q[0], q[1], q[0] + q[2], q[1] + q[3])), (int(x * 2 - q[4] - ox), int(y * 2 - q[5] - oy))); im.alpha_composite(t)
if len(sys.argv) > 2: im.convert('RGB').save(out + '/top.png')
def biggest(m):
    lab, n = nd.label(m); return lab == 1 + int(np.argmax(nd.sum(m, lab, range(1, n + 1))))
def shape(a):
    dark = a < 24
    lab, _ = nd.label(nd.binary_opening(dark, iterations=3))
    m = biggest(~(nd.binary_dilation(lab == lab[2, 2], iterations=4) & dark))
    return nd.binary_fill_holes(nd.binary_closing(np.pad(m, 9), iterations=5)[9:-9, 9:-9])
a = np.asarray(im.convert('RGB')).astype(int).max(2)
inner = shape(a)
inner[250:380] |= nd.binary_closing(inner, structure=np.ones((61, 3)))[250:380]
near = nd.binary_opening(a >= 24, iterations=2); near[:372] = False
low = near.copy(); low[372:] |= inner[372:]
ys, xs = np.where(low); P = np.stack([xs, ys], 1); hull = P[ConvexHull(P).vertices]
d = Image.new('L', (W, H)); ImageDraw.Draw(d).polygon([tuple(map(int, p)) for p in hull], fill=255)
hull = np.asarray(d) > 0
# (its foot as the wall has it, not the hull's straight line)
foot = np.zeros(W, int)
for x in range(W):
    c = np.where(near[:, x])[0]; foot[x] = c.max() if len(c) else -1
yy, xx = np.mgrid[0:H, 0:W]
full = inner | (hull & (yy <= foot[None, :]))
full = biggest(nd.binary_closing(full, iterations=3))
ring = full & ~inner & (nd.uniform_filter((a >= 24).astype(float), 5) < 0.45) | (full & ~inner & (a < 24))
face = nd.binary_opening((a >= 24) & full & ~inner, iterations=3); ring &= ~nd.binary_dilation(face, iterations=1)
top = np.zeros_like(full); top[1:] = inner[1:] & ~inner[:-1]
# the far wall's top too: a course of stone along it, where it fades to black
far = np.zeros_like(full)
for x in range(W):
    c = np.where(inner[:, x])[0]
    if len(c) and c.min() < 330: far[max(0, c.min() - 5):c.min() + 9, x] = True
full |= far; ring |= far
# (and what the far wall's own jags left black at its two ends)
ends = full & (a < 24) & (yy > 236) & (yy < 384) & (np.abs(xx - AX) > 334); ring |= ends
rng = np.random.default_rng(20)
S = np.array([[0x36, 0x36, 0x3c], [0x5a, 0x59, 0x58], [0x73, 0x71, 0x6d], [0x86, 0x83, 0x7e], [0xaa, 0xa6, 0x9d]])
ang = np.arctan2((yy - AY) * 2.0, xx - AX); block = np.floor(ang * 26).astype(int)
tone = rng.integers(1, 4, 400)[block % 400]
tone = np.where(np.abs(ang * 26 - np.round(ang * 26)) < 0.07, 0, tone)
tone = np.where((rng.random((H, W)) < 0.05) & (tone > 0), tone - 1, tone)
edge = ring & ~nd.binary_erosion(ring, iterations=2)
up = np.zeros_like(ring); up[2:] = ring[2:] & ~ring[:-2]
tone = np.where(up, 4, np.where(edge, 0, tone))
# (and the near wall under it, whole: the floor thins it away near him)
C = np.zeros((H, W, 4), 'uint8'); wall = full & ~inner; C[wall, :3] = np.asarray(im.convert('RGB'))[wall]; C[wall, 3] = 255; C[ring, :3] = S[tone[ring]]; C[ring, 3] = 255
Image.fromarray((full * 255).astype('uint8')).save(out + '/tower.png'); Image.fromarray(C).save(out + '/coping.png')

if len(sys.argv) > 2:
    b = Image.new('RGBA', (W, H), (110, 114, 124, 255)); t = im.copy(); t.putalpha(Image.fromarray((full * 255).astype('uint8'))); b.alpha_composite(t); b.alpha_composite(Image.fromarray(C)); b.save(out + '/look.png')

# HER FIGHT'S OWN PICTURES, WINGS OPEN TO US, as the dust tears open on her, and from there up into her hover (her `eyes` list seen from in front, its
# first half, every other picture; dot for dot): laid on a sheet of the scene's own, so that her fight's great sheets of that move are not taken in.
D = 'godot/assets/monsters/'
moth = json.load(open(D + 'moth.json')); li = [l['name'] for l in json.load(open(D + 'lists.json'))['moth']['lists']].index('eyes')
at = {moth['at'][i + 2]: moth['at'][i + 3] for i in range(0, len(moth['at']), 4) if moth['at'][i] == 2 and moth['at'][i + 1] == li}
got = []
for i in (0, 2, 4, 6, 8, 10, 12, 15):
    f = moth['frames'][at[i]]; q = moth['parts'][f[5]]
    got.append((Image.open(D + moth['sheets'][f[0]]).convert('RGBA').crop((f[1], f[2], f[1] + f[3], f[2] + f[4])), q['ax'] * 2, q['ay'] * 2))
scene = json.load(open(out + '/scene.json')); x = y = h = w = 0; at = []
for n, (p, ax, ay) in enumerate(got):
    if x + p.width > 2048: x, y, h = 0, y + h + 2, 0
    at.append((p, x, y)); scene['pics']['fight%d' % n] = ['fight', x, y, p.width, p.height, ax, ay]; x += p.width + 2; h = max(h, p.height); w = max(w, x)
S2 = Image.new('RGBA', (w, y + h)); [S2.paste(p, (a, b)) for p, a, b in at]; S2.save(out + '/fight.png')
json.dump(scene, open(out + '/scene.json', 'w')); print('fight.png', S2.size, S2.size[0] * S2.size[1] * 4 / 1e6, 'MB')
