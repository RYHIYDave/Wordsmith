#!/usr/bin/env python3
"""THE RUNES HELD AGAINST THOSE OF ANOTHER COMMIT, dot for dot in all seven sizes, and the signs cell for cell: which are the same, which are not.
python3 tools/runes_same.py <commit> [raw folder of tools/runes_carved_page.ts: then what the painter paints now, in place of what the game holds]"""
import io, json, subprocess, sys, zlib
from PIL import Image
W = "godot/assets/words/"; was = lambda f: subprocess.run(["git", "show", f"{sys.argv[1]}:{W}{f}"], capture_output=True, check=True).stdout
now = lambda f: open(W + f, "rb").read()
def book(get):
    T, b, im = json.loads(get("runes_carved.json")), get("runes_carved.bin"), Image.open(io.BytesIO(get("runes_carved_24.png"))).convert("RGBA")
    def dots(k, n):
        if n == 24: x, y = T["small"][k]; return im.crop((x * 25, y * 25, x * 25 + 24, y * 25 + 24)).tobytes()
        j = T["sizes"].index(n); o, l = T["at"][k][j * 2:j * 2 + 2]; return zlib.decompress(b[o:o + l])
    return T, dots
(T0, d0), new = book(was), set(json.load(open(W + "hero_melds.json"))["of"]); raw = sys.argv[2] if len(sys.argv) > 2 else None
T1, d1 = (T0, lambda k, n: open(f"{raw}/{n}/{k}.rgba", "rb").read()[8:]) if raw else book(now)
# (where a dot is clear its colour is nothing: a picture file may drop it)
def see(b): a = Image.frombytes("RGBA", (int((len(b) / 4) ** .5),) * 2, b); c = Image.new("RGBA", a.size); c.paste(a, (0, 0), a.getchannel("A").point(lambda v: 255 if v else 0)); return c.tobytes()
diff = {k for k in T0["at"] for n in (24, *T0["sizes"]) if see(d0(k, n)) != see(d1(k, n))}
print(len(T0["at"]), "runes, in", 1 + len(T0["sizes"]), "sizes;", "changed:", len(diff & new), "of the", len(new), "new melds;", len(diff - new), "others", sorted(diff - new)[:9], "| not changed though new:", sorted(new - diff)[:9], "| words added or gone:", sorted(set(T0["at"]) ^ set(T1["at"])))
if not raw: a, b = json.loads(was("signs.json")), json.loads(now("signs.json")); c = {k for k in a if a[k] != b.get(k)}; print("signs in the air:", len(a), "->", len(b), "; changed:", len(c & new), "new,", len(c - new), "others", sorted(c - new)[:9])
