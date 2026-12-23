#!/usr/bin/env python3
"""THE FIGURES' SHEETS PACKED SMALL (docs/audit/2026-12-23/memory/MEMORY.md; godot/scripts/ink.gd reads them): every dot a place in the
sheet's own list of colours, one byte a dot (two where a sheet has over 256 colours), a quarter of the memory and the same picture. Whoever
bakes a figure goes on writing PNGs and need not know: this runs as the game is built, before Godot's import. Nothing it writes is kept
in git (godot/assets/ink/).

  python3 tools/pack_pictures.py                 pack every sheet not packed yet, or whose PNG has changed; packs without a PNG go
  python3 tools/pack_pictures.py moth warrior    only the figures so named
  python3 tools/pack_pictures.py --check         every pack opened and held against its PNG, dot by dot; says which sheet has none
  python3 tools/pack_pictures.py --build         for the build machines: does nothing while ink.gd's PICTURE_LISTS is off; else packs all,
                                                 checks all, and takes the packed PNGs away, so that they are not in the app twice

What is packed: the sheets named by a figure's own .json in FOLDERS (its `sheets`, its `packs`), which only baked_figure.gd and
baked_hero.gd read, the Golem's, and the effects' (fx/fx.json), which only perils.gd _sheet reads. Any other picture stays as it is.

The list is one for all the sheets of a figure where 256 colours are enough for it, else each sheet's own.
The file: "WSK3", width, height, bytes a dot, colours (four bytes each, the least first), the PNG's md5, the list's md5, the colours
(RGBA), the dots (zstd)."""
import glob, hashlib, json, os, re, struct, sys, time
from multiprocessing import Pool
import numpy as np
from PIL import Image
import zstandard

Image.MAX_IMAGE_PIXELS = None
GODOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot")
ASSETS = os.path.join(GODOT, "assets")
INK = os.path.join(ASSETS, "ink")
FOLDERS = ["monsters", "heroes", "companions", "foreman"]
LEVEL = int(os.environ.get("INK_LEVEL", "19"))
HEAD = struct.Struct("<4sIIII16s16s")


def figures():
    """{a figure's .json: every sheet it names, folder/file.png}. (A sheet two of them name is the first's.)"""
    out, seen = {}, set()
    for d in FOLDERS:
        for f in sorted(glob.glob(os.path.join(ASSETS, d, "*.json"))):
            with open(f, encoding="utf-8") as h:
                j = json.load(h)
            if not isinstance(j, dict) or "frames" not in j or not isinstance(j.get("sheets"), list):
                continue
            names = ["%s/%s" % (d, n) for n in list(j["sheets"]) + [p["sheet"] for p in j.get("packs", [])] if n.endswith(".png")]
            names = [n for n in dict.fromkeys(names) if n not in seen]
            seen.update(names)
            if names:
                out["%s/%s" % (d, os.path.basename(f)[:-5])] = names
    # (the Tinkerer's Golem and her pieces: heroes/tinkerer_look.gd)
    for k in ["golem", "golem_wheel", "tinkerer_fx"]:
        out["heroes/" + k] = sorted("heroes/" + os.path.basename(p) for p in glob.glob(os.path.join(ASSETS, "heroes", k + "-[0-9]*.png")))
    # (the effects, perils.gd: each sheet a figure of its own, for most of a floor's lie on canvases they share)
    with open(os.path.join(ASSETS, "fx", "fx.json"), encoding="utf-8") as h:
        for n in json.load(h)["sheets"]:
            if os.path.exists(os.path.join(ASSETS, "fx", n)):
                out["fx/" + n[:-4]] = ["fx/" + n]
    return out


def ink_of(rel):
    return os.path.join(INK, rel[:-4] + ".ink")


def md5(p):
    with open(p, "rb") as f:
        return hashlib.md5(f.read()).digest()


# (Godot's import, process/fix_alpha_border: core/io/image.cpp fix_alpha_edges: a dot fainter than 20 takes the colour of the nearest one
# that is not, up to four off; the first found of those as near, row by row)
FAINT = 20
ROUND = sorted(((dy, dx) for dy in range(-4, 5) for dx in range(-4, 5)), key=lambda o: (o[0] ** 2 + o[1] ** 2, o))


def dots(p):
    """The dots as the game has them once imported, a colour to four bytes; every wholly clear dot the same (nothing of it is ever seen)."""
    a = np.asarray(Image.open(p).convert("RGBA")).copy().view("<u4")[..., 0]
    al = a >> 24
    y, x = np.nonzero((al > 0) & (al < FAINT))
    if y.size:
        h, w = a.shape
        to = a[y, x].copy()
        left = np.ones(y.size, bool)
        for dy, dx in ROUND:
            i = np.flatnonzero(left)
            i = i[(y[i] + dy >= 0) & (y[i] + dy < h) & (x[i] + dx >= 0) & (x[i] + dx < w)]
            near = a[y[i] + dy, x[i] + dx]
            ok = (near >> 24) >= FAINT
            i = i[ok]
            to[i] = (near[ok] & 0xFFFFFF) | (to[i] & 0xFF000000)
            left[i] = False
        a[y, x] = to
    a[al == 0] = 0
    return a


def faint(rel):
    al = np.asarray(Image.open(os.path.join(ASSETS, rel)).convert("RGBA"))[..., 3]
    return rel, bool(((al > 0) & (al < FAINT)).any())


def kept(rel):
    """Whether its pack is there and made of this very PNG."""
    try:
        with open(ink_of(rel), "rb") as f:
            h = f.read(HEAD.size)
    except FileNotFoundError:
        return False
    return len(h) == HEAD.size and h[:4] == b"WSK3" and HEAD.unpack(h)[5] == md5(os.path.join(ASSETS, rel))


def colours(rel):
    flat = dots(os.path.join(ASSETS, rel)).ravel()
    return rel, np.unique(flat[np.flatnonzero(np.concatenate(([True], flat[1:] != flat[:-1])))])


def most(rel):
    """How many colours a sheet may have. (An effect is drawn by hand, and only one byte's list is known there: ink.gd among.)"""
    return 256 if rel.startswith("fx/") else 65536


def pack(job):
    rel, cols = job
    src, dst = os.path.join(ASSETS, rel), ink_of(rel)
    a = dots(src)
    h, w = a.shape
    # (a run of one colour looked up once: the lists are short and the runs long)
    flat = a.ravel()
    at = np.flatnonzero(np.concatenate(([True], flat[1:] != flat[:-1])))
    two = len(cols) > 256
    places = np.repeat(np.searchsorted(cols, flat[at]).astype("<u2" if two else "u1"), np.diff(np.append(at, flat.size)))
    body = zstandard.ZstdCompressor(level=LEVEL).compress(places.tobytes())
    listed = cols.astype("<u4").tobytes()
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    with open(dst + ".part", "wb") as f:
        f.write(HEAD.pack(b"WSK3", w, h, 2 if two else 1, len(cols), md5(src), hashlib.md5(listed).digest()))
        f.write(listed)
        f.write(body)
    os.replace(dst + ".part", dst)
    return rel, os.path.getsize(src), os.path.getsize(dst)


def check(rel):
    src, dst = os.path.join(ASSETS, rel), ink_of(rel)
    if not os.path.exists(dst):
        n = len(colours(rel)[1])
        return rel, "" if n > most(rel) else "no pack"
    with open(dst, "rb") as f:
        b = f.read()
    mark, w, h, two, n, sig, _ = HEAD.unpack(b[:HEAD.size])
    if sig != md5(src):
        return rel, "its PNG has changed since"
    cols = np.frombuffer(b, "<u4", n, HEAD.size)
    raw = zstandard.ZstdDecompressor().decompress(b[HEAD.size + 4 * n:])
    a = dots(src)
    p = np.frombuffer(raw, "<u2" if two == 2 else "u1")
    if a.shape != (h, w) or p.size != a.size or not np.array_equal(cols[p].reshape(h, w), a):
        return rel, "NOT THE SAME PICTURE"
    return rel, ""


def main():
    args = sys.argv[1:]
    build, only_check = "--build" in args, "--check" in args
    names = [a for a in args if not a.startswith("--")]
    if build:
        with open(os.path.join(GODOT, "scripts", "ink.gd"), encoding="utf-8") as f:
            if not re.search(r"^static var PICTURE_LISTS := true", f.read(), re.M):
                print("PICTURES: PICTURE_LISTS is off: nothing packed, the game is built as before")
                return 0
    figs = {k: v for k, v in figures().items() if not names or k.split("/")[1] in names}
    todo = [r for v in figs.values() for r in v]
    t = time.time()
    none, bad = [], []
    with Pool(os.cpu_count()) as pool:
        if not only_check:
            have = dict(zip(todo, pool.map(kept, todo, chunksize=8)))
            old = {k: v for k, v in figs.items() if not all(have[r] for r in v)}
            own = dict(pool.imap_unordered(colours, [r for v in old.values() for r in v], chunksize=2))
            jobs, singly = [], []
            for k, v in old.items():
                one = np.unique(np.concatenate([own[r] for r in v]))
                if len(one) > 256:
                    singly.append("%s (%d)" % (k, len(one)))
                for r in v:
                    if len(own[r]) > most(r):
                        none.append(r)
                        print("PICTURES: %s: %d colours, left as it is" % (r, len(own[r])))
                    else:
                        jobs.append((r, one if len(one) <= 256 else own[r]))
            was = now = two = 0
            for rel, a, b in pool.imap_unordered(pack, jobs):
                was, now, two = was + a, now + b, two + (len(own[rel]) > 256)
            print("PICTURES: %d of %d packed anew, %d at two bytes, %.1f MB of PNG now %.1f, %.0f s" % (len(jobs), len(todo), two, was / 1048576, now / 1048576, time.time() - t))
            if singly:
                print("PICTURES: a list for each sheet, not one for the figure: " + ", ".join(singly))
            if not names:
                # (a pack whose sheet is gone)
                keep = {os.path.abspath(ink_of(r)) for r in todo}
                for f in glob.glob(os.path.join(INK, "*", "*")):
                    if f.endswith((".ink", ".part")) and os.path.abspath(f) not in keep:
                        os.remove(f)
        if only_check or build:
            bad = [(r, why) for r, why in pool.imap_unordered(check, [r for r in todo if r not in none], chunksize=4) if why]
    for r, why in bad[:40]:
        print("PICTURES: %s: %s" % (r, why))
    if only_check or build:
        print("PICTURES CHECKED: %d right, %d wrong, %d left as they are" % (len(todo) - len(bad) - len(none), len(bad), len(none)))
    if bad:
        return 1
    if build:
        gone = 0
        for r in todo:
            if r not in none:
                p = os.path.join(ASSETS, r)
                gone += os.path.getsize(p)
                os.remove(p)
                if os.path.exists(p + ".import"):
                    os.remove(p + ".import")
        print("PICTURES: %.1f MB of packed PNGs taken out of this build" % (gone / 1048576))
    return 0


if __name__ == "__main__":
    sys.exit(main())
