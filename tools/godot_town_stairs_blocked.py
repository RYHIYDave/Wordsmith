#!/usr/bin/env python3
"""THE TOWN'S STAIRS BLOCKED: the picture(s) of the stairwell in the castle hall's floor, filled with the fallen stone.

His words, from the queue's drop box, 29 Nov 2026, 09:27: “id like the stairs to be blocked in the town after you go down to
floor 1.  when you start the game after youve gone down to floor 1 and the stairs have crumbled, you start not back in town, but
at the start of floor 1 as you would right after going down the stairs.  i dont want new players going down the stairs after
coming back to town in say floor 2 and ending up back on floor 1.  that will teach them to use the waypoint system.”

  python3 tools/godot_town_stairs_blocked.py            writes godot/assets/town/stairs_blocked.png and .json
  python3 tools/godot_town_stairs_blocked.py <folder>   also writes there what it is made of, enlarged, to look at
  python3 tools/godot_town_stairs_blocked.py <folder> <n>   another laying of the pieces (the picture is laying 4)
  (needs numpy and Pillow; about two seconds; then `godot --headless --path godot --import`)

WHAT IT PAINTS. The town's look's own picture "stairs down" (godot/assets/looks/town.png, by town_pics.json: the well, its
kerb, its steps; painted by src/art/crypt_ways.ts makeStairwellOf at TOWN_STAIRS) with the well filled by the same fall that
closed floor 1's arch (godot/scripts/cave_in.gd): great blocks of the stairwell's cut stone, broken masonry, rough stones,
dark gaps, a little moss, the pale dust of it; in that script's own colours (its LIGHT to DEEP, EDGE, MOSS, DUST, HOLE), brought
down to the hall's light as the look's own picture brings floor 1's stone down; with them a few pieces of the hall's own stone
(the top treads of the flight and the well's upper courses were the hall's), in the colours the look paints its kerb in. Every
pixel of the kerb is the look's, untouched, and nothing is painted outside its picture: the stone lies within the kerb.

HOW. The well, its kerb and its twelve steps are set up as they are painted (the same measures), and each piece of the fall is a
solid of flat faces (a cut block with corners knocked off, a tread snapped off the flight, a wedge of the arch, a rough stone),
tumbled and laid on what lies under it. The eye's line through each picture pixel finds the nearest face; that face is toned by
how it is turned to the light from the upper left (the top lightest, what looks down the screen and left in between, what looks
right darkest), darker in another piece's shadow and darker the deeper it lies; where a piece ends against a nearer one, its
dark edge. In the town's own grain: one picture pixel to a pixel, as its kerb is painted.

WHAT STANDS. What rises more than a little over the kerb's top is cut out as pictures of its own, each with the point of the
floor it stands on (`stands`): the game stands them in the depth's order, so that he is drawn before or behind them rightly.
The rest is one flat picture (`flat`), in place of "stairs down".
"""
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
LOOKS = ROOT / "godot/assets/looks"
OUT = ROOT / "godot/assets/town"

# --- the well's measures (src/art/town_ways.ts TOWN_STAIRS; src/art/crypt_ways.ts STEP, DROP) ---------------------------------
LONG = 3.0
WIDE = 2.0
KERB = 0.22
KERB_PX = 10.0
STEP = 0.25
DROP = 6.0
TOP = 30  # rows added over the look's picture, for what rises over the kerb

# --- the eye (one tile a diamond 64 by 32 picture pixels; a height drawn pixel for pixel) -----------------------------------
U = 32.0 * math.sqrt(2.0)  # a tile's side, in the solid's own units
S = 32.0 / U               # picture pixels across for a unit along x (less one along y)
C = math.sqrt(3.0) / 2.0   # picture pixels up for a unit of height
EYE = np.array([1.0, 1.0, S / C])
EYE /= np.linalg.norm(EYE)
LIGHT_DIR = np.array([-0.55, 0.32, 0.86])
LIGHT_DIR /= np.linalg.norm(LIGHT_DIR)

# --- the fall's colours: cave_in.gd's, in the hall's light -------------------------------------------------------------------
# (the look's own picture brings floor 1's stone down to the hall's light, its deepest tones the most: so here, the shadows by
# DOWN and the lit faces a little less, so that fresh-broken stone lies paler than the worn kerb round it)
DOWN = 0.74


def _hex(s, k=1.0):
    s = s.lstrip("#")
    return tuple(int(round(int(s[i:i + 2], 16) * k)) for i in (0, 2, 4))


# (deepest shadow to the lit top of a stone: cave_in.gd DEEP, DARK, MID, LIT, LIGHT)
TONES = [_hex(c, k) for c, k in (("#2c2f24", DOWN), ("#3f4334", DOWN), ("#5a5e48", 0.8), ("#73775c", 0.84), ("#8f9372", 0.86))]
RIM = tuple(min(255, int(round(v * 1.14))) for v in TONES[4])
# (THE HALL'S OWN STONE, for the treads snapped off the top of the flight and the well's upper courses: the colours the look's own
# picture paints its kerb in, from its deepest seam to its lit lip)
HALL = [_hex(c) for c in ("#1e1a16", "#312e29", "#433e37", "#555047", "#625e55")]
HALL_RIM = _hex("#726d62")
EDGE = _hex("#171a12", DOWN)
MOSS = _hex("#4a5a33", DOWN)
MOSS_DARK = _hex("#35421f", DOWN)
MOSS_LIGHT = _hex("#5f7040", DOWN)
DUST = _hex("#8e8b70", 0.86)
HOLE = _hex("#0d0f0a", 0.8)


def hash2(x, y, seed):
    """A number from 0 to 1 for each picture pixel, the same every time."""
    h = (np.asarray(x, dtype=np.int64) * 374761393 + np.asarray(y, dtype=np.int64) * 668265263 + seed * 2147483647) & 0xFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    h = h ^ (h >> 16)
    return (h & 0xFFFF) / 65535.0


# --- solids ------------------------------------------------------------------------------------------------------------------

def rot(yaw, pitch, roll):
    """Turned about the upright by `yaw`, tipped end up by `pitch`, rolled on its length by `roll` (degrees)."""
    y, p, r = (math.radians(v) for v in (yaw, pitch, roll))
    rz = np.array([[math.cos(y), -math.sin(y), 0], [math.sin(y), math.cos(y), 0], [0, 0, 1]])
    ry = np.array([[math.cos(p), 0, -math.sin(p)], [0, 1, 0], [math.sin(p), 0, math.cos(p)]])
    rx = np.array([[1, 0, 0], [0, math.cos(r), -math.sin(r)], [0, math.sin(r), math.cos(r)]])
    return rz @ ry @ rx


class Solid:
    """A solid of flat faces: every point P with N . P <= c for each of its faces."""

    def __init__(self, N, c, kind, at, R=None, half=None):
        self.N = np.asarray(N, dtype=float)
        self.c = np.asarray(c, dtype=float)
        self.kind = kind          # "block", "tread", "wedge", "stone", "fill", or what is the well's own: "well"
        self.at = np.asarray(at, dtype=float)
        self.R = R if R is not None else np.eye(3)
        self.half = np.asarray(half if half is not None else [1, 1, 1], dtype=float)
        self.moss = 0.0
        self.crack = None
        self.dust = 0.0
        self.seed = 0
        self.shade = 0
        self.hall = False  # of the hall's own stone, not the stairwell's

    def cut(self, n, c):
        self.N = np.vstack([self.N, n])
        self.c = np.append(self.c, c)


def box(at, half, R, kind="block"):
    N = []
    c = []
    for i in range(3):
        a = R[:, i]
        N.append(a)
        c.append(a @ at + half[i])
        N.append(-a)
        c.append(-(a @ at) + half[i])
    return Solid(N, c, kind, at, R, half)


def knock(s, rng, n=1, deep=(0.18, 0.4)):
    """A corner knocked off a cut block, `n` times."""
    for _ in range(n):
        sg = rng.choice([-1.0, 1.0], size=3)
        w = rng.uniform(0.6, 1.4, size=3)
        nrm = (s.R * (sg * w)).sum(axis=1)
        nrm /= np.linalg.norm(nrm)
        corner = s.at + s.R @ (sg * s.half)
        s.cut(nrm, nrm @ corner - rng.uniform(*deep) * float(min(s.half)) * 2.0)


def snap(s, rng, end=1.0):
    """An end of it snapped off, rough and aslant."""
    a = s.R[:, 0] * end
    nrm = a + s.R[:, 1] * rng.uniform(-0.45, 0.45) + s.R[:, 2] * rng.uniform(-0.45, 0.45)
    nrm /= np.linalg.norm(nrm)
    s.cut(nrm, nrm @ (s.at + a * s.half[0] * rng.uniform(0.45, 0.8)))
    # (and a second break across it, so that the end is not one flat face)
    n2 = a + s.R[:, 1] * rng.uniform(-0.9, 0.9) + s.R[:, 2] * rng.uniform(-0.3, 0.3)
    n2 /= np.linalg.norm(n2)
    s.cut(n2, n2 @ (s.at + a * s.half[0] * rng.uniform(0.5, 0.85)))


def wedge(at, half, R, taper):
    """A stone of the stairwell's arch: its two ends leaning in toward each other."""
    s = box(at, half, R, "wedge")
    for end in (1.0, -1.0):
        nrm = s.R[:, 0] * end * math.cos(math.radians(taper)) + s.R[:, 2] * math.sin(math.radians(taper))
        s.cut(nrm, nrm @ (at + s.R[:, 0] * end * half[0] * 0.86))
    return s


def stone(at, radii, R, rng, faces=14):
    """A rough stone: faces laid round a lump, none of them square to another."""
    N = []
    c = []
    for i in range(faces):
        # (spread evenly round it, then each thrown off a little)
        z = 1.0 - 2.0 * (i + 0.5) / faces
        r = math.sqrt(max(0.0, 1.0 - z * z))
        a = i * 2.399963 + rng.uniform(-0.5, 0.5)
        d = np.array([r * math.cos(a), r * math.sin(a), z]) + rng.uniform(-0.28, 0.28, size=3)
        d /= np.linalg.norm(d)
        n = R @ d
        reach = math.sqrt(((np.asarray(radii) * d) ** 2).sum()) * rng.uniform(0.74, 1.0)
        N.append(n)
        c.append(n @ at + reach)
    return Solid(N, c, "stone", at, R, radii)


# --- the well's own: what hides the fall, and what it lies on ---------------------------------------------------------------

def well_solids():
    out = []
    kh = KERB_PX / C
    big = 1e6
    X = np.array([1.0, 0, 0])
    Y = np.array([0, 1.0, 0])
    Z = np.array([0, 0, 1.0])

    def slab(x0, x1, y0, y1, ztop):
        return Solid([X, -X, Y, -Y, Z], [x1 * U, -x0 * U, y1 * U, -y0 * U, ztop], "well", [0, 0, 0])

    # the kerb: its two long sides and its lower end
    out.append(slab(0.0, LONG + KERB, -KERB, 0.0, kh))
    out.append(slab(0.0, LONG + KERB, WIDE, WIDE + KERB, kh))
    out.append(slab(LONG, LONG + KERB, -KERB, WIDE + KERB, kh))
    # the hall's floor round it
    out.append(slab(-big, big, WIDE, big, 0.0))
    out.append(slab(LONG, big, -big, big, 0.0))
    out.append(slab(-big, big, -big, 0.0, 0.0))
    out.append(slab(-big, 0.0, -big, big, 0.0))
    # the steps: the k-th tread DROP * k down, a STEP long
    for k in range(1, int(LONG / STEP) + 1):
        out.append(slab((k - 1) * STEP, k * STEP, 0.0, WIDE, -DROP * k / C))
    return out


def stairs_z(al):
    """How high the flight's own stone is at `al` tiles down it (units; under the floor)."""
    k = np.floor(np.clip(al, 0.0, LONG - 1e-6) / STEP) + 1
    return -DROP * k / C


# --- the eye's lines ---------------------------------------------------------------------------------------------------------

class View:
    def __init__(self, w, h, ox, oy):
        self.w = w
        self.h = h
        self.ox = ox
        self.oy = oy
        px, py = np.meshgrid(np.arange(w) + 0.5, np.arange(h) + 0.5)
        a = (px - ox) / S
        b = (py - oy) * 2.0 / S
        self.P0 = np.stack([(a + b) / 2.0, (b - a) / 2.0, np.zeros_like(a)], axis=-1)

    def screen(self, P):
        P = np.asarray(P, dtype=float)
        return np.array([self.ox + (P[..., 0] - P[..., 1]) * S, self.oy + (P[..., 0] + P[..., 1]) * S / 2.0 - P[..., 2] * C])


def span(s, P0, d):
    """Along the lines P0 + t d: where each is inside the solid, from `lo` to `hi`, and the face it leaves by at `hi`."""
    nd = s.N @ d
    np0 = P0 @ s.N.T
    with np.errstate(divide="ignore", invalid="ignore"):
        t = (s.c - np0) / nd
    up = nd > 1e-9
    dn = nd < -1e-9
    flat = ~(up | dn)
    hi_all = np.where(up, t, np.inf)
    hi = hi_all.min(axis=-1)
    face = hi_all.argmin(axis=-1)
    lo = np.where(dn, t, -np.inf).max(axis=-1)
    if flat.any():
        out = (np0[..., flat] > s.c[flat]).any(axis=-1)
        hi = np.where(out, -np.inf, hi)
    return lo, hi, face


def render(view, solids):
    """For each picture pixel: which solid is nearest the eye (-1 none), by which face, and where."""
    depth = np.full((view.h, view.w), -np.inf)
    who = np.full((view.h, view.w), -1, dtype=np.int32)
    face = np.zeros((view.h, view.w), dtype=np.int32)
    for i, s in enumerate(solids):
        lo, hi, f = span(s, view.P0, EYE)
        hit = (lo < hi) & (hi > depth) & np.isfinite(hi)
        depth[hit] = hi[hit]
        who[hit] = i
        face[hit] = f[hit]
    P = view.P0 + np.where(np.isfinite(depth), depth, 0.0)[..., None] * EYE
    return who, face, depth, P


def shadowed(P, nrm, solids):
    """Whether the light is kept off each point by a solid (from just off its own face)."""
    Q = P + nrm * 0.35
    dark = np.zeros(P.shape[:2], dtype=bool)
    for s in solids:
        lo, hi, _ = span(s, Q, LIGHT_DIR)
        dark |= (lo < hi) & (hi > 0.05)
    return dark


# --- laying the fall ---------------------------------------------------------------------------------------------------------

class Bed:
    """How high what is laid lies, over the well's plan (so that the next piece is laid on it)."""
    STEP = 0.04

    def __init__(self):
        self.al = np.arange(0.0, LONG + 1e-6, self.STEP) + self.STEP / 2
        self.ac = np.arange(0.0, WIDE + 1e-6, self.STEP) + self.STEP / 2
        self.A, self.B = np.meshgrid(self.al, self.ac)
        self.z = stairs_z(self.A)
        self.P0 = np.stack([self.A * U, self.B * U, np.zeros_like(self.A)], axis=-1)

    def add(self, s):
        lo, hi, _ = span(s, self.P0, np.array([0.0, 0.0, 1.0]))
        hit = (lo < hi) & np.isfinite(hi)
        self.z = np.where(hit, np.maximum(self.z, hi), self.z)

    def under(self, al, ac, r, q=0.6):
        m = (self.A - al) ** 2 + (self.B - ac) ** 2 <= max(r, self.STEP) ** 2
        if not m.any():
            return float(stairs_z(np.array(al)))
        return float(np.quantile(self.z[m], q))


FILL_FROM = 0.34   # tiles down the flight
FILL_FOOT = -15.0  # picture pixels over the floor there
FILL_RISE = 14.0   # picture pixels a tile
FILL_TOP = -8.0
MOUND = 23.0       # picture pixels: how high the heap's middle lies over the bed, under its pieces
SPACE = 0.8        # how near two pieces of a lot may lie, of their two reaches: under 1, they jam into each other
HIGH = 16.0        # picture pixels over the kerb's top: nothing is laid with its foot higher than a little under this


def fill_top(al):
    """The bed of small rubble under the pieces: up the flight from its second step, to a little under the floor."""
    return np.minimum(FILL_FOOT + (np.asarray(al) - FILL_FROM) * FILL_RISE, FILL_TOP) / C


def lay(seed=4):
    """The fall, laid: the bed of small rubble, then the pieces, the greatest first. `seed`: which laying (the picture is seed 4's,
    chosen by eye among the layings looked at; a second argument to the tool paints another)."""
    rng = np.random.default_rng(seed)
    deco = np.random.default_rng(seed + 77)
    bed = Bed()
    pieces = []

    def keep(s, al, ac, r):
        # (within the kerb: nothing of it past the well's own walls, nor over its open top end)
        for n, c in ((np.array([1.0, 0, 0]), (LONG - 0.03) * U), (np.array([-1.0, 0, 0]), -0.04 * U), (np.array([0, 1.0, 0]), (WIDE - 0.03) * U), (np.array([0, -1.0, 0]), -0.03 * U)):
            s.cut(n, c)
        s.seed = int(rng.integers(1, 1 << 30))
        s.al = al
        s.ac = ac
        s.r = r
        bed.add(s)
        pieces.append(s)
        return s

    # THE BED OF SMALL RUBBLE: a ramp up the flight, then level, a little under the floor
    X = np.array([1.0, 0, 0])
    Y = np.array([0, 1.0, 0])
    Z = np.array([0, 0, 1.0])
    slope = FILL_RISE / C / U
    ramp = np.array([-slope, 0, 1.0])
    fill = Solid([-X, X, -Y, Y, Z, ramp / np.linalg.norm(ramp)], [-FILL_FROM * U, LONG * U, 0.0, WIDE * U, FILL_TOP / C, (FILL_FOOT / C - slope * FILL_FROM * U) / np.linalg.norm(ramp)], "fill", [0, 0, 0])
    fill.seed = 7
    fill.al = 1.5
    fill.ac = 1.0
    bed.z = np.maximum(bed.z, fill_top(bed.A))
    # (THE HEAP'S OWN SHAPE: the pieces lie on a mound, highest a little down the flight from its middle, its foot at the bed)
    bed.z = np.maximum(bed.z, (FILL_TOP + MOUND * np.exp(-((bed.A - 1.75) / 0.95) ** 2 - ((bed.B - 1.1) / 0.66) ** 2)) / C)
    pieces.append(fill)

    # THE GREAT PIECES, each laid by hand: cave_in.gd's three great blocks of the stairwell's roof; a slab of it tipped up on its
    # edge against them; a tread snapped off the top of the flight (the hall's own stone); a stone of its arch
    #   kind, al, ac, half (along, across, high), yaw, pitch, roll, sunk, corners knocked off, snapped
    great = [
        ("block", 2.02, 0.46, (20.0, 12.0, 9.0), 8.0, 5.0, -5.0, 4.0, 2, False),
        ("block", 1.02, 1.36, (19.0, 12.0, 9.0), 82.0, -6.0, 7.0, 4.0, 2, False),
        ("block", 2.50, 1.44, (17.0, 11.5, 8.5), -10.0, 7.0, 6.0, 4.0, 2, True),
        ("slab", 1.72, 1.02, (19.0, 11.0, 4.2), 6.0, 3.0, -40.0, 3.0, 1, True),
        ("tread", 0.80, 0.56, (19.0, 8.5, 3.4), 84.0, 6.0, 5.0, 1.0, 1, True),
        ("wedge", 2.72, 0.60, (11.0, 8.0, 6.5), 30.0, 8.0, -6.0, 2.0, 1, False),
    ]
    for kind, al, ac, half, yaw, pitch, roll, sink, kn, snapped in great:
        half = np.asarray(half)
        R = rot(yaw, pitch, roll)
        r = float(max(half[0], half[1])) / U
        z0 = bed.under(al, ac, min(0.3, r * 0.7), 0.5) - sink
        at = np.array([al * U, ac * U, z0 + float(np.abs(R[2, :]) @ half)])
        s = wedge(at, half, R, 14.0) if kind == "wedge" else box(at, half, R, "tread" if kind == "slab" else kind)
        if snapped:
            snap(s, rng, -1.0)
        knock(s, rng, kn, (0.14, 0.3))
        s.crack = (deco.uniform(-0.4, 0.4), deco.uniform(-0.5, 0.5), deco.uniform(0.5, 1.2))
        s.moss = 0.22 if deco.random() < 0.6 else 0.0
        s.dust = 0.05
        s.hall = kind == "tread"
        keep(s, al, ac, r)

    def free(al, ac, r):
        return all((p.al - al) ** 2 + (p.ac - ac) ** 2 > ((r + p.r) * SPACE) ** 2 for p in pieces if p.kind != "fill")

    def scatter(n, make, al_range, tries=80, top=None):
        made = 0
        for _ in range(n):
            for _try in range(tries):
                al = rng.uniform(*al_range)
                ac = rng.uniform(0.0, WIDE)
                # (thinner at the top of the flight, where the first steps still show)
                if al < 0.9 and rng.random() > (al - 0.1) / 0.8:
                    continue
                s, r, sink = make()
                if not (r * 0.8 < al < LONG - r * 0.8 and r * 0.8 < ac < WIDE - r * 0.8):
                    continue
                if not free(al, ac, r):
                    continue
                z0 = bed.under(al, ac, r * 0.7, 0.55) - sink
                if top is not None and z0 > top:
                    continue
                # (low along the far wall: nothing there stands over the kerb's top, as if it lay on the kerb)
                if ac < 0.42 and z0 + 2.0 * _reach_down(s) > (KERB_PX + 1.0) / C:
                    continue
                keep(_moved(s, np.array([al * U, ac * U, z0 + _reach_down(s)])), al, ac, r)
                made += 1
                break
        return made

    def make_block(lo=1.0, tilt=14.0):
        def f():
            half = np.array([rng.uniform(8.5, 14.0), rng.uniform(6.0, 9.0), rng.uniform(5.5, 8.5)]) * lo
            R = rot(float(rng.choice([0.0, 90.0])) + rng.uniform(-24, 24), rng.uniform(-tilt, tilt), rng.uniform(-tilt, tilt))
            if rng.random() < 0.2:
                s = wedge(np.zeros(3), half, R, rng.uniform(10, 16))
            else:
                s = box(np.zeros(3), half, R)
            if rng.random() < 0.4:
                snap(s, rng, 1.0 if rng.random() < 0.5 else -1.0)
            knock(s, rng, int(rng.integers(1, 3)))
            if deco.random() < 0.5:
                s.crack = (deco.uniform(-0.5, 0.5), deco.uniform(-0.6, 0.6), deco.uniform(0.5, 1.2))
            s.moss = 0.22 if deco.random() < 0.35 else 0.0
            s.dust = 0.04
            s.hall = deco.random() < 0.2
            s.shade = 1 if deco.random() < 0.15 else 0
            return s, float(max(half[0], half[1])) / U, rng.uniform(1.0, 3.0) * lo
        return f

    def make_stone(lo, hi):
        def f():
            rad = np.array([rng.uniform(lo, hi), rng.uniform(lo * 0.8, hi * 0.75), rng.uniform(lo * 0.65, hi * 0.6)])
            R = rot(rng.uniform(0, 360), rng.uniform(-25, 25), rng.uniform(-25, 25))
            s = stone(np.zeros(3), rad, R, rng, faces=int(rng.integers(11, 16)))
            s.moss = 0.18 if deco.random() < 0.3 else 0.0
            s.dust = 0.03
            s.shade = 1 if deco.random() < 0.2 else 0
            return s, float(max(rad[0], rad[1])) / U, rng.uniform(0.8, 2.5) * (hi / 11.0)
        return f

    def next_lot(k):
        for p in pieces:
            if p.kind != "fill":
                p.r *= k

    # BROKEN MASONRY AND ROUGH STONES round and between them
    scatter(12, make_block(1.0, 8.0), (0.45, LONG))
    scatter(12, make_stone(6.0, 10.0), (0.3, LONG))
    # (a second lot over them, smaller: nothing piled higher than a little over the kerb)
    next_lot(0.55)
    high = (KERB_PX + HIGH) / C
    scatter(6, make_block(0.8, 12.0), (0.9, LONG), top=high - 13.0)
    scatter(16, make_stone(3.5, 6.5), (0.2, LONG), top=high - 7.0)
    # (and the small stuff: in the gaps, on the top steps)
    next_lot(0.5)
    scatter(22, make_stone(2.0, 3.6), (0.08, LONG), top=high - 4.0)
    return pieces


def _reach_down(s):
    """How far under its own middle a solid reaches (so that it is laid with its lowest point where it is put)."""
    if s.kind == "stone":
        return float(math.sqrt((((s.R.T @ np.array([0, 0, 1.0])) * s.half) ** 2).sum())) * 0.9
    return float(np.abs(s.R[2, :]) @ s.half)


def _moved(s, to):
    t = Solid(s.N, s.c + s.N @ (to - s.at), s.kind, to, s.R, s.half)
    t.moss = s.moss
    t.crack = s.crack
    t.dust = s.dust
    t.hall = s.hall
    t.shade = s.shade
    return t


# --- painting ------------------------------------------------------------------------------------------------------------------

def paint(view, well, pieces, base_rgba):
    """The picture: `base_rgba` (the look's own, on the wider canvas) with the fall painted where a piece is nearest the eye.
    Returns the picture, which piece owns each pixel (-1 the well's own) and how high over the floor each of its points is."""
    solids = well + pieces
    n_well = len(well)
    who, face, depth, P = render(view, solids)
    h, w = who.shape
    ys, xs = np.mgrid[0:h, 0:w]
    nrm = np.zeros((h, w, 3))
    for i, s in enumerate(solids):
        m = who == i
        if m.any():
            nrm[m] = s.N[face[m]] / np.linalg.norm(s.N[face[m]], axis=-1, keepdims=True)
    lit = nrm @ LIGHT_DIR
    dark = shadowed(P, nrm, solids)
    z_px = P[..., 2] * C

    tone = np.select([lit > 0.56, lit > 0.36, lit > 0.06, lit > -0.7], [4, 3, 2, 1], 0)
    # (in another's shadow; and the deeper under the floor the darker, as cave_in.gd shades what is deep in the stairwell)
    tone = tone - dark.astype(int) * np.where(tone == 4, 2, 1)
    tone = tone - ((z_px < 1.0) & (tone >= 3)).astype(int) - (z_px < -9.0).astype(int)
    # (the stone's own grain: a fleck a tone down here and there, fewer a tone up)
    g = hash2(xs, ys, 11)
    tone = tone - ((g < 0.03) & (tone >= 2)).astype(int) + ((g > 0.975) & (tone >= 1) & (tone <= 3)).astype(int)
    # (and one piece is not as pale as the next)
    for i, s in enumerate(solids):
        if i >= n_well and s.shade:
            tone = tone - ((who == i) & (tone >= 2)).astype(int) * s.shade
    tone = np.clip(tone, 0, 4)

    out = base_rgba.copy()
    is_piece = who >= n_well
    rgb = np.array(TONES)[tone]
    for i, s in enumerate(solids):
        if i >= n_well and s.hall:
            m = who == i
            rgb[m] = np.array(HALL)[tone[m]]

    for i, s in enumerate(solids):
        if i < n_well:
            continue
        m = who == i
        if not m.any():
            continue
        if s.kind == "fill":
            # THE SMALL RUBBLE between the pieces: grit and chips, dark, the gaps darkest
            v = hash2(xs // 3 + (ys // 2 % 2), ys // 2, 91)
            sp = hash2(xs, ys, 92)
            t = np.where(v > 0.72, 2, np.where(v > 0.38, 1, 0))
            t = t - dark.astype(int)
            t = t - (z_px < -4.0).astype(int)
            col = np.array([HOLE, TONES[0], TONES[1], TONES[2]])[np.clip(t + 1, 0, 3)]
            # (seams between the chips)
            seam = (hash2(xs // 3 + (ys // 2 % 2), ys // 2, 91) != hash2((xs + 1) // 3 + (ys // 2 % 2), ys // 2, 91)) & (sp < 0.55)
            col = np.where(seam[..., None], np.array(HOLE), col)
            col = np.where(((sp > 0.955) & ~dark)[..., None], np.array(DUST), col)
            rgb[m] = col[m]
            continue
        local = (P - s.at) @ s.R  # along, across, up in the piece's own lines
        # (a cut block's or a tread's dressed face: quieter than a rough stone's, a mason's line near its edge)
        if s.crack is not None:
            a, b, wob = s.crack
            u = local[..., 0] / max(1.0, s.half[0])
            v = local[..., 1] / max(1.0, s.half[1])
            line = np.abs((u - a) * 0.9 + (v - b) * 0.25 + 0.12 * np.sin(v * 6.0 * wob + s.seed % 7)) * s.half[0]
            crack = m & (line < 0.62) & (np.abs(v) < 0.95)
            rgb[crack & (tone >= 2)] = TONES[1]
            rgb[crack & (tone < 2)] = TONES[0]
        if s.moss > 0:
            # (a patch or two of it on what was the old stair's upper side, as it grew on the treads: thick at its middle, ragged
            # and thin at its edge, darker down the screen and to the right)
            up = m & (nrm[..., 2] > 0.55) & (tone >= 3)
            if up.any():
                yy, xx = np.where(up)
                pr = np.random.default_rng(s.seed)
                for _ in range(1 + int(pr.random() < 0.5)):
                    k = int(pr.integers(0, len(xx)))
                    cx, cy = float(xx[k]), float(yy[k])
                    rr = pr.uniform(3.5, 7.5)
                    d = np.sqrt(((xs - cx) / (rr * 1.5)) ** 2 + ((ys - cy) / rr) ** 2) + 0.5 * (hash2(xs // 2, ys // 2, s.seed % 9973) - 0.5)
                    thin = hash2(xs, ys, 6)
                    mm = up & ((d < 0.55) | ((d < 1.0) & (thin < 0.5)))
                    low = (xs - cx) * 0.5 + (ys - cy) > 0.0
                    rgb[mm & ~low] = MOSS
                    rgb[mm & low] = MOSS_DARK
                    rgb[mm & (thin > 0.93)] = MOSS_LIGHT
        if s.dust > 0:
            dd = m & (nrm[..., 2] > 0.6) & ~dark & (hash2(xs, ys, s.seed % 7919 + 3) < s.dust)
            rgb[dd] = DUST

    # where the top of a piece meets its side: a line of shadow under its lip (cave_in.gd's blocks)
    up_who = np.roll(who, 1, axis=0)
    up_top = np.roll(nrm[..., 2] > 0.8, 1, axis=0)
    lip = is_piece & (up_who == who) & up_top & (nrm[..., 2] < 0.45)
    lip[0, :] = False
    for i, s in enumerate(solids):
        if i >= n_well and s.kind in ("block", "tread", "wedge"):
            mm = lip & (who == i)
            rgb[mm] = TONES[0]

    # a cut block's top catches the light along its edges up the screen and to the left (as the kerb's lip does)
    same_up = (np.roll(who, 1, axis=0) == who) & (np.roll(face, 1, axis=0) == face)
    same_left = (np.roll(who, 1, axis=1) == who) & (np.roll(face, 1, axis=1) == face)
    rim = is_piece & (nrm[..., 2] > 0.8) & (tone == 4) & ~(same_up & same_left)
    for i, s in enumerate(solids):
        if i >= n_well and s.kind in ("block", "tread", "wedge"):
            rgb[rim & (who == i)] = HALL_RIM if s.hall else RIM

    # each piece's dark edge, where it ends against a nearer piece or against what is the well's own
    edge = np.zeros((h, w), dtype=bool)
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        nw = np.roll(who, (dy, dx), axis=(0, 1))
        nd = np.roll(depth, (dy, dx), axis=(0, 1))
        other = nw != who
        behind = nd > depth + 0.6
        e = is_piece & other & (behind | (nw < n_well))
        if dy == 1:
            e[0, :] = False
        if dy == -1:
            e[-1, :] = False
        if dx == 1:
            e[:, 0] = False
        if dx == -1:
            e[:, -1] = False
        edge |= e
    fill_id = n_well
    edge &= who != fill_id
    rgb[edge] = EDGE

    out[is_piece, 0:3] = rgb[is_piece]
    out[is_piece, 3] = 255
    owner = np.where(is_piece, who - n_well, -1)
    return out, owner, z_px, dark, who < n_well


def main():
    pics = json.loads((LOOKS / "town_pics.json").read_text())
    x, y, w, h, ax, ay = pics["stairs down"][:6]
    sheet = Image.open(LOOKS / "town.png").convert("RGBA")
    own = np.array(sheet.crop((x, y, x + w, y + h)))
    base = np.zeros((h + TOP, w, 4), dtype=np.uint8)
    base[TOP:, :, :] = own
    view = View(w, h + TOP, ax, ay + TOP)
    well = well_solids()
    pieces = lay(int(sys.argv[2])) if len(sys.argv) > 2 else lay()

    full, owner, z_px, dark, is_well = paint(view, well, pieces, base)

    # WHAT STANDS: each piece with a point more than a little over the kerb's top
    tall = []
    for i, s in enumerate(pieces):
        m = owner == i
        if s.kind != "fill" and m.any() and float(z_px[m].max()) > KERB_PX + 2.5:
            tall.append(i)
    low = [s for i, s in enumerate(pieces) if i not in tall]
    flat, _, _, _, _ = paint(view, well, low, base)
    # (the flat picture is the whole of it where nothing stands, and what lies behind where something does)
    stand_px = np.isin(owner, tall)
    flat = np.where(stand_px[..., None], flat, full)

    # the sheet: the flat picture, then each standing piece cut to its own pixels
    rows = np.where(flat[..., 3].any(axis=1))[0]
    y0 = int(rows.min())
    flat_c = flat[y0:]
    stands = []
    for i in tall:
        m = owner == i
        yy, xx = np.where(m)
        r = (int(xx.min()), int(yy.min()), int(xx.max()) + 1, int(yy.max()) + 1)
        im = np.zeros((r[3] - r[1], r[2] - r[0], 4), dtype=np.uint8)
        sub = m[r[1]:r[3], r[0]:r[2]]
        im[sub] = full[r[1]:r[3], r[0]:r[2]][sub]
        s = pieces[i]
        foot = np.round(view.screen(np.array([s.al * U, s.ac * U, 0.0])))
        stands.append({"im": im, "rect": r, "foot": foot, "al": s.al, "ac": s.ac})
    stands.sort(key=lambda t: t["al"] + t["ac"])
    W = max(flat_c.shape[1], 256)
    px = 0
    py = flat_c.shape[0] + 1
    row_h = 0
    spots = []
    for t in stands:
        hh, ww = t["im"].shape[:2]
        if px + ww > W:
            px = 0
            py += row_h + 1
            row_h = 0
        spots.append((px, py))
        px += ww + 1
        row_h = max(row_h, hh)
    H = py + row_h
    out = np.zeros((H, W, 4), dtype=np.uint8)
    out[:flat_c.shape[0], :flat_c.shape[1]] = flat_c
    meta = {
        "what": "The town's stairs blocked: the stairwell in the hall's floor, filled with the fallen stone (tools/godot_town_stairs_blocked.py). Picture pixels, from the stairs' own corner on the floor (the layout's `stair`: its tile's top corner, as the look's item \"the stairs down\" is laid).",
        "in_place_of": "stairs down",
        "flat": {"rect": [0, 0, int(flat_c.shape[1]), int(flat_c.shape[0])], "anchor": [int(ax), int(ay + TOP - y0)]},
        "stands": [],
        "top_step": {"tiles": [[0, 0], [0, 1]], "note": "tiles from the layout's `stair` x, y: the top step, the only floor within the kerb a hero can stand on today; the stone lies on it, so it is to be shut to him when the stairs are blocked (the Build lane's)"},
    }
    for t, (sx, sy) in zip(stands, spots):
        hh, ww = t["im"].shape[:2]
        out[sy:sy + hh, sx:sx + ww] = t["im"]
        fx = float(t["foot"][0]) - ax
        fy = float(t["foot"][1]) - (ay + TOP)
        meta["stands"].append({
            "rect": [sx, sy, ww, hh],
            # (where its pictured foot is in its own picture; where that is from the stairs' corner; its depth past the corner's)
            "anchor": [int(t["foot"][0]) - t["rect"][0], int(t["foot"][1]) - t["rect"][1]],
            "x": int(fx), "y": int(fy), "d": round(t["al"] + t["ac"], 3),
        })
    OUT.mkdir(parents=True, exist_ok=True)
    Image.fromarray(out).save(OUT / "stairs_blocked.png")
    # (one line a piece, so that the file can be read)
    lines = ["{"]
    for k in ("what", "in_place_of", "flat", "top_step"):
        lines.append(" %s: %s," % (json.dumps(k), json.dumps(meta[k])))
    lines.append(' "stands": [')
    lines.append(",\n".join("  " + json.dumps(t) for t in meta["stands"]))
    lines.append(" ]")
    lines.append("}")
    (OUT / "stairs_blocked.json").write_text("\n".join(lines) + "\n")
    # what must hold of it
    kerb_same = bool((full[TOP:][is_well[TOP:]] == own[is_well[TOP:]]).all())
    changed = (full[TOP:] != own).any(axis=-1)
    over = int((full[:TOP, :, 3] > 0).sum())
    glow = 0
    for r, g, b, a in np.unique(out.reshape(-1, 4), axis=0):
        if a and (max(r, g, b) > 150 or (max(r, g, b) - min(r, g, b) > 60)):
            glow += 1
    outside = int(((full[TOP:, :, 3] > 0) & (own[..., 3] == 0)).sum()) + over
    print("stairs_blocked.png %dx%d: flat %dx%d, %d standing pieces of %d; the kerb's own pixels untouched: %s; pixels of the look's picture changed: %d of %d; pixels painted outside the look's picture: %d; bright or strongly coloured colours (a glow would be one): %d"
          % (W, H, flat_c.shape[1], flat_c.shape[0], len(stands), len(pieces) - 1, kerb_same, int(changed.sum()), int((own[..., 3] > 0).sum()), outside, glow))
    if not kerb_same or outside or glow:
        sys.exit("WRONG: the kerb changed, or stone outside the look's picture, or a colour that could be a glow")
    if len(sys.argv) > 1:
        d = Path(sys.argv[1])
        d.mkdir(parents=True, exist_ok=True)
        k = 5
        bg = np.zeros_like(full)
        bg[..., :] = (58, 52, 44, 255)

        def over_bg(im):
            a = im[..., 3:4] / 255.0
            o = (im[..., :3] * a + bg[: im.shape[0], : im.shape[1], :3] * (1 - a)).astype(np.uint8)
            return Image.fromarray(o).resize((o.shape[1] * k, o.shape[0] * k), Image.NEAREST)

        over_bg(base).save(d / "open.png")
        over_bg(full).save(d / "blocked.png")
        over_bg(flat).save(d / "blocked_flat.png")
        st = full.copy()
        st[~stand_px] = 0
        over_bg(st).save(d / "blocked_stands.png")


if __name__ == "__main__":
    main()
