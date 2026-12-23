#!/usr/bin/env python3
"""A BAKED FIGURE'S CUT FRAMES PUT RIGHT, AND NOTHING ELSE OF HIM TOUCHED (CUT PICTURES, 23 Dec 2026; tools/find_cut_pictures.py
finds them). Takes the figure as the game has it and the same figure (or only some of its frames) baked again on a bigger canvas,
sets the two over the same floor point, and:
  - a frame that is the same dots stays where it lies;
  - a frame with MORE to it past the old canvas's edge is taken from the new bake, once it is proven to be the old one, dot for dot,
    inside the old canvas but for the line it was cut on; one that differs INSIDE it stops the whole mend;
  - only the sheets that hold such frames are laid again (sheets one too full are carried on at the end, so that no other sheet
    changes its number), every other frame on them the same dots.
  python3 tools/mend_cut_frames.py <figure.json> <new bake's json> <old canvas: left,top,right,bottom from the feet, dots> [out folder]
Without the out folder it only says what it would do."""
import json
import os
import sys
from collections import defaultdict

import numpy as np
from PIL import Image

SHEET = 2048
LINE = 2


def save(im, path):
    """A sheet written exact: with a palette where it has 256 colours or fewer, as tools/png.mjs does."""
    u, at = np.unique(np.ascontiguousarray(im).view('<u4')[..., 0], return_inverse=True)
    if len(u) <= 256:
        c = u.view(np.uint8).reshape(-1, 4)
        p = Image.fromarray(at.reshape(im.shape[:2]).astype(np.uint8), 'P')
        p.putpalette(c[:, :3].tobytes())
        p.save(path, optimize=True, transparency=c[:, 3].tobytes())
    else:
        Image.fromarray(im, 'RGBA').save(path, optimize=True)
    if not (np.array(Image.open(path).convert('RGBA')) == im).all():
        sys.exit('%s: not written as it was laid' % path)


class Fig:
    def __init__(self, path):
        self.dir = os.path.dirname(path)
        self.j = json.load(open(path))
        self.ims = {}
        self.of = {tuple(self.j['at'][i:i + 3]): self.j['at'][i + 3] for i in range(0, len(self.j['at']), 4)}

    def pic(self, k):
        s, x, y, w, h, _ = self.j['frames'][k]
        if s not in self.ims:
            if len(self.ims) > 6:
                self.ims.clear()
            self.ims[s] = np.array(Image.open(os.path.join(self.dir, self.j['sheets'][s])).convert('RGBA'))
        return self.ims[s][y:y + h, x:x + w].copy()

    def part(self, k):
        return self.j['parts'][self.j['frames'][k][5]]

    def feet(self, k):
        p = self.part(k)
        d = p.get('density', 1)
        return round(p['ax'] * d), round(p['ay'] * d)


def on(pic, feet, box):
    """A picture laid in the box (left, top, right, bottom from the feet)."""
    L, T, R, B = box
    out = np.zeros((T + B, L + R, 4), np.uint8)
    ox, oy = L - feet[0], T - feet[1]
    h, w = pic.shape[:2]
    x0, y0, x1, y1 = max(0, ox), max(0, oy), min(L + R, ox + w), min(T + B, oy + h)
    if x1 > x0 and y1 > y0:
        out[y0:y1, x0:x1] = pic[y0 - oy:y1 - oy, x0 - ox:x1 - ox]
    out[out[..., 3] == 0] = 0
    return out


def main():
    old, new = Fig(sys.argv[1]), Fig(sys.argv[2])
    box = tuple(int(v) for v in sys.argv[3].split(','))
    out = sys.argv[4] if len(sys.argv) > 4 else None
    O, N = old.j, new.j
    # WHICH FRAMES HAVE MORE TO THEM
    more, wrong, seen = {}, [], {}
    for key, k in sorted(new.of.items(), key=lambda q: N['frames'][q[1]][0]):
        o = old.of.get(key)
        if o is None:
            wrong.append((key, 'not in the game'))
            continue
        if seen.get(o) == k:
            continue
        a, b, fa, fb = old.pic(o), new.pic(k), old.feet(o), new.feet(k)
        A, B = on(a, fa, box), on(b, fb, box)
        if fa == fb and a.shape == b.shape and (A == B).all():
            seen[o] = k
            continue
        # (the line it was cut on: his outline was drawn round the cut there, two dots deep)
        off = int((A != B).any(-1)[LINE:-LINE, LINE:-LINE].sum())
        if off:
            wrong.append((key, '%d dots differ inside the old canvas' % off))
            continue
        if o in more and more[o] != k and not (new.pic(more[o]).shape == b.shape and (new.pic(more[o]) == b).all()):
            wrong.append((key, 'one frame of the game, two of the new bake'))
        more[o] = k
        seen[o] = k
    by = defaultdict(list)
    for key, o in old.of.items():
        if o in more:
            by[key[:2]].append(key[2])
    print('%s: %d of %d frames looked at, %d with more to them, %d wrong' % (O['figure'], len(seen), len(O['frames']), len(more), len(wrong)))
    for g, i in sorted(by.items()):
        i.sort()
        print('  side %d list %d: %d frames, %d to %d' % (g[0], g[1], len(i), i[0], i[-1]))
    for w in wrong[:20]:
        print('  WRONG', w)
    if wrong:
        sys.exit(1)
    if not out or not more:
        return
    # THE SHEETS THAT HOLD THEM, laid again, those that share a list together
    hit = sorted({O['frames'][o][0] for o in more})
    lists = defaultdict(set)
    for key, o in old.of.items():
        lists[O['frames'][o][0]].add(key[:2])
    sets = []
    for s in hit:
        touch = [t for t in sets if any(lists[s] & lists[q] for q in t)]
        for t in touch:
            sets.remove(t)
        sets.append(sorted([s] + [q for t in touch for q in t]))
    was = sum(os.path.getsize(os.path.join(old.dir, O['sheets'][s])) for s in hit)
    files, sheets, frames, parts = {}, list(O['sheets']), [list(f) for f in O['frames']], list(O['parts'])
    known = {json.dumps(p, sort_keys=True): i for i, p in enumerate(parts)}
    stem = os.path.splitext(os.path.basename(sys.argv[1]))[0]
    for group in sets:
        free, sheet, laid = list(group), None, []
        x = y = row = wide = 0

        def close():
            im = np.zeros((y + row, wide, 4), np.uint8)
            for p, px, py in laid:
                im[py:py + p.shape[0], px:px + p.shape[1]] = p
            files[sheets[sheet]] = im

        for k in [k for k, f in enumerate(O['frames']) if f[0] in group]:
            p = new.pic(more[k]) if k in more else old.pic(k)
            if k in more:
                # (what it gives off stays the game's own, as far from his feet as it was: only the picture is mended)
                q, w0 = dict(new.part(more[k])), old.part(k)
                by = (q['ax'] - w0['ax'], q['ay'] - w0['ay'])
                for what in ('lights', 'aura'):
                    q.pop(what, None)
                    if what in w0:
                        g = [dict(v, x=round(v['x'] + by[0], 4), y=round(v['y'] + by[1], 4)) for v in ([w0[what]] if what == 'aura' else w0[what])]
                        q[what] = g[0] if what == 'aura' else g
                pk = json.dumps(q, sort_keys=True)
                if pk not in known:
                    known[pk] = len(parts)
                    parts.append(q)
                frames[k][5] = known[pk]
            h, w = p.shape[:2]
            if w > SHEET or h > SHEET:
                sys.exit('a frame of %d x %d is bigger than a sheet' % (w, h))
            if x + w > SHEET:
                x, y, row = 0, y + row, 0
            if sheet is None or y + h > SHEET:
                if sheet is not None:
                    close()
                if free:
                    sheet = free.pop(0)
                else:
                    sheet = len(sheets)
                    sheets.append('%s-%d.png' % (stem, sheet))
                x = y = row = wide = 0
                laid = []
            laid.append((p, x, y))
            frames[k][:5] = [sheet, x, y, w, h]
            x += w
            wide, row = max(wide, x), max(row, h)
        close()
        if free:
            sys.exit('sheets left empty: %s' % free)
    # (a part nothing uses any more is let go of)
    used = sorted({f[5] for f in frames})
    to = {p: i for i, p in enumerate(used)}
    for f in frames:
        f[5] = to[f[5]]
    J = dict(O, frames=frames, parts=[parts[p] for p in used], sheets=sheets)
    if 'groups' in O:
        g = {k: set() for k in O['groups']}
        for key, k in old.of.items():
            g['%d:%d' % key[:2]].add(frames[k][0])
        J['groups'] = {k: sorted(v) for k, v in g.items()}
    os.makedirs(out, exist_ok=True)
    now = 0
    for f, im in files.items():
        save(im, os.path.join(out, f))
        now += os.path.getsize(os.path.join(out, f))
    json.dump(J, open(os.path.join(out, os.path.basename(sys.argv[1])), 'w'), separators=(',', ':'), ensure_ascii=False)
    print('  %d sheets laid again, %d of them new; %.2f MB of PNG, %.2f before' % (len(files), len(sheets) - len(O['sheets']), now / 1048576, was / 1048576))


if __name__ == '__main__':
    main()
