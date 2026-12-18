"""Is any painted side a mirror of another (same pixels flipped)? Compares each side's first standing frame with every other
side's, mirrored, as share of matching opaque pixels (anchors aligned)."""
import json, os, sys
from PIL import Image, ImageOps
def frames(kind, J):
    d = json.load(open(J)); D = os.path.dirname(J); out = {}
    if kind == 'hero':
        key = sorted([k for k in d['keys'] if k['place'] == 'dungeon'], key=lambda k: k['vet'])[0]
        at = key['at']
        for n in range(0, len(at), 4):
            if at[n + 1] == 0 and at[n + 2] == 0:
                f = d['frames'][at[n + 3]]; p = d['parts'][f[5]]
                out[at[n]] = (Image.open(os.path.join(D, d['sheets'][f[0]])).convert('RGBA').crop((f[1], f[2], f[1] + f[3], f[2] + f[4])), p['ax'] * p.get('density', 1), p['ay'] * p.get('density', 1))
    else:
        at = d['at']
        for n in range(0, len(at), 4):
            if at[n + 1] == 0 and at[n + 2] == 0:
                f = d['frames'][at[n + 3]]; p = d['parts'][f[5]]
                out[at[n]] = (Image.open(os.path.join(D, d['sheets'][f[0]])).convert('RGBA').crop((f[1], f[2], f[1] + f[3], f[2] + f[4])), p['ax'] * p.get('density', 1), p['ay'] * p.get('density', 1))
    return out
def place(im, ax, ay, W=200, H=220):
    c = Image.new('RGBA', (W, H)); c.paste(im, (W // 2 - int(ax), H - 20 - int(ay)), im); return c
S = ["front", "back", "toward", "frontL", "sideL", "backL", "away", "side"]
fr = frames(sys.argv[1], sys.argv[2])
best = []
for a in fr:
    A = place(*fr[a]).load()
    for b in fr:
        im, ax, ay = fr[b]
        m = ImageOps.mirror(im)
        B = place(m, im.width - ax, ay).load()
        same = tot = 0
        for y in range(220):
            for x in range(200):
                pa, pb = A[x, y], B[x, y]
                if pa[3] or pb[3]:
                    tot += 1; same += pa == pb
        best.append((same / max(1, tot), S[a], S[b]))
best.sort(reverse=True)
print(sys.argv[2], 'highest mirrored match:', [(round(s, 3), a, b) for s, a, b in best[:4]])
