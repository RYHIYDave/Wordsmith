#!/usr/bin/env python3
"""A FLOOR LAID NEW ON EACH VISIT: its layings' files packed small (docs/design/floor_each_visit.md part 10; godot/scripts/packed.gd).

For each laying in godot/assets/newfloor/layouts.json but today's (floor1v4_n1, ...), its files (godot/assets/<name>/ and
godot/assets/looks/<name>*):
  - a file the same as one another laying of the floor keeps (today's first, then the layings before it), byte for byte (data) or
    pixel for pixel (pictures: the same size, the same kind, every value), not kept: the laying's `same` in the list names whose
    file is read in its place ({"*/ground.json": "floor1v4"});
  - data (.json) zipped beside where it was (<file>.json.gz), but for the few small files read by code that reads only plain files
    (holds.json, boss.json, gate.json);
  - pictures (.png) stored as lossless WebP beside where they were (<file>.webp, every pixel the same: checked as each is written).
The game reads each as it read the file (packed.gd). Run again, it packs only what is not packed yet.

  python3 tools/new_floor_pack.py [base ...]      (no base: every floor in the list)
"""
import gzip
import io
import json
import os
import sys

from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets")
LIST = os.path.join(ROOT, "newfloor", "layouts.json")
# (read only plain: left as they are but for being the same as another's)
PLAIN = {"holds.json", "boss.json", "gate.json"}


def files_of(nm):
    """The laying's files: {key ("*/layout.json", "looks/*_stair.png"): path}, each as it is kept now (.json.gz, .webp)."""
    out = {}
    d = os.path.join(ROOT, nm)
    if os.path.isdir(d):
        for f in sorted(os.listdir(d)):
            # (a folder of its own, floor 10's walkways/: its files one level down, "*/walkways/w00.png")
            if os.path.isdir(os.path.join(d, f)):
                for g in sorted(os.listdir(os.path.join(d, f))):
                    if os.path.isfile(os.path.join(d, f, g)):
                        out["*/" + f + "/" + g] = os.path.join(d, f, g)
                continue
            out["*/" + f] = os.path.join(d, f)
    looks = os.path.join(ROOT, "looks")
    for f in sorted(os.listdir(looks)):
        if f.startswith(nm + ".") or f.startswith(nm + "_"):
            out["looks/*" + f[len(nm):]] = os.path.join(looks, f)
    res = {}
    for k, p in out.items():
        if k.endswith(".import") or k.endswith(".uid"):
            continue
        if k.endswith(".gz"):
            k = k[:-3]
        elif k.endswith(".webp"):
            k = k[:-5] + ".png"
        res[k] = p
    return res


def data_of(p):
    b = open(p, "rb").read()
    return gzip.decompress(b) if p.endswith(".gz") else b


def pixels_of(p):
    im = Image.open(p)
    im.load()
    # (a WebP with no see-through pixel is read without alpha: as the game reads it, opaque)
    if im.mode != "RGBA":
        im = im.convert("RGBA")
    return im.size, im.tobytes()


def same_as(p, q):
    if p.endswith((".png", ".webp")) and q.endswith((".png", ".webp")):
        return pixels_of(p) == pixels_of(q)
    if p.endswith((".png", ".webp")) or q.endswith((".png", ".webp")):
        return False
    return data_of(p) == data_of(q)


def drop(p):
    os.remove(p)
    for x in (p + ".import", p + ".uid"):
        if os.path.exists(x):
            os.remove(x)


def pack_one(nm, owners, same):
    """Pack laying `nm`; `owners`: [(name, its files)] whose kept files it may read instead. Returns (bytes before, after)."""
    before = after = 0
    for key, p in files_of(nm).items():
        size = os.path.getsize(p)
        before += size
        if key in same:
            continue
        twin = None
        for on, of in owners:
            q = of.get(key)
            if q is not None and os.path.exists(q) and key not in owner_same(on) and same_as(p, q):
                twin = on
                break
        if twin is not None:
            drop(p)
            same[key] = twin
            continue
        name = os.path.basename(key)
        if p.endswith(".json") and name not in PLAIN:
            raw = open(p, "rb").read()
            with open(p + ".gz", "wb") as f:
                f.write(gzip.compress(raw, 9, mtime=0))
            assert data_of(p + ".gz") == raw
            drop(p)
            after += os.path.getsize(p + ".gz")
        elif p.endswith(".png"):
            im = Image.open(p)
            im.load()
            w = p[:-4] + ".webp"
            b = io.BytesIO()
            im.save(b, "WEBP", lossless=True, quality=100, method=4, exact=True)
            with open(w, "wb") as f:
                f.write(b.getvalue())
            if pixels_of(w) != pixels_of(p):
                os.remove(w)
                raise SystemExit("!! %s: its WebP is not the same, pixel for pixel" % p)
            drop(p)
            after += os.path.getsize(w)
        else:
            after += size
    return before, after


_SAME = {}


def owner_same(nm):
    return _SAME.get(nm, {})


def main():
    L = json.load(open(LIST))
    bases = sys.argv[1:] or list(L.keys())
    total_b = total_a = 0
    for base in bases:
        ls = L[base]["layings"]
        owners = [(base, files_of(base))]
        for e in ls:
            _SAME[e["name"]] = e.get("same", {})
        for e in ls:
            nm = e["name"]
            if nm == base:
                continue
            same = dict(e.get("same", {}))
            b, a = pack_one(nm, owners, same)
            if same:
                e["same"] = dict(sorted(same.items()))
            _SAME[nm] = e.get("same", {})
            owners.append((nm, files_of(nm)))
            total_b += b
            total_a += a
            print("%s: %.2f MB -> %.2f MB%s" % (nm, b / 1e6, a / 1e6, "" if not same else " (%d the same as another's)" % len(same)))
    open(LIST, "w").write(json.dumps(L, indent=1, ensure_ascii=False) + "\n")
    print("packed: %.2f MB -> %.2f MB" % (total_b / 1e6, total_a / 1e6))


if __name__ == "__main__":
    main()
