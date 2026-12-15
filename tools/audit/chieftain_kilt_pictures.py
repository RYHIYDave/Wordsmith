# THE TROLL CHIEFTAIN'S KILT MENDED: his frames before (main's warchief8.*) and after (this branch's), set side by side, and how many
# frames changed and where.
#   python3 tools/audit/chieftain_kilt_pictures.py <folder of main's warchief8.*> <this branch's folder> <out folder> [count]
# (without `count`: the pictures, each pair before and after, at the phone's size and four times it; with it: the frames counted)
import json
import os
import sys

import numpy as np
from PIL import Image

old_dir, new_dir, out = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(out, exist_ok=True)


class Fig:
    def __init__(self, d):
        self.d = d
        self.f = json.load(open(f'{d}/warchief8.json'))
        at = self.f['at']
        self.where = {(at[i], at[i + 1], at[i + 2]): at[i + 3] for i in range(0, len(at), 4)}
        self.sheets = {}

    def frame(self, v, l, i):
        s, x, y, w, h, p = self.f['frames'][self.where[(v, l, i)]]
        if s not in self.sheets:
            self.sheets[s] = Image.open(f"{self.d}/{self.f['sheets'][s]}").convert('RGBA')
        part = self.f['parts'][p]
        return self.sheets[s].crop((x, y, x + w, y + h)), part


A, B = Fig(old_dir), Fig(new_dir)


def grow(m, n):
    # (a mask grown by `n` pixels, a square at a time)
    out = m.copy()
    H, W = m.shape
    for dy in range(-n, n + 1):
        for dx in range(-n, n + 1):
            sh = np.zeros_like(m)
            sh[max(0, dy):H + min(0, dy), max(0, dx):W + min(0, dx)] = m[max(0, -dy):H + min(0, -dy), max(0, -dx):W + min(0, -dx)]
            out |= sh
    return out
BG = (58, 66, 58, 255)


def pair(specs, name, scale, label=True):
    ims = []
    for (v, l, i) in specs:
        for F in (A, B):
            im, part = F.frame(v, l, i)
            ims.append((im, part))
    # (each on its own floor point: lined up by the anchor)
    ax = max(p.get('ax', 0) for _, p in ims)
    ay = max(p.get('ay', 0) for _, p in ims)
    rw = max(im.width - p.get('ax', 0) for im, p in ims)
    rh = max(im.height - p.get('ay', 0) for im, p in ims)
    cw, ch = ax + rw, ay + rh
    sheet = Image.new('RGBA', (len(ims) * (cw + 8), ch), BG)
    for k, (im, p) in enumerate(ims):
        sheet.alpha_composite(im, (k * (cw + 8) + ax - p.get('ax', 0), ay - p.get('ay', 0)))
        if k % 2 == 1:
            # (a line between each pair)
            pass
    sheet = sheet.resize((sheet.width * scale, sheet.height * scale), Image.NEAREST)
    # (labelled over each: before, after)
    from PIL import ImageDraw, ImageFont
    full = Image.new('RGBA', (sheet.width, sheet.height + 22 * max(1, scale // 2)), BG)
    full.alpha_composite(sheet, (0, full.height - sheet.height))
    dr = ImageDraw.Draw(full)
    try:
        font = ImageFont.load_default(size=14 * max(1, scale // 2))
    except TypeError:
        font = ImageFont.load_default()
    for k in range(len(ims)):
        dr.text((k * (cw + 8) * scale + 6, 3), 'BEFORE' if k % 2 == 0 else 'AFTER', fill=(235, 230, 215, 255), font=font)
    full.convert('RGB').save(f'{out}/{name}')
    return full.size


if __name__ == '__main__' and 'count' not in sys.argv[4:]:
    # (sides: 0 front, 1 back, 2 toward, 3 frontL, 4 sideL, 5 backL, 6 away, 7 side; lists: 0 stand, 1 walk, 2 smash, 7 rush)
    PICS = [
        ('stand_back', [(1, 0, 0)]), ('stand_back_left', [(5, 0, 0)]), ('stand_away', [(6, 0, 0)]), ('stand_side_left', [(4, 0, 0)]),
        ('stand_front', [(0, 0, 0)]), ('walk_from_behind', [(5, 1, 3)]), ('rush_crouch_from_behind', [(5, 7, 20)]),
        ('smash_whirl_front', [(0, 2, 22)]), ('smash_whirl_back', [(1, 2, 22)]),
    ]
    for name, specs in PICS:
        pair(specs, f'{name}_close.png', 3)
        pair(specs, f'{name}_phone.png', 1)
    print('pictures in', out)
    sys.exit(0)

if __name__ == '__main__':
    lens = A.f['lens']
    assert lens == B.f['lens'], (lens, B.f['lens'])
    # (the kilt's, belt's and boss's own colours, as his sculpt paints them, and the stone he turns to: art/f9_bosses_sculpt.ts)
    ramps = ['#24140c', '#422818', '#664028', '#8a5c3a', '#ae7e56', '#22201e', '#3c3834', '#5e5852', '#867e74', '#aaa194',
             '#1e120c', '#3a2416', '#5a3a22', '#7c5432', '#9c7046', '#14141c', '#2a2a36', '#46465a', '#6e6e86', '#a2a2b8']
    KCOL = np.array([[int(c[1:3], 16), int(c[3:5], 16), int(c[5:7], 16)] for c in ramps])
    changed = 0
    total = 0
    px_all = 0
    px_far = 0
    far_frames = []
    for (v, l, i), fi in sorted(A.where.items()):
        a, pa = A.frame(v, l, i)
        b, pb = B.frame(v, l, i)
        total += 1
        if pa == pb and a.size == b.size and np.array(a).tobytes() == np.array(b).tobytes():
            continue
        changed += 1
        # (both on one canvas, lined up by their floor points)
        ax = max(pa.get('ax', 0), pb.get('ax', 0))
        ay = max(pa.get('ay', 0), pb.get('ay', 0))
        W = ax + max(a.width - pa.get('ax', 0), b.width - pb.get('ax', 0))
        H = ay + max(a.height - pa.get('ay', 0), b.height - pb.get('ay', 0))
        ca = Image.new('RGBA', (W, H)); ca.paste(a, (ax - pa.get('ax', 0), ay - pa.get('ay', 0)))
        cb = Image.new('RGBA', (W, H)); cb.paste(b, (ax - pb.get('ax', 0), ay - pb.get('ay', 0)))
        A_ = np.array(ca).astype(int); B_ = np.array(cb).astype(int)
        diff = np.any(A_ != B_, axis=2)
        # (where the kilt or belt is, in either: its colours, grown by 8 pixels to take in the ink, the edge of light and the
        # hide it covered or now shows)
        def kmask(X):
            rgb = X[:, :, :3]
            m = np.zeros(rgb.shape[:2], bool)
            for c in KCOL:
                m |= (np.abs(rgb - c).sum(axis=2) <= 6) & (X[:, :, 3] > 0)
            return m
        k = kmask(A_) | kmask(B_)
        k = grow(k, 8)
        n = int(diff.sum()); f = int((diff & ~k).sum())
        px_all += n; px_far += f
        if f > 0:
            ys, xs = np.nonzero(diff & ~k)
            far_frames.append((v, l, i, f, int(ys.min()) - ay, int(ys.max()) - ay))
    print(f'{changed} of {total} frames changed; {px_all} pixels changed, {px_far} of them more than 8 pixels from the kilt or belt')
    far_frames.sort(key=lambda t: -t[3])
    lists = ['stand', 'walk', 'smash', 'death', 'struck', 'slam', 'war cry', 'rush']
    by = {}
    for v, l, i, f, y0, y1 in far_frames:
        by.setdefault(lists[l], [0, 0]); by[lists[l]][0] += 1; by[lists[l]][1] += f
    print('frames with change away from the kilt, by list:', by)
    for t in far_frames[:12]:
        print('  side %d %s frame %d: %d pixels, from %d to %d pixels from his floor point' % (t[0], lists[t[1]], t[2], t[3], t[4], t[5]))
