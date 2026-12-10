"""A small pixel painter for the heroes' idles (the six new heroes, 10 Dec 2026): final art, at the heroes' own size and density.

One frame is a list of parts painted back to front. Each part is a shape of one material, cut out on a grid four times finer
than the picture and brought down to the picture's own pixels (a pixel is in the shape when at least half of it is), so a shape
keeps its true outline at any angle and the same shape always lands on the same pixels.
Each part is shaded from its own form, as the heroes are (a figure built solid and turned into pixel art, art rulebook Pixels 2):
a height is raised inside the shape (a limb is round across, a gown is a cone with folds in it), its slope gives the way the
surface faces, and the light from the upper left (Pixels 4) picks one of the material's tones. Where a part lies in front of
another, the part behind gets a seam of deep indigo (Pixels 5). Round the whole figure, one picture pixel of the friend's cyan at
110 of 255 (#23d1e1, the baked heroes' own edge). Glows are cyan only (Colour 3); no blur: every pixel is crisp.
"""
import math

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

SS = 4                       # the finer grid shapes are cut on
INK = (0x0E, 0x0C, 0x24)     # the seam (INK, src/art/kit.ts)
RIM = (0x23, 0xD1, 0xE1)     # the friend's edge, as the baked heroes have it
RIM_A = 110
LIGHT_DIR = np.array([-0.62, -0.78, 0.9])
LIGHT_DIR = LIGHT_DIR / np.linalg.norm(LIGHT_DIR)


def rgb(h):
    if isinstance(h, tuple):
        return h
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def mix(a, b, t):
    a, b = rgb(a), rgb(b)
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


class Mat:
    """A material's tones from dark to light (five, or as many as given); `cut` the light at which each tone starts."""

    def __init__(self, tones, cut=None, seam=None):
        self.tones = [rgb(t) for t in tones]
        n = len(self.tones)
        self.cut = cut or [(-0.95 + 1.9 * (i + 1) / n) for i in range(n - 1)]
        self.seam = rgb(seam) if seam else mix(self.tones[0], INK, 0.6)

    def pick(self, s):
        i = int(np.searchsorted(self.cut, s))
        return self.tones[min(i, len(self.tones) - 1)]


def ramp(base, n=5, dark="#120c2a", light="#fff4e0", lo=0.62, hi=0.45):
    """Tones from one colour: the darks cool toward indigo, the lights warm and pale (lit from the upper left)."""
    out = []
    for i in range(n):
        t = i / (n - 1) * 2 - 1           # -1 .. 1
        out.append(mix(base, dark, -t * lo) if t < 0 else mix(base, light, t * hi))
    return out


class Frame:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.parts = []
        self.glows = []     # (x, y, r, alpha): a faint crisp halo of cyan behind the figure
        self.ox, self.oy = 0, 0   # an offset laid on everything drawn (a part of the body moved as one, by whole pixels)

    # ---- shapes ---------------------------------------------------------------------------------------------------------------
    def _hi(self, fn):
        img = Image.new("L", (self.w * SS, self.h * SS), 0)
        fn(ImageDraw.Draw(img))
        return np.array(img) > 127

    def _down(self, hi, thr=0.5):
        cov = hi.reshape(self.h, SS, self.w, SS).mean(axis=(1, 3))
        return cov >= thr, cov

    def _o(self, pts):
        return [(p[0] + self.ox, p[1] + self.oy) + tuple(p[2:]) for p in pts]

    def poly(self, pts, mat, **kw):
        s = SS
        pts = self._o(pts)
        return self.add(self._hi(lambda d: d.polygon([(x * s + s / 2 - 0.5, y * s + s / 2 - 0.5) for x, y in pts], fill=255)),
                        mat, **kw)

    def tube(self, pts, widths, mat, **kw):
        """A shape along a line, as wide at each point as `widths` says (a limb, a haft, a strip of cloth): its outline joined."""
        pts = self._o(pts)
        if not isinstance(widths, (list, tuple)):
            widths = [widths] * len(pts)
        left, right = [], []
        n = len(pts)
        for i in range(n):
            x, y = pts[i]
            a = pts[max(i - 1, 0)]
            b = pts[min(i + 1, n - 1)]
            dx, dy = b[0] - a[0], b[1] - a[1]
            L = math.hypot(dx, dy) or 1.0
            nx, ny = -dy / L, dx / L
            r = widths[i] / 2.0
            left.append((x + nx * r, y + ny * r))
            right.append((x - nx * r, y - ny * r))
        pol = left + right[::-1]
        caps = kw.pop("caps", True)
        s = SS

        def dr(d):
            d.polygon([(x * s + s / 2 - 0.5, y * s + s / 2 - 0.5) for x, y in pol], fill=255)
            if caps:
                for (x, y), w in zip(pts, widths):
                    r = w / 2.0 * s
                    if r > 0.6 * s:
                        cx, cy = x * s + s / 2 - 0.5, y * s + s / 2 - 0.5
                        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)
        kw.setdefault("axis", (pts[-1][0] - pts[0][0], pts[-1][1] - pts[0][1]))
        return self.add(self._hi(dr), mat, **kw)

    def ell(self, cx, cy, rx, ry, mat, **kw):
        s = SS
        cx, cy = cx + self.ox, cy + self.oy
        return self.add(self._hi(lambda d: d.ellipse([(cx - rx) * s + s / 2 - 0.5, (cy - ry) * s + s / 2 - 0.5,
                                                      (cx + rx) * s + s / 2 - 0.5, (cy + ry) * s + s / 2 - 0.5], fill=255)),
                        mat, **kw)

    def dots(self, pts, color, **kw):
        """Pixels painted as they are (an eye, a stitch, a glint), in their place among the parts."""
        m = np.zeros((self.h, self.w), bool)
        cols = {}
        pts = self._o(pts)
        for p in pts:
            x, y = int(round(p[0])), int(round(p[1]))
            if 0 <= x < self.w and 0 <= y < self.h:
                m[y, x] = True
                cols[(y, x)] = rgb(p[2]) if len(p) > 2 else rgb(color)
        kw.setdefault("seam", None)
        self.parts.append({"mask": m, "flat": cols, "seam": kw.get("seam"), "glow": kw.get("glow", False),
                           "edge": kw.get("edge", True)})

    def sprite(self, x, y, rows, pal, seam="all", mat=None):
        """Pixels drawn by hand (a fist round a haft, an open hand), its top left at the whole pixel (x, y): each letter in
        `rows` a colour from `pal`, '.' left clear. Small things that must read exactly are drawn so, and only ever moved by
        whole pixels, never redrawn from shapes."""
        x, y = int(round(x + self.ox)), int(round(y + self.oy))
        m = np.zeros((self.h, self.w), bool)
        cols = {}
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch == "." or ch == " ":
                    continue
                a, b = x + i, y + j
                if 0 <= a < self.w and 0 <= b < self.h:
                    m[b, a] = True
                    cols[(b, a)] = rgb(pal[ch])
        self.parts.append({"mask": m, "flat": cols, "seam": seam, "glow": False, "edge": False, "mat": mat})

    def add(self, hi, mat, shade="form", thr=0.5, seam="all", glow=False, axis=None, bias=0.0, height=None, round_=3.0,
            vgrad=0.0, flat_color=None, edge=True, clip=None):
        m, cov = self._down(hi, thr)
        if clip is not None:
            m &= clip
        if not m.any():
            return m
        part = {"mask": m, "mat": mat, "seam": seam, "glow": glow, "edge": edge}
        if flat_color is not None or mat is None:
            part["flat"] = {(y, x): rgb(flat_color) for y, x in zip(*np.nonzero(m))}
        else:
            part["shade"] = self._shade(hi, m, shade, axis, bias, height, round_, vgrad)
        self.parts.append(part)
        return m

    def _shade(self, hi, m, shade, axis, bias, height, round_, vgrad):
        """The light on each pixel of a part: its height raised from the outline (rounder for a smaller `round_`), its slope
        the way it faces, the light from the upper left."""
        if shade == "flat":
            return np.full(m.shape, bias)
        d = ndimage.distance_transform_edt(hi) / SS
        d = d.reshape(self.h, SS, self.w, SS).mean(axis=(1, 3))
        if shade == "tube" and axis is not None:
            # round across its length only: the height from the distance to the outline, the slope taken across the axis
            hgt = np.sqrt(np.clip(d / round_, 0, 1))
        else:
            hgt = np.sqrt(np.clip(d / round_, 0, 1))
        if height is not None:
            hgt = hgt + height
        hgt = ndimage.gaussian_filter(hgt, 0.6)
        gy, gx = np.gradient(hgt)
        if shade == "tube" and axis is not None:
            ax = np.array(axis, float)
            ax /= (np.linalg.norm(ax) or 1.0)
            along = gx * ax[0] + gy * ax[1]
            gx, gy = gx - along * ax[0], gy - along * ax[1]
        k = 2.2
        nx, ny, nz = -gx * k, -gy * k, np.ones_like(gx)
        n = np.sqrt(nx * nx + ny * ny + nz * nz)
        s = (nx * LIGHT_DIR[0] + ny * LIGHT_DIR[1] + nz * LIGHT_DIR[2]) / n
        s = (s - 0.55) * 2.4 + bias
        if vgrad:
            ys = np.nonzero(m)[0]
            y0, y1 = ys.min(), ys.max()
            yy = np.arange(self.h)[:, None] * np.ones((1, self.w))
            s = s - vgrad * ((yy - y0) / max(1, y1 - y0) - 0.5)
        return s

    def glow(self, x, y, r=2.5, a=70):
        self.glows.append((x + self.ox, y + self.oy, r, a))

    # ---- the picture --------------------------------------------------------------------------------------------------------
    def render(self, rim=True):
        H, W = self.h, self.w
        ids = np.zeros((H, W), np.int32)
        col = np.zeros((H, W, 3), np.uint8)
        for i, p in enumerate(self.parts, 1):
            m = p["mask"]
            ys, xs = np.nonzero(m)
            if "flat" in p:
                for y, x in zip(ys, xs):
                    col[y, x] = p["flat"][(y, x)]
            else:
                s = p["shade"]
                mat = p["mat"]
                for y, x in zip(ys, xs):
                    col[y, x] = mat.pick(s[y, x])
            ids[m] = i
        out = col.copy()
        # seams: a pixel of a part lying next to a part in front of it (painted later) is that part's seam colour
        for y in range(H):
            for x in range(W):
                q = ids[y, x]
                if q == 0:
                    continue
                pq = self.parts[q - 1]
                if pq.get("glow") or "flat" in pq:
                    continue
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    a, b = x + dx, y + dy
                    if 0 <= a < W and 0 <= b < H and ids[b, a] > q:
                        pp = self.parts[ids[b, a] - 1]
                        sm = pp["seam"]
                        if sm == "all" or (sm == "cast" and (dx < 0 or dy < 0)):
                            out[y, x] = pq["mat"].seam
                            break
        # the outline on the shadow side: a pixel at the figure's edge with the empty to its right or below is a tone darker
        solid = ids > 0
        for y in range(H):
            for x in range(W):
                q = ids[y, x]
                if q == 0:
                    continue
                pq = self.parts[q - 1]
                if pq.get("glow") or "flat" in pq or not pq.get("edge", True):
                    continue
                if (x + 1 >= W or not solid[y, x + 1]) or (y + 1 >= H or not solid[y + 1, x]):
                    c = tuple(int(v) for v in out[y, x])
                    tones = pq["mat"].tones
                    if c in tones:
                        k = tones.index(c)
                        out[y, x] = tones[max(0, k - 1)] if k > 0 else pq["mat"].seam
        img = np.zeros((H, W, 4), np.uint8)
        # glows behind: crisp faint discs of cyan
        if self.glows:
            yy, xx = np.mgrid[0:H, 0:W]
            for gx, gy, r, a in self.glows:
                disc = ((xx - gx) ** 2 + (yy - gy) ** 2) <= r * r
                put = disc & (img[..., 3] < a)
                img[put] = (0x28, 0xDC, 0xF0, a)
        if rim:
            ring = np.zeros_like(solid)
            ring[:, 1:] |= solid[:, :-1]
            ring[:, :-1] |= solid[:, 1:]
            ring[1:, :] |= solid[:-1, :]
            ring[:-1, :] |= solid[1:, :]
            ring &= ~solid
            img[ring] = RIM + (RIM_A,)
        img[solid, :3] = out[solid]
        img[solid, 3] = 255
        return Image.fromarray(img, "RGBA")


# ---- motion helpers ---------------------------------------------------------------------------------------------------------
def ik(sh, target, l1, l2, bend=1):
    """Two bones from the shoulder (or hip) to a hand (or foot), each its own length, never stretched: the elbow (or knee)."""
    dx, dy = target[0] - sh[0], target[1] - sh[1]
    d = math.hypot(dx, dy)
    if d > l1 + l2 - 1e-6:
        raise ValueError("out of reach: %.2f > %.2f" % (d, l1 + l2))
    d = max(d, abs(l1 - l2) + 1e-6)
    a = math.atan2(dy, dx)
    b = math.acos(max(-1.0, min(1.0, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))))
    return (sh[0] + l1 * math.cos(a + bend * b), sh[1] + l1 * math.sin(a + bend * b))


def rot(p, c, ang):
    s, k = math.sin(ang), math.cos(ang)
    x, y = p[0] - c[0], p[1] - c[1]
    return (c[0] + x * k - y * s, c[1] + x * s + y * k)


def wave(t, k=1, ph=0.0):
    """A loop's own wave: `k` whole turns over the loop, so the last frame runs into the first."""
    return math.sin(2 * math.pi * (k * t + ph))


def step(v):
    """A whole-pixel step (rigid parts move by whole pixels, so they never shimmer)."""
    return math.floor(v + 0.5)


def flicker(t, seed, ks=(3, 5, 8, 11)):
    """A flame's loop-true flicker, 0..1, from waves of whole turns."""
    v = 0.0
    tot = 0.0
    for i, k in enumerate(ks):
        a = 1.0 / (i + 1)
        v += a * math.sin(2 * math.pi * (k * t + seed * (0.37 + 0.11 * i)))
        tot += a
    return 0.5 + 0.5 * v / tot
