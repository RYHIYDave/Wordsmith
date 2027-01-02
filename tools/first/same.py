#!/usr/bin/env python3
"""A HERO BAKED AGAIN HELD AGAINST THE BAKE BEFORE, picture for picture, in colours and place: tools/first/same.py <folder of the old files> <hero>  (for a new way of laying the sheets, which must change no dot)."""
import json, os, sys
import numpy as np
from PIL import Image
A, who = sys.argv[1], sys.argv[2]
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "godot", "assets", "first", who.split("-")[0])


class F:
    def __init__(s, at):
        s.d = json.load(open("%s/%s.json" % (at, who)))
        b = [bytes.fromhex(c[1:].ljust(8, "f")) for c in s.d["inks"]]
        s.lut = np.zeros(256, "<u4")
        s.lut[:len(b)] = np.frombuffer(b"".join(b), "<u4")
        s.sheets = [s.lut[np.asarray(Image.open("%s/%s" % (at, p)))] for p in s.d["sheets"]]

    def pic(s, n):
        if n < 0:
            return None
        k, x, y, w, h, ax, ay = s.d["frames"][n * 7:n * 7 + 7]
        return (w, h, ax, ay, s.sheets[k][y:y + h, x:x + w].tobytes())


a, b = F(A), F(B)
n = bad = 0
for l in sorted(set(a.d["lists"]) | set(b.d["lists"])):
    P, Q = a.d["lists"].get(l), b.d["lists"].get(l)
    if P is None or Q is None or any(P.get(k) != Q.get(k) for k in (set(P) | set(Q)) - {"at", "over"}):
        print("LIST", l, "is another"); bad += 1; continue
    for k in ("at", "over"):
        for s, (p, q) in enumerate(zip(P.get(k, []), Q.get(k, []))):
            for i, (u, v) in enumerate(zip(p, q)):
                n += 1
                if a.pic(u) != b.pic(v):
                    bad += 1
                    if bad < 9: print("NOT THE SAME:", l, k, "side", s, "picture", i)
other = [k for k in (set(a.d) | set(b.d)) - {"sheets", "frames", "inks", "lists", "hot", "menu", "over_inks"} if a.d.get(k) != b.d.get(k)]
inks = [[f.d["inks"][i] for f_ in (0,) for i in f.d.get("over_inks", [])] for f in (a, b)]
print("SAME %s: %d pictures looked at, %d not the same; else another: %s; the colours over him %s" % (who, n, bad, other, "the same" if inks[0] == inks[1] else inks))
sys.exit(bool(bad))
