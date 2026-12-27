#!/usr/bin/env python3
"""The real heroes of tools/real_hero.sh: tools/real_hero.py <dir> [--write]. The table at each level's door; --write: godot/checks/real_heroes_check.json, for each hero and level
the middle one of the runs (by life and barrier together)."""
import glob, json, os, re, sys
D = sys.argv[1]; R = []
for p in glob.glob(D + "/run_*.txt"):
    R += [json.loads(x) for x in re.findall(r"^REALHERO (\{.*\})$", open(p, errors="replace").read(), re.M)]
R.sort(key=lambda r: (r["cls"], r["door"], r["seed"]))
print("%-12s %4s %4s | %5s %5s %7s | %6s %4s %5s | %5s %5s" % ("hero", "door", "seed", "level", "life", "barrier", "armour", "cut", "dodge", "dps", "gold"))
for r in R: print("%-12s %4d %4d | %5d %5d %7d | %6d %4.2f %5d | %5d %5d" % (r["cls"], r["door"], r["seed"], r["level"], r["life"], r["barrier"], r["armour"], r["cut"], r["dodge"], r["dps"], r["gold"]))
print("\nTHE MEAN AT EACH DOOR: whole (life and barrier), what armour takes, level, dps")
for n in sorted({r["door"] for r in R}):
    q = [r for r in R if r["door"] == n]; m = lambda f: sum(map(f, q)) / len(q)
    print("%2d: whole %4.0f (%d to %d), cut %.2f, level %.1f, dps %.0f, of %d" % (n, m(lambda r: r["life"] + r["barrier"]), min(r["life"] + r["barrier"] for r in q), max(r["life"] + r["barrier"] for r in q), m(lambda r: r["cut"]), m(lambda r: r["level"]), m(lambda r: r["dps"]), len(q)))
if "--write" in sys.argv:
    out = {}
    for c in sorted({r["cls"] for r in R}):
        for n in sorted({r["door"] for r in R if r["cls"] == c}):
            q = sorted([r for r in R if r["cls"] == c and r["door"] == n], key=lambda r: r["life"] + r["barrier"]); r = q[len(q) // 2]
            h = json.load(open("%s/hero_%s_%d_%d.json" % (D, c, r["seed"], n)))
            keep = ["cls", "mode", "level", "xp", "points", "attrs", "gear", "words", "front", "behind", "talents", "picks", "trees", "gold", "depth", "cleared", "way", "b5Mended", "ownWord"]
            out.setdefault(c, {})[str(n)] = {k: h[k] for k in keep if k in h}
    json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../godot/checks/real_heroes_check.json"), "w"), separators=(",", ":"))
    print("written:", {c: list(v) for c, v in out.items()})
