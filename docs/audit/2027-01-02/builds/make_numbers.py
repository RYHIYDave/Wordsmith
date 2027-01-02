#!/usr/bin/env python3
"""numbers.json from the fights' own lines: make_numbers.py <dir of tools/builds.sh> <dump.json> <dir of tools/builds_vary.sh> [<another>...]
heroes: the 48 builds (tools/builds_sum.py), and of each hero: `verdict`, `plays` (does this build play differently from every stronger one that does), `like` (the stronger build it plays the same as), `power` (its harm
against all 48's, levels 20 and 50, every meeting weighing the same). talents, words, uniques: what each is worth on its own at hero level 50 (1.00: nothing; 1.30: 30% more harm)."""
import json, sys, os, glob, math, collections, statistics as st
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D + "/../../../../tools")
import builds_sum as S
LV, VS = (10, 20, 50), ("one", "crowd", "boss")
g = lambda q: math.exp(sum(math.log(max(.01, x)) for x in q) / len(q))
import subprocess, tempfile
t = tempfile.mktemp(); subprocess.run([sys.executable, D + "/../../../../tools/builds_sum.py", sys.argv[1], t], check=True, stdout=subprocess.DEVNULL); H = json.load(open(t)); os.remove(t)
mid = {(l, v): g([b["levels"][str(l)][v]["harm"] for h in H.values() for b in h["builds"]]) for l in LV for v in VS}
for c, h in H.items():
    B = h["builds"]; A = h["apart"]; near = lambda i, j: A[f"{min(i, j)}-{max(i, j)}"]
    for b in B: b["power"] = round(g([b["levels"][str(l)][v]["harm"] / mid[l, v] for l in (20, 50) for v in VS]), 2)
    o = sorted(range(4), key=lambda i: -B[i]["power"]); own = []; h["plays"] = [False] * 4; h["like"] = [None] * 4
    for i in o:
        twin = [j for j in own if near(i, j) < 1]
        if twin: h["like"][i] = min(twin, key=lambda j: near(i, j))
        else: own.append(i); h["plays"][i] = True
    # it matters if it plays its own way and either comes to half the harm of the strongest, or is the best of the four at two or more of the six meetings
    best = [sum(B[i]["levels"][str(l)][v]["harm"] == max(b["levels"][str(l)][v]["harm"] for b in B) for l in (20, 50) for v in VS) for i in range(4)]
    h["matter"] = [i for i in own if B[i]["power"] >= B[o[0]]["power"] / 2 or best[i] >= 2]
    h["best_at"] = best; n = len(h["matter"]); h["verdict"] = "REAL CHOICES" if n >= 3 else "TWO THAT MATTER" if n == 2 else "ONE WAY ONLY"
dump = json.load(open(sys.argv[2])); R = collections.defaultdict(list)
for d in sys.argv[3:]:
    for f in glob.glob(d + "/*.txt"):
        what = os.path.basename(f).split("_")[0]
        for l in open(f, errors="replace"):
            if l.startswith("BUILD {"):
                r = json.loads(l[6:])
                if r["hps"] > 0: R[what, r["cls"], r["build"], r["vs"], r["seed"], r["name"]].append(r)
m = lambda q, f: sum(map(f, q)) / len(q); net = lambda r: r["took"] - r["healed"]; ctl = lambda r: r["held"] + .5 * r["slowed"]
cells = collections.defaultdict(dict)
for k, q in R.items(): cells[k[:5]][k[5]] = (m(q, lambda r: r["hps"]), m(q, net), m(q, ctl))
out = collections.defaultdict(lambda: collections.defaultdict(list)); noise = []
for (what, c, b, v, s), q in cells.items():
    # a talent is taken away, and most change little: the middle of all the tries is the build itself, steadier than the one or two fights of the build whole. A word is put on a bare hero: there, what is bare.
    zero = [st.median(x[i] for x in q.values()) for i in range(3)] if what in ("talents", "uniques") else list(q["="])
    for n, x in q.items():
        if n == "=": noise.append((what, abs(math.log(x[0] / zero[0])))); continue
        sign = -1 if what == "talents" else 1
        out[what][(c, n[1:])].append(((x[0] / zero[0]) ** sign, sign * (x[1] - zero[1]), sign * (x[2] - zero[2])))
def table(what, name):
    t = []
    for (c, n), q in out[what].items(): t.append({"hero": c, "id": n, "name": name(c, n), "harm": round(g([x[0] for x in q]), 2), "took": round(m(q, lambda x: x[1]), 2), "held": round(m(q, lambda x: x[2]), 2), "tries": len(q)})
    return sorted(t, key=lambda e: -e["harm"])
talent = {(c, t["id"]): t["name"] for c in dump["trees"] for t in dump["trees"][c]}
N = {"heroes": H, "talents": table("talents", lambda c, n: talent[c, n]), "words_front": table("front", lambda c, n: dump["words"][n]["d"]["name"]), "words_behind": table("behind", lambda c, n: dump["words"][n]["d"]["name"]),
     "uniques": table("uniques", lambda c, n: dump["uniques"][n.split(":")[-1]]["name"]), "chance": {w: round(math.exp(st.median(x for k, x in noise if k == w)), 2) for w in {k for k, _ in noise}}}
json.dump(N, open(D + "/numbers.json", "w"), indent=0)
for c, h in H.items(): print(c, h["verdict"], [(b["name"], b["power"], "own" if h["plays"][i] else "like " + H[c]["builds"][h["like"][i]]["name"], h["best_at"][i]) for i, b in enumerate(h["builds"])])
print(N["chance"])
