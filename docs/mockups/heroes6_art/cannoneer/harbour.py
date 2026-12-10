"""THE CANNONEER, "HARBOUR BRUTE" (the owner's pick of the ten rough sketches, 10 Dec 2026: sketch 02), DRAWN UP TO THE GAME'S
STANDARD, and ten variations of him. His word on the sketches the same day: “These sketches need to be drawn up to our standard
before they get anything else.  In fact, give me 10 more as variations of the sprite I picked, at our level of art.”

He is built as the Brawler was (sculpt.py, a copy of the art chat's src/dev/sculpt.ts): a body on named joints (pelvis, hips,
knees, ankles, chest, shoulders, elbows, wrists, neck), each limb reached by a two-bone solve whose bones never stretch, its flesh
and clothes solids melted into one another, drawn through the game's camera and lit from the upper left. So he can be given
moves and skins on the same bones later. A variation (`LOOKS` in variations.py) is a dict: his build, his clothes and colours,
his head (hat, beard, scars, tattoos), the cannon's make and how he carries it.

Figure space: x forward (he faces +x), y to his left, z up; the floor point under him is the origin. One figure unit is drawn
at sculpt.SCALE picture pixels.
"""
import math

import numpy as np

import sculpt
from sculpt import Sculpt, frame_of, hexc, project, surface, two_bone, unit

sculpt.set_scale(0.92)

# ---- colours ----------------------------------------------------------------------------------------------------------------
SKINS = {
    "cast": ["#3a1c34", "#6e3a50", "#b06a6a", "#e09a84", "#ffd2b0"],  # the Brawler's (sculpt_classes.ts SKIN_W)
    "ruddy": ["#3e1a2c", "#743646", "#b8605e", "#e68e7a", "#ffc4a4"],
    "brown": ["#24121e", "#462230", "#764036", "#a8664a", "#d0946a"],
    "deep": ["#180c16", "#2e1620", "#542c2c", "#7c4636", "#a46a4c"],
    "olive": ["#2a1a22", "#503242", "#8c5c5a", "#be8a72", "#e6b896"],
}
INK_DOTS = "#1a1020"
TATTOO = "#24406a"
SCAR = "#f0c0a8"


def ramp(*cs):
    return list(cs)


R = dict(
    white=ramp("#3c3852", "#6a6682", "#a4a0b4", "#d8d4d6", "#f4f0ea"),
    navy=ramp("#0c1030", "#161c48", "#232c6a", "#33428e", "#5064b0"),
    red=ramp("#30061a", "#5e0e28", "#9c1e30", "#d23a36", "#f07050"),
    redstripe=ramp("#2a0818", "#561024", "#8c1c2c", "#c03234", "#e06048"),
    green=ramp("#0a2018", "#123a2a", "#1e5a3c", "#2e8050", "#58aa6c"),
    slate=ramp("#161c2c", "#283248", "#404e6a", "#5e7092", "#8496ba"),
    tar=ramp("#0a0a10", "#16161e", "#24242e", "#383844", "#50505e"),
    duck=ramp("#2a2228", "#463a3a", "#6e5e52", "#988470", "#c0ae90"),  # undyed canvas
    belt=ramp("#1e1018", "#3a2026", "#5c3228", "#84502e", "#a86e44"),
    boot=ramp("#0a0810", "#18141e", "#28222e", "#3e3446", "#584a60"),
    capred=ramp("#30061a", "#5e0e28", "#9c1e30", "#d23a36", "#f07050"),
    capblue=ramp("#0a1028", "#14204a", "#22367a", "#3a54a8", "#6280cc"),
    capgreen=ramp("#0a1c16", "#133426", "#1f5238", "#2f7a4c", "#5aa46c"),
    wool=ramp("#0c0e1e", "#161a34", "#242a4e", "#363e6c", "#4e5890"),  # navy pea-coat wool
    oil=ramp("#1e1a0c", "#3c3616", "#645c24", "#8c8036", "#b0a256"),  # oilskin, a dull olive-mustard (no glow)
    grey=ramp("#1c1c26", "#32323e", "#50505e", "#747486", "#a0a0b2"),
    leather=ramp("#1a0e0e", "#341c18", "#58321e", "#82502a", "#aa7240"),
    hide=ramp("#1e140e", "#3c2618", "#644028", "#8c6038", "#b28654"),  # a gunner's apron: thick tanned hide
    hairblack=ramp("#08060c", "#141018", "#221a26", "#342836", "#4a3a4a"),
    hairginger=ramp("#3a1408", "#6a260c", "#a24414", "#d0682a", "#f0965a"),
    hairgrey=ramp("#2a2830", "#4a4652", "#787482", "#a8a4b2", "#d6d2de"),
    hairbrown=ramp("#1c0e0c", "#341c16", "#583020", "#7c4a30", "#a06a48"),
    iron=ramp("#12141c", "#242833", "#3c4454", "#626c82", "#98a4ba"),
    blackiron=ramp("#0a0a10", "#16161e", "#262832", "#40444f", "#686e7c"),
    bronze=ramp("#211812", "#3e2e1c", "#64492a", "#8e6c3e", "#b8955e"),  # dull old bronze: never a gold glow
    brass=ramp("#261c10", "#46341a", "#6e5428", "#9a7a3c", "#c0a062"),
    copper=ramp("#2a100c", "#4e2014", "#7c3a22", "#ac5a34", "#d08458"),
    bore=ramp("#06050a", "#0c0a12", "#14121c", "#1c1a26", "#242030"),
    rope=ramp("#2e2214", "#54401e", "#80662e", "#ac8e48", "#d0b46c"),
    chain=ramp("#14141c", "#2a2a36", "#464a58", "#6e7486", "#a0a8ba"),
)
CYAN = (0x5F, 0xF0, 0xFF)
CYAN_HOT = (0xC8, 0xFF, 0xFA)
CYAN_DEEP = (0x18, 0x9C, 0xB8)

CANVAS = (120, 124)
AX, AY = 56, 110


def rot(axis, deg):
    a = unit(axis)
    t = math.radians(deg)
    K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]])
    return np.eye(3) + math.sin(t) * K + (1 - math.cos(t)) * (K @ K)


def perp(v, axis):
    v = np.asarray(v, float)
    return unit(v - (v @ axis) * axis)


EYE = None  # the way toward the eye (set per view by `eye_dir`)


def eye_dir():
    return sculpt.toward_eye()


# ---- the skeleton -----------------------------------------------------------------------------------------------------------
class Body:
    """His joints, standing (no move yet: the stance he is drawn in)."""

    def __init__(self, L):
        B = L.get("body", {})
        self.leg = B.get("leg", 1.0)
        self.wide = B.get("wide", 1.0)  # shoulders and chest
        self.belly = B.get("belly", 0.0)  # extra on the belly
        self.arm = B.get("arm", 1.0)  # thickness of the arms
        self.tall = B.get("tall", 0.0)  # extra torso length
        hz = 27.0 * self.leg
        self.pelvis = np.array([0.0, 0.0, hz])
        self.hip_R = self.pelvis + [0.5, -5.2, -1.5]
        self.hip_L = self.pelvis + [0.5, 5.2, -1.5]
        st = B.get("stance", 1.0)
        self.ank_R0 = np.array([1.0, -10.0 * st, 4.0])
        self.ank_L0 = np.array([2.5, 10.0 * st, 4.0])
        self.LEG_UP, self.LEG_LOW = 13.6 * self.leg, 13.2 * self.leg
        self.knee_R, self.ank_R, self.reach_legR = two_bone(self.hip_R, self.ank_R0, self.LEG_UP, self.LEG_LOW, [1, -0.45, 0])
        self.knee_L, self.ank_L, self.reach_legL = two_bone(self.hip_L, self.ank_L0, self.LEG_UP, self.LEG_LOW, [1, 0.4, 0])
        top = hz + self.tall
        self.chest = np.array([0.9, 0.0, top + 16.3])
        w = 13.4 * self.wide
        self.sh_R = np.array([0.4, -w, top + 23.9])
        self.sh_L = np.array([0.4, w, top + 23.9])
        self.neck = np.array([1.2, 0.0, top + 31.7])
        self.ARM_UP, self.ARM_FORE = 13.2, 11.8
        hp = L.get("head", {})
        self.head_R = rot([0, 0, 1], hp.get("yaw", -26.0)) @ rot([0, 1, 0], hp.get("pitch", 3.0)) @ rot([1, 0, 0], hp.get("roll", 0.0))


# ---- the cannon -------------------------------------------------------------------------------------------------------------
class Gun:
    """A cannon: where its breech's middle is (B), the way its muzzle points (g), its up (e) and side (s); its make (`G`)."""

    def __init__(self, G, B, g, up_hint=(0, 0, 1)):
        self.G = G
        self.B = np.asarray(B, float)
        self.g = unit(g)
        self.e = perp(up_hint, self.g)
        self.s = np.cross(self.g, self.e)

    def at(self, a, up=0.0, w=0.0):
        return self.B + self.g * a + self.e * up + self.s * w

    def radius(self, a):
        G = self.G
        rb, rc, rn, rm = G["rb"], G["rc"], G["rn"], G["rm"]
        if a <= -G["casc"] - 1.5:
            return G["knob"]
        if a <= -3.5:
            return 2.1
        if a <= 0:
            return rb
        if a <= G["chase"]:
            return rb + (rc - rb) * a / G["chase"]
        if a <= G["neck"]:
            return rc + (rn - rc) * (a - G["chase"]) / (G["neck"] - G["chase"])
        return rn + (rm - rn) * min(1, (a - G["neck"]) / max(0.5, G["mouth"] - 1 - G["neck"]))

    def round(self, a, n_hint):
        """A point on the barrel's round at `a`, the side `n_hint` points to, and its outward normal there."""
        n = perp(n_hint, self.g)
        return self.at(a) + n * self.radius(a), n


GUN_STD = dict(rb=5.5, rc=4.6, rn=4.2, rm=6.5, lip=6.8, chase=12.5, neck=14.6, mouth=18.6, casc=7.0, knob=2.6,
               bands=[(1.8, 3.6, 6.1), (7.5, 8.7, 5.45), (12.1, 13.2, 5.1)], body="iron", band="bronze", loop=True,
               handle=False, ring=True)


def gun_solids(sc, gun, mats):
    G, A, g = gun.G, gun.at, gun.g
    m_iron, m_band, m_bore = mats["gun"], mats["band"], mats["bore"]
    R_g = np.array([g, gun.e, gun.s])
    sc.ell(m_iron, "gun", A(0.4), [G["rb"] - 0.5, G["rb"] + 0.1, G["rb"] + 0.1], R=R_g, blend=0)
    sc.cone(m_iron, "gun", A(0.0), A(G["chase"]), G["rb"], G["rc"], blend=0.8)
    face = [(tuple(g), float(g @ A(G["mouth"])))]  # (the muzzle's face is flat: the round ends of the solids cut off there)
    sc.cone(m_iron, "gun", A(G["chase"]), A(G["neck"]), G["rc"], G["rn"], blend=0.6, cuts=face)
    sc.cone(m_iron, "gun", A(G["neck"]), A(G["mouth"] - 1.0), G["rn"], G["rm"], blend=1.0, cuts=face)
    sc.drum(m_iron, "lip", A(G["mouth"] - 1.3), A(G["mouth"]), G["lip"], round_=0.6, blend=0.3)
    br = G.get("bore", 3.7)
    sc.drum(m_iron, "bore", A(G["chase"] - 4.0), A(G["mouth"] + 3.0), br, round_=0.2, carve=True)
    sc.drum(m_bore, "bore", A(G["chase"] + 0.6), A(G["chase"] + 1.6), br + 0.2, round_=0.1)
    for i, (a0, a1, r) in enumerate(G["bands"]):
        sc.drum(m_band, "band%d" % i, A(a0), A(a1), r, round_=0.45)
    if G["casc"] > 0:
        sc.cone(m_iron, "casc", A(-3.4), A(-G["casc"] - 1.0), 2.2, 1.8, blend=0.8)
        sc.ell(m_iron, "knob", A(-G["casc"] - 2.6), [G["knob"] - 0.1, G["knob"], G["knob"]], R=R_g, blend=0.5)
    if G.get("loop"):
        sc.box(m_iron, "loop", A(G["chase"] * 0.45, -G["rb"] + 0.2, 0.0), [2.2, 1.4, 1.1], R=R_g, round_=0.6, blend=0.8)
    if G.get("handle"):
        h = G["handle"]  # (along, height above the axis, half-length)
        a, hh, half = h
        sc.cone(m_band, "handle", A(a - half, gun.radius(a - half) - 0.8), A(a - half + 0.4, hh), 1.1, 0.9, blend=0.5)
        sc.cone(m_band, "handle", A(a + half, gun.radius(a + half) - 0.8), A(a + half - 0.4, hh), 1.1, 0.9, blend=0.5)
        sc.cone(m_band, "handle", A(a - half + 0.4, hh), A(a + half - 0.4, hh), 0.95, 0.95, blend=0.6)
    if G.get("dolphins"):
        # two lifting handles shaped as curled fish-tails, on top at the middle (a gunner's old pride)
        for w in (-1.6, 1.6):
            a = G["chase"] * 0.55
            sc.cone(m_band, "dolph", A(a - 2.0, gun.radius(a) - 0.6, w), A(a - 0.8, gun.radius(a) + 2.4, w), 0.8, 0.9, blend=0.4)
            sc.cone(m_band, "dolph", A(a - 0.8, gun.radius(a) + 2.4, w), A(a + 1.6, gun.radius(a) + 1.6, w), 0.9, 0.7, blend=0.4)
            sc.cone(m_band, "dolph", A(a + 1.6, gun.radius(a) + 1.6, w), A(a + 2.2, gun.radius(a) - 0.6, w), 0.7, 0.8, blend=0.4)


# ---- hands ------------------------------------------------------------------------------------------------------------------
def fist_frame(C, g, f_hint, b_hint):
    f = perp(f_hint, g)
    b = unit(np.cross(g, f))
    if b @ np.asarray(b_hint, float) < 0:
        b = -b
    return dict(C=np.asarray(C, float), g=g, f=f, b=b)


def fist_wrist(F):
    return F["C"] - F["f"] * 4.2 + F["b"] * 1.3


def fist(sc, m, piece, F, wr, thumb=1.0, k=1.08):
    """A fist round a bar: the palm behind it, the knuckles over it, four fingers curled round it, the thumb over them.
    C the bar's middle in the fist, g the bar's way, f from the wrist to the knuckles, b the back of the hand."""
    C, f, b = F["C"], F["f"], F["b"]
    c = np.cross(f, b) * thumb
    L = lambda u, v, w: C + f * u + b * v + c * w
    Rf = np.array([f, b, np.cross(f, b)])
    sc.cone(m, piece, wr, L(-2.6 * k, 1.5, 0), 2.5, 2.3, blend=1.0)
    sc.ell(m, piece, L(-2.0 * k, 1.7, 0.0), [2.6 * k, 1.4, 2.3 * k], R=Rf, blend=1.2)
    for w in (-1.55, -0.52, 0.52, 1.55):
        sc.ell(m, piece, L(0.2, 2.3, w * k), [1.05, 0.95, 0.62], R=Rf, blend=0.35)
        sc.cone(m, piece, L(0.4, 2.2, w * k), L(2.1, 0.4, w * k), 0.82, 0.78, blend=0.25)
        sc.cone(m, piece, L(2.1, 0.4, w * k), L(0.9, -2.0, w * k), 0.78, 0.7, blend=0.25)
    sc.cone(m, piece, L(-2.4, 0.2, -2.0 * k), L(1.6, -1.0, -1.3 * k), 1.05, 0.85, blend=0.6)


def palm_frame(gun, a, n_hint, f_hint):
    """A hand laid on the barrel's round at `a`, its palm on the side `n_hint` points to, its fingers on round toward `f_hint`."""
    S, n = gun.round(a, n_hint)
    f = perp(perp(f_hint, n), gun.g) if abs(perp(f_hint, n) @ gun.g) < 0.99 else perp(f_hint, n)
    f = perp(f_hint, n)
    return dict(S=S, n=n, f=f, g=gun.g, axis_pt=gun.at(a), rad=gun.radius(a))


def palm_wrist(H):
    return H["S"] + H["n"] * 1.5 - H["f"] * 3.4


def flat_hand(sc, m, piece, Hd, wr):
    """A hand on the barrel's round, the fingers following the round, the thumb along the barrel."""
    S, n, f, g = Hd["S"], Hd["n"], Hd["f"], Hd["g"]
    c = np.cross(f, n)
    ax_pt, rad = Hd["axis_pt"], Hd["rad"]
    Rf = np.array([f, n, np.cross(f, n)])
    sc.cone(m, piece, wr, S + n * 1.3 - f * 1.2, 2.5, 2.2, blend=1.0)
    sc.ell(m, piece, S + n * 1.15 - f * 0.6, [2.7, 1.1, 2.4], R=Rf, blend=1.2)
    nn = perp(n, g)
    ff = perp(f, g)
    sgn = 1.0
    for w in (-1.6, -0.55, 0.55, 1.6):
        off = c * w * 0.95
        prev = S + n * 1.1 + f * 1.4 + off
        sc.ell(m, piece, prev, [1.0, 0.85, 0.6], R=Rf, blend=0.35)
        for ang, lr, r in ((0.62, 0.85, 0.8), (0.92, 0.75, 0.72)):
            dirv = nn * math.cos(ang) + ff * math.sin(ang) * sgn
            q = ax_pt + dirv * (rad + lr) + g * ((S - ax_pt) @ g) + off - g * (off @ g) * 0 + (off - g * (off @ g))
            q = ax_pt + dirv * (rad + lr) + g * ((S + off - ax_pt) @ g)
            sc.cone(m, piece, prev, q, 0.82, r, blend=0.25)
            prev = q
    sc.cone(m, piece, S + n * 0.9 - f * 1.4 + c * 1.9, S + n * 0.8 + f * 0.6 + c * 3.6, 1.0, 0.8, blend=0.6)


def hang_fist(body, side, out=0.0):
    """An empty fist hanging at his side (the fingers curled into the palm round nothing)."""
    sh = body.sh_R if side < 0 else body.sh_L
    C = sh + np.array([1.2, side * (2.0 + out), -23.0])
    return fist_frame(C, unit([1, 0, 0.0]), [0, 0, -1], [0, side, 0])


# ---- the figure -------------------------------------------------------------------------------------------------------------
def build(L):
    """The whole figure for a look: (Sculpt, Body, Gun, extras)."""
    body = Body(L)
    sc = Sculpt()
    C = L.get("colours", {})
    skin = SKINS[L.get("skin", "cast")]
    head = L.get("head", {})
    top = L.get("top", {"kind": "stripes"})
    hz = body.pelvis[2]
    tz = hz + body.tall

    # paint: stubble and beards' shadow, stripes, suspenders, straps painted where they lie on him
    neck = body.neck
    HR = body.head_R
    Rinv = HR.T
    head_c = neck + HR @ np.array([0.8, 0.0, 5.0])
    stubble = head.get("stubble", True)
    stub_ramp = np.array([hexc(c) for c in L.get("stubble_ramp", ["#3a1c34", "#64384c", "#9a6266", "#c4887e", "#e4b29c"])], np.uint8)

    def skin_paint(P, nv, tone, col):
        out = col
        if stubble:
            loc = (P - neck) @ Rinv.T
            near_head = np.linalg.norm(P - head_c, axis=1) < 9.5
            jaw = near_head & (loc[:, 2] < 3.4) & (loc[:, 0] > 1.2) & (loc[:, 2] > -1.5)
            out = np.where(jaw[:, None], stub_ramp[tone], out)
        for band in L.get("skin_bands", []):  # suspenders or a strap lying on bare skin
            out = np.where(band["where"](P)[:, None], np.array([hexc(c) for c in R[band["ramp"]]], np.uint8)[tone], out)
        return out

    def shirt_paint_of(kind):
        if kind != "stripes":
            return None
        sa = np.array([hexc(c) for c in R[top.get("b", "navy")]], np.uint8)
        per, wid = top.get("period", 4.5), top.get("width", 2.0)

        def paint(P, nv, tone, col):
            zz = P[:, 2] - (tz - 27.0)
            stripe = (((zz - 31.0) % per) < wid) & (zz < 51.5)
            out = np.where(stripe[:, None], sa[tone], col)
            for band in L.get("shirt_bands", []):
                out = np.where(band["where"](P)[:, None], np.array([hexc(c) for c in R[band["ramp"]]], np.uint8)[tone], out)
            return out
        return paint

    mats = {}
    mats["skin"] = sc.mat(skin, paint=skin_paint, crease=0.55)
    mats["skinF"] = sc.mat(skin, shade=0.12, paint=skin_paint, crease=0.55)
    kind = top["kind"]
    under = top.get("under", "stripes" if kind == "stripes" else "bare")
    if under == "stripes":
        mats["shirt"] = sc.mat(R[top.get("a", "white")], paint=shirt_paint_of("stripes"))
    elif under == "shirt":
        mats["shirt"] = sc.mat(R[top.get("a", "white")])
    else:
        mats["shirt"] = mats["skin"]  # (his bare chest: one stuff with his arms and neck)
    mats["trous"] = sc.mat(R[L.get("trousers", "slate")])
    mats["trousF"] = sc.mat(R[L.get("trousers", "slate")], shade=0.12)
    mats["belt"] = sc.mat(R[L.get("belt", "belt")])
    mats["boot"] = sc.mat(R[L.get("boots", "boot")])
    mats["hat"] = sc.mat(R[head.get("hat_ramp", "capred")], crease=0.4)
    mats["hair"] = sc.mat(R[head.get("hair", "hairblack")], meld=True, crease=0.4)
    mats["over"] = sc.mat(R[top.get("over", "wool")])  # a coat, a vest, an apron
    mats["overF"] = sc.mat(R[top.get("over", "wool")], shade=0.12)
    mats["strap"] = sc.mat(R[L.get("strap", "leather")])
    mats["shot"] = sc.mat(R["blackiron"])
    mats["bore"] = sc.mat(R["bore"])
    gm = L["gun"]
    mats["band"] = sc.mat(R[gm.get("band", "bronze")])
    mats["gun"] = sc.mat(R[gm.get("body", "iron")])
    mats["rope"] = sc.mat(R["rope"])
    P0 = body.pelvis
    b = 0.3
    sh_m = mats["shirt"]

    # ---- legs and boots
    for side, hip, knee, ank, mt, toe in ((-1, body.hip_R, body.knee_R, body.ank_R, mats["trous"], unit([1, -0.42, 0])),
                                           (1, body.hip_L, body.knee_L, body.ank_L, mats["trousF"], unit([1, 0.36, 0]))):
        nm = "R" if side < 0 else "L"
        sc.cone(mt, "thigh" + nm, hip, knee, 5.8, 4.4, blend=1.5)
        bell = L.get("bell", 5.0)
        tuck = L.get("tucked", False)
        hem = ank + np.array([0, 0, 0.6 if not tuck else 4.0])
        sc.cone(mt, "shin" + nm, knee, hem, 4.3, bell if not tuck else 3.9, blend=1.0, cuts=[((0, 0, -1), -(3.3 if not tuck else 6.5))])
        # THE CLOTH'S FOLDS (the hang of cloth): breaks across the front of the knee and down the shin, where the cloth bunches
        la = unit(hem - knee)
        lf = perp([1, 0, 0], la)
        for t, w, dz in ((0.02, 4.6, 0.0), (0.34, 4.2, 0.0), (0.66, 4.4, 0.0)):
            if tuck and t > 0.3:
                continue
            c = knee + (hem - knee) * t + lf * 2.2
            sc.ell(mt, "fold" + nm, c, [0.9, 3.3, w * 0.55], R=frame_of(la, lf).take([0, 2, 1], axis=0), blend=0.7)
        sc.ell(mt, "fold" + nm, hip + (knee - hip) * 0.55 + perp([1, 0, 0], unit(knee - hip)) * 3.0, [4.2, 1.0, 2.6],
               R=frame_of(unit(knee - hip), [1, 0, 0]), blend=0.8)
        bm = mats["boot"]
        if tuck:  # tall sea boots: their tops round the calf
            sc.cone(bm, "boot" + nm, ank + [0.2, 0, 0], ank + (knee - ank) * 0.42, 3.6, 4.5, blend=0.6)
        sc.ell(bm, "boot" + nm, ank + np.array([0.3, 0, -0.6]), [3.6, 3.3, 3.2], blend=0.6 if tuck else 0)
        sc.cone(bm, "boot" + nm, ank + np.array([0.6, 0, -1.2]), ank + toe * 6.4 + np.array([0, 0, -2.1]), 3.2, 2.3,
                blend=1.2, cuts=[((0, 0, -1), 0.0)])
        sc.ell(bm, "boot" + nm, ank + np.array([0.3, 0, -3.2]), [4.3, 3.6, 1.2], blend=0.8, cuts=[((0, 0, -1), 0.0)])
    sc.ell(mats["trous"], "hips", P0 + [0.4, 0, 0.6], [8.0 + body.belly * 0.3, 10.6, 6.6], blend=2.0)
    sc.ell(mats["trous"], "hips", P0 + [0.6, 0, -3.0], [6.2, 8.4, 4.4], blend=2.0)

    # ---- the torso: a belly, a barrel chest, slabs of pec and lat, the traps
    Cc = body.chest
    W = body.wide
    torso = []  # (centre, radii, blend): laid in the top's stuff, and copied a little larger for a coat or vest

    torso.append((P0 + [1.8 + body.belly * 0.5, 0, 9.2 + body.tall * 0.4], [9.6 + 0.2 * b + body.belly, 11.2 * (0.6 + 0.4 * W) + body.belly * 0.4, 8.4 + body.tall * 0.3], 0))
    torso.append((Cc, [9.6 + 0.55 * b, 13.6 * W + 0.45 * b, 9.6], 3.0))
    for s in (-1, 1):
        torso.append((Cc + [5.0 + 0.45 * b, s * 5.9 * W, 2.6 + 0.25 * b], [4.6, 6.2 * W, 4.6], 2.2))
        torso.append((Cc + [-1.2, s * 10.2 * W, -1.5], [6.0, 4.6, 8.4], 3.0))
    torso.append((np.array([-0.4, 0, tz + 24.4 + 1.0 * b]), [6.0, 11.0 * W, 3.4], 2.8))
    for c, r, bl in torso:
        sc.ell(sh_m, "body", c, r, blend=bl)
    # a coat or a vest over it: its two fronts open down the middle; a coat has sleeves and a skirt
    if kind in ("coat", "vest", "apron"):
        mo = mats["over"]
        if kind in ("coat", "vest"):
            gap = top.get("gap", 3.0)
            zt = tz + 26.0
            kv = top.get("v", 0.12)  # how much wider the opening grows toward the bottom
            for c, r, bl in torso:
                rr = np.asarray(r, float) + top.get("thick", 0.9)
                # its back whole; its two fronts, the opening between them
                sc.ell(mo, "coat", c, rr, blend=bl, cuts=[((1, 0, 0), 0.5)])
                for s in (-1, 1):
                    sc.ell(mo, "coat", c, rr, blend=bl, cuts=[((-1, 0, 0), 0.0), ((0, -s, -kv), -(gap * 0.5 + kv * zt))])
            # the collar turned down round his neck
            sc.ell(mo, "collar", np.array([0.0, 0, tz + 28.6]), [6.8, 9.4, 2.2], blend=1.0,
                   cuts=[((1, 0, 0), 3.2)])
            if kind == "coat":
                # the skirt to mid-thigh, open at the front
                for s in (-1, 1):
                    sc.cone(mo, "skirt", P0 + [0.4, s * 0.5, 4.0], P0 + [1.4, s * 1.0, -9.0], 11.2, 12.4, blend=1.0,
                            cuts=[((0, -s, 0), -gap * 0.7), ((0, 0, -1), -(P0[2] - 9.5))])
        else:  # a leather apron: its bib over the chest, its skirt to the knees
            for c, r, bl in [t for i, t in enumerate(torso) if i in (0, 1, 2, 4)]:  # the belly, the chest, both pecs
                sc.ell(mo, "apron", c + [0.6, 0, 0], np.asarray(r, float) + 1.3, blend=bl,
                       cuts=[((-1, 0, 0), -2.5), ((0, 0, 1), tz + 22.6), ((0, 1, 0), 6.6), ((0, -1, 0), 6.6)])
            # the strap from each top corner of the bib up round the back of his neck
            fsh = lambda q: sc.field_mat(sh_m, q)
            for s_ in (-1, 1):
                pts = []
                for p in ([6.6, s_ * 5.6, tz + 22.2], [4.4, s_ * 5.4, tz + 25.6], [1.2, s_ * 5.0, tz + 27.8], [-2.4, s_ * 4.2, tz + 28.6]):
                    p = np.asarray(p, float)
                    o = np.array([-1.0, 0.0, tz + 18.0])
                    n_ = unit(p - o)
                    pts.append(sculpt.surface(fsh, o + n_ * 24.0, -n_, far=30.0) + n_ * 1.0)
                for q0, q1 in zip(pts, pts[1:]):
                    sc.cone(mo, "apron_strap", q0, q1, 0.85, 0.85, blend=0.3)
            # its skirt: half a hide tube round the front of his thighs, to the knees, a little wider at the hem
            top_z, hem_z = P0[2] + 4.0, P0[2] - 12.5
            c1, c2 = P0 + [1.0 + body.belly * 0.5, 0, 4.0], P0 + [2.2 + body.belly * 0.5, 0, -12.5]
            r1, r2 = 10.8 + body.belly * 0.8, 11.8 + body.belly * 0.8
            zc = [((0, 0, 1), top_z), ((0, 0, -1), -hem_z)]
            sc.cone(mo, "apron", c1, c2, r1, r2, blend=0,
                    cuts=zc + [((-1, 0, 0), -(1.0 + body.belly * 0.5)), ((0, 1, 0), 10.0), ((0, -1, 0), 10.0)])
            sc.cone(mo, "apron", c1 - [0, 0, 0.5], c2 - [0, 0, 1.0], r1 - 1.3, r2 - 1.3, carve=True,
                    cuts=[((0, 0, 1), top_z - 1.2), ((0, 0, -1), -(hem_z - 2.0))])
    # ---- the belt, and the shirt bunched over it
    bz = P0[2] + 5.0 + body.tall * 0.2
    if under in ("stripes", "shirt") and kind not in ("coat",):
        sc.ell(sh_m, "bunch", np.array([1.9 + body.belly * 0.5, 0, bz + 2.4]),
               [9.5 + body.belly, 10.9 * (0.6 + 0.4 * W) + body.belly * 0.4 + 0.1, 1.7], blend=0.4)
    sc.ell(mats["belt"], "belt", np.array([1.4 + body.belly * 0.5, 0, bz]), [9.2 + body.belly, 10.9 * (0.6 + 0.4 * W) + body.belly * 0.4 + 0.2, 2.6], blend=0,
           cuts=[((0, 0, 1), bz + 1.4), ((0, 0, -1), -(bz - 1.4))])
    # ---- the neck, the head
    nb = np.array([-0.4, 0, tz + 23.5 + b])
    sc.cone(mats["skin"], "neck", nb, neck, 5.6, 4.8, blend=0)
    H = lambda v: neck + HR @ np.asarray(v, float)
    ms = mats["skin"]
    sc.ell(ms, "head", H([0.6, 0, 5.6]), [6.0, 5.4, 6.1], R=HR.T, blend=1.5)
    sc.ell(ms, "head", H([2.9, 0, 1.4]), [4.3, 4.8, 3.3], R=HR.T, blend=2.2)
    sc.ell(ms, "head", H([4.9, 0, 0.9]), [2.0, 2.8, 2.0], R=HR.T, blend=1.4)
    sc.ell(ms, "head", H([4.8, 0, 5.0]), [1.7, 4.4, 1.2], R=HR.T, blend=1.0)
    nose = head.get("nose", 1.0)
    sc.cone(ms, "head", H([5.8, 0, 4.6]), H([5.8 + 1.2 * nose, 0, 2.7]), 1.0, 1.25 * nose, blend=0.6)
    for s in (-1, 1):
        sc.ell(ms, "head", H([0.3, s * 5.3, 3.8]), [1.5, 0.9, 1.9], R=HR.T, blend=0.4)
    up = HR @ np.array([0, 0, 1.0])
    hat = head.get("hat", "knit")
    mh = mats["hat"]
    if hat in ("knit", "knit_tall"):
        tall = 1.0 if hat == "knit" else 1.35
        o_cap = float(up @ H([0, 0, 7.4]))
        sc.ell(mh, "cap", H([0.0, 0, 8.4]), [6.4, 5.8, 5.4 * tall], R=HR.T, blend=0, cuts=[(tuple(-up), -o_cap)])
        o_lo, o_hi = float(up @ H([0, 0, 6.9])), float(up @ H([0, 0, 9.8]))
        sc.ell(mh, "brim", H([0.5, 0, 8.2]), [6.9, 6.3, 2.4], R=HR.T, blend=0, cuts=[(tuple(-up), -o_lo), (tuple(up), o_hi)])
        if hat == "knit_tall":  # its top flopped over to the back
            sc.cone(mh, "cap", H([-0.5, 0, 12.4]), H([-4.6, -0.6, 12.0]), 3.4, 2.2, blend=1.6)
    elif hat == "bandana":
        o_cap = float(up @ H([0, 0, 7.0]))
        sc.ell(mh, "cap", H([0.1, 0, 7.6]), [6.5, 5.9, 5.2], R=HR.T, blend=0, cuts=[(tuple(-up), -o_cap)])
        # the knot and its two tails at the back of his head
        sc.ell(mh, "knot", H([-5.8, 0.8, 7.6]), [1.4, 1.9, 1.5], R=HR.T, blend=0.4)
        sc.cone(mh, "tail", H([-6.0, 0.6, 7.0]), H([-7.6, 2.4, 2.6]), 1.2, 0.8, blend=0.3)
        sc.cone(mh, "tail2", H([-6.0, 1.2, 7.2]), H([-8.0, -0.4, 3.6]), 1.1, 0.7, blend=0.3)
    elif hat == "peaked":
        # a seaman's peaked cap: a flat round top, its band, a short black peak
        sc.drum(mh, "cap", H([-0.2, 0, 7.4]), H([-0.2, 0, 10.6]), 6.3, round_=1.0)
        sc.ell(mh, "cap", H([-0.6, 0, 10.8]), [7.6, 7.0, 1.7], R=HR.T, blend=0.8)
        sc.ell(mats["belt"], "peak", H([5.2, 0, 7.3]), [3.2, 5.2, 0.8], R=(HR @ rot([0, 1, 0], 12)).T, blend=0,
               cuts=[(tuple(-(HR @ np.array([1.0, 0, 0]))), -float((HR @ np.array([1.0, 0, 0])) @ H([3.6, 0, 7.3])))])
    elif hat == "souwester":
        o_cap = float(up @ H([0, 0, 7.2]))
        sc.ell(mh, "cap", H([0.0, 0, 8.2]), [6.6, 6.0, 5.3], R=HR.T, blend=0, cuts=[(tuple(-up), -o_cap)])
        # its brim, short at the front and long down the back of the neck
        sc.ell(mh, "brim", H([-1.4, 0, 7.4]), [9.2, 8.6, 1.0], R=(HR @ rot([0, 1, 0], -16)).T, blend=0.6)
    # hair and beard (grown out of what they lie on: no ink where they meet the skin)
    mhair = mats["hair"]
    beard = head.get("beard")
    if beard in ("full", "big"):
        k = 1.0 if beard == "full" else 1.35
        sc.ell(mhair, "beard", H([3.4, 0, 0.6 - 0.5 * (k - 1) * 3]), [4.2 * k, 5.2, 3.6 * k], R=HR.T, blend=0,
               cuts=[(tuple(up), float(up @ H([0, 0, 3.0])))])
        sc.ell(mhair, "beard", H([5.4, 0, 2.6]), [1.4, 3.0, 0.9], R=HR.T, blend=0.8)  # the moustache
    elif beard == "chops":  # mutton chops down to the jaw, the chin shaved
        for s in (-1, 1):
            sc.ell(mhair, "chop", H([2.0, s * 4.4, 2.4]), [2.6, 1.3, 3.0], R=HR.T, blend=0)
        sc.ell(mhair, "beard", H([5.4, 0, 2.6]), [1.3, 3.2, 0.9], R=HR.T, blend=0.6)
    elif beard == "moustache":
        sc.ell(mhair, "beard", H([5.6, 0, 2.6]), [1.3, 3.4, 0.9], R=HR.T, blend=0)
        for s in (-1, 1):
            sc.cone(mhair, "beard", H([5.6, s * 2.6, 2.4]), H([5.0, s * 3.2, 0.2]), 0.8, 0.6, blend=0.4)
    if hat == "none":
        if head.get("hair_top"):
            o = float(up @ H([0, 0, 5.4]))
            sc.ell(mhair, "hair", H([0.0, 0, 6.0]), [6.3, 5.7, 6.4], R=HR.T, blend=0, cuts=[(tuple(-up), -o)])
    # the face's marks: eyes, the mouth, scars
    for s in (-1, 1):
        sc.mark(H([5.5, s * 2.3, 4.0]), [(0, 0, INK_DOTS)], on=ms, through=2.0)
    if not beard or beard == "chops":
        sc.mark(H([6.3, 0.2, 1.4]), [(0, 0, "#5a2234"), (1, 0, "#5a2234")], on=ms, through=2.5)
    for sc_mark in head.get("scars", []):
        sc.mark(H(sc_mark[0]), sc_mark[1], on=ms, through=3.0)

    # ---- the cannon and how he carries it (variations.py: CARRIES)
    gun, hands, extras = L["carry"](body, L)
    # ---- the arms: deltoids, upper arms with their biceps, forearms, wrists, reached for the hands
    sleeves = kind == "coat"
    mats_over = mats
    arms = {}
    for nm, sh, ms_, sgn in (("R", body.sh_R, mats["skin"], -1), ("L", body.sh_L, mats["skinF"], 1)):
        hd = hands[nm]
        sh = sh + np.asarray(hd.get("shoulder", [0, 0, 0]), float)
        wrist = fist_wrist(hd["fist"]) if "fist" in hd else palm_wrist(hd["palm"])
        el, wr, reach = two_bone(sh, wrist, body.ARM_UP, body.ARM_FORE, hd["pole"])
        arms[nm] = (sh, el, wr, reach, wrist)
        A = body.arm
        mm = (mats["over"] if nm == "R" else mats["overF"]) if sleeves else ms_
        # THE ARM AS MUSCLE (rule 9, real shapes): the deltoid capping the shoulder, biceps before and triceps behind the bone,
        # the forearm's two masses swelling below the elbow and running down into the wrist, the point of the elbow
        ax_ = unit(el - sh)
        fw = perp([1.0, 0, 0.2], ax_)  # the arm's front
        ou = perp([0, sgn, 0.3], ax_)  # its outer side
        fa = unit(wr - el)
        ffw = perp(fw, fa)
        fou = perp(ou, fa)
        sc.cone(mm, "upper" + nm, sh, el, 3.9 * A, 3.2 * A, blend=0)
        sc.ell(mm, "delt" + nm, sh + ax_ * 1.6 + ou * 1.2 + [0, 0, 0.4], [5.0 * A, 4.6 * A, 4.9 * A],
               R=frame_of(ax_, ou), blend=0.5)
        if not sleeves:
            sc.ell(mm, "bicep" + nm, sh + (el - sh) * 0.52 + fw * 1.5 * A, [4.4 * A, 2.9 * A, 3.0 * A], R=frame_of(ax_, fw), blend=0.45)
            sc.ell(mm, "tricep" + nm, sh + (el - sh) * 0.4 - fw * 1.4 * A + ou * 0.4, [5.0 * A, 2.8 * A, 3.0 * A], R=frame_of(ax_, fw), blend=0.45)
            sc.ell(mm, "elbow" + nm, el - ffw * 1.2 + fou * 0.3, [1.6, 1.6, 1.6], blend=0.8)
            sc.cone(mm, "fore" + nm, el, wr, 3.3 * A, 2.3, blend=0.9)
            sc.ell(mm, "fore" + nm, el + fa * 3.2 + fou * 0.9 + ffw * 0.7, [4.2 * A, 2.7 * A, 2.6 * A], R=frame_of(fa, fou), blend=0.5)
            sc.ell(mm, "flex" + nm, el + fa * 3.6 - fou * 1.0, [3.8 * A, 2.4 * A, 2.4 * A], R=frame_of(fa, fou), blend=0.5)
        else:
            sc.ell(mm, "upper" + nm, sh + (el - sh) * 0.45, [4.4 * A, 4.2 * A, 4.2 * A], R=frame_of(ax_, [1, 0, 0]), blend=1.6)
            sc.cone(mm, "fore" + nm, el, wr - unit(wr - el) * 2.0, 4.2 * A, 3.4 * A, blend=1.6)
            # the sleeve's cuff, turned back
            sc.drum(mm, "cuff" + nm, wr - fa * 3.2, wr - fa * 1.6, 3.7 * A, round_=0.5)
            sc.cone(ms_, "wrist" + nm, wr - unit(wr - el) * 2.4, wr, 2.7, 2.5, blend=0.8)
            # the cloth's folds at the inside of the elbow
            sc.ell(mm, "fold" + nm, el + fa * 1.2 + ffw * 2.4, [1.2, 3.2, 1.0], R=frame_of(ffw, fa), blend=0.6)
        if "fist" in hd:
            fist(sc, ms_, "hand" + nm, hd["fist"], wr, thumb=hd.get("thumb", 1.0))
        else:
            flat_hand(sc, ms_, "hand" + nm, hd["palm"], wr)
    # tattoos on the arms (where the eye sees them): an anchor, a rope round the arm, a heart, a ship's wheel
    if not sleeves:
        for t in L.get("tattoos", []):
            nm, along, pix = t
            sh, el, wr = arms[nm][:3]
            a0, a1 = (sh, el) if along < 1 else (el, wr)
            la = unit(a1 - a0)
            out = perp(eye_dir(), la)
            pt = a0 + (a1 - a0) * (along % 1) + out * 4.0
            sc.mark(pt, pix, on=mats["skin"] if nm == "R" else mats["skinF"], through=4.0)
    gun_solids(sc, gun, mats)
    for ex in extras:
        ex(sc, mats, body, gun, arms)
    return sc, body, gun, arms


# ---- tattoo shapes ----------------------------------------------------------------------------------------------------------
def pix(rows, c):
    out = []
    h = len(rows)
    w = len(rows[0])
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch == "#":
                out.append((x - w // 2, y - h // 2, c))
    return out


ANCHOR = pix([".#.", "###", ".#.", ".#.", "#.#", ".#."], TATTOO)
HEART = pix(["#.#", "###", ".#."], "#8a2040")
ROPE = pix(["#.#.#", ".#.#."], TATTOO)
WHEEL = pix([".#.", "#.#", ".#."], TATTOO)
SWALLOW = pix(["#...#", ".###.", "..#.."], TATTOO)


# ---- drawing ----------------------------------------------------------------------------------------------------------------
def ember(img, gun, ax, ay):
    """His powder's ember deep in the bore: the friend's cyan, where the eye can see into it."""
    s = project(gun.at(gun.G["mouth"] - 0.3))
    X, Y = int(math.floor(s[0] + ax)), int(math.floor(s[1] + ay))
    H, W = img.shape[:2]
    for dx, dy, c in ((0, 0, CYAN_HOT), (1, 0, CYAN), (0, 1, CYAN_DEEP)):
        if 0 <= Y + dy < H and 0 <= X + dx < W and img[Y + dy, X + dx, 3] == 255:
            # (only where the bore's dark is seen: not over the iron round it)
            if img[Y + dy, X + dx, :3].sum() < 120:
                img[Y + dy, X + dx, :3] = c


def draw_look(L, view="front"):
    sculpt.set_view(view)
    sc, body, gun, arms = build(L)
    img, Z, S = sculpt.draw(sc, CANVAS[0], CANVAS[1], AX, AY)
    if view == "front":
        ember(img, gun, AX, AY)
    sculpt.set_view("front")
    return img, (sc, body, gun, arms)


def checks(L):
    """Measured: no bone stretched, every hand reached, the gun not passing into his body."""
    sc, body, gun, arms = build(L)
    out = []
    for nm, (sh, el, wr, reach, want) in arms.items():
        if abs(np.linalg.norm(el - sh) - body.ARM_UP) > 1e-3 or abs(np.linalg.norm(wr - el) - body.ARM_FORE) > 1e-3:
            out.append("arm %s stretched" % nm)
        if np.linalg.norm(wr - want) > 0.05:
            out.append("arm %s short of its hand by %.1f" % (nm, np.linalg.norm(wr - want)))
        ang = math.degrees(math.acos(np.clip(unit(el - sh) @ unit(wr - el), -1, 1)))
        if ang > 150:
            out.append("elbow %s bent %.0f" % (nm, ang))
    for nm, r in (("leg R", body.reach_legR), ("leg L", body.reach_legL)):
        if r > 0.999:
            out.append(nm + " cannot reach")
    mats_body = [i for i, m in enumerate(sc.mats)][:6]
    worst = 0
    for a in np.linspace(-gun.G["casc"] - 2.6, gun.G["mouth"], 25):
        q = gun.at(a)[None, :]
        d = min(float(sc.field_mat(m, q)[0]) for m in (2, 3, 5) if sc.field_mat(m, q) is not None)
        worst = max(worst, gun.radius(a) - d)
    if worst > 1.4:
        out.append("the gun %.1f into his body" % worst)
    return out
