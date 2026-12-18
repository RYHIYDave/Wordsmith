"""The Necromancer turned through the game's eight sides (pictures painted by necromancer_turn.ts).

    npx -y tsx docs/mockups/heroes6_idles/necromancer_turn.ts <raw>
    python3 docs/mockups/heroes6_idles/necromancer_turn.py sheet <raw> <out.png> "<title>" [nomirrors]
    python3 docs/mockups/heroes6_idles/necromancer_turn.py film <raw> <outdir> "<title>"

sheet: her eight sides standing and gliding, enlarged three times, in the order she turns (front, toward the camera, down-left,
       side-on left, up-left, away, up-right, side-on right), each side's name under it; and the game's own four as it shows a
       hero with two painted views (front, its mirror, back, its mirror).
    python3 docs/mockups/heroes6_idles/necromancer_turn.py frames <raw> <name pattern, %d> <n> <out.png> "<title>"

    python3 docs/mockups/heroes6_idles/necromancer_turn.py x6 <raw> <out.png> "<title>"

frames: every picture of a film on one sheet, x3, numbered.
x6:    her eight sides standing and her eight gliding, each alone at six times.
film:  <outdir>/necromancer_turn.gif, her turning slowly on the spot, enlarged three times, and beside it at the game's size on
       floor 1's tiles, doubled so it can be seen, and as it is.
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
BG = (24, 22, 32, 255)
PANEL = (34, 31, 46, 255)
INK = (232, 228, 240)
DIM = (150, 146, 170)
CROP = (8, 0, 168, 150)
SIDES = [("front", "front (down-right)"), ("toward", "toward you"), ("frontL", "down-left"), ("sideL", "side-on left"),
         ("backL", "up-left, behind"), ("away", "away"), ("back", "up-right, behind"), ("side", "side-on right")]
K = 3


def font(size, bold=False):
    return ImageFont.truetype(FONT_B if bold else FONT, size)


def cell(img, label, sub=None):
    c = img.crop(CROP).resize(((CROP[2] - CROP[0]) * K, (CROP[3] - CROP[1]) * K), Image.NEAREST)
    w, h = c.size
    out = Image.new("RGBA", (w, h + 44), PANEL)
    out.alpha_composite(c, (0, 0))
    d = ImageDraw.Draw(out)
    d.text((w // 2, h + 6), label, fill=INK, font=font(15, True), anchor="mt")
    if sub:
        d.text((w // 2, h + 25), sub, fill=DIM, font=font(12), anchor="mt")
    return out


def row(cells, gap=8):
    w = sum(c.width for c in cells) + gap * (len(cells) - 1)
    h = max(c.height for c in cells)
    out = Image.new("RGBA", (w, h), BG)
    x = 0
    for c in cells:
        out.alpha_composite(c, (x, 0))
        x += c.width + gap
    return out


def sheet(raw, dst, title, mirrors=True):
    def im(n):
        return Image.open(os.path.join(raw, n)).convert("RGBA")
    rows = []
    for kind, what in (("idle", "standing"), ("walk", "gliding")):
        rows.append((f"Her eight sides, {what}: truly turned, 45 degrees apart", row([cell(im(f"side_{kind}_{s}.png"), s, t) for s, t in SIDES])))
    game = []
    for kind, what in (("idle", "standing"), ("walk", "gliding")):
        f = im(f"game_front_{kind}.png")
        b = im(f"game_back_{kind}.png")
        game += [cell(f, f"front, {what}", "painted"), cell(ImageOps.mirror(f), f"down-left, {what}", "front mirrored"),
                 cell(b, f"back, {what}", "painted"), cell(ImageOps.mirror(b), f"up-left, {what}", "back mirrored")]
    if mirrors:
        rows.append(("As the game shows a hero with two painted views (the other two are mirrors)", row(game)))
    W = max(r.width for _, r in rows) + 40
    H = 70 + sum(r.height + 40 for _, r in rows)
    out = Image.new("RGBA", (W, H), BG)
    d = ImageDraw.Draw(out)
    d.text((20, 16), title, fill=INK, font=font(22, True))
    d.text((20, 44), "Mock-up, not in the game. The Necromancer, enlarged three times; the scythe is in her right hand.", fill=DIM, font=font(14))
    y = 70
    for t, r in rows:
        d.text((20, y + 6), t, fill=DIM, font=font(15))
        out.alpha_composite(r, (20, y + 30))
        y += r.height + 40
    out.convert("RGB").save(dst)


def x6(raw, dst, title, z=6):
    """HER EIGHT SIDES, EACH ALONE, SIX TIMES (the dispatcher's eye, 18 Dec 2026): standing, then gliding, so that each can be judged
    by itself: the blade reads as a blade, nothing of the scythe over her face, her face seen, the scythe told from every side."""
    c = (8, 0, 168, 140)
    cw, ch = c[2] - c[0], c[3] - c[1]
    pad, head = 12, 50
    W = pad + 4 * (cw * z + pad)
    H = head + 4 * (ch * z + 34)
    S = Image.new("RGBA", (W, H), BG)
    d = ImageDraw.Draw(S)
    d.text((pad, 12), title + "  (mock-up; each side x%d)" % z, font=font(20, True), fill=INK)
    k = 0
    for kind, what in (("idle", "standing"), ("walk", "gliding")):
        for j, (s, t) in enumerate(SIDES):
            f = Image.open(os.path.join(raw, "side_%s_%s.png" % (kind, s))).convert("RGBA")
            v = Image.new("RGBA", (cw, ch), PANEL)
            v.alpha_composite(f.crop(c))
            x = pad + (k % 4) * (cw * z + pad)
            y = head + (k // 4) * (ch * z + 34)
            S.alpha_composite(v.resize((cw * z, ch * z), Image.NEAREST), (x, y))
            d.text((x + 6, y + ch * z + 6), "%s, %s (%s)" % (s, t, what), font=font(16, True), fill=INK)
            k += 1
    S.convert("RGB").save(dst, optimize=True)
    print(dst, S.size)


def film(raw, dst, title):
    """Her turning slowly on the spot, a whole turn in eight seconds: enlarged three times, and at the game's own size on floor 1
    (as necromancer_idle.py lays it), doubled so it can be seen and as it is."""
    sys.path.insert(0, HERE)
    import necromancer_idle as NI
    names = sorted(n for n in os.listdir(raw) if n.startswith("turn_"))
    n = len(names)
    cw, ch = CROP[2] - CROP[0], CROP[3] - CROP[1]
    w, h = 150, 116
    pad, head = 12, 54
    W = pad * 3 + cw * K + w * 2
    H = head + max(ch * K, h * 2 + 22 + h) + 30
    frames = []
    for i, nm in enumerate(names):
        f = Image.open(os.path.join(raw, nm)).convert("RGBA")
        S = Image.new("RGBA", (W, H), BG)
        d = ImageDraw.Draw(S)
        d.text((pad, 8), title, font=font(18, True), fill=INK)
        d.text((pad, 32), "Mock-up, not in the game. A whole turn in eight seconds, her idle running; x3, and on floor 1 at the game's size.", font=font(11), fill=DIM)
        v = Image.new("RGBA", (cw, ch), PANEL)
        v.alpha_composite(f.crop(CROP))
        S.alpha_composite(v.resize((cw * K, ch * K), Image.NEAREST), (pad, head))
        spin = 360.0 * i / n
        # (the side she is nearest, as the game would choose it: necromancer_turn.ts SIDES, turned to her left)
        sides = ["front", "side", "back", "away", "backL", "sideL", "frontL", "toward"]
        near = sides[int(round(spin / 45.0)) % 8]
        d.text((pad + 6, head + 6), "%3d deg   nearest side: %s" % (round(spin), near), font=font(13), fill=INK)
        cx, cy = 75, h - 30
        p = NI.floor(w, h, w // 2, cy)
        NI.shadow(p, cx, cy + 1, 22, 8)
        NI.paste(p, f, cx - NI.ANCHOR[0], cy - NI.ANCHOR[1])
        x = pad * 2 + cw * K
        S.alpha_composite(p.resize((w * 2, h * 2), Image.NEAREST), (x, head))
        d.text((x + 4, head + h * 2 + 4), "x2", font=font(11), fill=DIM)
        S.alpha_composite(p, (x, head + h * 2 + 22))
        d.text((x + w + 8, head + h * 2 + 26), "x1, as in the game", font=font(11), fill=DIM)
        frames.append(S.convert("RGB"))
    frames[0].save(os.path.join(dst, "necromancer_turn.gif"), save_all=True, append_images=frames[1:], duration=NI.durations(len(frames)), loop=0, disposal=1)
    print(os.path.join(dst, "necromancer_turn.gif"), len(frames))


def frames(raw, prefix, n, dst, title, cols=10):
    """EVERY picture of a film on one sheet, enlarged three times, each numbered (the owner's “Check everything against the art and
    animation rules”: every frame looked at, eyes first)."""
    cw, ch = CROP[2] - CROP[0], CROP[3] - CROP[1]
    rows = (n + cols - 1) // cols
    pad, head = 10, 40
    W = pad + cols * (cw * K + pad)
    H = head + rows * (ch * K + 22)
    S = Image.new("RGBA", (W, H), BG)
    d = ImageDraw.Draw(S)
    d.text((pad, 10), title + "  (mock-up; every picture, x3)", font=font(18, True), fill=INK)
    for i in range(n):
        f = Image.open(os.path.join(raw, prefix % i)).convert("RGBA")
        v = Image.new("RGBA", (cw, ch), PANEL)
        v.alpha_composite(f.crop(CROP))
        x = pad + (i % cols) * (cw * K + pad)
        y = head + (i // cols) * (ch * K + 22)
        S.alpha_composite(v.resize((cw * K, ch * K), Image.NEAREST), (x, y))
        d.text((x + 4, y + ch * K + 3), "%d / %d" % (i + 1, n), font=font(12), fill=DIM)
    S.convert("RGB").save(dst, optimize=True)
    print(dst, S.size)


if __name__ == "__main__":
    if sys.argv[1] == "x6":
        x6(sys.argv[2], sys.argv[3], sys.argv[4])
    elif sys.argv[1] == "frames":
        frames(sys.argv[2], sys.argv[3], int(sys.argv[4]), sys.argv[5], sys.argv[6])
    elif sys.argv[1] == "sheet":
        sheet(sys.argv[2], sys.argv[3], sys.argv[4], len(sys.argv) < 6 or sys.argv[5] != "nomirrors")
    else:
        film(sys.argv[2], sys.argv[3], sys.argv[4])
