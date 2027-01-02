#!/usr/bin/env python3
"""The table of tools/hands.sh: tools/hands.py <dir> [...]: a boss, a level, a hand: won of how many; the flasks, how long, the share his blows took of a whole hero in all."""
import collections, glob, json, os, re, sys
for d in sys.argv[1:]:
    G = collections.defaultdict(list)
    for p in sorted(glob.glob(d + "/*.txt")):
        c, n, _, _ = os.path.basename(p)[:-4].rsplit("_", 3); t = open(p, errors="replace").read()
        for x in re.findall(r"^(?:RKDEADLY|AMDEADLY|PFDEADLY) (\{.*\})$", t, re.M): r = json.loads(x); G[(int(n), c, r["hand"])].append(r)
        if "done" not in t[-3000:]: print("NOT ENDED", os.path.basename(p))
    print("=====", d)
    for k in sorted(G):
        q = G[k]; w = [r for r in q if r["won"] and not r["falls"]]
        print("%2d %-9s %-8s won %2d of %2d | %s" % (*k, len(w), len(q), "  ".join("%s %s%d s, %d fl, %.1f%s" % (r["cls"][:4], "" if r["won"] and not r["falls"] else "FELL ", r["t"], r["flasks"], sum(b[1] for b in r["blows"]), "" if r["won"] else " left %.0f%%" % (100 * r.get("left", 0))) for r in q)))
