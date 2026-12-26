#!/usr/bin/env python3
"""The table of tools/portal_fair.sh's logs: tools/portal_fair.py <dir> [<dir> ...] [--rows]. A place a line: for each hand, on the way and at the
boss, heroes who fell of how many; the greatest blow (a share of life and barrier); the fight's mean length. A later dir's log takes the place of an earlier's."""
import glob, json, os, re, sys
CARDS = {"prison": "Gate Ward, 1", "yard": "Headsman, 2", "pit": "Chained One, 3", "furnace": "Stoker, 3", "ossuary": "Amalgamation, 4", "quarry": "Unfinished, 6", "ledge": "Carrion Queen, 7",
         "canyon": "Cantor, 8", "pinewood": "Hollow Stag, 9", "gate": "Crier, 11", "sewers": "Rat King, 12", "millrace": "Scraper + Quill, 13", "ward": "Physician, 14", "garden": "Princess, 16",
         "masque": "Prince, 17", "gallery": "Queen of Glass, 18", "keep": "King, 19"}
OF = {1: "prison", 2: "yard", 3: "pit", 4: "ossuary", 6: "quarry", 7: "ledge", 8: "canyon", 9: "pinewood", 11: "gate", 12: "sewers", 13: "millrace", 14: "ward", 16: "garden", 17: "masque", 18: "gallery", 19: "keep"}
def read(path):
    m = re.match(r"(way|boss)_(f\d+|[a-z]+)_n(\d+)_([a-z]+)_([a-z]+)_(\d+)\.log", os.path.basename(path))
    if not m: return None
    ph, f, n, cls, hand, turn = m.groups()
    t = open(path, errors="replace").read()
    r = {"ph": ph, "f": OF[int(f[1:])] if f[1:].isdigit() else f, "n": int(n), "cls": cls, "hand": hand, "turn": int(turn), "ok": False, "err": t.count("SCRIPT ERROR")}
    def put(falls, top, by, secs, end): r.update(ok=True, falls=falls, top=top, by=by, t=secs, end=end)
    j = re.findall(r"^(?:PORTALFAIR|RKDEADLY|AMDEADLY|PFDEADLY) (\{\".*\})$", t, re.M)
    if j:
        d = json.loads(j[-1]); r["raw"] = d
        if ph == "way": put(d["falls"], d["top"][0], d["top"][1], d["t"], "to him" if d["to_boss"] else "NOT TO HIM"); r["low"] = d["low"]
        else:
            b = [(x[1], x[0]) for x in d.get("blows", []) + d.get("mate", [])]
            if "shares" in d: b = [(v / 100.0, k) for k, l in d["shares"].items() for v in l]
            top = max(b, default=(0, ""))
            put(d["falls"], top[0], top[1], d["t"], "won" if d["won"] else "NOT WON"); r["left"] = d.get("left", 0); r["life"] = d.get("life")
        return r
    m = re.search(r"^[HU]FIGHT \w+ \w+: (\d+) s, (THE HERO FELL|won|time).*?the biggest (\d+)% \((.*?)\)", t, re.M)
    if m:
        put(1 if "FELL" in m[2] else 0, int(m[3]) / 100, m[4], int(m[1]), m[2])
        q = re.search(r"his life (\d+)(?: in all\) his life|, left) (\d+)%", m[0])
        if q: r["life"] = int(q[1]); r["left"] = int(q[2]) / 100
    m = re.search(r"^CHAINEDFIGHT DONE \w+ \w+: ([\d.]+) s, (HE IS DEAD|FELL|time); his life (-?\d+) of (\d+).*?worst blow (\d+)%", t, re.M)
    if m: put(1 if m[2] == "FELL" else 0, int(m[5]) / 100, "", float(m[1]), "won" if "DEAD" in m[2] else m[2]); r["life"] = int(m[4]); r["left"] = max(0, int(m[3])) / int(m[4])
    m = re.search(r"^STOKERFIGHT \w* ?\w* ?([\d.]+) s: (THE HERO FELL|HE IS DEAD|time); his life (\d+)% left.*?his worst blow (\d+)%", t, re.M)
    if m: put(1 if "FELL" in m[2] else 0, int(m[4]) / 100, "", float(m[1]), "won" if "DEAD" in m[2] else m[2]); r["left"] = int(m[3]) / 100
    m = re.search(r"^WARDENFIGHT \w+ \w+ \w+: (won|NOT WON) in (\d+) s, fell (\d+).*?hardest (\d+)%", t, re.M)
    if m: put(int(m[3]), int(m[4]) / 100, "", int(m[2]), m[1])
    return r
rows = {}
for d in [a for a in sys.argv[1:] if not a.startswith("--")]:
    for p in sorted(glob.glob(d + "/*.log")):
        r = read(p)
        if r: rows[(r["ph"], r["f"], r["n"], r["cls"], r["hand"], r["turn"])] = r
R = list(rows.values())
if "--rows" in sys.argv:
    for r in sorted(R, key=lambda r: (r["ph"], r["f"], r["n"], r["hand"], r["cls"])):
        print(r["ph"], r["f"], "as", r["n"], r["cls"], r["hand"], ("falls %d top %.0f%% (%s) %d s %s%s" % (r["falls"], r["top"] * 100, r["by"], r["t"], r["end"], (" low %.0f%%" % (r["low"] * 100) if "low" in r else "") + (" life %s left %.0f%%" % (r.get("life"), r["left"] * 100) if "left" in r else ""))) if r["ok"] else "NO RESULT", "ERR %d" % r["err"] if r["err"] else "")
print("%-28s | %-42s | %s" % ("place", "ON THE WAY  middling; careless; top blow", "AT ITS BOSS  middling; careless; top blow; a fight's seconds, middling, by level (one not ended reckoned on) | A LEVEL, minutes, middling"))
for f in [c for c in CARDS if any(r["f"] == c for r in R)]:
    cell = {}
    for ph in ("way", "boss"):
        o = []
        for hand in ("middling", "careless"):
            q = [r for r in R if r["f"] == f and r["ph"] == ph and r["hand"] == hand]
            g = [r for r in q if r["ok"]]
            by_n = "/".join(str(sum(r["falls"] > 0 for r in g if r["n"] == n)) for n in sorted({r["n"] for r in q}))
            o.append("%d of %d (%s)%s" % (sum(r["falls"] > 0 for r in g), len(g), by_n, "" if len(g) == len(q) else " %d lost" % (len(q) - len(g))))
        g = [r for r in R if r["f"] == f and r["ph"] == ph and r["ok"]]
        top = max(g, key=lambda r: r["top"], default=None)
        o.append("%.0f%% %s" % (top["top"] * 100, top["by"]) if top else "-")
        if ph == "boss":
            secs = lambda n: [r["t"] / max(0.02, 1 - r.get("left", 0)) for r in g if r["n"] == n and r["hand"] == "middling"]
            o.append("/".join("%.0f" % (sum(secs(n)) / len(secs(n))) if secs(n) else "-" for n in sorted({r["n"] for r in g})))
        cell[ph] = "; ".join(o)
        # (a whole level with the middling hand: the way and the fight, minutes, least to most over the heroes and the levels)
        t = [r["t"] / max(0.02, 1 - r.get("left", 0)) for r in g if r["hand"] == "middling"]
        cell["t" + ph] = (min(t), sum(t) / len(t), max(t)) if t else None
    T = [a + b for a, b in zip(cell["tway"], cell["tboss"])] if cell["tway"] and cell["tboss"] else None
    print("%-8s %-19s | %-42s | %-60s | %s" % (f, CARDS[f], cell["way"], cell["boss"], "%.1f (%.1f to %.1f)" % (T[1] / 60, T[0] / 60, T[2] / 60) if T else "-"))
