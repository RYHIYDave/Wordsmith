#!/usr/bin/env python3
"""EVERY KIND AS THE FLOORS' OWN FILES HAVE IT, for one who stands on a floor whose file does not lay it (godot/scripts/who_lives.gd): its line of numbers (`def`), its forms
([figure, form]; [figure] where it has none) and what its rules keep about it as it comes (`a1`). tools/who_lives_kinds.py: godot/assets/who_lives.json written anew."""
import collections, glob, gzip, json, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../godot/assets/")
D, F, A = {}, collections.defaultdict(dict), collections.defaultdict(collections.Counter)
names = collections.defaultdict(collections.Counter)
for p in sorted(glob.glob(R + "*/monsters.json") + glob.glob(R + "*/monsters.json.gz")):
    b = open(p, "rb").read()
    q = json.loads(gzip.decompress(b) if b[:2] == b"\x1f\x8b" else b)
    for k, d in q["defs"].items():
        names[k][json.dumps(d, sort_keys=True)] += 1
    for m in q["monsters"]:
        if m["boss"] or m.get("row") or m.get("breach") or m["champion"]:
            continue
        F[m["kind"]][(m["figure"],) + ((m["form"],) if m.get("form") is not None else ())] = 1
        A[m["kind"]][json.dumps(m.get("a1"))] += 1
# (what is told of one alone is not told of its kind: a bed, a partner, a perch, its own wait)
OWN = {"patient": {"bed": 0}, "dancer": {"partner": -1, "noticed": 0, "want": 0, "split": 0}, "rubbling": {"pile": 1, "wait": 0.5}, "crawler": None, "shore_gull": None, "shore_figurehead": None}
out = {}
for k in sorted(names):
    d = json.loads(names[k].most_common(1)[0][0])
    if d.get("size") == "boss" or k in ("stoker", "keyblade", "keyflame"):
        continue
    out[k] = {"def": d, "forms": [list(f) for f in sorted(F[k], key=str)] or [[k]], "a1": OWN[k] if k in OWN else (json.loads(A[k].most_common(1)[0][0]) if A[k] else None)}
json.dump(out, open(R + "who_lives.json", "w"), separators=(",", ":"), sort_keys=True)
print(len(out), "kinds", os.path.getsize(R + "who_lives.json"), "bytes")
