#!/usr/bin/env python3
"""WHAT FOUR BUILDS OF EACH HERO CAME TO: tools/builds_sum.py <dir of tools/builds.sh> [<numbers.json to write>]. Reads the BUILD lines, sorts the harm by what did it (`kind_of`, from where in the
game's code it was done) and says of every two builds of one hero whether they PLAY differently (`apart`): by what does the harm, how often he taps, where he stands, how much he moves and how long his
foes are held or slowed. How hard they hit has no part in it. Two that are not apart are ONE build."""
import json, glob, math, re, sys, collections, itertools
ALLY = re.compile(r"companions:|_step_spirits|_step_risen|uniques:_ally|_call_bird|_dead_strike|_step_arm")
HELD = re.compile(r"demon:_rip|assassin:_pays|tinkerer_roller|_tesla_coil|_charged_shot|tinkerer:_shrapnel|_step_golem")
CLOUD = re.compile(r"wakes:|:_dots|_shock_beat|untold")
ORDER = ["warrior", "brawler", "ranger", "tinkerer", "mage", "demon", "cannoneer", "gladiator", "assassin", "spellslinger", "necromancer", "cleric"]
KINDS = ["tap", "hold", "swipe", "burns", "allies", "else"]
def kind_of(key):
    sk, dot, fr = key.split("|", 2)
    if ALLY.search(fr): return "allies"
    if HELD.search(fr): return "hold"
    if dot or CLOUD.search(fr): return "burns"
    return {"0": "tap", "1": "hold", "2": "swipe"}.get(sk, "else")
def read(d):
    out = []
    for f in sorted(glob.glob(d + "/*.txt")):
        for l in open(f, errors="replace"):
            if l.startswith("BUILD {"): out.append(json.loads(l[6:]))
    return out
def shares(rows):
    """of several meetings: each weighs the same"""
    s = collections.Counter()
    for r in rows:
        t = sum(r["by"].values()) or 1
        for k, v in r["by"].items(): s[kind_of(k)] += v / t / len(rows)
    return {k: round(s[k], 3) for k in KINDS}
def mean(rows, f): return sum(f(r) for r in rows) / len(rows)
SECS = 30.0
def picture(rows):
    p = shares(rows)
    return {"shares": p, "taps": round(mean(rows, lambda r: r["uses"][0]) * 60 / SECS), "holds": round(mean(rows, lambda r: r["uses"][1]) * 60 / SECS), "swipes": round(mean(rows, lambda r: r["bigs"]) * 60 / SECS),
        "rolls": round(mean(rows, lambda r: r["rolls"]) * 60 / SECS), "far": round(mean(rows, lambda r: r["far"]), 1), "moved": round(mean(rows, lambda r: r["moved"]), 2),
        "held": round(mean(rows, lambda r: r["held"]), 2), "slowed": round(mean(rows, lambda r: r["slowed"]), 2)}
def apart(a, b):
    """0: the same; 1 and over: they play differently. A third of the harm done by something else, or 1.5 m nearer or farther, or foes held or slowed a quarter of the time more, or 15 rolls a minute more,
    or four times the taps and holds, or on his feet for 40% more of the time: each alone is 1; together they add up as the sides of a triangle do."""
    q = [0.5 * sum(abs(a["shares"][k] - b["shares"][k]) for k in KINDS) / 0.33, (a["far"] - b["far"]) / 1.5,
         (a["held"] + 0.5 * a["slowed"] - b["held"] - 0.5 * b["slowed"]) / 0.25, (a["rolls"] - b["rolls"]) / 15.0,
         math.log2((a["taps"] + a["holds"] + 10) / (b["taps"] + b["holds"] + 10)) / 2, (a["moved"] - b["moved"]) / 0.4]
    return round(sum(x * x for x in q) ** 0.5, 2)
if __name__ == "__main__":
    rows = read(sys.argv[1]); by = collections.defaultdict(list)
    for r in rows: by[r["cls"], r["build"]].append(r)
    out = {}
    for c in ORDER:
        bs = []
        for b in range(4):
            R = by.get((c, b))
            if not R: continue
            e = {"name": R[0]["name"], "picture": picture(R), "levels": {}}
            for lv in (10, 20, 50):
                e["levels"][lv] = {}
                for v in ("one", "crowd", "boss"):
                    q = [r for r in R if r["lv"] == lv and r["vs"] == v]
                    if q: e["levels"][lv][v] = {"harm": round(mean(q, lambda r: r["hps"])), "lives": round(SECS / max(0.02, mean(q, lambda r: r["took"] - min(r["took"], r["healed"]) * 0))), "falls": sum(r["falls"] for r in q),
                        "took": round(mean(q, lambda r: r["took"]), 2), "healed": round(mean(q, lambda r: r["healed"]), 2), "shares": shares(q)}
            bs.append(e)
        out[c] = {"builds": bs, "apart": {f"{i}-{j}": apart(bs[i]["picture"], bs[j]["picture"]) for i, j in itertools.combinations(range(len(bs)), 2)}}
        for i, e in enumerate(bs): e["nearest"] = min([v for k, v in out[c]["apart"].items() if str(i) in k.split("-")] or [9])
        if bs: print("==", c, out[c]["apart"])
        for e in bs:
            p = e["picture"]; L = e["levels"]
            print(f"  {e['name'][:15]:15s} {' '.join(k[:2] + '%2d' % round(100 * v) for k, v in p['shares'].items())} tap{p['taps']:4d} hold{p['holds']:3d} sw{p['swipes']:2d} roll{p['rolls']:3d} far{p['far']:4.1f} mv{p['moved']:.2f} held{p['held']:.2f} sl{p['slowed']:.2f} |",
                "  ".join("/".join(str(L[lv].get(v, {}).get("harm", "-")) for v in ("one", "crowd", "boss")) + " t" + "/".join(str(L[lv].get(v, {}).get("took", "-")) for v in ("one", "crowd", "boss")) for lv in (10, 20, 50)))
    if len(sys.argv) > 2: json.dump(out, open(sys.argv[2], "w"), indent=1)
