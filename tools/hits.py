#!/usr/bin/env python3
"""The tables of tools/hits.sh: tools/hits.py <dir> [<dir before>]. Bosses: won of how many, how long a fight is (one lost reckoned on to its end); seconds till one who stands still is dead, blow by blow (mean % of a whole hero, how many); foes by size; crowds."""
import collections, glob, json, re, sys
def read(d):
    o = {"HITBOSS": [], "HITFOE": [], "HITCROWD": []}
    for p in sorted(glob.glob(d + "/*.txt")):
        t = open(p, errors="replace").read()
        if not re.search("^HITS DONE", t, re.M): print("NOT ENDED", p)
        if "SCRIPT ERROR" in t: print("ERR %d" % t.count("SCRIPT ERROR"), p, re.search(r"SCRIPT ERROR.*", t)[0][:150])
        for k in o: o[k] += [json.loads(x) for x in re.findall(r"^%s (\{.*\})$" % k, t, re.M)]
    return o
pc = lambda a: "%.0f" % (100 * sum(a) / len(a)) if a else "-"
for d in sys.argv[1:]:
    o = read(d); print("=====", d)
    if o["HITBOSS"]:
        G = collections.defaultdict(list)
        for r in o["HITBOSS"]: G[(r["n"], r["card"], r["boss"], r["hand"], r["button"])].append(r)
        for k in sorted(G):
            q = G[k]; B = collections.defaultdict(list)
            for r in q:
                for m, l in r["by"].items(): B[m] += l
            if k[3] in ("half", "good", "never"):
                w = [r for r in q if r["end"] == "won"]
                print("%2d %-9s %-10s %-5s won %2d of %2d, %3.0f s | %s" % (*k[:4], len(w), len(q), sum(r["t"] / max(0.1, 1 - (r["left"] if r["end"] != "won" else 0)) for r in q) / len(q), "  ".join("%s %s%.0f s, %d fl, low %.0f%%%s" % (r["cls"][:4], {"won": "", "FELL": "FELL ", "time": "TIME "}[r["end"]], r["t"], r["drunk"], 100 * r["low"], "" if r["end"] == "won" else ", left %.0f%%" % (100 * r["left"])) for r in q)))
                continue
            if k[3] == "away":
                print("%2d %-9s %-10s away | %s | %s" % (*k[:3], "  ".join("%s longest unstruck %.0f of %.0f s, %d blows, %.1f tiles off" % (r["cls"][:5], r["gap"], r["t"], len(r["hits"]), r["far"]) for r in q),
                    "; ".join("%s x%d" % (m, len(l)) for m, l in sorted(B.items(), key=lambda x: -len(x[1])))))
                continue
            print("%2d %-9s %-10s %-5s %-4s | %s | %s" % (*k, " ".join("%s %s%s" % (r["cls"][:4], "%.0f" % r["t"], {"FELL": "", "won": "won", "time": "ALIVE"}[r["end"]]) for r in q),
                "; ".join("%s %s%%(%s-%s) x%d" % (m, pc(l), "%.0f" % (100 * min(l)), "%.0f" % (100 * max(l)), len(l)) for m, l in sorted(B.items(), key=lambda x: -len(x[1])))))
    if o["HITFOE"]:
        G = collections.defaultdict(list)
        for r in o["HITFOE"]: G[(r["n"], {"tiny": 0, "small": 1, "medium": 2, "large": 3}.get(r["size"], 9), r["kind"], r["size"], r["elite"])] += r["blows"]
        for k in sorted(G): print("%2d %-7s %-18s%s %s%% (%s to %s) x%d" % (k[0], k[3], k[2], "L" if k[4] else " ", pc(G[k]), "%.0f" % (100 * min(G[k], default=0)), "%.0f" % (100 * max(G[k], default=0)), len(G[k])))
    for r in o["HITCROWD"]: print("crowd %2d %-9s %-11s %-4s: %s at %.0f s (first blow %.0f), %d about him, %d blows of %.1f%%" % (r["n"], r["card"], r["cls"], r["button"], r["end"], r["t"], r["first"], r["most"], r["blows"], 100 * r["blow"]))
