"""Rough hero sketches as pixel art (the six new heroes, 10 Dec 2026).

A figure is painted on a 64 x 96 picture-pixel canvas, at the heroes' own density (two picture pixels to a game pixel: today's
heroes stand 66 to 84 picture pixels tall on their cards), standing on y = GROUND, facing down and to the right.
Each part is a shape of one material, shaded in three tones lit from the upper left (art rulebook, Pixels 4); where a part
lies over another, its edge is a seam of deep indigo (Pixels 5); round the whole figure, a one-pixel edge of the friend's cyan
(#23d1e1, as every hero's card has it). Glows are cyan only (Colour 3). No blur: every pixel is crisp.

    python3 sk.py <class> <outdir>     (the class's module: necromancer.py, assassin.py, cannoneer.py)
"""
import importlib
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H = 64, 96
GROUND = 90
RIM = (0x23, 0xD1, 0xE1)
INK = (0x12, 0x0D, 0x18)
SHADE = (0x14, 0x0C, 0x24)
LIGHT = (0xFF, 0xF6, 0xE8)
CYAN = (0x5F, 0xF0, 0xFF)
CYAN_HOT = (0xC8, 0xFF, 0xFA)
CYAN_DEEP = (0x18, 0x9C, 0xB8)

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def mix(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


class Mat:
    """A material: its three tones (light, mid, dark), its seam, and whether it shines (metal: a fourth, the lit edge)."""

    def __init__(self, base, shine=False, flat=False, lift=0.30, sink=0.42):
        b = rgb(base) if isinstance(base, str) else base
        self.mid = b
        self.light = mix(b, LIGHT, lift)
        self.dark = mix(b, SHADE, sink)
        self.seam = mix(b, INK, 0.72)
        self.top = mix(b, LIGHT, 0.62)
        self.shine = shine
        self.flat = flat


GLOW = Mat(CYAN, flat=True)
GLOW_HOT = Mat(CYAN_HOT, flat=True)


class Fig:
    def __init__(self):
        self.ids = np.zeros((H, W), dtype=np.int32)  # 0 empty; else the part's number
        self.parts = [None]
        self.col = np.zeros((H, W, 3), dtype=np.uint8)
        self.halos = []
        self.dots = []

    # ---- shapes -------------------------------------------------------------------------------------------------------------
    def _mask(self, draw):
        m = Image.new("L", (W, H), 0)
        draw(ImageDraw.Draw(m))
        return np.array(m) > 0

    def _put(self, mask, mat, seam=True, shade="auto", ref=None):
        if not mask.any():
            return
        pid = len(self.parts)
        self.parts.append({"mat": mat, "seam": seam})
        ys, xs = np.nonzero(mask)
        if ref is None:
            x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
        else:
            x0, y0, x1, y1 = ref
        cx, cy = (x0 + x1) / 2.0, (y0 + y1) / 2.0
        hw, hh = max(1.0, (x1 - x0) / 2.0 + 0.5), max(1.0, (y1 - y0) / 2.0 + 0.5)
        for y, x in zip(ys, xs):
            if mat.flat:
                c = mat.mid
            else:
                u, v = (x - cx) / hw, (y - cy) / hh
                s = u + 0.45 * v if shade == "auto" else (u if shade == "lr" else v)
                c = mat.light if s < -0.42 else (mat.dark if s > 0.38 else mat.mid)
            self.col[y, x] = c
            self.ids[y, x] = pid
        if mat.shine:
            for y, x in zip(ys, xs):
                if (x - 1 < 0 or not mask[y, x - 1]) or (y - 1 < 0 or not mask[y - 1, x]):
                    if (x - cx) <= 0 or (y - cy) <= 0:
                        self.col[y, x] = mat.top

    def poly(self, pts, mat, **kw):
        self._put(self._mask(lambda d: d.polygon([tuple(p) for p in pts], fill=255)), mat, **kw)

    def ell(self, cx, cy, rx, ry, mat, **kw):
        self._put(self._mask(lambda d: d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=255)), mat, **kw)

    def line(self, pts, w, mat, seam=False, **kw):
        def dr(d):
            d.line([tuple(p) for p in pts], fill=255, width=w, joint="curve")
            if w >= 3:
                for p in pts:
                    r = (w - 1) / 2.0
                    d.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=255)
        self._put(self._mask(dr), mat, seam=seam, **kw)

    def px(self, x, y, c):
        """A detail pixel (eyes, buckles, stitches), painted as it is, over what is there."""
        c = rgb(c) if isinstance(c, str) else c
        x, y = int(x), int(y)
        if 0 <= x < W and 0 <= y < H:
            self.col[y, x] = c
            if self.ids[y, x] == 0:
                self.parts.append({"mat": Mat(c, flat=True), "seam": False})
                self.ids[y, x] = len(self.parts) - 1

    def pxs(self, pts, c):
        for p in pts:
            self.px(p[0], p[1], c)

    def glow(self, x, y, r=4, core=1):
        """A cyan glow: a halo laid behind the figure (crisp-edged, faint) and a hot core over it."""
        self.halos.append((x, y, r))
        self.dots.append((x, y, core))

    # ---- body helpers -------------------------------------------------------------------------------------------------------
    def limb(self, pts, w, mat, seam=None):
        self.line(pts, w, mat, seam=(w >= 4) if seam is None else seam)

    def legs(self, pants, boots, cx=30, hip=54, sp=4, w=5, knee=70, ankle=82, foot=90, far_dx=1, toe=3):
        """Two legs, the far one (screen right) first; boots with their toes turned down and to the right."""
        for side, dx in ((1, far_dx), (-1, 0)):
            hx = cx + side * (sp / 2 + 1) + dx
            kx = cx + side * (sp + 1) + dx
            ax = cx + side * (sp + 1) + dx + (1 if side > 0 else 0)
            self.limb([(hx, hip), (kx, knee), (ax, ankle)], w, pants)
            if boots is not None:
                self.poly([(ax - w / 2 - 1, ankle - 2), (ax + w / 2, ankle - 2), (ax + w / 2 + 1, foot - 3), (ax + w / 2 + toe, foot - 1),
                           (ax + w / 2 + toe - 1, foot), (ax - w / 2 - 1, foot)], boots)

    def torso(self, mat, cx=30, sh=26, waist=50, sw=16, ww=12, lean=0):
        self.poly([(cx - sw / 2 + lean, sh), (cx + sw / 2 + lean, sh), (cx + sw / 2 + 1 + lean, sh + 3), (cx + ww / 2, waist),
                   (cx - ww / 2, waist), (cx - sw / 2 - 1 + lean, sh + 3)], mat)

    def arm(self, sleeve, skin, pts, w=4, fist=2):
        self.limb(pts, w, sleeve)
        self.hand(pts[-1][0], pts[-1][1], skin, fist)

    def hand(self, x, y, mat, size=2):
        """A fist: a small knuckled block, not a ball (rough)."""
        s = size
        self.poly([(x - s, y - s), (x + s, y - s), (x + s + 1, y), (x + s, y + s), (x - s, y + s), (x - s - 1, y)], mat,
                  seam=False)

    def head(self, cx, top, w, h, skin, eyes=True, eye="#1a1020", jaw=1):
        """A head turned down and to the right: the cranium, the jaw a little forward on the right, the eyes toward the right."""
        hw = w / 2.0
        c = 3 if w >= 10 else 2
        self.poly([(cx - hw + c, top), (cx + hw - c, top), (cx + hw - 1, top + 1), (cx + hw, top + c), (cx + hw, top + h * 0.48),
                   (cx + hw + 1, top + h * 0.58), (cx + hw - 1 + jaw, top + h * 0.72), (cx + 2 + jaw, top + h),
                   (cx - 1, top + h - 1), (cx - hw + 1, top + h * 0.7), (cx - hw, top + h * 0.45), (cx - hw, top + 2)], skin)
        self.px(cx - hw + 2, top + h * 0.5, skin.dark)
        if eyes:
            ey = int(top + h * 0.48)
            self.px(cx - 0 + 0.5, ey, eye)
            self.px(cx + 3 + 0.5, ey, eye)

    # ---- the picture -------------------------------------------------------------------------------------------------------
    def render(self):
        ids, col = self.ids, self.col.copy()
        # seams: a part's edge pixel lying over a part painted before it is deep indigo
        for y in range(H):
            for x in range(W):
                p = ids[y, x]
                if p == 0 or not self.parts[p]["seam"]:
                    continue
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    a, b = x + dx, y + dy
                    if 0 <= a < W and 0 <= b < H and 0 < ids[b, a] < p and self.parts[ids[b, a]]["seam"] is not None:
                        col[y, x] = self.parts[p]["mat"].seam
                        break
        img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        # halos behind
        hal = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        hd = ImageDraw.Draw(hal)
        for x, y, r in self.halos:
            hd.ellipse([x - r, y - r, x + r, y + r], fill=CYAN + (60,))
            hd.ellipse([x - r * 0.55, y - r * 0.55, x + r * 0.55, y + r * 0.55], fill=CYAN + (90,))
        a = np.zeros((H, W, 4), dtype=np.uint8)
        a[..., :3] = col
        a[..., 3] = np.where(ids > 0, 255, 0)
        fig = Image.fromarray(a, "RGBA")
        # the rim: one pixel of the friend's cyan round the whole figure
        solid = ids > 0
        ring = np.zeros_like(solid)
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ring |= np.roll(np.roll(solid, dy, axis=0), dx, axis=1)
        ring &= ~solid
        r = np.zeros((H, W, 4), dtype=np.uint8)
        r[ring] = RIM + (255,)
        img.alpha_composite(hal)
        img.alpha_composite(Image.fromarray(r, "RGBA"))
        img.alpha_composite(fig)
        d = ImageDraw.Draw(img)
        for x, y, c in self.dots:
            if c == 0:
                continue
            d.rectangle([x - c + 1, y - c + 1, x + c - 1, y + c - 1], fill=CYAN_HOT + (255,))
            for dx, dy in ((c, 0), (-c, 0), (0, c), (0, -c)):
                d.point((x + dx, y + dy), fill=CYAN + (255,))
        return img


# ---- the sheets -------------------------------------------------------------------------------------------------------------
def floor_tiles():
    g = json.load(open(os.path.join(REPO, "godot/assets/floor1/ground.json")))
    im = Image.open(os.path.join(REPO, "godot/assets/floor1/ground.png")).convert("RGBA")
    tiles = []
    for s in g["sprites"][:6]:
        t = im.crop((s["x"], s["y"], s["x"] + s["w"], s["y"] + s["h"]))
        tiles.append(t.resize((t.width * 2, t.height * 2), Image.NEAREST))
    return tiles


def game_panel(fig, tiles, w=200, h=150):
    """The figure at the game's own size (one picture pixel to a pixel, as a phone of 390 points shows it), on floor 1's tiles."""
    p = Image.new("RGBA", (w, h), (10, 8, 14, 255))
    tw, th = tiles[0].size
    k = 0
    for j in range(-2, 8):
        for i in range(-2, 4):
            x = i * tw + (tw // 2 if j % 2 else 0) - 10
            y = j * (th // 2) - 10
            p.alpha_composite(tiles[k % len(tiles)], (x, y)) if 0 <= x + tw and x < w else None
            k += 1
    # the dark toward the edges, the hero's pool of light
    arr = np.zeros((h, w, 4), dtype=np.uint8)
    yy, xx = np.mgrid[0:h, 0:w]
    dist = np.sqrt(((xx - w / 2) / 1.0) ** 2 + ((yy - h * 0.62) / 0.6) ** 2)
    arr[..., 3] = np.clip((dist - 50) * 2.2, 0, 200).astype(np.uint8)
    p.alpha_composite(Image.fromarray(arr, "RGBA"))
    sh = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse([w / 2 - 14, h * 0.62 + GROUND - 96 + 4 - 4, w / 2 + 12, h * 0.62 + GROUND - 96 + 4 + 4],
                               fill=(0, 0, 0, 110))
    p.alpha_composite(sh)
    p.alpha_composite(fig, (int(w / 2 - 30), int(h * 0.62 - 96 + 4)))
    return p


def wrap(text, font, width, draw):
    words, lines, cur = text.split(), [], ""
    for wd in words:
        t = (cur + " " + wd).strip()
        if draw.textlength(t, font=font) <= width:
            cur = t
        else:
            lines.append(cur)
            cur = wd
    if cur:
        lines.append(cur)
    return lines


def cell(n, name, line, fig, tiles):
    """One sketch: the figure enlarged four times, nearest-neighbour; at game size on a floor tile beside it; its name and line."""
    big = fig.resize((W * 4, H * 4), Image.NEAREST)
    cw, ch = 500, 500
    c = Image.new("RGBA", (cw, ch), (30, 27, 38, 255))
    d = ImageDraw.Draw(c)
    c.alpha_composite(big, (8, 8))
    gp = game_panel(fig, tiles)
    c.alpha_composite(gp, (cw - 200 - 14, 120))
    sm = ImageFont.truetype(FONT, 13)
    d.text((cw - 214, 274), "at game size, floor 1", font=sm, fill=(150, 150, 170))
    fb = ImageFont.truetype(FONT_B, 22)
    d.text((cw - 214, 16), "%02d" % n, font=ImageFont.truetype(FONT_B, 40), fill=(0x5F, 0xF0, 0xFF))
    y = 400
    d.text((14, y), name, font=fb, fill=(240, 236, 226))
    f = ImageFont.truetype(FONT, 16)
    for i, ln in enumerate(wrap(line, f, cw - 28, d)):
        d.text((14, y + 30 + i * 19), ln, font=f, fill=(196, 192, 206))
    return c


def main():
    cls, out = sys.argv[1], sys.argv[2]
    mod = importlib.import_module(cls)
    os.makedirs(out, exist_ok=True)
    tiles = floor_tiles()
    cells = []
    for n, (name, line, paint) in enumerate(mod.DESIGNS, 1):
        f = Fig()
        paint(f)
        fig = f.render()
        fig.save(os.path.join(out, "%02d_figure.png" % n))
        c = cell(n, name, line, fig, tiles)
        c.convert("RGB").save(os.path.join(out, "%02d.png" % n))
        cells.append(c)
    cols, rows = 5, 2
    cw, ch = cells[0].size
    head = 70
    sheet = Image.new("RGB", (cols * cw + (cols + 1) * 10, head + rows * ch + (rows + 1) * 10), (16, 14, 22))
    d = ImageDraw.Draw(sheet)
    d.text((14, 14), mod.TITLE, font=ImageFont.truetype(FONT_B, 30), fill=(240, 236, 226))
    d.text((14 + d.textlength(mod.TITLE, font=ImageFont.truetype(FONT_B, 30)) + 20, 24),
           "Ten rough sketches. Art comes later: these show shape, weapon and colours only.",
           font=ImageFont.truetype(FONT, 18), fill=(170, 166, 184))
    for i, c in enumerate(cells):
        sheet.paste(c.convert("RGB"), (10 + (i % cols) * (cw + 10), head + 10 + (i // cols) * (ch + 10)))
    sheet.save(os.path.join(out, "..", "%s_sheet.png" % cls))


if __name__ == "__main__":
    sys.path.insert(0, HERE)
    main()
