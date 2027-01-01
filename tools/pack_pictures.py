#!/usr/bin/env python3
"""THE FIGURES' SHEETS PACKED SMALL (docs/audit/2026-12-23/memory/MEMORY.md; godot/scripts/ink.gd reads them): every dot a place in the
sheet's own list of colours, one byte a dot (two where a sheet has over 256 colours), a quarter of the memory and the same picture. Whoever
bakes a figure goes on writing PNGs and need not know: this runs as the game is built, before Godot's import. Nothing it writes is kept
in git (godot/assets/ink/).

  python3 tools/pack_pictures.py                 pack every sheet not packed yet, or whose PNG or list has changed; packs without a PNG go
  python3 tools/pack_pictures.py moth warrior    only the figures so named
  python3 tools/pack_pictures.py --check         every pack opened and held against its PNG, dot by dot; says which sheet has none
  python3 tools/pack_pictures.py --names         seconds, nothing packed: every name the packer would take is a file it can read, and no list names one that is not there
                                                 (1 if not). BEFORE EVERY UPDATE: a build goes on without its packs if this file stops, 150 MB bigger, and only its log says so
  (--build also packs the long lists beside the sheets: `lists`)
  python3 tools/pack_pictures.py --build         for the build machines (CI set): nothing while ink.gd's PICTURE_LISTS is off; else packs all,
                                                 and, last of all, takes the packed PNGs away, so that they are not in the app twice

A BUILD NEVER FAILS ON THIS. The packs are made in .ink-cache/ (kept between builds: a pack is used again where its PNG, its list and this
file's format are the same), every one is held against its PNG there, and only then do they come into the game's folder, all at once; only
after that do the PNGs go. Stopped at any moment, the game's folder is whole: the PNGs alone, or the packs with some PNGs still beside them.

What is packed: the sheets named by a figure's own .json in FOLDERS (its `sheets`, its `packs`), which only baked_figure.gd and
baked_hero.gd read, the Golem's, and the effects' (fx/fx.json), which only perils.gd _sheet reads. Any other picture stays as it is.

The list is one for all the sheets of a figure where 256 colours are enough for it, else each sheet's own.
The file: "WSK3", width, height, bytes a dot, colours (four bytes each, the least first), the PNG's md5, the list's md5, the colours
(RGBA), the dots (zstd). A sheet kept `whole`: four bytes a dot, no colours, then a WebP.

ONE BODY, SEVEN WEAPONS (`sets`): a hero with each of his weapons is a figure of its own, and nearly the same body over again. Such figures' lists
are laid out so that a colour they share has the same place in each, and the sheets of the same name (warrior-axe-2, warrior-gyre-2 ...) are packed in one
go, in a file of their own (`~`): there each says only how it differs from the one before it. A third to three quarters of their size, the same dots. The
sheet's own .ink has 256 added to its bytes a dot, its list, and then where its dots are: the set's mark (16), how far in (8), of how much (8), the file."""
import collections, glob, hashlib, io, json, os, re, shutil, signal, struct, sys, time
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
LIST_FOLDERS = ["monsters", "heroes", "heroes_anew", "brawler_anew"]
# (THE HEROES DRAWN NEW, a folder each: their sheets are painted one byte a dot already, a place in the .json's `inks`: packed here by the colour itself, as any figure's, so that what two of a hero's
# weapons share is the same in both; first.gd File lays its lists in the pack's order)
FIRST = sorted("first/" + os.path.basename(d) for d in glob.glob(os.path.join(ASSETS, "first", "*")) if os.path.isdir(d))
LIST_FOLDERS += FIRST
LIST_LEAST = 200000
LIST_MOST = 12 << 20
LEVEL = int(os.environ.get("INK_LEVEL", "19"))
HEAD = struct.Struct("<4sIIII16s16s")
# (the file's format, which ink.gd knows it by: another mark for any change to what a pack holds)
MARK = b"WSK3"


# (names in the lists that are no file: said by --names)
MISSING = []
# {a sheet of a hero drawn new: the list its dots are places in}
INKS = {}
# (sheets of theirs that stay as they are)
LEFT = []


def a_file(rel, of):
    """Whether `rel` (folder/file.png) is a picture there is. An empty name is an old sheet taken out, its place in the list kept so that the others keep theirs:
    passed over. (26 Dec 2026: the bare folder was taken for a file, and no build was packed for a day.)"""
    if not os.path.basename(rel):
        return False
    if rel.endswith(".png") and os.path.isfile(os.path.join(ASSETS, rel)):
        return True
    MISSING.append((rel, of))
    return False


def figures():
    """{a figure's .json: every sheet it names, folder/file.png}. (A sheet two of them name is the first's.)"""
    out, seen = {}, set()
    MISSING.clear()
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
            names = [n for n in dict.fromkeys(names) if n not in seen and a_file(n, "%s/%s" % (d, os.path.basename(f)))]
            seen.update(names)
            if names:
                out["%s/%s" % (d, os.path.basename(f)[:-5])] = names
    # (the heroes drawn new: godot/scripts/first/first.gd)
    for d in FIRST:
        for f in sorted(glob.glob(os.path.join(ASSETS, d, "*.json"))):
            with open(f, encoding="utf-8") as h:
                j = json.load(h)
            if "as" in j:
                # (another's pictures in other colours: no sheet of its own)
                continue
            names = [n for n in ("%s/%s" % (d, n) for n in j["sheets"] + [p["sheet"] for p in j.get("packs", [])]) if a_file(n, "%s/%s" % (d, os.path.basename(f)))]
            if "keys" in j or not names:
                # (laid out as the six of before, six_art.gd, which tells its sheets of their list itself: nothing to pack; `--names` looks at them)
                LEFT.extend(names)
                continue
            if len(set(j["inks"])) < len(j["inks"]):
                print("PICTURES: %s: a colour twice in its list, left as it is" % os.path.basename(f))
                continue
            INKS.update(dict.fromkeys(names, j["inks"]))
            out["%s/%s" % (d, os.path.basename(f)[:-5])] = names
    # (the Tinkerer's Golem and her pieces: heroes/tinkerer_look.gd)
    for k in ["golem", "golem_wheel", "tinkerer_fx"]:
        out["heroes/" + k] = sorted("heroes/" + os.path.basename(p) for p in glob.glob(os.path.join(ASSETS, "heroes", k + "-[0-9]*.png")))
    # (her machines painted anew: heroes/tinkerer_anew.gd)
    for k in ["golem_wheel", "tinkerer_fx", "tinkerer_roller", "tinkerer_roller_turrets"]:
        out["heroes_anew/" + k] = sorted("heroes_anew/" + os.path.basename(p) for p in glob.glob(os.path.join(ASSETS, "heroes_anew", k + "-[0-9]*.png")))
    # (the Swamp Colossus, act1/colossus_art.gd: whole)
    out["colossus/colossus"] = sorted("colossus/" + os.path.basename(p) for p in glob.glob(os.path.join(ASSETS, "colossus", "colossus-*.png")))
    # (the effects, perils.gd: each sheet a figure of its own, for most of a floor's lie on canvases they share)
    with open(os.path.join(ASSETS, "fx", "fx.json"), encoding="utf-8") as h:
        for n in json.load(h)["sheets"]:
            if a_file("fx/" + n, "fx/fx.json"):
                out["fx/" + n[:-4]] = ["fx/" + n]
    return out


def readable(rel):
    """"" or why the packer could not take this sheet: its head only, nothing unpacked."""
    try:
        with Image.open(os.path.join(ASSETS, rel)) as i:
            if rel.startswith("first/") and i.mode != "L":
                return rel, "a hero drawn new, and not one byte a dot: %s" % i.mode
            return rel, "" if i.format == "PNG" and i.width > 0 and i.height > 0 else "no PNG: %s" % i.format
    except (OSError, ValueError, SyntaxError) as e:
        return rel, "cannot be read: %s" % e


def only_names():
    """What --names says."""
    figs = figures()
    todo = [r for v in figs.values() for r in v] + LEFT
    with Pool(os.cpu_count()) as pool:
        bad = [q for q in pool.imap_unordered(readable, todo, chunksize=64) if q[1]]
    bad += [(r, "named in %s, and no such file" % of) for r, of in MISSING]
    # (the sets and the long lists are laid out from the same names: that this much of a build goes through)
    set_jobs(figs, sets(figs))
    groups = list_groups()
    for r, why in sorted(bad)[:40]:
        print("PICTURES: %s: %s" % (r, why))
    print("PICTURES, THE NAMES: %d sheets of %d figures and %d long lists, %d wrong" % (len(todo), len(figs), sum(len(g[3]) for g in groups), len(bad)))
    return 1 if bad else 0


def whole(rel):
    """Whether a sheet is kept in all its colours, thousands of them and see-through: no list, the picture itself packed harder than Godot's
    import packs it (WebP without loss, its slowest way: half the size). The Swamp Colossus's only: any other gains next to nothing."""
    return rel.startswith("colossus/")


# ({which of a hero's weapons are painted alike enough: his figures' names with them})
WEAPONS = [("warrior", ["", "-millstone", "-windcutter", "-undertow", "-barndoor", "-whettededge"]), ("warrior", ["-axe", "-rotaxe", "-gyre", "-redtithe", "-widowfall"]),
           ("warrior", ["-hammer", "-tenderizer", "-starbreaker", "-deadweight", "-deathknell"]),
           ("ranger", ["", "-longshot", "-poachers", "-threefold", "-fledgling", "-rainwalker", "-runnersbow"]),
           ("brawler", ["", "-lastround", "-fourthglobe", "-winningstreak", "-brassknuckles", "-butcherswraps", "-openingact"]),
           ("mage", ["", "-rod", "-crook", "-ebb", "-resonance", "-icicle", "-walkingstick"]),
           ("warlock", ["", "-restlesstome", "-hornbook", "-ledgerofdebts", "-burningverse", "-pennydreadful", "-bloodstainedprimer"]),
           ("demon_moves_warlock", ["", "-restlesstome", "-hornbook", "-ledgerofdebts", "-burningverse", "-pennydreadful", "-bloodstainedprimer"]),
           ("tinkerer", ["", "-foremanswrench", "-borrowedspanner", "-stickywrench", "-secondwhistle", "-rustywrench", "-goldplatedwrench"])]
SET = struct.Struct("<16sQQ")


def sets(figs):
    """{a set's name: its figures}, two or more of them each"""
    out = {}
    for d in sorted({k.rsplit("/", 1)[0] for k in figs}):
        for hero, arms in WEAPONS:
            for a, b in (("", ""), ("", "-anew"), ("", "-moves"), ("", "_moves"), ("_anew", "")):
                of = ["%s/%s%s%s%s" % (d, hero, a, w, b) for w in arms]
                of = [k for k in of if figs.get(k)]
                if len(of) > 1:
                    out["%s/%s%s~%s%s" % (d, hero, a, arms[1][1:], b)] = of
    return out


def set_file(name, tail):
    return "%s%s.ink" % (name, tail)


def alike(lists):
    """The lists of a set's figures laid out anew, each of 256 places at most: what two of them share at the same place in both; the first is nothing."""
    many = collections.Counter(int(c) for l in lists for c in l)
    own, used = [{} for _ in lists], [set() for _ in lists]
    inn = [set(map(int, l)) for l in lists]
    for c in sorted(many, key=lambda c: (c != 0, -many[c], c)):
        of = [i for i in range(len(lists)) if c in inn[i]]
        at = next((n for n in range(256) if all(n not in used[i] for i in of)), None)
        for i in of:
            n = at if at is not None else next(n for n in range(256) if n not in used[i])
            own[i][c] = n
            used[i].add(n)
    return own


def pack_set(job):
    """The sheets of one name of a set, in one file; and each one's own .ink."""
    name, tail, mark, of = job  # (of: [[sheet, {colour: its place}], ...])
    was, all_, heads = 0, [], []
    at = 0
    for rel, own in of:
        a = dots(os.path.join(ASSETS, rel))
        cols = np.array(sorted(own), "<u4")
        to = np.array([own[int(c)] for c in cols], "u1")
        listed = np.zeros(max(own.values()) + 1, "<u4")
        listed[to] = cols
        all_.append(to[np.searchsorted(cols, a.ravel())].tobytes())
        heads.append((rel, a.shape, listed.tobytes(), at))
        at += a.size
        was += os.path.getsize(os.path.join(ASSETS, rel))
    params = zstandard.ZstdCompressionParameters.from_level(LEVEL, window_log=max(20, min(27, at.bit_length())))
    body = zstandard.ZstdCompressor(compression_params=params).compress(b"".join(all_))
    f_ = set_file(name, tail)
    to = os.path.join(MADE, f_)
    os.makedirs(os.path.dirname(to), exist_ok=True)
    with open(to + ".part", "wb") as f:
        f.write(body)
    os.replace(to + ".part", to)
    now = len(body)
    for rel, (h, w), listed, off in heads:
        dst = ink_of(rel)
        with open(dst + ".part", "wb") as f:
            f.write(HEAD.pack(MARK, w, h, 1 + 256, len(listed) // 4, md5(os.path.join(ASSETS, rel)), hashlib.md5(listed).digest()))
            f.write(listed + SET.pack(mark, off, at) + os.path.basename(f_).encode())
        os.replace(dst + ".part", dst)
        now += os.path.getsize(dst)
    return name, was, now


def check_set(job):
    name, tail, _, of = job
    out = []
    try:
        with open(os.path.join(MADE, set_file(name, tail)), "rb") as f:
            raw = zstandard.ZstdDecompressor().decompress(f.read())
    except (OSError, zstandard.ZstdError):
        return [(r, "its set cannot be opened") for r in of]
    for rel in of:
        src = os.path.join(ASSETS, rel)
        with open(ink_of(rel), "rb") as f:
            b = f.read()
        mark, w, h, two, n, sig, key = HEAD.unpack(b[:HEAD.size])
        cols = np.frombuffer(b, "<u4", n, HEAD.size)
        end = HEAD.size + 4 * n
        _, off, all_ = SET.unpack(b[end:end + SET.size])
        a = dots(src)
        if sig != md5(src) or mark != MARK or two != 257 or hashlib.md5(b[HEAD.size:end]).digest() != key:
            out.append((rel, "its head is not right"))
        elif all_ != len(raw) or a.shape != (h, w) or not np.array_equal(cols[np.frombuffer(raw, "u1", w * h, off)].reshape(h, w), a):
            out.append((rel, "NOT THE SAME PICTURE"))
    return out


def set_jobs(figs, names):
    """[a set's name, the end of its sheets' names, its sheets] for each"""
    out = []
    for name, of in names.items():
        tails = {}
        for k in of:
            for r in figs[k]:
                tails.setdefault(r[len(k):-4], []).append(r)
        out += [(name, t, l) for t, l in sorted(tails.items())]
    return out


def in_sets(rels):
    """Those of them packed with their set."""
    out = set()
    for r in rels:
        try:
            with open(ink_of(r), "rb") as f:
                h = f.read(HEAD.size)
        except FileNotFoundError:
            continue
        if len(h) == HEAD.size and h[:4] == MARK and HEAD.unpack(h)[3] == 257:
            out.add(r)
    return out


def set_marks(rels):
    """{sheet: the mark of the set it was packed with}"""
    out = {}
    for r in rels:
        with open(ink_of(r), "rb") as f:
            b = f.read()
        end = HEAD.size + 4 * HEAD.unpack(b[:HEAD.size])[4]
        out[r] = SET.unpack(b[end:end + SET.size])[0], b[end + SET.size:].decode()
    return out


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
    inks = INKS.get(os.path.relpath(p, ASSETS).replace(os.sep, "/"))
    if inks:
        # (shown from the PNG's own places, never through Godot's import: no dot of it is touched)
        b = [bytes.fromhex(c.lstrip("#").ljust(8, "f")) for c in inks]
        lut = np.zeros(256, "<u4")
        lut[:len(b)] = np.frombuffer(b"".join(b), "<u4")
        return lut[np.asarray(Image.open(p))]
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
    ok = len(h) == HEAD.size and h[:4] == MARK and HEAD.unpack(h)[5] == sig and HEAD.unpack(h)[3] != 257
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
    was = now = done = 0
    own_set = {}
    S = sets(figs)
    for name, of in S.items():
        rels = [r for k in of for r in figs[k]]
        mark = hashlib.md5(b"1" + b"".join(r.encode() + have[r][0] for r in rels)).digest()
        there = in_sets(rels)
        if len(there) == len(rels) and all(m == mark and os.path.exists(os.path.join(MADE, os.path.dirname(r), f)) for r, (m, f) in set_marks(rels).items()):
            own_set.update(dict.fromkeys(of, name))
            continue
        seen = dict(pool.imap_unordered(colours, rels, chunksize=2))
        lists = [np.unique(np.concatenate([seen[r] for r in figs[k]])) for k in of]
        if max(len(l) for l in lists) > 256:
            continue
        own_set.update(dict.fromkeys(of, name))
        own = dict(zip(of, alike(lists)))
        whose = {r: k for k in of for r in figs[k]}
        for _, a, b in pool.imap_unordered(pack_set, [(n, t, mark, [[r, own[whose[r]]] for r in l]) for n, t, l in set_jobs(figs, {name: of})]):
            was, now, done = was + a, now + b, done + 1
    if done:
        print("PICTURES: %d files of %d sets packed anew, %.1f MB of PNG now %.1f, %.0f s" % (done, len(S), was / 1048576, now / 1048576, time.time() - t), flush=True)
    figs = {k: v for k, v in figs.items() if k not in own_set}
    todo = [r for v in figs.values() for r in v]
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


def held_against(pool, todo, figs):
    there = in_sets(todo)
    S = [(n, t, None, [r for r in l if r in there]) for n, t, l in set_jobs(figs, sets(figs))]
    bad = [q for l in pool.imap_unordered(check_set, [j for j in S if j[3]]) for q in l]
    return bad + [(r, why) for r, why in pool.imap_unordered(check, [r for r in todo if r not in there], chunksize=4) if why]


def bring_in(todo, beside=False):
    """The packs into the game's folder, all at once: laid out beside it first, then the folder changed for the other. (`beside`:
    those there already stay.)"""
    stage, old = os.path.join(KEPT, "stage"), os.path.join(KEPT, "old")
    for d in (stage, old):
        shutil.rmtree(d, ignore_errors=True)
    if beside and os.path.isdir(INK):
        shutil.copytree(INK, stage)
    os.makedirs(stage, exist_ok=True)
    for r in todo + [f[:-4] + ".png" for f in set_files(todo)]:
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


def set_files(todo):
    """The files their sets' dots are in."""
    return sorted({"%s/%s" % (os.path.dirname(r), f) for r, (_, f) in set_marks(sorted(in_sets(todo))).items()})


def list_groups():
    """The long lists, those of one body together: a hero with each of his weapons has nearly the same list again. No group over LIST_MOST before packing (whoever
    reads one of it opens all of it for a moment)."""
    of = collections.defaultdict(list)
    for d in LIST_FOLDERS:
        for f in sorted(glob.glob(os.path.join(ASSETS, d, "*.json"))):
            if os.path.getsize(f) >= LIST_LEAST:
                of[d, re.sub(r"\d+$", "", re.split(r"[-_~]", os.path.basename(f)[:-5])[0])].append(f)
    out = []
    for (d, body), fs in sorted(of.items()):
        now, big = [], 0
        for f in fs:
            n = os.path.getsize(f)
            if now and big + n > LIST_MOST:
                out.append((d, body, len(out), now))
                now, big = [], 0
            now.append(f)
            big += n
        out.append((d, body, len(out), now))
    return out


def list_packed(job):
    """A group of figures' .jsons packed, read back and held against them; the .jsons go only then. One alone: its length, then zstd. Several: <body>~<n>.zst, as one
    alone, and for each a small file: 0, how far in, how long, the name of that file."""
    d, body, k, fs = job
    was = []
    for f in fs:
        with open(f, "rb") as h:
            was.append(h.read())
    whole = b"".join(was)
    os.makedirs(os.path.join(INK, d), exist_ok=True)
    out = os.path.join(INK, d, os.path.basename(fs[0]) + ".zst" if len(fs) == 1 else "%s~%d.json.zst" % (body, k))
    z = zstandard.ZstdCompressor(compression_params=zstandard.ZstdCompressionParameters.from_level(19, window_log=24, enable_ldm=True, write_content_size=True)).compress(whole)
    with open(out + ".new", "wb") as h:
        h.write(struct.pack("<I", len(whole)) + z)
    with open(out + ".new", "rb") as h:
        b = h.read()
    if struct.unpack("<I", b[:4])[0] != len(whole) or zstandard.ZstdDecompressor().decompress(b[4:], max_output_size=len(whole)) != whole:
        os.remove(out + ".new")
        return 0, 0, 0
    os.replace(out + ".new", out)
    at = 0
    for f, w in zip(fs, was):
        if len(fs) > 1:
            with open(os.path.join(INK, d, os.path.basename(f) + ".zst"), "wb") as h:
                h.write(struct.pack("<III", 0, at, len(w)) + os.path.basename(out).encode())
        at += len(w)
        os.remove(f)
    return len(fs), len(whole), len(b)


def lists():
    """THE LONG LISTS (which picture of a sheet is which; ink.gd `words` reads them): an eighth of the room and less. Only those of LIST_LEAST and more, in the
    figures' folders: whoever reads one of them asks ink.gd for it, not FileAccess."""
    with Pool(os.cpu_count()) as pool:
        got = pool.map(list_packed, list_groups(), chunksize=1)
    print("LISTS: %d packed, %.1f MB now %.1f" % (sum(n for n, _, _ in got), sum(a for _, a, _ in got) / 1048576, sum(b for _, _, b in got) / 1048576))


def main():
    args = sys.argv[1:]
    build, only_check = "--build" in args, "--check" in args
    names = [a for a in args if not a.startswith("--")]
    if "--names" in args:
        return only_names()
    if build:
        with open(os.path.join(GODOT, "scripts", "ink.gd"), encoding="utf-8") as f:
            if not re.search(r"^static var PICTURE_LISTS := true", f.read(), re.M):
                print("PICTURES: PICTURE_LISTS is off: nothing packed, the game is built as before")
                return 0
        if not os.environ.get("CI"):
            print("PICTURES: --build takes PNGs away and is for the build machines only (CI is not set): nothing done")
            return 2
    figs = figures()
    if names:
        # (one of a set with all of it)
        names = set(names).union(k.rsplit("/", 1)[1] for of in sets(figs).values() if any(k.rsplit("/", 1)[1] in names for k in of) for k in of)
        figs = {k: v for k, v in figs.items() if k.rsplit("/", 1)[1] in names}
    todo = [r for v in figs.values() for r in v]
    with Pool(os.cpu_count()) as pool:
        none = [] if only_check else make(pool, figs)
        todo = [r for r in todo if r not in none]
        stop_at("check")
        bad = held_against(pool, todo, figs)
        if bad and not only_check:
            # (a pack kept from before and spoilt since: made once more)
            print("PICTURES: %d packs not right, made again" % len(bad))
            for r, _ in bad:
                if os.path.exists(ink_of(r)):
                    os.remove(ink_of(r))
            make(pool, figs)
            bad = held_against(pool, todo, figs)
    for r, why in bad[:40]:
        print("PICTURES: %s: %s" % (r, why))
    print("PICTURES CHECKED: %d right, %d wrong, %d left as they are" % (len(todo) - len(bad), len(bad), len(none)))
    if bad:
        return 1
    if only_check:
        return 0
    if not names:
        # (a pack whose sheet is gone)
        keep = {os.path.abspath(ink_of(r)) for r in todo} | {os.path.abspath(os.path.join(MADE, f)) for f in set_files(todo)}
        for f in glob.glob(os.path.join(MADE, "**", "*.ink"), recursive=True):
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
        lists()
    return 0


if __name__ == "__main__":
    sys.exit(main())
