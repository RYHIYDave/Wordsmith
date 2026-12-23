#!/usr/bin/env python3
"""WHAT THE PHONE DOWNLOADS, THING BY THING (docs/audit/2026-12-23/memory/DOWNLOAD.md): every file the export takes, at the size it has
in the app (a picture or a sound: what Godot's import made of it), by folder and by figure or place. Reads only; the import must have run.
  python3 tools/app_weight.py <out dir>      -> <out dir>/files.csv, and the biggest printed"""
import csv, fnmatch, os, re, sys, zlib
from collections import defaultdict
from multiprocessing import Pool
GODOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot"))


def taken():
    with open(os.path.join(GODOT, "export_presets.cfg"), encoding="utf-8") as f:
        no = [x.strip() for x in re.search(r'\nexclude_filter="(.*?)"', f.read()).group(1).split(",")]
    whole = {x for x in no if not re.search(r"[*?\[]", x)}
    pats = [re.compile(fnmatch.translate(x)) for x in no if x not in whole]
    for base, dirs, files in os.walk(GODOT):
        dirs[:] = [d for d in dirs if not d.startswith(".") and not os.path.exists(os.path.join(base, d, ".gdignore"))]
        for n in files:
            p = os.path.join(base, n)
            rel = os.path.relpath(p, GODOT)
            if rel in whole or any(m.match(rel) or m.match(n) for m in pats) or n.endswith((".import", ".uid")):
                continue
            if os.path.exists(p + ".import"):
                with open(p + ".import", encoding="utf-8") as f:
                    d = re.findall(r'"res://([^"]+)"', (re.search(r"dest_files=\[(.*?)\]", f.read()) or [None, ""])[1])
                yield rel, [os.path.join(GODOT, x) for x in d if os.path.exists(os.path.join(GODOT, x))]
            elif n.endswith((".gd", ".tscn", ".tres", ".gdshader", ".json", ".gz", ".ink", ".cfg", ".godot", ".fnt")):
                yield rel, [p]


def weigh(job):
    """[its name, its bytes, its bytes zipped: the stores send the app zipped]"""
    rel, ps = job
    b = b"".join(open(p, "rb").read() for p in ps)
    return rel, len(b), min(len(b), len(zlib.compress(b, 6)))


def thing(rel):
    q = rel.split("/")
    if q[0] != "assets":
        return "the code"
    if len(q) < 4 and q[1] in ("monsters", "heroes", "looks"):
        s = re.sub(r"\.(png|webp|json|json\.gz)$", "", q[-1])
        if q[1] == "looks":
            m = re.match(r"(floor\d+|town|city|[a-z]+)", s)
            return "looks/" + m.group(1)
        s = re.sub(r"(-\d+)+$", "", s)
        return q[1] + "/" + (s.split("-")[0] if q[1] == "heroes" else s)
    return "/".join(q[1:2])


if __name__ == "__main__":
    out = sys.argv[1]
    with Pool(max(1, os.cpu_count() - 1)) as pool:
        rows = sorted(pool.imap_unordered(weigh, taken(), chunksize=32), key=lambda r: -r[2])
    with open(os.path.join(out, "files.csv"), "w", newline="") as f:
        csv.writer(f).writerows([[r, b, z, thing(r)] for r, b, z in rows])
    for name, key in [("FOLDERS", lambda r: r.split("/")[1] if r.startswith("assets/") and r.count("/") > 1 else "the code and loose files"), ("THINGS", thing)]:
        by, zipped, n = defaultdict(int), defaultdict(int), defaultdict(int)
        for r, b, z in rows:
            by[key(r)] += b
            zipped[key(r)] += z
            n[key(r)] += 1
        print("%s: %.1f MB, zipped %.1f, in %d files" % (name, sum(by.values()) / 1e6, sum(zipped.values()) / 1e6, len(rows)))
        for k in sorted(by, key=lambda k: -zipped[k])[:34]:
            print("  %-34s %7.1f MB  zipped %7.1f  %5d files" % (k, by[k] / 1e6, zipped[k] / 1e6, n[k]))
