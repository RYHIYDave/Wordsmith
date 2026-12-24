#!/usr/bin/env python3
"""THE FIGURES' SHEETS PACKED SMALL (docs/audit/2026-12-23/memory/MEMORY.md; godot/scripts/ink.gd reads them): every dot a place in the
sheet's own list of colours, one byte a dot (two where a sheet has over 256 colours), a quarter of the memory and the same picture. Whoever
bakes a figure goes on writing PNGs and need not know: this runs as the game is built, before Godot's import. Nothing it writes is kept
in git (godot/assets/ink/).

  python3 tools/pack_pictures.py                 pack every sheet not packed yet, or whose PNG or list has changed; packs without a PNG go
  python3 tools/pack_pictures.py moth warrior    only the figures so named
  python3 tools/pack_pictures.py --check         every pack opened and held against its PNG, dot by dot; says which sheet has none
  python3 tools/pack_pictures.py --build         for the build machines (CI set): nothing while ink.gd's PICTURE_LISTS is off; else packs all,
                                                 and, last of all, takes the packed PNGs away, so that they are not in the app twice

A BUILD NEVER FAILS ON THIS. The packs are made in .ink-cache/ (kept between builds: a pack is used again where its PNG, its list and this
file's format are the same), every one is held against its PNG there, and only then do they come into the game's folder, all at once; only
after that do the PNGs go. Stopped at any moment, the game's folder is whole: the PNGs alone, or the packs with some PNGs still beside them.

What is packed: the sheets named by a figure's own .json in FOLDERS (its `sheets`, its `packs`), which only baked_figure.gd and
baked_hero.gd read, the Golem's, and the effects' (fx/fx.json), which only perils.gd _sheet reads. Any other picture stays as it is.

The list is one for all the sheets of a figure where 256 colours are enough for it, else each sheet's own.
The file: "WSK3", width, height, bytes a dot, colours (four bytes each, the least first), the PNG's md5, the list's md5, the colours
(RGBA), the dots (zstd). A sheet kept `whole`: four bytes a dot, no colours, then a WebP."""
import glob, hashlib, io, json, os, re, shutil, signal, struct, sys, time
from multiprocessing import Pool
import numpy as np
from PIL import Image
import zstandard

Image.MAX_IMAGE_PIXELS = None
GODOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot")
ASSETS = os.path.join(GODOT, "assets")
INK = os.path.join(ASSETS, "ink")
KEPT = os.path.join(GODOT, "..", ".ink-cache")
MADE = os.path.join(KEPT, "packs")
FOLDERS = ["monsters", "heroes", "heroes_anew", "brawler_anew", "companions", "foreman"]
# (shown only through a shader of its own that ink.gd does not teach: heroes/demon_look.gd _shape)
# (and the Demon's painted moves: places in demon-anew.json's own list, demon_inks.gd)
OWN_SHADER = ["demon-shapes.json", "demon_moves.json", "demon_moves_big.json", "demon_moves_walk.json"]
LEVEL = int(os.environ.get("INK_LEVEL", "19"))
HEAD = struct.Struct("<4sIIII16s16s")
# (the file's format, which ink.gd knows it by: another mark for any change to what a pack holds)
MARK = b"WSK3"


def figures():
    """{a figure's .json: every sheet it names, folder/file.png}. (A sheet two of them name is the first's.)"""
    out, seen = {}, set()
    for d in FOLDERS:
        for f in sorted(glob.glob(os.path.join(ASSETS, d, "*.json"))):
            with open(f, encoding="utf-8") as h:
                j = json.load(h)
            if os.path.exists(f[:-5] + "_ink.png") or os.path.exists(f[:-5] + "-inks.png"):
                # (painted one byte a dot, its list beside it: nothing to pack; ink.gd list_beside, heroes/six_art.gd)
                continue
            if "inks" in j or os.path.basename(f) in OWN_SHADER:
                # (the Demon painted anew: his pictures are places in a list of his own already, demon_inks.gd)
                continue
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
    # (her machines painted anew: heroes/tinkerer_anew.gd)
    for k in ["golem_wheel", "tinkerer_fx"]:
        out["heroes_anew/" + k] = sorted("heroes_anew/" + os.path.basename(p) for p in glob.glob(os.path.join(ASSETS, "heroes_anew", k + "-[0-9]*.png")))
    # (the Swamp Colossus, act1/colossus_art.gd: whole)
    out["colossus/colossus"] = sorted("colossus/" + os.path.basename(p) for p in glob.glob(os.path.join(ASSETS, "colossus", "colossus-*.png")))
    # (the effects, perils.gd: each sheet a figure of its own, for most of a floor's lie on canvases they share)
    with open(os.path.join(ASSETS, "fx", "fx.json"), encoding="utf-8") as h:
        for n in json.load(h)["sheets"]:
            if os.path.exists(os.path.join(ASSETS, "fx", n)):
                out["fx/" + n[:-4]] = ["fx/" + n]
    return out


def whole(rel):
    """Whether a sheet is kept in all its colours, thousands of them and see-through: no list, the picture itself packed harder than Godot's
    import packs it (WebP without loss, its slowest way: half the size). The Swamp Colossus's only: any other gains next to nothing."""
    return rel.startswith("colossus/")


def ink_of(rel):
    return os.path.join(MADE, rel[:-4] + ".ink")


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
    """[the PNG's md5, whether its pack was made of this very PNG, the md5 of the list it was made with]"""
    sig = md5(os.path.join(ASSETS, rel))
    try:
        with open(ink_of(rel), "rb") as f:
            h = f.read(HEAD.size)
    except FileNotFoundError:
        return sig, False, b""
    ok = len(h) == HEAD.size and h[:4] == MARK and HEAD.unpack(h)[5] == sig
    return sig, ok, HEAD.unpack(h)[6] if ok else b""


def colours(rel):
    if whole(rel):
        return rel, np.zeros(0, "<u4")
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
    if whole(rel):
        b = io.BytesIO()
        Image.fromarray(np.ascontiguousarray(a).view("u1").reshape(h, w, 4), "RGBA").save(b, "WEBP", lossless=True, exact=True, quality=100, method=6)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        with open(dst + ".part", "wb") as f:
            f.write(HEAD.pack(MARK, w, h, 4, 0, md5(src), hashlib.md5(b"").digest()))
            f.write(b.getvalue())
        os.replace(dst + ".part", dst)
        return rel, os.path.getsize(src), os.path.getsize(dst)
    # (a run of one colour looked up once: the lists are short and the runs long)
    flat = a.ravel()
    at = np.flatnonzero(np.concatenate(([True], flat[1:] != flat[:-1])))
    two = len(cols) > 256
    places = np.repeat(np.searchsorted(cols, flat[at]).astype("<u2" if two else "u1"), np.diff(np.append(at, flat.size)))
    body = zstandard.ZstdCompressor(level=LEVEL).compress(places.tobytes())
    listed = cols.astype("<u4").tobytes()
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    with open(dst + ".part", "wb") as f:
        f.write(HEAD.pack(MARK, w, h, 2 if two else 1, len(cols), md5(src), hashlib.md5(listed).digest()))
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
    mark, w, h, two, n, sig, key = HEAD.unpack(b[:HEAD.size])
    if sig != md5(src):
        return rel, "its PNG has changed since"
    if mark != MARK or hashlib.md5(b[HEAD.size:HEAD.size + 4 * n]).digest() != key:
        return rel, "its list is not the one it names"
    if whole(rel):
        a = dots(src)
        p = np.asarray(Image.open(io.BytesIO(b[HEAD.size:])).convert("RGBA")) if two == 4 else np.zeros((1, 1, 4), "u1")
        return rel, "" if p.shape == a.shape + (4,) and np.array_equal(p, a.view("u1").reshape(p.shape)) else "NOT THE SAME PICTURE"
    cols = np.frombuffer(b, "<u4", n, HEAD.size)
    try:
        raw = zstandard.ZstdDecompressor().decompress(b[HEAD.size + 4 * n:])
    except zstandard.ZstdError:
        return rel, "it cannot be opened"
    a = dots(src)
    p = np.frombuffer(raw, "<u2" if two == 2 else "u1")
    if a.shape != (h, w) or p.size != a.size or not np.array_equal(cols[p].reshape(h, w), a):
        return rel, "NOT THE SAME PICTURE"
    return rel, ""


def stop_at(where):
    """(INK_BREAK, the packer's own trial: the machine gone at this very moment)"""
    if os.environ.get("INK_BREAK") == where:
        print("PICTURES: broken on purpose at: " + where, flush=True)
        os.kill(os.getpid(), signal.SIGKILL)


def make(pool, figs):
    """Every pack there is to make; those that stay PNGs, by their colours."""
    t = time.time()
    todo = [r for v in figs.values() for r in v]
    have = dict(zip(todo, pool.map(kept, todo, chunksize=8)))
    old = {k: v for k, v in figs.items() if not all(have[r][1] for r in v)}
    own = dict(pool.imap_unordered(colours, [r for v in old.values() for r in v], chunksize=2))
    jobs, singly, none = [], [], []
    for k, v in old.items():
        one = np.unique(np.concatenate([own[r] for r in v]))
        if len(one) > 256:
            singly.append("%s (%d)" % (k, len(one)))
        for r in v:
            cols = one if len(one) <= 256 else own[r]
            if len(own[r]) > most(r):
                none.append(r)
                print("PICTURES: %s: %d colours, left as it is" % (r, len(own[r])))
            elif not have[r][1] or have[r][2] != hashlib.md5(cols.astype("<u4").tobytes()).digest():
                jobs.append((r, cols))
    was = now = 0
    for n, (rel, a, b) in enumerate(pool.imap_unordered(pack, jobs)):
        was, now = was + a, now + b
        if n == 20:
            stop_at("pack")
    print("PICTURES: %d of %d packed anew, %.1f MB of PNG now %.1f, %.0f s" % (len(jobs), len(todo), was / 1048576, now / 1048576, time.time() - t))
    if singly:
        print("PICTURES: a list for each sheet, not one for the figure: " + ", ".join(singly))
    return none


def held_against(pool, todo):
    return [(r, why) for r, why in pool.imap_unordered(check, todo, chunksize=4) if why]


def bring_in(todo, beside=False):
    """The packs into the game's folder, all at once: laid out beside it first, then the folder changed for the other. (`beside`:
    those there already stay.)"""
    stage, old = os.path.join(KEPT, "stage"), os.path.join(KEPT, "old")
    for d in (stage, old):
        shutil.rmtree(d, ignore_errors=True)
    if beside and os.path.isdir(INK):
        shutil.copytree(INK, stage)
    os.makedirs(stage, exist_ok=True)
    for r in todo:
        to = os.path.join(stage, r[:-4] + ".ink")
        os.makedirs(os.path.dirname(to), exist_ok=True)
        if os.path.exists(to):
            os.remove(to)
        try:
            os.link(ink_of(r), to)
        except OSError:
            shutil.copyfile(ink_of(r), to)
    stop_at("stage")
    if os.path.isdir(INK):
        os.replace(INK, old)
    os.replace(stage, INK)
    shutil.rmtree(old, ignore_errors=True)


def main():
    args = sys.argv[1:]
    build, only_check = "--build" in args, "--check" in args
    names = [a for a in args if not a.startswith("--")]
    if build:
        with open(os.path.join(GODOT, "scripts", "ink.gd"), encoding="utf-8") as f:
            if not re.search(r"^static var PICTURE_LISTS := true", f.read(), re.M):
                print("PICTURES: PICTURE_LISTS is off: nothing packed, the game is built as before")
                return 0
        if not os.environ.get("CI"):
            print("PICTURES: --build takes PNGs away and is for the build machines only (CI is not set): nothing done")
            return 2
    figs = {k: v for k, v in figures().items() if not names or k.split("/")[1] in names}
    todo = [r for v in figs.values() for r in v]
    with Pool(os.cpu_count()) as pool:
        none = [] if only_check else make(pool, figs)
        todo = [r for r in todo if r not in none]
        stop_at("check")
        bad = held_against(pool, todo)
        if bad and not only_check:
            # (a pack kept from before and spoilt since: made once more)
            print("PICTURES: %d packs not right, made again" % len(bad))
            for r, _ in bad:
                if os.path.exists(ink_of(r)):
                    os.remove(ink_of(r))
            make(pool, figs)
            bad = held_against(pool, todo)
    for r, why in bad[:40]:
        print("PICTURES: %s: %s" % (r, why))
    print("PICTURES CHECKED: %d right, %d wrong, %d left as they are" % (len(todo) - len(bad), len(bad), len(none)))
    if bad:
        return 1
    if only_check:
        return 0
    if not names:
        # (a pack whose sheet is gone)
        keep = {os.path.abspath(ink_of(r)) for r in todo}
        for f in glob.glob(os.path.join(MADE, "*", "*")):
            if os.path.abspath(f) not in keep:
                os.remove(f)
    bring_in([r for r in todo if os.path.exists(ink_of(r))], beside=bool(names))
    if build:
        gone = 0
        for n, r in enumerate(todo):
            p = os.path.join(ASSETS, r)
            gone += os.path.getsize(p)
            os.remove(p)
            if os.path.exists(p + ".import"):
                os.remove(p + ".import")
            if n == 1000:
                stop_at("take")
        print("PICTURES: %.1f MB of packed PNGs taken out of this build" % (gone / 1048576))
    return 0


if __name__ == "__main__":
    sys.exit(main())
