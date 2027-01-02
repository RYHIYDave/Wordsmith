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
The file: "WSK3", width, height, bytes a dot, colours (four bytes each, the least first; none: `numbered`), the PNG's md5, the list's md5, the colours
(RGBA), the dots (zstd). A sheet kept `whole`: four bytes a dot, no colours, then a WebP.

ONE BODY, SEVEN WEAPONS (`sets`): a hero with each of his weapons is a figure of its own, and nearly the same body over again. Such figures' lists
are laid out so that a colour they share has the same place in each, and the sheets of the same name (warrior-axe-2, warrior-gyre-2 ...) are packed in one
go, in a file of their own (`~`): there each says only how it differs from the one before it. A third to three quarters of their size, the same dots. The
sheet's own .ink has 256 added to its bytes a dot, its list, and then where its dots are: the set's mark (16), how far in (8), of how much (8), the file.

THE HEROES DRAWN NEW, WITH EACH OF THEIR WEAPONS (`laid`: the sets of assets/first): there a sheet is taken in in the middle of a fight, alone, and no file may hold what it does not need. The set's first
figure is packed by itself; every other weapon's sheet says only how it is made out of that one's: which of its pictures go where, and then the patches in which a dot is another. Its .ink has 512 added to its
bytes a dot, its list, the set's mark (16), how long what follows is unpacked (4), and, zstd: six numbers of four bytes: how many sheets it is made from, the length of their names, how many pictures, how
many patches, the width and height of the patches' own picture; the pictures, seven rows of numbers of four bytes: which sheet, x, y, w, h there, x, y here; the names, one a line, filled up to four; the
patches, two bytes each: so many cells of 8 by 8 on from the end of the last, so many cells broad (255, 0: on by 255); and their picture, a byte a dot, one patch beside the other, 1024 broad: 0 the dot
stays, else its place, a clear one the last place of the list (two bytes a dot where the list is full: its place and
255, or 0 and 0). ink.gd Loader `_laid` puts it together; no dot is another for it, --check holds each against its PNG."""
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
# THE HEROES FIRST (tools/first/bake.ts, godot/scripts/first/first.gd), a folder a hero: their sheets are painted one byte a dot, each dot a number in the .json's `inks`. They are packed by their COLOURS, as any
# other sheet, so that a hero's weapons lie together in sets; first.gd reads from a pack's head which number is which colour.
FIRST = sorted("first/" + os.path.basename(d) for d in glob.glob(os.path.join(ASSETS, "first", "*")) if os.path.isdir(d))
FOLDERS += FIRST
LIST_FOLDERS += FIRST
LIST_LEAST = 200000
LIST_MOST = 12 << 20
LEVEL = int(os.environ.get("INK_LEVEL", "19"))
HEAD = struct.Struct("<4sIIII16s16s")
# (the file's format, which ink.gd knows it by: another mark for any change to what a pack holds)
MARK = b"WSK3"


# (names in the lists that are no file: said by --names)
MISSING = []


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
            if ("inks" in j and d not in FIRST) or os.path.basename(f) in OWN_SHADER:
                # (the Demon painted anew: his pictures are places in a list of his own already, demon_inks.gd)
                continue
            if not isinstance(j, dict) or "frames" not in j or not isinstance(j.get("sheets"), list):
                continue
            names = ["%s/%s" % (d, n) for n in list(j["sheets"]) + [p["sheet"] for p in j.get("packs", [])] if n.endswith(".png")]
            names = [n for n in dict.fromkeys(names) if n not in seen and a_file(n, "%s/%s" % (d, os.path.basename(f)))]
            seen.update(names)
            if names:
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
            return rel, "" if i.format == "PNG" and i.width > 0 and i.height > 0 else "no PNG: %s" % i.format
    except (OSError, ValueError, SyntaxError) as e:
        return rel, "cannot be read: %s" % e


def only_names():
    """What --names says."""
    figs = figures()
    todo = [r for v in figs.values() for r in v]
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
    for d in sorted({os.path.dirname(k) for k in figs}):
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


# --- laid out of the plain one's
GRID, WIDE = 8, 1024


def laid(name):
    return name.startswith("first/")


def figure_of(k):
    with open(os.path.join(ASSETS, k + ".json"), encoding="utf-8") as h:
        return json.load(h)


def same_moments(a, b):
    """{a picture of `b`: the one of `a` at the same moment of the same list, seen from the same side}"""
    out = {}
    for n, L in b["lists"].items():
        K = a["lists"].get(n)
        if K is None or K["n"] != L["n"]:
            continue
        for what in ("at", "over"):
            for p, q in zip(K.get(what) or [], L.get(what) or []):
                for i, j in zip(p, q):
                    if i >= 0 and j >= 0:
                        out.setdefault(j, i)
    return out


def places(rel, own):
    a = dots(os.path.join(ASSETS, rel))
    cols = np.array(sorted(own), "<u4")
    return np.array([own[int(c)] for c in cols], "u1")[np.searchsorted(cols, a.ravel())].reshape(a.shape)


def listed_of(own):
    out = np.zeros(max(own.values()) + 1, "<u4")
    for c, n in own.items():
        out[n] = c
    return out.tobytes()


def write_ink(rel, shape, each, listed, body):
    dst = ink_of(rel)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    with open(dst + ".part", "wb") as f:
        f.write(HEAD.pack(MARK, shape[1], shape[0], each, len(listed) // 4, md5(os.path.join(ASSETS, rel)), hashlib.md5(listed).digest()) + listed + body)
    os.replace(dst + ".part", dst)
    return os.path.getsize(dst)


def pack_laid(job):
    """All the sheets of one weapon out of the plain one's."""
    mark, plain, k, rels, own_p, own = job
    was = now = 0
    if plain == k:
        for r in rels:
            a = places(r, own)
            was += os.path.getsize(os.path.join(ASSETS, r))
            now += write_ink(r, a.shape, 1, listed_of(own), zstandard.ZstdCompressor(level=LEVEL).compress(a.tobytes()))
        return k, was, now, len(rels)
    A, B = figure_of(plain), figure_of(k)
    F, G, of = A["frames"], B["frames"], same_moments(A, B)
    d = os.path.dirname(plain)
    had = {}
    on = collections.defaultdict(list)
    for m in range(len(G) // 7):
        on[G[m * 7]].append(m)
    for s, name in enumerate(B["sheets"]):
        r = "%s/%s" % (d, name)
        Q = places(r, own)
        P = np.zeros(Q.shape, "u1")
        sheets, ops = [], []
        for m in on[s]:
            if m not in of:
                continue
            ps, px, py, pw, ph, pax, pay = F[of[m] * 7:of[m] * 7 + 7]
            _, x, y, w, h, ax, ay = G[m * 7:m * 7 + 7]
            # (foot on foot, and no more of it than the room of this one's own)
            x0, y0 = max(0, ax - pax), max(0, ay - pay)
            x1, y1 = min(w, ax - pax + pw), min(h, ay - pay + ph)
            if x1 <= x0 or y1 <= y0:
                continue
            if A["sheets"][ps] not in sheets:
                sheets.append(A["sheets"][ps])
            if ps not in had:
                had[ps] = places("%s/%s" % (d, A["sheets"][ps]), own_p)
            sx, sy = px + x0 - ax + pax, py + y0 - ay + pay
            P[y + y0:y + y1, x + x0:x + x1] = had[ps][sy:sy + y1 - y0, sx:sx + x1 - x0]
            ops.append([sheets.index(A["sheets"][ps]), sx, sy, x1 - x0, y1 - y0, x + x0, y + y0])
        h, w = Q.shape
        D = np.zeros(((h + GRID - 1) // GRID, (w + GRID - 1) // GRID), bool)
        yy, xx = np.nonzero(P != Q)
        D[yy // GRID, xx // GRID] = True
        gw, flat = D.shape[1], D.ravel()
        # (a clear dot of its own is told by a place nothing else has, the last of its list)
        hole = max(own.values()) + 1
        assert w % GRID == 0 and w <= 2048, r
        V = np.where(P != Q, np.where(Q == 0, min(hole, 255), Q), 0).astype("u1")
        if hole > 255:
            # (his list is full: two bytes a dot, its place and 255, or 0 and 0)
            V = np.stack([np.where(P != Q, Q, 0), np.where(P != Q, 255, 0)], 2).astype("u1")
        pairs, last, rx, rows, line = [], 0, 0, [], np.zeros((GRID, WIDE) + V.shape[2:], "u1")
        for gy in range(D.shape[0]):
            e = np.flatnonzero(np.diff(np.concatenate(([0], D[gy].astype("i1"), [0]))))
            for a, b in zip(e[::2].tolist(), e[1::2].tolist()):
                while a < b:
                    n = min(b - a, WIDE // GRID)
                    gap, last = gy * gw + a - last, gy * gw + a + n
                    while gap > 254:
                        pairs.append((255, 0))
                        gap -= 255
                    pairs.append((gap, n))
                    if rx + n * GRID > WIDE:
                        rows.append(line)
                        rx, line = 0, np.zeros((GRID, WIDE) + V.shape[2:], "u1")
                    q = V[gy * GRID:gy * GRID + GRID, a * GRID:(a + n) * GRID]
                    line[:q.shape[0], rx:rx + n * GRID] = q
                    rx, a = rx + n * GRID, a + n
        T = np.concatenate(rows + [line])
        names = "\n".join(sheets).encode()
        names += b" " * (-len(names) % 4)
        raw = np.array([len(sheets), len(names), len(ops), len(pairs), WIDE, T.shape[0]], "<i4").tobytes() + np.array(ops, "<i4").reshape(-1, 7).T.tobytes() + names + np.array(pairs, "u1").tobytes() + T.tobytes()
        was += os.path.getsize(os.path.join(ASSETS, r))
        now += write_ink(r, Q.shape, 513, listed_of(own) + (b"\0\0\0\0" if hole < 256 else b""), mark + struct.pack("<I", len(raw)) + zstandard.ZstdCompressor(level=LEVEL).compress(raw))
    return k, was, now, len(rels)


def check_laid(job):
    """A weapon's sheets put together as ink.gd does and held against their PNGs."""
    rels, had, out = job, {}, []
    for rel in rels:
        src = os.path.join(ASSETS, rel)
        with open(ink_of(rel), "rb") as f:
            b = f.read()
        mark, w, h, _, n, sig, key = HEAD.unpack(b[:HEAD.size])
        end = HEAD.size + 4 * n
        cols = np.frombuffer(b, "<u4", n, HEAD.size)
        if sig != md5(src) or mark != MARK or hashlib.md5(b[HEAD.size:end]).digest() != key:
            out.append((rel, "its head is not right"))
            continue
        try:
            raw = zstandard.ZstdDecompressor().decompress(b[end + 20:])
            ns, nn, no, np_, tw, th = np.frombuffer(raw, "<i4", 6).tolist()
            ops = np.frombuffer(raw, "<i4", no * 7, 24).reshape(7, -1).T
            at = 24 + no * 28
            names = raw[at:at + nn].decode().rstrip().split("\n")
            pairs = np.frombuffer(raw, "u1", np_ * 2, at + nn).reshape(-1, 2).tolist()
            T = np.frombuffer(raw, "u1", -1, at + nn + np_ * 2).reshape(th, tw, -1)
            T = [T[..., 0], T[..., -1] > 0]
            A = np.zeros((h, w), "u1")
            for s, sx, sy, sw, sh, x, y in ops:
                if names[s] not in had:
                    with open(ink_of("%s/%s" % (os.path.dirname(rel), names[s])), "rb") as f:
                        p = f.read()
                    _, pw, ph, each, pn, _, _ = HEAD.unpack(p[:HEAD.size])
                    had[names[s]] = np.frombuffer(zstandard.ZstdDecompressor().decompress(p[HEAD.size + 4 * pn:]), "u1").reshape(ph, pw) if each == 1 else None
                A[y:y + sh, x:x + sw] = had[names[s]][sy:sy + sh, sx:sx + sw]
            c = tx = ty = 0
            for gap, n in pairs:
                c += gap
                if n == 0:
                    continue
                if tx + n * GRID > tw:
                    tx, ty = 0, ty + GRID
                x, y = c % (w // GRID) * GRID, c // (w // GRID) * GRID
                to = A[y:y + GRID, x:x + n * GRID]
                t, m = (q[ty:ty + to.shape[0], tx:tx + n * GRID] for q in T)
                to[:] = np.where(m, t, to)
                tx, c = tx + n * GRID, c + n
            if len(raw) != struct.unpack("<I", b[end + 16:end + 20])[0] or not np.array_equal(cols[A], dots(src)):
                out.append((rel, "NOT THE SAME PICTURE"))
        except (OSError, zstandard.ZstdError, ValueError, IndexError, TypeError) as e:
            out.append((rel, "it cannot be put together: %s" % e))
    return out


def is_laid(rels):
    """Those of them that are laid out of another's."""
    out = []
    for r in rels:
        try:
            with open(ink_of(r), "rb") as f:
                h = f.read(HEAD.size)
        except FileNotFoundError:
            continue
        if len(h) == HEAD.size and h[:4] == MARK and HEAD.unpack(h)[3] == 513:
            out.append(r)
    return out


def laid_mark(r):
    with open(ink_of(r), "rb") as f:
        b = f.read(HEAD.size + 4 * 256 + 16)
    end = HEAD.size + 4 * HEAD.unpack(b[:HEAD.size])[4]
    return b[end:end + 16]


def set_jobs(figs, names):
    """[a set's name, the end of its sheets' names, its sheets] for each"""
    out = []
    for name, of in names.items():
        if laid(name):
            continue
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


def numbered(p):
    """Whether a sheet of FIRST is packed with its dots' own numbers, which the game goes by, and not by their colours: two of them may be one colour now and two with another weapon (the Gladiator, laid out as
    the game keeps its six, tools/first/gladiator_lay.py: his .json has `keys`). Its pack has no colours (0), and the game gives it his list, as it does the PNG: heroes/six_art.gd."""
    d = os.path.relpath(os.path.dirname(os.path.join(ASSETS, p)), ASSETS).replace(os.sep, "/")
    of = os.path.join(ASSETS, d, os.path.basename(p).split("-")[0] + ".json")
    if d not in FIRST:
        return False
    if of not in NUMBERED:
        NUMBERED[of] = False
        if os.path.exists(of):
            with open(of, encoding="utf-8") as f:
                NUMBERED[of] = "keys" in json.load(f)
    return NUMBERED[of]


NUMBERED = {}


def inks_of(p):
    """The colours of a sheet painted one byte a dot (FIRST), by their numbers; None for any other."""
    if numbered(p) or os.path.relpath(os.path.dirname(p), ASSETS).replace(os.sep, "/") not in FIRST:
        return None
    of = re.sub(r"-\d+\.png$", ".json", p)
    if of not in INKS:
        with open(of, encoding="utf-8") as f:
            INKS[of] = np.array([int.from_bytes(bytes.fromhex(c[1:]), "little") for c in json.load(f)["inks"]] + [0] * 256, "<u4")[:256]
    return INKS[of]


INKS = {}


def md5(p):
    own = inks_of(p)
    with open(p, "rb") as f:
        return hashlib.md5(f.read() + (b"" if own is None else own.tobytes())).digest()


# (Godot's import, process/fix_alpha_border: core/io/image.cpp fix_alpha_edges: a dot fainter than 20 takes the colour of the nearest one
# that is not, up to four off; the first found of those as near, row by row)
FAINT = 20
ROUND = sorted(((dy, dx) for dy in range(-4, 5) for dx in range(-4, 5)), key=lambda o: (o[0] ** 2 + o[1] ** 2, o))


def dots(p):
    """The dots as the game has them once imported, a colour to four bytes; every wholly clear dot the same (nothing of it is ever seen)."""
    if numbered(p):
        return np.asarray(Image.open(p))
    own = inks_of(p)
    if own is not None:
        return own[np.asarray(Image.open(p).convert("L"))]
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
    if whole(rel) or numbered(rel):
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
    places = flat if numbered(rel) else np.repeat(np.searchsorted(cols, flat[at]).astype("<u2" if two else "u1"), np.diff(np.append(at, flat.size)))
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
    if a.shape != (h, w) or p.size != a.size or not np.array_equal((p if numbered(rel) else cols[p]).reshape(h, w), a):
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
        if laid(name):
            mark = hashlib.md5(b"laid 2" + b"".join(r.encode() + have[r][0] for r in rels)).digest()
            own_set.update(dict.fromkeys(of, name))
            rest = [r for k in of[1:] for r in figs[k]]
            if len(is_laid(rest)) == len(rest) and all(laid_mark(r) == mark for r in rest) and all(have[r][1] for r in figs[of[0]]):
                continue
            seen = dict(pool.imap_unordered(colours, rels, chunksize=2))
            own = dict(zip(of, alike([np.unique(np.concatenate([seen[r] for r in figs[k]])) for k in of])))
            for _, a, b, n in pool.imap_unordered(pack_laid, [(mark, of[0], k, figs[k], own[of[0]], own[k]) for k in of]):
                was, now, done = was + a, now + b, done + n
            continue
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
    own = is_laid(todo)
    L = collections.defaultdict(list)
    for r in own:
        L[re.sub(r"-\d+\.png$", "", r)].append(r)
    bad += [q for l in pool.imap_unordered(check_laid, list(L.values())) for q in l]
    there = there | set(own)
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
        names = set(names).union(os.path.basename(k) for of in sets(figs).values() if any(os.path.basename(k) in names for k in of) for k in of)
        figs = {k: v for k, v in figs.items() if os.path.basename(k) in names}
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
        for f in glob.glob(os.path.join(MADE, "**", "*"), recursive=True):
            if os.path.isfile(f) and os.path.abspath(f) not in keep:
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
