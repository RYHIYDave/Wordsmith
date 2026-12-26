# THE GUNSLINGER IS DECEMBER'S, PROVED: python3 tools/heroes6_spellslinger_proof.py <dir of heroes6_spellslinger_proof.ts> <spellslinger_idle_frames.png of 49fc64c6c>
# The eight standing pictures of December's sheet (1, 21, 31, 37, 40, 49, 55, 67 of 78), facing you and from behind, against the game's painter's: the same shadow and halos laid
# round his as docs/mockups/heroes6_idles/spellslinger_idle.py laid them, and every dot compared (the sheet shows a dot three by three: all nine must be alike).
import json, sys
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
dir, sheet = sys.argv[1:3]
M = json.load(open(dir + '/idle.json')); W, H, ax, ay = M['w'], M['h'], M['ax'], M['ay']
BG = (30, 27, 38, 255); yy, xx = np.mgrid[0:H, 0:W]
def halos(fig, glows):
    a = np.zeros((H, W), np.float32)
    for gx, gy, r, strong in glows:
        if r > 0: a = np.maximum(a, np.clip(1 - np.sqrt((xx - gx) ** 2 + (yy - gy) ** 2) / r, 0, 1) ** 1.5 * strong)
    arr = np.zeros((H, W, 4), np.uint8); arr[..., :3] = (0x28, 0xDC, 0xF0); arr[..., 3] = (a * 255).astype(np.uint8)
    out = Image.fromarray(arr, 'RGBA'); out.alpha_composite(fig); return out
def shadow(rx, ry, strong):
    a = np.clip(1 - np.sqrt(((xx - ax) / rx) ** 2 + ((yy - ay) / ry) ** 2), 0, 1) ** 0.7 * strong * 0.75
    arr = np.zeros((H, W, 4), np.uint8); arr[..., 3] = (np.round(a * 4) / 4 * 255).astype(np.uint8); return Image.fromarray(arr, 'RGBA')
S = np.asarray(Image.open(sheet).convert('RGB')).astype(int); box = (ax - 48, ay - 96, ax + 48, ay + 12); bw, bh = 96 * 3, 108 * 3; total = dots = own = 0
for k, i in enumerate([0, 20, 30, 36, 39, 48, 54, 66]):
    for r, view in enumerate(['front', 'back']):
        fig = Image.frombytes('RGBA', (W, H), open('%s/idle_%s_%d.raw' % (dir, view, i), 'rb').read()); p = Image.new('RGBA', (W, H), BG)
        p.alpha_composite(shadow(12, 3.5, 0.55)); p.alpha_composite(halos(fig, M['halos'][view][i]))
        mine = np.asarray(p.crop(box).resize((bw, bh), 0).convert('RGB')).astype(int); x, y = 12 + k * (bw + 8), 32 + r * (bh + 4)
        d = (np.abs(S[y:y + bh, x:x + bw] - mine).max(2) > 0).reshape(108, 3, 96, 3).any(axis=(1, 3)); total += int(d.sum()); dots += d.size; own += int((np.asarray(fig.crop(box))[..., 3] > 0).sum())
        print('frame %2d %-5s %d dots differ' % (i + 1, view, d.sum()))
print("DECEMBER'S SHEET: %d dots differ, of %d (%d of them his own)" % (total, dots, own))
