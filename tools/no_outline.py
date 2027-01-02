# THE BLACK OUTLINE TAKEN OUT OF SHEETS OF NUMBERS (one byte a dot, the colours in <figure>-pal.png): every dot of the outline's own ink (14, 12, 36)
# takes the number most of its neighbours have that are neither clear, nor ink, nor the edge of light. Nothing else of a picture changes; frames stay
# where they are, so their lists hold. Run again it changes nothing.
#   python3 tools/no_outline.py <folder> [<folder> ...]
# (the desert's folk and kings, painted before 26 Dec 2026: “no black outlines” but on the twelve heroes)
import glob, os, sys
import numpy as np
from PIL import Image
INK = (14, 12, 36)
LIGHT = [(255, 79, 138)]
ONE = {"sandking": "sandking_pal.png", "sandking_scene": "pal.png"}


def clean(a, ink, no):
    out = a.copy()
    todo = np.isin(a, ink)
    n0 = int(todo.sum())
    bad = np.zeros(256, bool)
    bad[list(no) + list(ink) + [0]] = True
    for _ in range(8):
        ys, xs = np.nonzero(todo)
        if len(ys) == 0:
            break
        P = np.pad(out, 1)
        N = np.stack([P[ys + 1 + dy, xs + 1 + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dy or dx], 1)
        ok = ~bad[N]
        cnt = np.stack([((N == N[:, [k]]) & ok).sum(1) * ok[:, k] for k in range(8)], 1)
        best = cnt.argmax(1)
        hit = cnt.max(1) > 0
        if not hit.any():
            break
        out[ys[hit], xs[hit]] = N[np.arange(len(ys)), best][hit]
        todo[ys[hit], xs[hit]] = False
    return out, n0, int(todo.sum())


for d in sys.argv[1:]:
    name = os.path.basename(d.rstrip("/"))
    pals = [os.path.join(d, ONE[name])] if name in ONE else sorted(glob.glob(d + "/*-pal.png"))
    for pf in pals:
        P = np.array(Image.open(pf).convert("RGBA")).reshape(-1, 4)[:256]
        ink = [i for i, c in enumerate(P) if c[3] > 0 and tuple(int(v) for v in c[:3]) == INK]
        no = [i for i, c in enumerate(P) if c[3] > 0 and tuple(int(v) for v in c[:3]) in LIGHT]
        if not ink:
            continue
        fig = os.path.basename(pf)[:-8]
        sheets = [f for f in glob.glob(d + "/*.png") if f != pf] if name in ONE else glob.glob(d + "/" + fig + "-[0-9]*.png")
        # (PART=1/4: a quarter of them, four runs side by side)
        k, n_ = (int(v) for v in os.environ.get("PART", "0/1").split("/"))
        sheets = sorted(sheets)[k % n_::n_]
        was = left = 0
        for f in sheets:
            im = Image.open(f)
            if im.mode not in ("L", "LA"):
                continue
            A = np.array(im)
            a = A if im.mode == "L" else A[..., 0]
            o, n, l = clean(a, ink, no)
            was += n
            left += l
            if n:
                if im.mode == "L":
                    A = o
                else:
                    A[..., 0] = o
                Image.fromarray(A, im.mode).save(f, optimize=True)
        print("%s %s: %d sheets, %d dots of outline, %d left" % (name, fig, len(sheets), was, left))
