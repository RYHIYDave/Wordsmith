#!/usr/bin/env python3
"""EVERY SHEET COUNTED (docs/audit/2026-12-23/memory/MEMORY.md b): how many colours each picture under godot/assets/{monsters,looks,
heroes,colossus} has, clearness included (every wholly clear dot counted as one colour, whatever colour lies under it), how many dots
it is, how many of them are empty. Reads only; writes a table, and the lists of colours, where it is told.
  python3 tools/sheet_colours.py <out dir> [folder ...]     -> <out dir>/sheets.csv, <out dir>/colours.npz"""
import csv, hashlib, os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets")


def one(rel):
    p = os.path.join(ROOT, rel)
    im = Image.open(p)
    mode = im.mode
    a = np.asarray(im.convert("RGBA")).view("<u4")[..., 0]
    h, w = a.shape
    clear = (a >> 24) == 0
    a = np.where(clear, 0, a).ravel()
    empty = int(clear.sum())
    # (the smallest box round what is painted)
    rows, cols = np.flatnonzero(~clear.all(axis=1)), np.flatnonzero(~clear.all(axis=0))
    box = 0 if not rows.size else int(rows[-1] - rows[0] + 1) * int(cols[-1] - cols[0] + 1)
    sig = hashlib.md5(a.tobytes() + b"%d" % w).hexdigest()
    runs = a[np.flatnonzero(np.concatenate(([True], a[1:] != a[:-1])))]
    u = np.unique(runs)
    al = np.unique(u >> 24)
    rgb = np.unique(u[(u >> 24) > 0] & 0xFFFFFF)
    return [rel, mode, w, h, os.path.getsize(p), len(u), len(rgb), len(al), empty, box, sig], u


if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    names = []
    for d in sys.argv[2:] or ["monsters", "looks", "heroes", "colossus"]:
        for base, _, files in os.walk(os.path.join(ROOT, d)):
            names += [os.path.relpath(os.path.join(base, f), ROOT) for f in files if f.endswith((".png", ".webp"))]
    names.sort()
    keep = {}
    with open(os.path.join(out, "sheets.csv"), "w", newline="") as f, Pool(max(1, os.cpu_count() - 1)) as pool:
        W = csv.writer(f)
        W.writerow("file mode w h bytes colours rgb clearnesses empty box md5".split())
        for row, u in pool.imap(one, names, chunksize=8):
            W.writerow(row)
            keep[row[0]] = u
    np.savez_compressed(os.path.join(out, "colours.npz"), **keep)
    print("SHEETS COUNTED: %d" % len(names))
