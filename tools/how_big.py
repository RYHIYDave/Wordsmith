#!/usr/bin/env python3
"""HOW LARGE THE GAME IS, from an exported .pck: the Windows pack as it is, and what Google's data pack holds of it (each file deflated where that helps,
as the bundle does it; Friday 25 December reckoned so came to 998 MB and really was 1,002).
  godot --headless --path godot --export-pack "Windows Desktop" /tmp/w.pck && python3 tools/how_big.py /tmp/w.pck [--ink=0.82] [--by]
  --ink=K  the figures' sheets were packed quickly (INK_LEVEL=5): their size at the release's own level is K of that
  --by     what weighs most, by folder and figure"""
import collections, json, os, re, struct, sys, zlib
from multiprocessing import Pool

def files(p):
    f = open(p, "rb")
    magic, ver, a, b, c, flags, base = struct.unpack("<4sIIIIIQ", f.read(32))
    assert magic == b"GDPC"
    if ver >= 3:
        f.seek(struct.unpack("<Q", f.read(8))[0])
    else:
        f.read(64)
    out = []
    for _ in range(struct.unpack("<I", f.read(4))[0]):
        n = struct.unpack("<I", f.read(4))[0]
        name = f.read(n).rstrip(b"\0").decode()
        off, size = struct.unpack("<QQ", f.read(16))
        f.read(20)
        out.append((name.replace("res://", ""), off + (base if flags & 2 or ver >= 3 else 0), size))
    return out

def deflated(j):
    p, off, size = j
    with open(p, "rb") as f:
        f.seek(off)
        return min(size, len(zlib.compress(f.read(size), 6)))

if __name__ == "__main__":
    pck = sys.argv[1]
    k = next((float(a[6:]) for a in sys.argv if a.startswith("--ink=")), 1.0)
    F = files(pck)
    ink = lambda n: k if n.endswith(".ink") and "~" not in n else 1.0  # (a set of weapons was packed as a release is)
    still = (".ink", ".zst", ".webp", ".ogg", ".oggvorbisstr", ".mp3", ".mp3str", ".solid", ".gz", ".ogv")
    ask = [(pck, o, s) for n, o, s in F if not n.endswith(still)]
    with Pool() as pool:
        got = iter(pool.map(deflated, ask, chunksize=32))
    A = {n: (s if n.endswith(still) else next(got)) * ink(n) for n, o, s in F}
    W = {n: s * ink(n) for n, o, s in F}
    print("%d files. Windows %.0f MB (limit 2,000), Google's data pack %.0f MB (limit 1,500)" % (len(F), (sum(W.values()) + os.path.getsize(pck) - sum(s for _, _, s in F)) / 1e6, sum(A.values()) / 1e6))
    if "--by" in sys.argv:
        kind, by = collections.Counter(), collections.Counter()
        for n, v in A.items():
            kind[n.rsplit(".", 1)[-1]] += v / 1e6
            d, b = os.path.split(n.replace("assets/ink/", "assets/").replace("assets/", ""))
            g = re.sub(r"\.\w+(-[0-9a-f]{32}\.\w+)?$", "", b)
            g = re.split(r"[-]", re.sub(r"([-_]\d+)+$", "", g))[0]
            by[(d.split("/")[0] if d else "") + "/" + g if d in ("monsters", "heroes", "brawler_anew", "heroes_anew", ".godot/imported") else d.split("/")[0]] += v / 1e6
        print("by kind:", ", ".join("%s %.0f" % q for q in kind.most_common(12)))
        for n, v in by.most_common(70):
            print("%7.1f %s" % (v, n))
