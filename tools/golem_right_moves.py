#!/usr/bin/env python3
"""THE SHEET OF HIS MOVES: tools/golem_right_moves.py <out.jpg>: out of the baked pictures, as the game shows them: eight sides (tools/golem_right_stills.ts <stills>), each move in six."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets", "golem_right")
W, GROUND, BAR, INK = 2400, (200, 178, 145), (28, 34, 66), (252, 240, 212)
F = lambda n: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", n)
B, L = {k: json.load(open(f"{A}/two_{k}.json")) for k in ("rgolem", "m_rgolem")}, json.load(open(f"{A}/lists.json"))
PAL = list(Image.open(f"{A}/pal_rgolem_0.png").convert("RGBA").getdata())
SH, AT = {}, {k: {tuple(b["at"][i:i + 3]): b["at"][i + 3] for i in range(0, len(b["at"]), 4)} for k, b in B.items()}


def pic(who, lst, side, f):
    """(the picture, where the floor's point under him lies in it)"""
    b = B[who]
    l = [x["name"] for x in L["two_" + who]["lists"]].index(lst)
    s, x, y, w, h, pn = b["frames"][AT[who][(side, l, f)]]
    if (who, s) not in SH:
        SH[(who, s)] = Image.open(f"{A}/{b['sheets'][s]}").convert("L")
    im = Image.new("RGBA", (w, h))
    im.putdata([PAL[c] for c in SH[(who, s)].crop((x, y, x + w, y + h)).getdata()])
    p = b["parts"][pn]
    return im, (round(p["ax"] * 2), round(p["ay"] * 2))


parts = []


def bar(t):
    b = Image.new("RGB", (W, 50), BAR)
    ImageDraw.Draw(b).text((14, 10), t, font=F(25), fill=INK)
    parts.append(b)


def row(cells, z, words=None):
    """cells: lists of (picture, foot, dx, dy) laid one over another"""
    n, cw = len(cells), W // len(cells)
    up = max(f[1] - dy for c in cells for _, f, _, dy in c) * z + 40
    dn = max(im.height - f[1] + dy for c in cells for im, f, _, dy in c) * z + 10
    r = Image.new("RGB", (W, up + dn), GROUND)
    d = ImageDraw.Draw(r)
    for i, c in enumerate(cells):
        lo, hi = min(-f[0] + dx for _, f, dx, _ in c), max(im.width - f[0] + dx for im, f, dx, _ in c)
        mid = i * cw + cw // 2 - (lo + hi) * z // 2
        for im, f, dx, dy in c:
            q = im.resize((im.width * z, im.height * z), Image.NEAREST)
            r.paste(q, (mid + (dx - f[0]) * z, up + (dy - f[1]) * z), q)
        if words:
            w = d.textlength(words[i], font=F(19))
            d.text((i * cw + (cw - w) / 2, 8), words[i], font=F(19), fill=BAR)
    parts.append(r)


G = lambda l, s, f: (*pic("rgolem", l, s, f), 0, 0)
# (1.3 tiles before him, in the picture's dots, for each of the four sides)
D = 1.3 * 39.19
AHEAD = {0: (1, 1), 1: (1, -1), 2: (-1, 1), 3: (-1, -1)}
on = lambda s, k=1.0: (round(AHEAD[s][0] * D * k * 0.7071 * 1.1547), round(AHEAD[s][1] * D * k * 0.7071 * 0.57735))
M = lambda l, f, s, k=1.0: (*pic("m_rgolem", l, 0, f), *on(s, k))


def main():
    out, stills = sys.argv[1:3]
    at = json.load(open(f"{stills}/stills.json"))
    S = lambda v: [(Image.open(f"{stills}/stand_{v}.png").convert("RGBA"), (-at[f"stand_{v}"]["x"], -at[f"stand_{v}"]["y"]), 0, 0)]
    bar("THE QUARRY GOLEM in the quarry's own colours, eight sides (a dot is four)")
    row([S(v) for v in (2, 0, 7, 1)], 4)
    row([S(v) for v in (3, 4, 5, 6)], 4)
    bar("HE WALKS: a fist comes down, all of him sinks onto it; turf and pine follow late; grit runs out")
    row([[G("walk", 2, f)] for f in (0, 1, 3, 5, 6, 8)], 3)
    bar("BOTH FISTS: he pushes himself off the floor, hangs over it, the rune lit; and all of it falls")
    row([[G("attack", 0, 4)], [G("attack", 0, 8)], [G("attack", 0, 22)], [G("attack", 0, 28)], [M("quake", 1, 0), G("attack", 0, 30)], [M("quake", 12, 0), G("attack", 0, 41)]], 3)
    bar("THE BOULDER: his fingers go into the floor; the first heave does not bring it; it breaks out; over his head; bowled, his chin nearly on the floor")
    row([[G("throw", 0, 4)], [G("throw", 0, 12)], [G("throw", 0, 17)], [G("throw", 0, 38)], [G("throw", 0, 47)], [G("throw", 0, 50)]], 3)
    bar("ASLEEP, AWAKE, STRUCK; and the boulder broken")
    row([[G("doze", 2, 0)], [G("wake", 2, 6)], [G("wake", 2, 9)], [G("reel", 2, 2)], [(*pic("m_rgolem", "smash", 0, 3), 0, 0)], [(*pic("m_rgolem", "smash", 0, 15), 0, 0)]], 3)
    bar("HIS END: the light goes out first; he sinks on his arms; layer slides off layer; stones, and the pine")
    row([[G("die", 2, f)] for f in (2, 6, 12, 14, 18, 26)], 3)
    bar("STRUCK DOWN BY A GREAT BLOW: over backwards, and to pieces where he sits")
    row([[G("fly", 0, f)] for f in (1, 3, 5, 9, 15, 23)], 3)
    H = sum(p.height for p in parts)
    o, y = Image.new("RGB", (W, H), GROUND), 0
    for p in parts:
        o.paste(p, (0, y))
        y += p.height
    o.save(out, quality=90, subsampling=0)
    print(o.size, os.path.getsize(out) // 1024, "KB")


main()
