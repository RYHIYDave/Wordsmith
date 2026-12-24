#!/usr/bin/env python3
"""THE QUARRY GOLEM'S SHEET (HELPERS.md 29, a to e): tools/golem_right_sheet.py <stills dir> <game shots dir or -> <stoker look.png or -> <out.jpg>.
Every other figure is taken out of the game's own sheets, a dot of its picture four of the sheet's, hard."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets")
GROUND, INK, DIM, BAR = (62, 60, 74), (240, 236, 226), (186, 182, 200), (30, 29, 38)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
W = 2400
font = lambda n: ImageFont.truetype(FONT, n)


def baked(folder, name, side, pal=None, lst=0, frame=0):
    """One picture out of a figure's sheets, in its colours."""
    j = json.load(open(f"{A}/{folder}/{name}.json"))
    at = j["at"]
    n = next(at[i + 3] for i in range(0, len(at), 4) if at[i] == side and at[i + 1] == lst and at[i + 2] == frame)
    s, x, y, w, h = j["frames"][n][:5]
    im = Image.open(f"{A}/{folder}/{j['sheets'][s]}").crop((x, y, x + w, y + h))
    if pal:
        P = Image.open(f"{A}/{folder}/{pal}").convert("RGBA")
        g = im.convert("RGBA") if im.mode not in ("L", "P") else im
        out = Image.new("RGBA", im.size)
        src = g.split()[0].load() if g.mode == "RGBA" else g.load()
        for b in range(h):
            for a in range(w):
                c = src[a, b]
                out.putpixel((a, b), P.getpixel((c, 0)) if c < P.width else (255, 0, 255, 255))
        return out
    return im.convert("RGBA")


def flat(im):
    o = Image.new("RGBA", im.size, (0, 0, 0, 0))
    a = im.split()[3].point(lambda v: 255 if v > 230 else 0)
    o.paste((14, 12, 20, 255), (0, 0), a)
    return o


class Page:
    def __init__(self):
        self.parts, self.y = [], 0

    def bar(self, text):
        b = Image.new("RGB", (W, 52), BAR)
        ImageDraw.Draw(b).text((14, 10), text, font=font(26), fill=(116, 226, 236))
        self.parts.append(b)

    def row(self, cells, z, under=0):
        """cells: (picture, words) stood on one line"""
        h = max(c.height for c, _ in cells) * z + 58 + under
        r = Image.new("RGB", (W, h), GROUND)
        d = ImageDraw.Draw(r)
        free = (W - sum(c.width * z for c, _ in cells)) / (len(cells) + 1)
        x = free
        for c, t in cells:
            p = c.resize((c.width * z, c.height * z), Image.NEAREST)
            r.paste(p, (int(x), h - 14 - p.height), p)
            if t:
                w = d.textlength(t, font=font(20))
                d.text((max(4, min(W - w - 4, x + (p.width - w) / 2)), 8), t, font=font(20), fill=INK)
            x += p.width + free
        self.parts.append(r)

    def words(self, text):
        d0 = ImageDraw.Draw(Image.new("RGB", (4, 4)))
        lines, cur = [], ""
        for w in text.split():
            if d0.textlength(cur + " " + w, font=font(22)) > W - 40:
                lines.append(cur); cur = w
            else:
                cur = (cur + " " + w).strip()
        lines.append(cur)
        b = Image.new("RGB", (W, 20 + 32 * len(lines)), BAR)
        for i, l in enumerate(lines):
            ImageDraw.Draw(b).text((16, 8 + 32 * i), l, font=font(22), fill=INK)
        self.parts.append(b)

    def save(self, f, q=90):
        H = sum(p.height for p in self.parts)
        o, y = Image.new("RGB", (W, H), GROUND), 0
        for p in self.parts:
            o.paste(p, (0, y)); y += p.height
        o.save(f, quality=q, subsampling=0)
        print(f, o.size, os.path.getsize(f) // 1024, "KB")


def main():
    st, shots, stoker, out = sys.argv[1:5]
    S = lambda w, v: Image.open(f"{st}/{w}_{v}.png").convert("RGBA")
    at = json.load(open(f"{st}/stills.json"))
    P = Page()
    names = {2: "toward", 0: "front, right side near", 7: "his right", 1: "from behind, right", 3: "front, left side near", 4: "his left", 5: "from behind, left", 6: "away"}
    P.bar("a. THE NEW QUARRY GOLEM, standing, from eight sides (a dot is four)")
    P.row([(S("stand", v), names[v]) for v in (2, 0, 7, 1)], 4)
    P.row([(S("stand", v), names[v]) for v in (3, 4, 5, 6)], 4)
    P.bar("REARED UP before both fists fall, from three sides; WITH THE BOULDER over his head")
    P.row([(S("rear", 2), ""), (S("rear", 0), "reared up"), (S("rear", 7), ""), (S("holds", 3), ""), (S("holds", 7), "the boulder")], 4)
    P.bar("WHAT IS LEFT: his own slabs, let fall one on another; the pine stands on them")
    P.row([(S("heap", v), "") for v in (0, 2, 4, 5)], 4)
    P.bar("b. THE OUTLINE ALONE (twice)")
    P.row([(flat(S("stand", v)), "") for v in (2, 0, 7, 1, 3, 4, 5, 6)], 2)
    P.row([(flat(S("rear", 0)), "reared"), (flat(S("rear", 7)), ""), (flat(S("holds", 3)), "boulder"), (flat(S("holds", 7)), ""), (flat(S("heap", 0)), "heap"), (flat(S("heap", 2)), "")], 2)
    if shots != "-":
        P.bar("c. IN THE RUNNING GAME, one time, the phone's picture (its middle 1190 of 1266); the hero, a cultist, a firepot thrower")
        fs = sorted(f for f in os.listdir(shots) if f.startswith("game_") and f in SHOW)
        for i in range(0, len(fs), 2):
            r = Image.new("RGB", (W, 595), GROUND)
            for k, f in enumerate(fs[i:i + 2]):
                im = Image.open(f"{shots}/{f}").convert("RGB")
                cx = (im.width - 1190) // 2
                r.paste(im.crop((cx, 0, cx + 1190, im.height)).crop((0, 0, 1190, 585)), (5 + k * 1200, 5))
            P.parts.append(r)
    P.bar("d. THE PLAYERS' ONE, YESTERDAY'S (No. 19), THE NEW ONE (a dot is four)")
    P.row([(baked("monsters", "qgolem4", 0), "the players'"), (baked("monsters", "qgolem4", 1), ""), (baked("mountain2", "two_golem", 0, "pal_golem_0.png"), "No. 19"), (baked("mountain2", "two_golem", 1, "pal_golem_0.png"), "")] , 4)
    P.row([(S("stand", 0), "NEW"), (S("stand", 3), ""), (S("stand", 1), "")] + ([(stokers(stoker), "the Stoker")] if stoker != "-" else []), 4)
    P.row([(baked("cult", "cult_priest0", 0, "cult_priest0-pal.png"), "No. 9"), (baked("cult", "cult_priest0", 1, "cult_priest0-pal.png"), ""), (baked("palace_small", "palace_gardener", 0, "palace_gardener-c0-pal.png"), "No. 44"), (baked("palace_small", "palace_gardener", 1, "palace_gardener-c0-pal.png"), ""), (S("stand", 0), "NEW"), (baked("palace_guards", GUARD, 0, GUARD + GPAL), "No. 51"), (baked("palace_guards", GUARD, 1, GUARD + GPAL), "")], 3)
    P.bar("e. HIS HEAD, eight times")
    hs = []
    for v, (cx, cy) in HEADS.items():
        a = at[f"stand_{v}"]
        x, y = cx - a["x"], cy - a["y"]
        hs.append((S("stand", v).crop((x - 40, y - 30, x + 40, y + 30)), ""))
    P.row(hs, 8)
    if len(sys.argv) > 5:  # (what is written under it)
        P.words(open(sys.argv[5]).read())
    P.save(out)


SHOW = {"game_open_stand_0.png", "game_open_stand_3.png", "game_open_rear_0.png", "game_open_holds_3.png", "game_open_heap_0.png", "game_shade_stand_0.png"}
GUARD, GPAL = "guard_mirror", "-c0-pal.png"
HEADS = {2: (0, -29), 0: (24, -30), 3: (-24, -30)}


def stokers(f):
    """out of his own sheet, where a dot is four"""
    im = Image.open(f).convert("RGBA").crop((1030, 2000, 1690, 2960))
    im = im.resize((im.width // 4, im.height // 4), Image.NEAREST)
    g = im.getpixel((1, 1))
    im.putdata([(0, 0, 0, 0) if sum(abs(p[i] - g[i]) for i in range(3)) < 10 else p for p in im.getdata()])
    return im.crop(im.getbbox())


if __name__ == "__main__":
    main()
