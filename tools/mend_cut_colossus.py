#!/usr/bin/env python3
"""THE SWAMP COLOSSUS'S CUT PICTURES PUT RIGHT, AND NOTHING ELSE OF HIM TOUCHED (CUT PICTURES, 23 Dec 2026). Takes the frames that
tools/bake_colossus.ts laid again on its bigger boxes (`cutpaint`, then `cutlay`), proves each to be the game's own, dot for dot,
but near the line it was cut on and past it, and lays again the sheets of the groups they are in. HIS EYE is another matter: his
fire lights his lids, his maw and the stone from the middle of what of it is ON the picture, so that an eye cut in half was lit
wrong too. In the groups where the eye itself was cut (EYE) that light may differ inside, and his eye's glow is set where it is.
  python3 tools/mend_cut_colossus.py <cutlay's folder> [out folder]     (without the out folder it only says what it would do)"""
import json
import os
import sys
from collections import defaultdict

import numpy as np
from PIL import Image

from mend_cut_frames import save

PACK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'godot', 'assets', 'colossus')
WIDE, MOST = 4096, 4 * 1024 * 1024  # (tools/bake_colossus.ts SHEET_W, MAX_PX)
LINE = 10  # (dots: a drip off a cut tip, and the pink line round it, reach so far back over the cut)
EYE = ('bile', 'slam3.9', 'slam3.10', 'slam3.11')


def laid(p, x0, y0, x1, y1):
    a, ox, oy = p
    out = np.zeros((y1 - y0, x1 - x0, 4), np.uint8)
    out[oy - y0:oy - y0 + a.shape[0], ox - x0:ox - x0 + a.shape[1]] = a
    out[out[..., 3] == 0] = 0
    return out


def main():
    src = sys.argv[1]
    out = sys.argv[2] if len(sys.argv) > 2 else None
    man = json.load(open(os.path.join(PACK, 'colossus.json')))
    info = json.load(open(os.path.join(src, 'info.json')))
    new, eyes = defaultdict(dict), []
    for key, q in info.items():
        mv, k = key.rsplit(':', 1)
        m = man['moves'][mv]
        new[m['group']][m['frames'][int(k)]] = (np.array(Image.open(os.path.join(src, '%s_%s.png' % (mv, k))).convert('RGBA')), q['ox'], q['oy'])
        if 'eyes' in m:
            eyes.append((mv, int(k), q['fire']))
    bad, was, now, files, grown = 0, 0, 0, {}, 0
    for g, N in new.items():
        G = man['groups'][g]
        ims = [np.array(Image.open(os.path.join(PACK, s)).convert('RGBA')) for s in G['sheets']]
        was += sum(os.path.getsize(os.path.join(PACK, s)) for s in G['sheets'])
        pics = [(ims[p['s']][p['y']:p['y'] + p['h'], p['x']:p['x'] + p['w']].copy(), p['ox'], p['oy']) for p in G['pics']]
        n = lit = 0
        for i, b in sorted(N.items()):
            a = pics[i]
            box = (min(a[1], b[1]), min(a[2], b[2]), max(a[1] + a[0].shape[1], b[1] + b[0].shape[1]), max(a[2] + a[0].shape[0], b[2] + b[0].shape[0]))
            A, B = laid(a, *box), laid(b, *box)
            # (where the game's picture ends and the new one goes on: that edge, and a little back from it)
            y0, x0 = a[2] - box[1], a[1] - box[0]
            y1, x1 = y0 + a[0].shape[0], x0 + a[0].shape[1]
            t, l = (LINE if b[2] < a[2] else 0), (LINE if b[1] < a[1] else 0)
            d, r = (LINE if b[2] + b[0].shape[0] > a[2] + a[0].shape[0] else 0), (LINE if b[1] + b[0].shape[1] > a[1] + a[0].shape[1] else 0)
            off = int((A != B).any(-1)[y0 + t:y1 - d, x0 + l:x1 - r].sum())
            lit += off if g in EYE else 0
            if off and g not in EYE:
                bad += 1
                print('  WRONG %s picture %d: %d dots differ inside' % (g, i, off))
            elif not (A.shape == B.shape and (A == B).all()):
                pics[i] = b
                n += 1
        grown += n
        # (laid as the bake lays them: tallest first, in rows)
        sheets, at = [], {}
        cur = {'rows': [], 'h': 0, 'w': 0, 'it': []}
        sheets.append(cur)
        for i in sorted(range(len(pics)), key=lambda q: -pics[q][0].shape[0]):
            h, w = pics[i][0].shape[:2]
            row = next((q for q in cur['rows'] if q[2] + w <= WIDE and h <= q[1]), None)
            if row is None:
                if (cur['h'] + h) * WIDE > MOST and cur['it']:
                    cur = {'rows': [], 'h': 0, 'w': 0, 'it': []}
                    sheets.append(cur)
                row = [cur['h'], h, 0]
                cur['rows'].append(row)
                cur['h'] += h
            cur['it'].append((i, row[2], row[0]))
            row[2] += w
            cur['w'] = max(cur['w'], row[2])
        stem = G['sheets'][0].rsplit('-', 1)[0]
        G['sheets'] = ['%s-%d.png' % (stem, s) for s in range(len(sheets))]
        for s, S in enumerate(sheets):
            im = np.zeros((S['h'], S['w'], 4), np.uint8)
            for i, x, y in S['it']:
                a, ox, oy = pics[i]
                im[y:y + a.shape[0], x:x + a.shape[1]] = a
                at[i] = {'s': s, 'x': x, 'y': y, 'w': a.shape[1], 'h': a.shape[0], 'ox': ox, 'oy': oy}
            files[G['sheets'][s]] = im
        G['pics'] = [at[i] for i in range(len(pics))]
        print('%s: %d of %d pictures have more to them; %d sheets (%d before)%s' % (g, n, len(pics), len(sheets), len(ims), '; %d dots of his fire\'s light set right' % lit if lit else ''))
    moved = 0
    for mv, k, f in eyes:
        if man['moves'][mv]['eyes'][k] != f:
            moved += 1
            man['moves'][mv]['eyes'][k] = f
    print('%d pictures mended in %d groups, %d wrong; his eye\'s glow set to the whole eye in %d frames' % (grown, len(new), bad, moved))
    if bad:
        sys.exit(1)
    if not out:
        return
    os.makedirs(out, exist_ok=True)
    for f, im in files.items():
        save(im, os.path.join(out, f))
        now += os.path.getsize(os.path.join(out, f))
    json.dump(man, open(os.path.join(out, 'colossus.json'), 'w'), separators=(',', ':'))
    print('%.2f MB of PNG, %.2f before' % (now / 1048576, was / 1048576))


if __name__ == '__main__':
    main()
