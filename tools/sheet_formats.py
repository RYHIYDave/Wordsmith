#!/usr/bin/env python3
"""THREE WAYS TO KEEP A SHEET AT ONE BYTE A DOT, TRIED (docs/audit/2026-12-23/memory/MEMORY.md c): PNG with its list of colours,
PNG in grey (the list beside it), the deflated bytes (the list beside them); beside today's PNG. Sizes here; the time to take each in
is Godot's own (godot/scripts/check_memory.gd, --only=memformats). Every one is read back and held against today's dots.
  python3 tools/sheet_formats.py <out dir> <sheet under godot/assets> ..."""
import io, os, sys, struct, zlib
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets")


def one(job):
    out, rel = job
    p = os.path.join(ROOT, rel)
    a = np.asarray(Image.open(p).convert("RGBA")).view("<u4")[..., 0].copy()
    a[(a >> 24) == 0] = 0
    h, w = a.shape
    u, ix = np.unique(a, return_inverse=True)
    if len(u) > 256:
        return "%s,%d,%d,%d,too many colours" % (rel, w, h, len(u))
    ix = ix.reshape(h, w).astype(np.uint8)
    pal = u.astype("<u4").tobytes()
    stem = os.path.join(out, rel.replace("/", "__")[:-4])
    grey = Image.fromarray(ix, "L")
    im = Image.fromarray(ix, "P")
    rgba = np.frombuffer(pal, np.uint8).reshape(-1, 4)
    im.putpalette(rgba[:, :3].tobytes())
    im.save(stem + ".pal.png", optimize=True, transparency=rgba[:, 3].tobytes())
    grey.save(stem + ".grey.png", optimize=True)
    raw = ix.tobytes()
    open(stem + ".bin", "wb").write(struct.pack("<III", w, h, len(u)) + pal + zlib.compress(raw, 9))
    back = np.asarray(Image.open(stem + ".pal.png").convert("RGBA")).view("<u4")[..., 0].copy()
    back[(back >> 24) == 0] = 0
    ok = (back == a).all() and (u[np.asarray(Image.open(stem + ".grey.png"))] == a).all()
    ok = ok and (u[np.frombuffer(zlib.decompress(open(stem + ".bin", "rb").read()[12 + len(pal):]), np.uint8).reshape(h, w)] == a).all()
    os.system("cp '%s' '%s.now.png'" % (p, stem))
    s = [os.path.getsize(stem + e) for e in (".now.png", ".pal.png", ".grey.png", ".bin")]
    return "%s,%d,%d,%d,%d,%d,%d,%d,%s" % (rel, w, h, len(u), *s, "same" if ok else "NOT THE SAME")


if __name__ == "__main__":
    os.makedirs(sys.argv[1], exist_ok=True)
    print("sheet,w,h,colours,now,png list,png grey,deflated,read back")
    with ProcessPoolExecutor(3) as ex:
        for line in ex.map(one, [(sys.argv[1], r) for r in sys.argv[2:]]):
            print(line, flush=True)
