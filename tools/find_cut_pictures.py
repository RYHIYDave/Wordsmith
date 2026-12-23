#!/usr/bin/env python3
"""PICTURES CUT OFF AT THEIR OWN EDGE, FOUND (CUT PICTURES, 23 Dec 2026). A figure's frame is painted on a canvas, then cropped to
what is drawn in it. Where the thing in it reached past the canvas (a club at the top of its swing, a smear, a cloud of dust), it is
sliced flat there, and the crop hides that it was the canvas's edge. What gives it away: SEVERAL frames that end at exactly the same
distance from the figure's feet, the furthest any of its frames goes that way, with a long STRAIGHT run of solid dots on that edge.
  python3 tools/find_cut_pictures.py [folder or .json ...]    (none named: every monster and boss folder)
Prints what is cut, worst first, and ends 1 if anything is. To mend one: more room in the canvas its bake uses, by EIGHT dots at a
time (what fades is thinned on a pattern eight dots wide), then tools/mend_cut_frames.py.
WHAT IT DOES NOT SEE: a cut only one frame of a move has; a cut shorter than 12 dots, or one all in fading dust (no straight run); a
body cut inside a picture whose smear or dust goes on past it."""
import glob
import json
import os
import sys
from collections import defaultdict
from multiprocessing import Pool

import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'godot', 'assets')
FOLDERS = ['monsters', 'act1', 'act2', 'act3', 'final', 'colossus', 'foreman', 'companions']
LONG = 12  # (dots: the shortest straight run that counts)
SOLE = 24  # (dots: longer than any sole of his that stands flat on its line)
SOLID = 128
STRAIGHT = 0.8  # (the edge's run against what is solid two dots further in: a round top widens at once, a cut does not)
# (looked at and right as they are: a thing with a straight edge of its own)
KNOWN = {'foreman': 'the slabs he carries, straight-edged stones', 'warchief': 'the Chieftain before his redraw, not shown any more (act1/warchief.gd CHIEFTAIN_REDRAW)'}


def run(solid):
    d = np.diff(np.concatenate([[0], solid.astype(np.int8), [0]]))
    a, b = np.where(d == 1)[0], np.where(d == -1)[0]
    return int((b - a).max()) if len(a) else 0


def edges(a, left, top):
    """Each edge of a picture (its alpha): how far from the feet, its longest solid run, how straight."""
    h, w = a.shape
    s = a >= SOLID
    n, m = min(3, h), min(3, w)
    for side, e, inner, far in (('top', s[0], s[1:n], top), ('bottom', s[-1], s[-n:-1], h - top), ('left', s[:, 0], s[:, 1:m].T, left), ('right', s[:, -1], s[:, -m:-1].T, w - left)):
        r = run(e)
        yield side, far, r, r / max(1, int(inner.any(0).sum()) if len(inner) else 1)


def pictures(path):
    """(list, name, alpha, left, top) of every frame of a baked file."""
    j = json.load(open(path))
    d = os.path.dirname(path)
    if isinstance(j, dict) and 'frames' in j and 'at' in j and 'sheets' in j:
        of = {}
        for i in range(0, len(j['at']), 4):
            of.setdefault(j['at'][i + 3], tuple(j['at'][i:i + 3]))
        last, im = None, None
        for k in sorted(range(len(j['frames'])), key=lambda q: j['frames'][q][0]):
            s, x, y, w, h, p = j['frames'][k][:6]
            if s != last:
                im, last = np.array(Image.open(os.path.join(d, j['sheets'][s])).convert('RGBA'))[..., 3], s
            q = j['parts'][p]
            n = q.get('density', 1)
            v = of.get(k, (-1, -1, k))
            yield 'list %d' % v[1], 'side %d frame %d' % (v[0], v[2]), im[y:y + h, x:x + w], q.get('ax', 0) * n, q.get('ay', 0) * n
    elif isinstance(j, dict) and 'groups' in j and 'moves' in j:
        # (the Colossus: groups of pictures, each with its corner from his middle)
        for g, G in j['groups'].items():
            ims = [np.array(Image.open(os.path.join(d, s)).convert('RGBA'))[..., 3] for s in G['sheets']]
            for i, p in enumerate(G['pics']):
                yield g, 'picture %d' % i, ims[p['s']][p['y']:p['y'] + p['h'], p['x']:p['x'] + p['w']], -p['ox'], -p['oy']


def scan(path):
    E = defaultdict(list)
    n = 0
    for lst, name, a, left, top in pictures(path):
        if not a.size:
            continue
        n += 1
        for side, far, r, straight in edges(a, left, top):
            E[(lst, side)].append((round(far, 2), r, straight, name))
    out = []
    for (lst, side), v in E.items():
        far = max(q[0] for q in v)
        there = [q for q in v if q[0] == far]
        cut = [q for q in there if q[1] >= LONG and q[2] >= STRAIGHT]
        if len(cut) < 2:
            continue
        # (soles stand on one line in many frames, and are flat: a bottom that is not the lowest of all his frames counts only where
        # it is longer than any sole)
        if side == 'bottom' and 'colossus' not in path and far < max(q[0] for (_, s), w in E.items() if s == side for q in w):
            cut = [q for q in cut if q[1] >= SOLE]
            if len(cut) < 2:
                continue
        w = max(cut, key=lambda q: q[1])
        out.append((w[1], lst, side, far, len(cut), w[3]))
    return path, n, out


def main():
    asked = sys.argv[1:] or [os.path.join(ROOT, f) for f in FOLDERS]
    files = []
    for a in asked:
        files += [a] if a.endswith('.json') else sorted(glob.glob(os.path.join(a, '**', '*.json'), recursive=True))
    with Pool(max(1, (os.cpu_count() or 2) - 1)) as p:
        got = p.map(scan, files, chunksize=1)
    rows, known = [], 0
    for path, n, out in got:
        name = os.path.splitext(os.path.basename(path))[0]
        for o in out:
            if name in KNOWN:
                known += 1
            else:
                rows.append((o[0], name) + o[1:])
    for r in sorted(rows, reverse=True):
        print('CUT %4d dots  %s  %s, its %s, %g dots from his feet: %d frames, the worst %s' % r)
    print('CUT PICTURES: %d files with pictures, %d frames; %d cuts in %d figures%s' % (sum(1 for g in got if g[1]), sum(g[1] for g in got), len(rows), len({r[1] for r in rows}), '; %d known and right (%s)' % (known, ', '.join('%s: %s' % k for k in KNOWN.items())) if known else ''))
    sys.exit(1 if rows else 0)


if __name__ == '__main__':
    main()
