#!/usr/bin/env python3
"""WHAT IS SHIPPED THAT NOBODY ASKS FOR: tools/unasked_files.py [<list of shipped files, json: [[path, bytes], ...]>] [least MB to be told, 0.3]
Every shipped file under godot/assets reduced to the names it could be asked for by (its name, that name without its numbers, its folder's file that lists
it), and each of those looked for as a whole word in the scripts, the scenes and the other data files. What is told here is a question, not an answer: a name put
together as the game runs is not found by reading. Look at who loads it before it goes out of the export lists."""
import json, os, re, sys, collections
ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "godot")
least = float(sys.argv[2]) if len(sys.argv) > 2 else 0.3
if len(sys.argv) > 1:
    files = [(p, s) for p, s in json.load(open(sys.argv[1])) if p.startswith("assets/")]
else:
    files = [(os.path.relpath(os.path.join(d, f), ROOT), os.path.getsize(os.path.join(d, f))) for d, _, fs in os.walk(ROOT + "/assets") for f in fs]
files = [(p.replace("assets/ink/", "assets/").replace(".ink", ".png") if p.endswith(".ink") else p, s) for p, s in files if not p.endswith((".import", ".uid"))]
WORD = re.compile(r"[A-Za-z][A-Za-z0-9]*(?:[_\-][A-Za-z0-9]+)*")
code = collections.defaultdict(set)     # word -> which files say it
def read(p, who):
    try: t = open(p, encoding="utf-8", errors="replace").read()
    except OSError: return
    for w in set(WORD.findall(t)):
        code[w].add(who)
for d, _, fs in os.walk(ROOT + "/scripts"):
    for f in fs:
        if f.endswith(".gd") and not f.startswith(("check_", "film_")): read(os.path.join(d, f), "scripts/" + f)
for d, _, fs in os.walk(ROOT + "/assets"):
    for f in fs:
        if f.endswith(".json"): read(os.path.join(d, f), os.path.relpath(os.path.join(d, f), ROOT))
def stems(p):
    b = os.path.basename(p).rsplit(".", 1)[0]
    out = [b]
    while True:
        c = re.sub(r"[-_](\d+|n\d|ink|inks|pal|lists)$", "", b)
        if c == b: break
        out.append(c); b = c
    return out
groups = collections.defaultdict(lambda: [0, 0, set()])
for p, s in files:
    st = stems(p); base = st[-1]
    own = {x for x in (os.path.dirname(p) + "/" + q + ".json" for q in st)} | {os.path.dirname(p) + "/" + base + "_lists.json"}
    by = set()
    for q in st: by |= code.get(q, set())
    by -= own
    g = groups[os.path.dirname(p)[7:] + "/" + base]
    g[0] += s / 1e6; g[1] += 1; g[2] |= by
none = sorted(((v[0], k, v[1]) for k, v in groups.items() if not v[2]), reverse=True)
print("NOBODY NAMES: %.1f MB in %d groups" % (sum(x[0] for x in none), len(none)))
for mb, k, n in none:
    if mb >= least: print("%7.2f MB %4d  %s" % (mb, n, k))
only = sorted(((v[0], k, v[1], sorted(v[2])) for k, v in groups.items() if v[2] and not any(b.startswith("scripts/") for b in v[2])), reverse=True)
print("NAMED BY DATA ALONE: %.1f MB" % sum(x[0] for x in only))
for mb, k, n, b in only:
    if mb >= max(least, 1.0): print("%7.2f MB %4d  %-40s %s" % (mb, n, k, ", ".join(b)[:90]))
