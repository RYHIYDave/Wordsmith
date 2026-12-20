"""The second round's table: python3 smoke_table.py <tsv>... (rows of check_smoke_fair.gd --measure=1).
Each case: the mean of its runs and the spread (lowest to highest). Harm as a share of the floor's no-word fights' mean (100)."""
import csv, sys
from collections import defaultdict

rows = []
for p in sys.argv[1:]:
    with open(p) as fh:
        rows += [r for r in csv.DictReader(fh, delimiter="\t")]

nothing = defaultdict(list)
for r in rows:
    if r["word"] == "nothing":
        nothing[r["floor"]].append(float(r["harm"]))
base = {f: sum(v) / len(v) for f, v in nothing.items()}

cases = defaultdict(list)
for r in rows:
    key = (int(r["floor"]), r["word"], r["switch"] if r["word"] != "nothing" else "-")
    cases[key].append(r)

def ms(vals, fmt="%.0f"):
    m = sum(vals) / len(vals)
    lo, hi = min(vals), max(vals)
    return (fmt % m) + (" (" + fmt % lo + "-" + fmt % hi + ")" if len(vals) > 1 else "")

def clr(rs):
    v = [r["cleared_s"] for r in rs]
    n = [float(x) for x in v if x != ">45"]
    out = ms(n, "%.1f") if n else ""
    k = sum(1 for x in v if x == ">45")
    return (out + (" + " if out else "") + ("%d not in 45 s" % k)) if k else out

order = {"-": 0, "off": 1, "fair": 2}
print("| Floor | Word | Column | Runs | Untargetable % | Longest unbroken s | Harm (no word = 100) | Cleared s |")
print("|---|---|---|---|---|---|---|---|")
for key in sorted(cases, key=lambda k: (k[0], ["nothing", "front", "behind_self"].index(k[1]), order.get(k[2], 3), k[2])):
    rs = cases[key]
    f = str(key[0])
    hp = [100.0 * float(r["harm"]) / max(1.0, base.get(f, 1.0)) for r in rs]
    col = {"-": "no word", "off": "today's Smoking", "fair": "SMOKE_FAIR alone"}.get(key[2], key[2].replace("fair+look", "fair + breather "))
    word = {"nothing": "-", "front": "in front", "behind_self": "behind, at her feet"}[key[1]]
    stuck = sum(1 for r in rs if "STUCK" in r["pack"])
    shut = sum(int(r.get("gear_screen_shut") or 0) for r in rs)
    print("| %s | %s | %s | %d%s | %s | %s | %s | %s |" % (
        f, word, col, len(rs), (" (%d stuck)" % stuck if stuck else "") + (" (screen shut %dx)" % shut if shut else ""),
        ms([float(r["untargetable_pct"]) for r in rs]), ms([float(r["longest_s"]) for r in rs], "%.1f"), ms(hp), clr(rs)))
print()
print("No-word harm per floor (mean of its runs):", {f: round(v) for f, v in sorted(base.items(), key=lambda x: int(x[0]))})
