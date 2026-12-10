"""THE TEN HARBOUR BRUTES: the owner's pick (sketch 02) drawn up to the game's standard (01), and nine variations of him (02-10).
Each keeps what he picked: a huge sailor, built like a bollard, his class's weapon a CANNON that reads at a glance (a fat
barrel, bands round it, a flared muzzle with its dark bore, the knob at its back). What changes: his clothes and colours, his
hat or none, his beard, his tattoos and scars, the cannon's make, and how he carries it. All original.
"""
import numpy as np

import harbour as hb
from harbour import (ANCHOR, HEART, ROPE, SWALLOW, WHEEL, GUN_STD, Gun, fist_frame, hang_fist, palm_frame, perp, rot,
                     unit)
import sculpt


def gun_of(**kw):
    G = dict(GUN_STD)
    G["bands"] = list(GUN_STD["bands"])
    G.update(kw)
    return G


# ---- what goes over and round him: straps, ropes, chains, shot ----------------------------------------------------------------
def body_field(sc, mats):
    m = mats["shirt"]
    return lambda q: sc.field_mat(m, q)


def on_body(sc, mats, pts, lift):
    """Points laid on his front (or back): each cast in toward his middle until it meets the torso, then lifted off it."""
    f = body_field(sc, mats)
    out = []
    for p in pts:
        p = np.asarray(p, float)
        axis_pt = np.array([1.0, 0.0, p[2]])
        n = unit(p - axis_pt)
        hit = sculpt.surface(f, axis_pt + n * 20.0, -n, far=24.0)
        out.append(hit + n * lift)
    return out


def path(sc, m, piece, pts, r, blend=0.5):
    for a, b in zip(pts, pts[1:]):
        sc.cone(m, piece, a, b, r, r, blend=blend)


def strap_across(frm, to, r=1.1, mat="strap", shot=0, n=9, lift=None):
    """A strap (or a rope) over his chest from `frm` to `to`, lying on him; with `shot` balls in loops along it."""
    def ex(sc, mats, body, gun, arms):
        pts = [np.asarray(frm, float) + (np.asarray(to, float) - np.asarray(frm, float)) * t for t in np.linspace(0, 1, n)]
        on = on_body(sc, mats, pts, (lift if lift is not None else r + 0.6))
        path(sc, mats[mat], "strap", on, r)
        if shot:
            f = body_field(sc, mats)
            for t in np.linspace(0.22, 0.78, shot):
                q = np.asarray(frm, float) + (np.asarray(to, float) - np.asarray(frm, float)) * t
                hit = on_body(sc, mats, [q], r + 2.0)[0]
                sc.ell(mats["shot"], "shot%.2f" % t, hit, [1.7, 1.7, 1.7], blend=0)
                # the leather loop round each ball
                d = unit(np.asarray(to, float) - np.asarray(frm, float))
                sc.drum(mats[mat], "loop%.2f" % t, hit - d * 0.55, hit + d * 0.55, 1.95, round_=0.4)
    return ex


def to_gun(frm_body, gun_pt_fn, r=1.0, mat="rope", sag=2.0, n=7):
    """A rope or chain from a point on him to a point on the gun, hanging in a little sag."""
    def ex(sc, mats, body, gun, arms):
        a = np.asarray(frm_body(body), float)
        b = np.asarray(gun_pt_fn(gun), float)
        pts = [a + (b - a) * t + np.array([0, 0, -sag * 4 * t * (1 - t)]) for t in np.linspace(0, 1, n)]
        path(sc, mats[mat], "rope", pts, r)
    return ex


def chain_path(pts_fn, mat="chain", link=1.6):
    """A chain: links along a path, each a short drum turned across the last."""
    def ex(sc, mats, body, gun, arms):
        pts = pts_fn(sc, mats, body, gun)
        m = mats.setdefault("chain_m", sc.mat(hb.R["chain"]))
        for a, b in zip(pts, pts[1:]):
            d = np.linalg.norm(b - a)
            k = max(1, int(d / link))
            for i in range(k):
                p = a + (b - a) * (i + 0.5) / k
                ax_ = unit(b - a)
                side = perp([0, 0, 1], ax_) if i % 2 else unit(np.cross(ax_, perp([0, 0, 1], ax_)))
                sc.ell(m, "chain%d" % i, p, [1.0, 0.75, 0.45], R=np.array([ax_, side, np.cross(ax_, side)]), blend=0)
    return ex


def belt_shot(n=4):
    """Balls of shot in leather pockets round the front of his belt."""
    def ex(sc, mats, body, gun, arms):
        bz = body.pelvis[2] + 5.0
        for k, ang in enumerate(np.linspace(-0.9, 0.5, n)):
            d = np.array([np.cos(ang), np.sin(ang), 0.0])
            q = sculpt.surface(lambda q: sc.field_mat(mats["belt"], q), np.array([1.4, 0, bz - 1.6]) + d * 20, -d)
            sc.ell(mats["strap"], "pocket%d" % k, q + d * 1.4 + [0, 0, -0.6], [1.6, 2.0, 2.2], blend=0)
            sc.ell(mats["shot"], "pshot%d" % k, q + d * 1.7 + [0, 0, 1.2], [1.5, 1.5, 1.5], blend=0)
    return ex


def suspenders(ramp="leather"):
    """Braces over his bare shoulders, painted where they lie on him."""
    def where(P):
        x, y, z = P[:, 0], P[:, 1], P[:, 2]
        front = (x > -2) & (z < 52) & (z > 30)
        back = (x <= -2) & (z < 52) & (z > 30)
        on = np.zeros(len(P), bool)
        for s in (-1, 1):
            on |= front & (np.abs(y - s * 5.2) < 1.3)
            on |= back & (np.abs(y - s * (5.2 - (52 - z) * 0.12)) < 1.3)
        return on
    return dict(where=where, ramp=ramp)


# ---- the carries: each returns the gun, his hands, and what more is laid on him --------------------------------------------
def carry_hip(B=(3.4, -19.6, 29.4), g=(0.82, 0.62, 0.27), pat=15.2, extras=()):
    """Hugged across his front at his right hip, as in the sketch: the right fist round the knob at its back, the left hand on
    the barrel."""
    def f(body, L):
        gun = Gun(L["gun"], B, g)
        Fr = fist_frame(gun.at(-gun.G["casc"] - 0.8), gun.g, [0.15, 0.1, -1.0], [0, -1.0, 0.25])
        Hl = palm_frame(gun, pat, gun.e * 0.96 + perp(hb.eye_dir(), gun.g) * 0.28, perp(hb.eye_dir(), gun.g))
        return gun, {"R": dict(fist=Fr, pole=[-1.0, -0.35, -0.6]),
                     "L": dict(palm=Hl, pole=[-0.2, 1.0, -0.35], shoulder=[4.2, -2.2, -1.2])}, list(extras)
    return f


def carry_shoulder_fwd(extras=()):
    """On his left shoulder, the muzzle out in front and a little up, his head before it; his left hand under the barrel ahead
    of the shoulder, his right fist hanging at his side."""
    def f(body, L):
        sh = body.sh_L
        g = unit([0.92, -0.12, 0.2])
        G = L["gun"]
        B = sh + np.array([-5.6, 1.0, 6.2 + G["rb"] - 0.6])
        gun = Gun(G, B, g)
        Hl = palm_frame(gun, 9.6, -gun.e + gun.s * 0.3, perp(hb.eye_dir(), gun.g))
        return gun, {"L": dict(palm=Hl, pole=[0.2, 0.6, -1.0]),
                     "R": dict(fist=hang_fist(body, -1, 0.6), pole=[-0.4, -0.6, 0.0])}, list(extras)
    return f


def carry_shoulder_back(extras=()):
    """On his left shoulder, the muzzle behind him; his left fist round the knob in front of the shoulder."""
    def f(body, L):
        sh = body.sh_L
        g = unit([-0.86, 0.12, -0.28])
        G = L["gun"]
        B = sh + np.array([3.0, 1.0, 5.4 + G["rb"] - 0.6])
        gun = Gun(G, B, g)
        Fl = fist_frame(gun.at(-G["casc"] - 0.8), gun.g, [0.0, 0.2, -1.0], [0.3, 1.0, 0.3])
        return gun, {"L": dict(fist=Fl, pole=[0.3, 0.5, -1.0]),
                     "R": dict(fist=hang_fist(body, -1, 0.6), pole=[-0.4, -0.6, 0.0])}, list(extras)
    return f


def carry_shoulder_R(extras=()):
    """On his right shoulder like a spar, the breech before the shoulder and the muzzle up behind him; his right hand under
    the barrel behind it, the elbow out."""
    def f(body, L):
        sh = body.sh_R
        g = unit([-0.62, -0.5, 0.6])
        G = L["gun"]
        B = sh + np.array([-0.6, -3.6, 3.6 + G["rb"] - 0.6])
        gun = Gun(G, B, g)
        Hr = palm_frame(gun, 3.4, -gun.e * 0.6 + np.array([0, -0.8, 0]), gun.g)
        return gun, {"R": dict(palm=Hr, pole=[0.2, -1.0, -0.6]),
                     "L": dict(fist=hang_fist(body, 1, 0.6), pole=[-0.4, 0.6, 0.0])}, list(extras)
    return f


def carry_slung(extras=()):
    """Slung at his right hip from a rope over his left shoulder, the muzzle pointing the way he faces; his right hand on the
    breech, his left fist round the rope at his chest."""
    def f(body, L):
        G = L["gun"]
        g = unit([1.0, 0.12, -0.04])
        B = np.array([-1.2, -18.2, 29.6])
        gun = Gun(G, B, g)
        Hr = palm_frame(gun, 1.6, gun.e, [0.15, -1.0, 0.0])
        frm = body.sh_L + np.array([1.5, -3.0, 4.0])
        to = np.array([6.0, -11.0, 33.0])
        Fl = fist_frame(np.array([9.6, -2.6, 44.0]), unit(to - frm), [0.6, -0.4, -0.6], [1.0, 0.3, 0.3])
        ex = [strap_across(frm, to, r=1.0, mat="rope", shot=L.get("shot", 0), lift=1.6),
              to_gun(lambda b: to + np.array([0.8, -1.0, -0.4]), lambda gn: gn.at(3.0, gn.radius(3.0) + 0.6, 0.0) + gn.s * 0, r=0.95, sag=0.4, n=4)]
        return gun, {"R": dict(palm=Hr, pole=[-1.0, -0.4, -0.2]),
                     "L": dict(fist=Fl, pole=[-0.2, 1.0, -0.8])}, ex + list(extras)
    return f


def carry_cradle(extras=()):
    """Cradled in both arms across his chest, the muzzle to his left: both hands under it, the barrel's top and bands clear."""
    def f(body, L):
        G = L["gun"]
        g = unit([0.6, 0.8, 0.06])
        B = np.array([14.4, -9.4, 41.5])
        gun = Gun(G, B, g)
        eye = perp(hb.eye_dir(), gun.g)
        Hr = palm_frame(gun, 1.0, -gun.e * 0.8 + eye * 0.6, gun.e)
        Hl = palm_frame(gun, 8.2, -gun.e * 0.9 + eye * 0.3, eye)
        return gun, {"R": dict(palm=Hr, pole=[-0.6, -1.0, -0.6], shoulder=[1.0, 0.4, 0]),
                     "L": dict(palm=Hl, pole=[-0.3, 1.0, -0.6], shoulder=[4.2, -1.8, -0.8])}, list(extras)
    return f


def carry_hang(extras=()):
    """Hanging from his right fist by the knob at its back, the muzzle down and out before him, as a man carries a heavy pail."""
    def f(body, L):
        G = L["gun"]
        g = unit([0.8, -0.5, -0.34])
        C = body.sh_R + np.array([4.4, -4.6, -23.0])
        B = C + g * (G["casc"] + 0.8)
        gun = Gun(G, B, g, up_hint=(1, 0, 0.3))
        Fr = fist_frame(C, gun.g, [0.0, 0.0, -1.0], [0, -1.0, 0.0])
        return gun, {"R": dict(fist=Fr, pole=[-0.4, -0.4, 0.0]),
                     "L": dict(fist=hang_fist(body, 1, 0.8), pole=[-0.4, 0.6, 0.0])}, list(extras)
    return f


def carry_back(extras=()):
    """On his back on a chain, the bell up over his right shoulder; the chain across his chest, his left fist round it."""
    def f(body, L):
        G = L["gun"]
        g = unit([-0.55, -0.25, 0.8])
        B = np.array([-15.4, 2.0, 42.0])
        gun = Gun(G, B, g, up_hint=(-1, 0, 0))

        def pts(sc, mats, body, gun):
            a = gun.at(-1.0, 0, 0) + np.array([0, 3.0, 0])
            mid = [np.array([3.0, 12.5, 33.0]), np.array([9.0, 6.0, 37.0]), np.array([9.6, -3.0, 44.0]), np.array([4.0, -10.0, 52.0])]
            on = on_body(sc, mats, mid, 1.2)
            b = gun.at(11.0, gun.radius(11.0) + 0.3, 0)
            return [a] + on + [b]
        Fl = fist_frame(np.array([11.6, 2.6, 41.0]), unit([0.0, -0.7, 0.7]), [0.6, 0.3, -0.6], [1.0, 0.4, 0.4])
        return gun, {"R": dict(fist=hang_fist(body, -1, 0.8), pole=[-0.4, -0.6, 0.0]),
                     "L": dict(fist=Fl, pole=[-0.2, 1.0, -0.8])}, [chain_path(pts)] + list(extras)
    return f


def carry_port(extras=()):
    """Stood up at his right side, its breech on his hip and the muzzle up past his shoulder; his right hand round the barrel."""
    def f(body, L):
        G = L["gun"]
        g = unit([0.25, -0.12, 0.96])
        B = np.array([3.0, -18.6, 29.0])
        gun = Gun(G, B, g, up_hint=(1, 0, 0))
        eye = perp(hb.eye_dir(), gun.g)
        Hr = palm_frame(gun, 6.4, eye * 0.6 + gun.e * 0.8, perp([0, 1, 0], gun.g))
        return gun, {"R": dict(palm=Hr, pole=[-0.6, -0.7, -0.6]),
                     "L": dict(fist=hang_fist(body, 1, 0.6), pole=[-0.4, 0.6, 0.0])}, list(extras)
    return f


def carry_ground(extras=()):
    """Stood on the floor beside him on its knob, the muzzle up; his right hand resting on the muzzle's lip."""
    def f(body, L):
        G = L["gun"]
        g = unit([0.05, 0.12, 1.0])
        B = np.array([10.2, -24.8, 0.0]) + g * (G["casc"] + 2.6 + G["knob"] - 0.2)
        gun = Gun(G, B, g, up_hint=(1, 0, 0))
        S = gun.at(G["mouth"], 0, 0) + perp([-0.5, 1.0, 0.0], gun.g) * (G["lip"] - 1.4) + gun.g * 0.9
        H = dict(S=S, n=gun.g, f=perp([1.0, -0.4, 0], gun.g), g=perp([0, 1, 0], gun.g), axis_pt=S - gun.g * 3.0, rad=3.0)
        return gun, {"R": dict(palm=H, pole=[-0.8, -0.8, -0.3]),
                     "L": dict(fist=hang_fist(body, 1, 0.6), pole=[-0.4, 0.6, 0.0])}, list(extras)
    return f


# ---- the ten ----------------------------------------------------------------------------------------------------------------
LOOKS = [
    dict(n=1, name="Harbour Brute", line="As you picked him: striped shirt, red knit cap, the anchor on his arm, the iron carronade hugged at his hip.",
         skin="cast", top=dict(kind="stripes", a="white", b="navy"), trousers="slate",
         head=dict(hat="knit", hat_ramp="capred"), tattoos=[("L", 0.55, ANCHOR)],
         gun=gun_of(), carry=carry_hip()),
    dict(n=2, name="Dock Bull", line="Shaven head, black beard, an open leather vest on a bare chest; the carronade on his shoulder, muzzle out ahead.",
         skin="brown", top=dict(kind="vest", over="leather", gap=6.0, v=0.05), trousers="duck",
         head=dict(hat="none", beard="full", hair="hairblack"), tattoos=[("R", 0.5, SWALLOW), ("L", 0.5, SWALLOW)],
         gun=gun_of(body="blackiron", band="brass"), carry=carry_shoulder_fwd()),
    dict(n=3, name="Ropewalker", line="Green stripes, a ginger beard, a long blue cap; the gun slung on a rope at his hip, a sling of shot across him.",
         skin="ruddy", top=dict(kind="stripes", a="white", b="green"), trousers="slate", shot=4,
         head=dict(hat="knit_tall", hat_ramp="capblue", beard="big", hair="hairginger"), tattoos=[("L", 1.45, ROPE)],
         gun=gun_of(), carry=carry_slung()),
    dict(n=4, name="Bosun", line="A navy pea coat over his stripes, a peaked cap and grey chops; he cradles an iron carronade with bronze bands in both arms.",
         skin="cast", top=dict(kind="coat", under="stripes", a="white", b="navy", over="wool", gap=5.0), trousers="slate",
         head=dict(hat="peaked", hat_ramp="wool", beard="chops", hair="hairgrey"),
         gun=gun_of(body="iron", band="bronze"), carry=carry_cradle()),
    dict(n=5, name="Tar-Hand", line="Red stripes, a knotted bandana, tarred trousers in sea boots; the gun swung from one fist like a pail.",
         skin="deep", top=dict(kind="stripes", a="white", b="redstripe"), trousers="tar", tucked=True,
         head=dict(hat="bandana", hat_ramp="navy", beard="moustache", hair="hairblack"), tattoos=[("R", 0.55, HEART)],
         gun=gun_of(), carry=carry_hang()),
    dict(n=6, name="Old Salt", line="Oilskins and a sou'wester, a grey beard to his chest; the gun on his shoulder, muzzle behind, fist on its knob.",
         skin="ruddy", top=dict(kind="coat", under="shirt", a="grey", over="oil", gap=4.0, v=0.08), trousers="slate", tucked=True,
         head=dict(hat="souwester", hat_ramp="oil", beard="big", hair="hairgrey"),
         gun=gun_of(body="blackiron", band="bronze"), carry=carry_shoulder_back()),
    dict(n=7, name="Quay Mauler", line="Bare-chested in braces, a shaved head and a scar across his face; the gun hugged at his hip on a leather sling.",
         skin="ruddy", top=dict(kind="bare"), trousers="grey", skin_bands=[suspenders("leather")],
         head=dict(hat="none", stubble=True, scars=[([5.6, -1.2, 5.6], [(0, 0, hb.SCAR), (1, 1, hb.SCAR), (1, 2, hb.SCAR)])]),
         tattoos=[("R", 0.5, ROPE), ("L", 0.55, WHEEL)],
         gun=gun_of(body="iron", band="copper"),
         carry=carry_hip(extras=[strap_across(np.array([4.0, 13.0, 55.0]), np.array([6.0, -12.0, 34.0]), r=1.1, n=9)])),
    dict(n=8, name="Ballast", line="The biggest of them, a green watch cap; the gun on his back on a chain, its bell up over his shoulder.",
         skin="olive", body=dict(belly=3.0, wide=1.06, arm=1.08), top=dict(kind="stripes", a="white", b="navy", period=5.0, width=2.6),
         trousers="duck", head=dict(hat="knit", hat_ramp="capgreen", beard="full", hair="hairbrown"), tattoos=[("R", 0.55, ANCHOR)],
         gun=gun_of(body="iron", band="copper"), carry=carry_back()),
    dict(n=9, name="Capstan", line="Taller and leaner, red stripes, short hair, a moustache; the gun on his right shoulder like a spar, muzzle up behind him.",
         skin="olive", body=dict(leg=1.06, wide=0.94, arm=0.95), top=dict(kind="stripes", a="white", b="redstripe", period=4.0, width=1.6),
         trousers="slate", head=dict(hat="none", hair_top=True, hair="hairbrown", beard="moustache", stubble=False),
         tattoos=[("L", 0.55, HEART)], gun=gun_of(), carry=carry_shoulder_R()),
    dict(n=10, name="Gunwale", line="A gunner's leather apron, a red cap, shot in pockets on his belt; his carronade stood on the floor at his side.",
         skin="cast", top=dict(kind="apron", under="stripes", a="white", b="navy", over="hide"), trousers="slate",
         head=dict(hat="knit", hat_ramp="capred", beard="full", hair="hairbrown"),
         gun=gun_of(dolphins=True, loop=False), carry=carry_ground(extras=[belt_shot(3)])),
]
