#!/usr/bin/env python3
"""A HERO'S FINISHED SHEETS TAKEN APART AGAIN into what tools/first/bake.ts keeps of each list (.bake/first/<hero>/), so that it can LAY THEM ANEW WITHOUT PAINTING (another `hot`, other shelves): no dot can change, and
it takes a minute where the painting takes ten:   tools/first/unbake.py <folder of the files as they are> <hero>   and then   npx tsx tools/first/bake.ts <hero> -   (a list of no name: nothing is painted that is kept)
The folder: a copy, for the baker writes over his own. What is painted later in the day is painted with `bake.ts <hero> <list>`, as ever."""
import base64, gzip, hashlib, json, os, sys
import numpy as np
from PIL import Image
at, who = sys.argv[1], sys.argv[2]
d = json.load(open("%s/%s.json" % (at, who)))
lut = np.zeros(256, "<u4")
inks = np.frombuffer(b"".join(bytes.fromhex(c[1:].ljust(8, "f")) for c in d["inks"]), "<u4")
lut[:len(inks)] = inks
sheets = [np.asarray(Image.open("%s/%s" % (at, p))) for p in d["sheets"]]
had = {-1: {"w": 0, "h": 0, "ax": 0, "ay": 0, "d": "", "key": ""}}


def cut(n):
    if n not in had:
        k, x, y, w, h, ax, ay = d["frames"][n * 7:n * 7 + 7]
        b = lut[sheets[k][y:y + h, x:x + w]].tobytes()
        had[n] = {"w": w, "h": h, "ax": ax, "ay": ay, "d": base64.b64encode(b).decode(), "key": hashlib.md5(("%d %d %d %d " % (w, h, ax, ay)).encode() + b).hexdigest()}
    return had[n]


to = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".bake", "first", who)
os.makedirs(to, exist_ok=True)
for name, L in d["lists"].items():
    assert not L.get("eyes"), "a light on his head is told in the lists: not kept here"
    sides = [[cut(n) for n in L["at"][s]] + [cut(n) for n in (L["over"][s] if "over" in L else [])] for s in range(8)]
    with gzip.open("%s/%s.json.gz" % (to, name), "wt", compresslevel=1) as f:
        json.dump(sides, f)
print("UNBAKE %s: %d lists, %d pictures" % (who, len(d["lists"]), len(had) - 1))
