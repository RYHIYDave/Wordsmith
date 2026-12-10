"""A SCULPTED FIGURE, drawn as the heroes are (a Python copy of the art chat's src/dev/sculpt.ts, for mock-ups).

The figure is made of solids (a rod that tapers, a ball stretched three ways, a short drum, a block with rounded edges), each
MELTED INTO THE NEXT of the same stuff (a smooth union of distance fields), so a shoulder runs into the arm and a jaw into the
skull. A ray is sent from the eye through each pixel, through the game's one camera (src/art/skeleton.ts `project`, the
`front` view: the figure faces down the screen and to the right). What it meets is lit as the heroes are: light from the upper
left and a little from the eye (sculpt.ts LX, LY, LZ), five tones a stuff (skin.ts toneOf: 0.93, 0.5, 0.16, -0.3), darker in its
own creases (CREASE 0.32). Inked as the style asks: round the whole figure, where one stuff meets another, where a part passes
in front of another of the same stuff (PIECE_STEP 1.6), not where two parts of one stuff run into each other. Outside the ink,
the friend's crisp edge, #22d0e0 at 110 of 255 (kit.ts edge, RIM_ALPHA). One figure unit is one picture pixel; two picture
pixels make a game pixel.

Figure space: x forward (he faces +x), y to his left, z up; the floor point under him is the origin.
"""
import numpy as np

GRID = np.sqrt(2.0 / 3.0)
# skeleton.ts project(p, 'front'): [GRID*(x+y), GRID*0.5*(x-y) - z, 0.612*(x-y) + 0.5*z]
ROWS0 = np.array([[GRID, GRID, 0.0], [GRID * 0.5, -GRID * 0.5, -1.0], [0.612, -0.612, 0.5]])
# (SCALE: picture pixels to a figure unit; set_scale changes it before anything is drawn)
SCALE = 1.0
ROWS = ROWS0 * SCALE
BACK = np.linalg.inv(ROWS)
CZ = BACK[:, 2].copy()
L2 = float(np.linalg.norm(CZ))


# skeleton.ts project(p, 'back'): from behind, over his left shoulder, turned over as in a mirror (as the game paints heroes
# from behind): [GRID*(y+x), GRID*0.5*(y-x) - z, 0.612*(y-x) + 0.5*z]
ROWS_BACK0 = np.array([[GRID, GRID, 0.0], [-GRID * 0.5, GRID * 0.5, -1.0], [-0.612, 0.612, 0.5]])
ROWS_FRONT0 = ROWS0.copy()


def set_view(view):
    """'front' (he faces down the screen and to the right) or 'back' (up it and to the right), as the game paints heroes."""
    global ROWS0
    ROWS0 = ROWS_FRONT0 if view == "front" else ROWS_BACK0
    set_scale(SCALE)


def set_scale(k):
    global SCALE, ROWS, BACK, CZ, L2
    SCALE = k
    ROWS = ROWS0 * k
    BACK = np.linalg.inv(ROWS)
    CZ = BACK[:, 2].copy()
    L2 = float(np.linalg.norm(CZ))


def toward_eye():
    """The way toward the eye in the figure's space (a move along it changes only how near the eye a point is)."""
    return CZ / np.linalg.norm(CZ)
LIGHT = np.array([-0.52, -0.62, 0.59])
LIGHT_AT, DARK_AT = 0.5, 0.16
CREASE = 0.32
PIECE_STEP = 1.6
SELF_STEP = 5.5
MELD_STEP = 0.6
INK = (0x0E, 0x0C, 0x24)
FRIEND_RIM = (0x22, 0xD0, 0xE0)
RIM_ALPHA = 110


def hexc(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def project(p):
    """Where a point of the figure is seen: across, down (from the floor point), and how near the eye (bigger nearer)."""
    return ROWS @ np.asarray(p, float)


def surface(field, origin, d, far=30.0):
    """Where a ray from `origin` along `d` first meets a field (a point on a body, to lay a strap or a ball of shot on)."""
    o = np.asarray(origin, float)
    d = unit(d)
    t = 0.0
    for _ in range(200):
        q = o + d * t
        v = float(field(q[None, :])[0])
        if v < 0.01:
            return q
        t += max(0.02, v * 0.9)
        if t > far:
            break
    return o + d * t


def unit(v):
    v = np.asarray(v, float)
    n = np.linalg.norm(v)
    return v / n if n > 1e-9 else v


def tone_of(nl):
    return np.where(nl > 0.93, 4, np.where(nl > LIGHT_AT, 3, np.where(nl > DARK_AT, 2, np.where(nl > -0.3, 1, 0))))


# ---- distance fields (P: (N, 3)) ----------------------------------------------------------------------------------------------
def sd_cone(P, a, b, r1, r2):
    """A rod that tapers from a (radius r1) to b (radius r2), rounded at both ends (iq's round cone)."""
    ba = b - a
    l2 = float(ba @ ba)
    rr = r1 - r2
    a2 = l2 - rr * rr
    il2 = 1.0 / l2
    pa = P - a
    y = pa @ ba
    z = y - l2
    xv = pa * l2 - y[:, None] * ba
    x2 = np.einsum("ij,ij->i", xv, xv)
    y2 = y * y * l2
    z2 = z * z * l2
    k = np.sign(rr) * rr * rr * x2
    d1 = np.sqrt(x2 + z2) * il2 - r2
    d2 = np.sqrt(x2 + y2) * il2 - r1
    d3 = (np.sqrt(np.maximum(x2 * a2 * il2, 0)) + y * rr) * il2 - r1
    return np.where(np.sign(z) * a2 * z2 > k, d1, np.where(np.sign(y) * a2 * y2 < k, d2, d3))


def sd_ell(P, c, R, r):
    """A ball stretched along its own three axes (R's rows) by r (iq's bound)."""
    q = (P - c) @ R.T
    k0 = np.linalg.norm(q / r, axis=1)
    k1 = np.linalg.norm(q / (r * r), axis=1)
    return k0 * (k0 - 1.0) / np.maximum(k1, 1e-9)


def sd_drum(P, a, b, r, round_=0.0):
    """A short drum (a capped cylinder) from a to b, radius r, its rims rounded by round_."""
    r = r - round_
    ba = b - a
    pa = P - a
    baba = float(ba @ ba)
    paba = pa @ ba
    xv = pa * baba - paba[:, None] * ba
    x = np.linalg.norm(xv, axis=1) - r * baba
    y = np.abs(paba - baba * 0.5) - baba * 0.5
    x2 = x * x
    y2 = y * y * baba
    d = np.where(np.maximum(x, y) < 0, -np.minimum(x2, y2), np.where(x > 0, x2, 0) + np.where(y > 0, y2, 0))
    # (round_ grows it back out evenly)
    return np.sign(d) * np.sqrt(np.abs(d)) / baba - round_


def sd_box(P, c, R, half, round_=0.5):
    q = np.abs((P - c) @ R.T) - (np.asarray(half, float) - round_)
    return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(axis=1), 0) - round_


def smin(a, b, k):
    if k <= 0:
        return np.minimum(a, b)
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


def frame_of(f, b):
    """Axes rows (f, b, f x b) for a part laid along f with its back b (b made square to f)."""
    f = unit(f)
    b = unit(np.asarray(b, float) - (np.asarray(b, float) @ f) * f)
    return np.array([f, b, np.cross(f, b)])


class Sculpt:
    def __init__(self):
        self.mats = []
        self.prims = []
        self.marks = []

    def mat(self, ramp, paint=None, shade=0.0, crease=CREASE, meld=False):
        self.mats.append(dict(ramp=[hexc(c) for c in ramp], paint=paint, shade=shade, crease=crease, meld=meld))
        return len(self.mats) - 1

    def _add(self, m, piece, blend, sd, bc, br, carve=False, cuts=None, tag=None):
        self.prims.append(dict(m=m, piece=piece, blend=blend, sd=sd, bc=np.asarray(bc, float), br=float(br), carve=carve,
                               cuts=cuts or [], tag=tag))

    def cone(self, m, piece, a, b, r1, r2, blend=0.0, **kw):
        a, b = np.asarray(a, float), np.asarray(b, float)
        self._add(m, piece, blend, lambda P: sd_cone(P, a, b, r1, r2), (a + b) / 2, np.linalg.norm(b - a) / 2 + max(r1, r2), **kw)

    def ell(self, m, piece, c, r, R=None, blend=0.0, **kw):
        c = np.asarray(c, float)
        r = np.asarray(r, float)
        R = np.eye(3) if R is None else np.asarray(R, float)
        self._add(m, piece, blend, lambda P: sd_ell(P, c, R, r), c, r.max(), **kw)

    def drum(self, m, piece, a, b, r, round_=0.3, blend=0.0, **kw):
        a, b = np.asarray(a, float), np.asarray(b, float)
        self._add(m, piece, blend, lambda P: sd_drum(P, a, b, r, round_), (a + b) / 2,
                  np.hypot(np.linalg.norm(b - a) / 2, r), **kw)

    def box(self, m, piece, c, half, R=None, round_=0.5, blend=0.0, **kw):
        c = np.asarray(c, float)
        R = np.eye(3) if R is None else np.asarray(R, float)
        self._add(m, piece, blend, lambda P: sd_box(P, c, R, half, round_), c, np.linalg.norm(half), **kw)

    def mark(self, p, pix, on=None, through=1.5):
        """Pixels drawn where a point of the figure is seen (an eye, a tattoo): pix = [(dx, dy, colour)]."""
        self.marks.append(dict(p=np.asarray(p, float), pix=[(dx, dy, hexc(c) if isinstance(c, str) else c) for dx, dy, c in pix],
                               on=on, through=through))

    # ---- the field ----
    def _prim_d(self, pr, P):
        d = pr["sd"](P)
        for n, o in pr["cuts"]:
            d = np.maximum(d, P @ np.asarray(n, float) - o)
        return d

    def field_mat(self, m, P):
        d = None
        for pr in self.prims:
            if pr["m"] != m:
                continue
            dp = self._prim_d(pr, P)
            if pr["carve"]:
                d = np.maximum(d, -dp) if d is not None else -dp
            else:
                d = dp if d is None else smin(d, dp, pr["blend"])
        return d

    def field(self, P):
        D = np.full(len(P), np.inf)
        M = np.full(len(P), -1, dtype=np.int32)
        for m in range(len(self.mats)):
            d = self.field_mat(m, P)
            if d is None:
                continue
            closer = d < D
            D = np.where(closer, d, D)
            M = np.where(closer, m, M)
        return D, M


def draw(sc, W, H, ax, ay, rim=FRIEND_RIM, after_ink=None):
    """The sculpture drawn on a W x H canvas, its floor point at (ax, ay). Returns RGBA (H, W, 4), depth, stuff."""
    # the box the solids can reach
    xs0, xs1, ys0, ys1, zf, zn = 1e9, -1e9, 1e9, -1e9, 1e9, -1e9
    for pr in sc.prims:
        if pr["carve"]:
            continue
        s = project(pr["bc"])
        reach = pr["br"] * 1.25 + 1
        xs0, xs1 = min(xs0, s[0] - reach + ax), max(xs1, s[0] + reach + ax)
        ys0, ys1 = min(ys0, s[1] - reach + ay), max(ys1, s[1] + reach + ay)
        zf, zn = min(zf, s[2] - pr["br"] * 1.3 - 1), max(zn, s[2] + pr["br"] * 1.3 + 1)
    x0, x1 = max(0, int(np.floor(xs0))), min(W - 1, int(np.ceil(xs1)))
    y0, y1 = max(0, int(np.floor(ys0))), min(H - 1, int(np.ceil(ys1)))
    yy, xx = np.mgrid[y0:y1 + 1, x0:x1 + 1]
    xx, yy = xx.ravel(), yy.ravel()
    sx = xx + 0.5 - ax
    sy = yy + 0.5 - ay
    base = sx[:, None] * BACK[:, 0][None, :] + sy[:, None] * BACK[:, 1][None, :]
    n = len(xx)
    t = np.full(n, zn)
    live = np.ones(n, bool)
    hit = np.zeros(n, bool)
    for _ in range(200):
        idx = np.nonzero(live)[0]
        if len(idx) == 0:
            break
        q = base[idx] + CZ[None, :] * t[idx, None]
        d, _m = sc.field(q)
        h = d < 0.02
        hit[idx[h]] = True
        live[idx[h]] = False
        step = np.maximum(0.02, d * 0.8 / L2)
        t[idx[~h]] -= step[~h]
        gone = idx[~h][t[idx[~h]] < zf]
        live[gone] = False
    hi = np.nonzero(hit)[0]
    q = base[hi] + CZ[None, :] * t[hi, None]
    _, M = sc.field(q)
    N = W * H
    zb = np.full(N, -np.inf)
    stuff = np.full(N, -1, np.int32)
    piece = np.full(N, -1, np.int32)
    colour = np.zeros((N, 3), np.uint8)
    pieces = {}
    E = 0.18
    for m in np.unique(M):
        sel = M == m
        qm = q[sel]
        km = (yy[hi][sel] * W + xx[hi][sel])
        g = lambda dv: sc.field_mat(m, qm + np.asarray(dv)[None, :])
        nv = np.stack([g((E, 0, 0)) - g((-E, 0, 0)), g((0, E, 0)) - g((0, -E, 0)), g((0, 0, E)) - g((0, 0, -E))], 1)
        nv /= np.maximum(np.linalg.norm(nv, axis=1, keepdims=True), 1e-9)
        seen = nv @ ROWS.T
        nl = (seen @ LIGHT) / np.maximum(np.linalg.norm(seen, axis=1), 1e-9)
        o1 = sc.field(qm + nv * 1.2)[0] / 1.2
        o2 = sc.field(qm + nv * 2.6)[0] / 2.6
        open_ = np.clip((o1 + o2) / 2, 0, 1)
        mat = sc.mats[m]
        tone = tone_of(nl - (1 - open_) * mat["crease"] - mat["shade"])
        ramp = np.array(mat["ramp"], np.uint8)
        col = ramp[tone]
        if mat["paint"] is not None:
            col = mat["paint"](qm, nv, tone, col)
        # its part: the nearest solid of its stuff
        own = [i for i, pr in enumerate(sc.prims) if pr["m"] == m and not pr["carve"]]
        ds = np.stack([sc._prim_d(sc.prims[i], qm) for i in own], 1)
        near = np.array(own)[np.argmin(ds, 1)]
        pid = np.array([pieces.setdefault((m, sc.prims[i]["piece"]), len(pieces)) for i in near], np.int32)
        zb[km] = t[hi][sel]
        stuff[km] = m
        piece[km] = pid
        colour[km] = col
    # CLEAN CLUSTERS: a lone pixel of a tone its own stuff has all round it in another is given that one
    was = colour.copy()
    S2 = stuff.reshape(H, W)
    C2 = was.reshape(H, W, 3)
    out_c = colour.reshape(H, W, 3)
    for y in range(1, H - 1):
        for x in range(1, W - 1):
            s = S2[y, x]
            if s < 0:
                continue
            nb = [(y, x - 1), (y, x + 1), (y - 1, x), (y + 1, x)]
            same = [(a, b) for a, b in nb if S2[a, b] == s]
            if len(same) >= 3:
                c0 = tuple(C2[same[0]])
                if all(tuple(C2[p]) == c0 for p in same) and c0 != tuple(C2[y, x]):
                    out_c[y, x] = c0
    # THE MARKS
    for mk in sc.marks:
        s = project(mk["p"])
        mx, my, mz = s[0] + ax, s[1] + ay, s[2]
        k0 = int(np.floor(my)) * W + int(np.floor(mx))
        if k0 < 0 or k0 >= N or stuff[k0] < 0 or zb[k0] - mz > mk["through"] or (mk["on"] is not None and stuff[k0] != mk["on"]):
            continue
        for dx, dy, c in mk["pix"]:
            X, Y = int(np.floor(mx)) + dx, int(np.floor(my)) + dy
            if 0 <= X < W and 0 <= Y < H and stuff[Y * W + X] == stuff[k0]:
                colour[Y * W + X] = c
    # THE INK
    Z2 = zb.reshape(H, W)
    P2 = piece.reshape(H, W)
    img = np.zeros((H, W, 4), np.uint8)
    for y in range(H):
        for x in range(W):
            k = y * W + x
            seam = soft = False
            for xx2, yy2 in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                if seam:
                    break
                if xx2 < 0 or yy2 < 0 or xx2 >= W or yy2 >= H:
                    continue
                sj = S2[yy2, xx2]
                if sj < 0:
                    continue
                sk = S2[y, x]
                if sk < 0:
                    seam = True
                    continue
                dz = Z2[yy2, xx2] - Z2[y, x]
                if sj != sk:
                    seam = dz > 0.4 or (dz > -0.4 and sj > sk)
                    if seam and abs(dz) <= MELD_STEP and (sc.mats[sj]["meld"] or sc.mats[sk]["meld"]):
                        seam, soft = False, True
                elif P2[yy2, xx2] != P2[y, x]:
                    seam = dz > PIECE_STEP * SCALE
                else:
                    seam = dz > SELF_STEP * SCALE
            if seam:
                img[y, x] = INK + (255,)
            elif soft:
                img[y, x] = sc.mats[S2[y, x]]["ramp"][1] + (255,)
            elif S2[y, x] >= 0:
                img[y, x, :3] = colour[k]
                img[y, x, 3] = 255
    if after_ink is not None:
        after_ink(img, Z2, S2)
    if rim is not None:
        solid = img[..., 3] > 0
        ring = np.zeros_like(solid)
        ring[:, 1:] |= solid[:, :-1]
        ring[:, :-1] |= solid[:, 1:]
        ring[1:, :] |= solid[:-1, :]
        ring[:-1, :] |= solid[1:, :]
        ring &= ~solid
        img[ring] = rim + (RIM_ALPHA,)
    return img, Z2, S2


def two_bone(S, T, l1, l2, pole):
    """An arm or a leg from S reaching for T, its bones l1 and l2 never stretched, its bend toward `pole`.
    Returns (elbow, end, reach): end is T unless T is out of reach (then as near as the arm goes)."""
    S, T = np.asarray(S, float), np.asarray(T, float)
    v = T - S
    d = np.linalg.norm(v)
    u = v / d
    dd = min(d, (l1 + l2) * 0.9995)
    a = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd)
    h = np.sqrt(max(l1 * l1 - a * a, 0))
    p = np.asarray(pole, float)
    p = unit(p - (p @ u) * u)
    E = S + u * a + p * h
    return E, S + u * dd, d / (l1 + l2)
