"""Puts picture 1 together from what live.py has packed, as the game does (godot/scripts/title_alive.gd), and lays it beside the still.
prove.py still <still without flying leaves> [tall]     how many dots differ at the beginning of every round
prove.py strip <out.png> <x,y,w,h in the phone's dots> <times bigger> <columns> <name=first:last:step ...>    pictures of a film in its place, side by side"""
import os, sys, json, struct
import numpy as np, zstandard
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../../godot/assets/title_anew'); PX, PY, SHIFT = 67, 132, 20; W, H = 768, 512
B = open(OUT + '/live.bin', 'rb').read(); n = struct.unpack('<4sI', B[:8])[1]; HEAD = json.loads(B[8:8 + n]); D = B[8 + n:]; Z = zstandard.ZstdDecompressor()
def picture(name, i):
    f = HEAD['films'][name]; k = i // f['pack']; b = Z.decompress(D[f['at'][k]:f['at'][k] + f['len'][k]]); s = f['w'] * f['h']; j = i % f['pack']; I = np.frombuffer(b[j * s:(j + 1) * s], np.uint8).reshape(f['h'], f['w']); pal = np.frombuffer(D[f['pal']:f['pal'] + 1024], np.uint8).reshape(256, 4); return pal[I], f['x'], f['y']
SHAFTS = ((338, 13, .14), (366, 9, .20), (388, 16, .10)); SHAFT = np.array((0xfd, 0xfb, 0xd4), np.float32); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); px, py = xx - PX - SHIFT, yy - PY
def over(im, p, x, y, a=None):
    h, w = p.shape[:2]; al = p[..., 3:].astype(np.float32) / 255 if a is None else a; im[y:y + h, x:x + w] = im[y:y + h, x:x + w] * (1 - al) + p[..., :3] * al
def compose(at={}, tall=False, leave=()):
    g = lambda n_: at.get(n_, 0); im = np.zeros((H, W, 3), np.float32)
    if 'far' not in leave:
        p, x, y = picture('far', g('far')); q = p[..., :3].astype(np.float32); m = p[..., 3] == 254
        for cx, w, k in SHAFTS: s = (np.abs(px - (cx - (py - 20) * .42)) < w * (1 + (py + 40) / 260))[y:y + p.shape[0], x:x + p.shape[1]] & m; q[s] = q[s] * (1 - k) + SHAFT * k
        im[y:y + p.shape[0], x:x + p.shape[1]] = q
    def shafts(p, x, y):
        q = p[..., :3].astype(np.float32); m = p[..., 3] == 254
        for cx, w, k in SHAFTS: s = (np.abs(px - (cx - (py - 20) * .42)) < w * (1 + (py + 40) / 260))[y:y + p.shape[0], x:x + p.shape[1]] & m; q[s] = q[s] * (1 - k) + SHAFT * k
        r = p.copy(); r[..., :3] = np.clip(q + .5, 0, 255); r[m, 3] = 255; return r
    def film(name, i=None):
        if name in leave: return
        p, x, y = picture(name, g(name) if i is None else i); over(im, shafts(p, x, y) if name in ('he', 'eyes') else p, x, y)
    film('he')
    if 'eyes' in at: film('eyes')
    film('trunk')
    if 'hand' in at: film('hand')
    film('near'); pl = np.asarray(Image.open(f'{OUT}/1_plate{"_tall" if tall else ""}.png').convert('RGBA')); over(im, pl, 0, 0)
    if 'turn' in at: film('turn')
    else: film('sign')
    film('fire1'); film('fire2')
    if 'glow' in at: film('glow')
    if 'tally' not in leave:
        t = HEAD['tally']; ink = [np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], np.float32) for c in t['inks']]
        for i in range(0, t['len'], 6):
            x, y, s, c = struct.unpack('<HHBB', D[t['at'] + i:t['at'] + i + 6])
            if s < at.get('strokes', 98): im[y, x] = im[y, x] * .2 + ink[c] * .8
    if 'name' not in leave:
        f = HEAD['films']['nametall' if tall else 'name']; b = np.frombuffer(Z.decompress(D[f['at'][0]:f['at'][0] + f['len'][0]]), np.uint8).reshape(f['h'], f['w'], 2); pal = np.frombuffer(D[f['pal']:f['pal'] + 1024], np.uint8).reshape(256, 4); over(im, pal[b[..., 0]], f['x'], f['y'])
    if 'man' not in leave:
        u = HEAD['films']['upper']; hip, neck = u['hip'][g('upper')], u['neck'][g('upper')]; top = np.zeros((H, W, 4), np.uint8); rim = np.zeros((H, W), bool)
        for name, (dx, dy) in (('legs', (0, 0)), ('skirt', (hip, 0)), ('upper', (0, 0)), ('scarf', neck)): p, x, y = picture(name, g(name)); h, w = p.shape[:2]; s = p[..., 3] == 255; top[y + dy:y + dy + h, x + dx:x + dx + w][s] = p[s]; rim[y + dy:y + dy + h, x + dx:x + dx + w] |= p[..., 3] == 186
        s = top[..., 3] > 0; r = rim & ~s; im[r] = im[r] * (69 / 255) + np.array((25, 136, 148), np.float32) * (186 / 255); im[s] = top[s][:, :3]
    return np.clip(im + .5, 0, 255).astype(np.uint8)
if __name__ == '__main__':
    if sys.argv[1] == 'still':
        a = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(int); b = compose(tall='tall' in sys.argv[3:]).astype(int); d = np.abs(a - b).max(-1); print('dots that differ at all', int((d > 0).sum()), ', by more than 6 of 255', int((d > 6).sum()), ', by more than 24', int((d > 24).sum())); v = np.clip(b * .35, 0, 255).astype(np.uint8); v[d > 6] = (255, 0, 80); Image.fromarray(v).save((os.environ.get('TITLE_TMP') or '/tmp') + '/differ.png')
    else:
        out, box, k, cols = sys.argv[2], [int(v) for v in sys.argv[3].split(',')], int(sys.argv[4]), int(sys.argv[5]); R = {}
        for a in sys.argv[6:]:
            n_, r = a.split('='); r = [int(v) for v in r.split(':')]; R[n_] = list(range(r[0], r[1], r[2] if len(r) > 2 else 1)) if len(r) > 1 else r
        N = max(map(len, R.values())); x, y, w, h = box; rows = -(-N // cols); im = Image.new('RGB', (cols * (w * k + 4), rows * (h * k + 4)))
        for i in range(N): im.paste(Image.fromarray(compose({n_: v[i % len(v)] for n_, v in R.items()})[y + PY:y + PY + h, x + PX:x + PX + w]).resize((w * k, h * k), 0), ((i % cols) * (w * k + 4), (i // cols) * (h * k + 4)))
        im.save(out)
