#!/usr/bin/env python3
"""WHERE A FLAME STANDS ON EACH FIGURE (godot/scripts/burn_marks.gd): for every picture of every monster five dots of its own body, so that no flame hangs in the air and the game reads
no picture to find them. Two for a small one (the shoulder and the back of the side it turns away), three for a large one (upper edges: the back, the head, the near shoulder or arm).
Each is an opaque dot with the body's own dots round it, and keeps near the one of the picture before. A thing thinner than the body (a blade, a staff) is not stood on where there is body.
   python3 tools/burn_feet.py [figure ...]      (no name: all, some minutes, four at a time; a name: only those, the others kept)
godot/assets/monsters/burn_feet.bin: "BRN1", the length of the list (4 bytes), the list as JSON {figure: [where, how long packed, pictures]}, then each figure's own, zlib:
ten rows of one byte a picture (x0 y0 x1 y1 small, x2 y2 x3 y3 x4 y4 large), a place as 1 to 255 of its width or height, 0 none. A FIGURE NEW OR BAKED AGAIN: run it for that name."""
import glob, json, os, struct, sys, zlib
from multiprocessing import Pool
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets")
NOT = ("heroes", "heroes_anew", "companions", "first", "brawler_anew", "necro_new", "townsfolk")      # (who no fire of his burns)
DIRS = [d for d in sorted(os.listdir(A)) if os.path.isdir(os.path.join(A, d)) and d not in NOT]
OUT = os.path.join(A, "monsters", "burn_feet.bin")
HIGH = 96       # a picture is looked at in no more rows than this


def figures():
    for d in DIRS:
        for f in sorted(glob.glob(os.path.join(A, d, "*.json"))):
            head = open(f, encoding="utf-8").read(1)
            if head != "{" or os.path.getsize(f) < 300:
                continue
            try:
                q = json.load(open(f, encoding="utf-8"))
            except ValueError:
                continue
            if isinstance(q, dict) and all(k in q for k in ("frames", "parts", "sheets", "lens", "at")):
                yield os.path.basename(f)[:-5], f


def solid(path, clear):
    im = Image.open(path)
    if im.mode == "P":
        im = im.convert("RGBA")
    a = np.asarray(im)
    if a.ndim == 3:
        return a[..., -1] > 127
    return a > 0 if clear is None else ~clear[a]


def core(m, k):
    """the dots with k by k of the body's round them"""
    if k <= 1:
        return m
    r = k // 2
    c = np.pad(m, r + 1).astype(np.int32).cumsum(0).cumsum(1)
    h, w = m.shape
    a = c[k:k + h, k:k + w] - c[:h, k:k + w] - c[k:k + h, :w] + c[:h, :w]
    return a == k * k


def away(side, sides):
    """the way he turns his back in the picture of this side: -1 left"""
    if sides == 4:
        return 1 if side in (2, 3) else -1
    return 1 if sides >= 8 and side in (3, 4, 5) else -1


def one(job):
    name, f = job
    q = json.load(open(f, encoding="utf-8"))
    F, P, n = q["frames"], q["parts"], len(q["frames"])
    sides = len(q["lens"]) - (1 if int(q.get("trueBack", -1)) >= 0 else 0)
    ink = f[:-5] + "_ink.png"
    clear = None
    if os.path.exists(ink):
        i = np.asarray(Image.open(ink).convert("RGBA"))[0, :, 3]
        clear = np.ones(256, bool)
        clear[:min(256, len(i))] = i[:256] < 128
    at = q["at"]
    order, side_of, seen = [], {}, set()
    for s, l, k, i in sorted((at[j], at[j + 1], at[j + 2], at[j + 3]) for j in range(0, len(at), 4)):
        if i not in seen:
            seen.add(i)
            order.append((i, (s, l), s))
    out = np.zeros((10, n), np.uint8)
    # the dots of each picture, a sheet at a time
    masks = {}
    by = {}
    for i, _, _ in order:
        by.setdefault(F[i][0], []).append(i)
    for s, them in by.items():
        p = os.path.join(os.path.dirname(f), q["sheets"][s])
        if not os.path.exists(p):
            continue
        sheet = solid(p, clear)
        for i in them:
            _, x, y, w, h = F[i][:5]
            z = max(1, -(-h // HIGH))
            masks[i] = (sheet[y + z // 2:y + h:z, x + z // 2:x + w:z].copy(), z)
    last, was, free = None, [None] * 5, 0
    for i, run, side in order:
        if run != last:
            last, was, free = run, [None] * 5, 0
        if i not in masks:
            continue
        m, z = masks[i]
        w, h = F[i][3], F[i][4]
        full = int(m.sum())
        if full < 12:
            was = [None] * 5
            continue
        thick = max(3, int(round(m.shape[0] * 0.07)) | 1)
        body = core(m, thick)
        for k in (thick - 2, 3):
            if body.sum() >= max(6, full * 0.05) or k < 3:
                break
            body = core(m, k)
        if not body.any():
            body = m
        ys, xs = np.nonzero(body)
        cx, cy, sx, sy = xs.mean(), ys.mean(), max(1.0, xs.std()), max(1.0, ys.std())
        a = away(side, sides)
        # (an upper edge: a dot of the body with none of it just above. And where he stands: his lower half's middle and width, which no axe or arm held out pulls aside)
        edge = body.copy()
        edge[2:] &= ~body[:-2]
        ey, ex = np.nonzero(edge)
        low = xs[ys >= cy]
        tx = float(np.median(low))
        wide = min(max(float(low.std()), 0.55 * sx, 0.08 * m.shape[0]), 1.15 * sx)
        # (a large one's side: not the one a great axe hangs on, said once a movement)
        if not free:
            free = a if abs(cx - tx) < 0.15 * sx else (-1 if cx > tx else 1)
        goals = [(cx + a * 1.9 * sx, cy - 0.7 * sy), (cx + a * 1.9 * sx, cy + 0.5 * sy), (tx + free * 1.35 * wide, cy + 0.1 * sy), (tx, cy - 2.0 * sy), (tx - free * 1.2 * wide, cy - 0.7 * sy)]
        for k, (gx, gy) in enumerate(goals):
            px, py, pz = (xs, ys, was[k]) if k < 2 else (ex, ey, was[k])
            cost = (px - gx) ** 2 + (py - gy) ** 2
            # (a large one's stand on him, not on what he holds out, and apart)
            if k > 1:
                cost = cost + 6.0 * np.maximum(0.0, np.abs(px - tx) - 1.4 * wide) ** 2
            for o in range(2, k):
                near = np.hypot(px - was[o][0] * m.shape[1], py - was[o][1] * m.shape[0])
                cost = cost + 6.0 * np.maximum(0.0, 0.34 * m.shape[0] - near) ** 2
            if pz is not None:
                cost = cost + 2.0 * ((px - pz[0] * m.shape[1]) ** 2 + (py - pz[1] * m.shape[0]) ** 2)
            b = int(np.argmin(cost))
            x, y = int(px[b]), int(py[b])
            was[k] = (x / m.shape[1], y / m.shape[0])
            # (the dot itself, in the picture's own dots, as a share of its width and height)
            out[k * 2, i] = 1 + round((z // 2 + x * z) / max(1, w) * 254)
            out[k * 2 + 1, i] = 1 + round((z // 2 + y * z) / max(1, h) * 254)
    # how many of them, read back as the game does, stand on nothing
    bad = 0
    for i, (m, z) in masks.items():
        for k in range(5):
            if out[k * 2, i]:
                x = int((out[k * 2, i] - 1) / 254 * F[i][3] - z // 2 + z / 2) // z
                y = int((out[k * 2 + 1, i] - 1) / 254 * F[i][4] - z // 2 + z / 2) // z
                if not m[min(max(y, 0), m.shape[0] - 1), min(max(x, 0), m.shape[1] - 1)]:
                    bad += 1
    return name, n, zlib.compress(out.tobytes(), 9), bad, int((out[::2] > 0).sum())


def read():
    if not os.path.exists(OUT):
        return {}
    b = open(OUT, "rb").read()
    k = struct.unpack("<I", b[4:8])[0]
    return {n: (q[2], b[8 + k + q[0]:8 + k + q[0] + q[1]]) for n, q in json.loads(b[8:8 + k]).items()}


if __name__ == "__main__":
    want = sys.argv[1:]
    jobs = [j for j in figures() if not want or j[0] in want]
    jobs.sort(key=lambda j: -os.path.getsize(j[1]))
    had = read() if want else {}
    bad = all_ = 0
    with Pool(min(4, os.cpu_count() or 1)) as p:
        for name, n, packed, b, c in p.imap_unordered(one, jobs):
            had[name] = (n, packed)
            bad += b
            all_ += c
            if b > c * 0.01:
                print("  %s: %d of %d stand on nothing" % (name, b, c), flush=True)
    at, head, body = 0, {}, b""
    for name in sorted(had):
        n, packed = had[name]
        head[name] = [at, len(packed), n]
        at += len(packed)
        body += packed
    j = json.dumps(head, separators=(",", ":")).encode()
    open(OUT, "wb").write(b"BRN1" + struct.pack("<I", len(j)) + j + body)
    print("%d figures, %d places, %d on nothing, %.2f MB" % (len(had), all_, bad, os.path.getsize(OUT) / 1e6))
