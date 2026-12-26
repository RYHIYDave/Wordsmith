#!/usr/bin/env python3
"""THE BODY ALONE, for a figure's shadow (tools/body_twins.ts draws, this lays): each picture drawn anew held against the baked one, dot by dot (it must be the same picture, or the two
have gone apart and the figure is baked again first), then the same without what is painted beside him, cut close, all on one sheet in the baked sheets' own kind of dots.
  python3 tools/body_twins.py <folder> [figure ...]
Writes godot/assets/body_twins/<figure>.png (one whose sheets are plain colours: -pal.png, its list) and .json {"<picture's number>": [x, y, w, h, how far in, how far down]}. For the Broken Reflections (made of pictures that are not kept)
the light of the blade is taken out of the baked picture itself: `dance_refl<n>`."""
import json, os, sys
import numpy as np
from PIL import Image

OUT = "godot/assets/body_twins"
GLOW = ["#4a0c34", "#8a1650", "#c42468", "#f0447e", "#ff7ca4", "#ffb8cc", "#fff2f4"]


def sheets(path):
    J = json.load(open(path))
    got = []
    for s in J["sheets"]:
        im = Image.open(os.path.join(os.path.dirname(path), s))
        got.append(np.array(im.convert("RGBA") if im.mode == "P" else im))
    return J, got


def lay(name, pics, kind):
    """pics: {number: (picture whole size, )}"""
    os.makedirs(OUT, exist_ok=True)
    cut = {}
    for k, p in pics.items():
        on = (p[..., -1] if p.ndim == 3 else p) > 0
        if not on.any():
            cut[k] = (p[:1, :1], 0, 0)
            continue
        ys, xs = np.where(on.any(1))[0], np.where(on.any(0))[0]
        cut[k] = (p[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1], xs[0], ys[0])
    # (no sheet over 4,096 dots a side on a phone)
    W, x, y, row, at = 2048 if sum(q[0].shape[0] * q[0].shape[1] for q in cut.values()) > 1.8e6 else 1024, 0, 0, 0, {}
    same = {}
    for k in sorted(cut, key=lambda k: -cut[k][0].shape[0]):
        p, ox, oy = cut[k]
        key = p.tobytes() + bytes(str(p.shape), "ascii")
        if key not in same:
            h, w = p.shape[:2]
            if x + w > W:
                x, y, row = 0, y + row, 0
            same[key] = (x, y, w, h)
            x += w
            row = max(row, h)
        at[str(k)] = [int(q) for q in (*same[key], ox, oy)]
    H = y + row
    assert H <= 4096, f"{name}: {H} high"
    some = next(iter(cut.values()))[0]
    S = np.zeros((H, W) + some.shape[2:], np.uint8)
    for k, (p, _, _) in cut.items():
        a = at[str(k)]
        S[a[1]:a[1] + a[3], a[0]:a[0] + a[2]] = p
    if kind == "RGBA":
        # (a byte a dot and a list of colours beside it: scripts/ink.gd `told`; over 255 colours, the rarest are the nearest of the rest)
        flat, many = np.unique(S.reshape(-1, 4), axis=0, return_counts=True)
        keep = [c for c, _ in sorted(zip(flat.tolist(), many.tolist()), key=lambda q: -q[1]) if c[3]][:255]
        pal = np.zeros((256, 4), np.uint8)
        pal[1:1 + len(keep)] = keep
        S, kind = mapped(S, pal), "L"
        Image.fromarray(pal[None], "RGBA").save(f"{OUT}/{name}-pal.png")
    Image.fromarray(S, kind).save(f"{OUT}/{name}.png", optimize=True)
    json.dump(at, open(f"{OUT}/{name}.json", "w"), separators=(",", ":"))
    return H, os.path.getsize(f"{OUT}/{name}.png")


def mapped(rgba, pal):
    """Colours to their places in the figure's list; one that is not in it, the nearest."""
    words = {}
    for i in range(255, 0, -1):
        words[tuple(int(q) for q in pal[i])] = i
    flat, back = np.unique(rgba.reshape(-1, 4), axis=0, return_inverse=True)
    to = np.zeros(len(flat), np.uint8)
    for n, c in enumerate(flat):
        if c[3] == 0:
            continue
        t = tuple(int(q) for q in c)
        to[n] = words[t] if t in words else 1 + int(np.argmin(((pal[1:].astype(int) - c.astype(int)) ** 2).sum(1)))
    return to[back.reshape(-1)].reshape(rgba.shape[:2])


def drawn(folder, name):
    T = json.load(open(f"{folder}/{name}/told.json"))
    J, S = sheets(T["json"])
    pal = np.array(Image.open(T["pal"]).convert("RGBA")).reshape(-1, 4) if T["pal"] else None
    if pal is not None and len(pal) < 256:
        pal = np.vstack([pal, np.zeros((256 - len(pal), 4), np.uint8)])
    pics, off, dots, kind = {}, 0, 0, {2: "L", 3: "RGBA"}
    for t in T["told"]:
        k = t["k"]
        s, x, y, w, h, part = J["frames"][k][:6]
        baked = S[s][y:y + h, x:x + w]
        P = J["parts"][part]
        d = P.get("density", 1)
        raws = {}
        for q in ("whole", "body"):
            R = t[q]
            a = np.fromfile(f"{folder}/{name}/{k}.{q}", np.uint8)
            raws[q] = a.reshape(R["h"], R["w"]) if R["n"] == 1 else a.reshape(R["h"], R["w"], 4)
        on = lambda a: (a[..., -1] if a.ndim == 3 else a) > 0
        # (where the baked picture's corner is on each canvas)
        if t["whole"]["x"] is None:
            A, B = on(raws["whole"]), on(baked)
            ax, ay = (np.where(A.any(0))[0][0] - np.where(B.any(0))[0][0], np.where(A.any(1))[0][0] - np.where(B.any(1))[0][0])
            corner = {"whole": (ax, ay), "body": (ax, ay)}
        else:
            corner = {q: (round(-P["ax"] * d) - t[q]["x"], round(-P["ay"] * d) - t[q]["y"]) for q in raws}
        cut = {}
        for q, a in raws.items():
            X, Y = corner[q]
            o = np.zeros((h, w) + a.shape[2:], np.uint8)
            x0, y0, x1, y1 = max(0, X), max(0, Y), min(a.shape[1], X + w), min(a.shape[0], Y + h)
            if x1 > x0 and y1 > y0:
                o[y0 - Y:y1 - Y, x0 - X:x1 - X] = a[y0:y1, x0:x1]
            cut[q] = o
        off += int((on(cut["whole"]) != on(baked)).sum())
        dots += int(on(baked).sum())
        b = cut["body"]
        if baked.ndim == 2 and b.ndim == 3:
            b = mapped(b, pal)
        elif baked.ndim == 3 and baked.shape[2] == 2:
            i = mapped(b, pal) if len(pal) else b[..., 0]
            b = np.dstack([np.where(b[..., 3] > 0, i, 0).astype(np.uint8), b[..., 3]])
        pics[k] = b
    if off > dots * 0.002:
        print(f"{name}: NOT THE BAKED PICTURE: {off} of {dots} dots; nothing written")
        return False
    if not pics:
        print(f"{name}: nothing beside him")
        return True
    some = next(iter(pics.values()))
    H, size = lay(name, pics, "L" if some.ndim == 2 else "LA" if some.shape[2] == 2 else "RGBA")
    print(f"{name}: {len(pics)} twins, the baked picture but for {off} of {dots} dots; {H} high, {size // 1024} KB")
    return True


def reflection(n):
    name = f"dance_refl{n}"
    J, S = sheets(f"godot/assets/dancers_small/{name}.json")
    pal = np.array(Image.open(f"godot/assets/dancers_small/{name}-c0-pal.png").convert("RGBA")).reshape(-1, 4)
    glow = np.zeros(256, bool)
    want = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in GLOW])
    for i, c in enumerate(pal[:256]):
        glow[i] = c[3] == 255 and (np.abs(want - c[:3].astype(int)).sum(1) == 0).any()
    names = [l["name"] for l in json.load(open("godot/assets/dancers_small/lists.json"))[name]["lists"]]
    pics = {}
    for i in range(0, len(J["at"]), 4):
        v, l, f, k = J["at"][i:i + 4]
        if names[l] not in ("attack", "heavy") or k in pics:
            continue
        s, x, y, w, h = J["frames"][k][:5]
        p = S[s][y:y + h, x:x + w].copy()
        g = glow[p]
        # (the blade's own light is a stroke some dots broad and stays; a sheet of it is broad)
        c = np.cumsum(np.cumsum(np.pad(g.astype(int), ((1, 0), (1, 0))), 0), 1)
        broad = np.zeros_like(g)
        R = 9
        if h > R and w > R:
            full = (c[R:, R:] - c[:-R, R:] - c[R:, :-R] + c[:-R, :-R]) >= R * R * 0.8
            for yy, xx in zip(*np.where(full)):
                broad[yy:yy + R, xx:xx + R] = True
        if (broad & g).sum() < 60:
            continue
        # (all of that sheet, to its thin ends)
        for _ in range(60):
            n2 = np.pad(broad, 1)
            n2 = (n2[:-2, 1:-1] | n2[2:, 1:-1] | n2[1:-1, :-2] | n2[1:-1, 2:] | broad) & g
            if (n2 == broad).all():
                break
            broad = n2
        gone = broad & g
        p[gone] = 0
        # (and its thin rim: what stands within a few dots of it and is itself no thicker than that)
        def spread(m, r):
            for _ in range(r):
                m = np.pad(m, 1)
                m = m[:-2, 1:-1] | m[2:, 1:-1] | m[1:-1, :-2] | m[1:-1, 2:] | m[1:-1, 1:-1]
            return m
        left = p > 0
        thick = spread(~spread(~np.pad(left, 5), 4), 5)[5:-5, 5:-5]
        p[spread(gone, 7) & ~thick] = 0
        # (crumbs of it that hang alone)
        left, seen = p > 0, np.zeros_like(gone)
        for yy, xx in zip(*np.where(left)):
            if seen[yy, xx]:
                continue
            seen[yy, xx] = True
            own = [(yy, xx)]
            for a, b in own:
                for u in (-1, 0, 1):
                    for q in (-1, 0, 1):
                        A, B = a + u, b + q
                        if 0 <= A < h and 0 <= B < w and left[A, B] and not seen[A, B]:
                            seen[A, B] = True
                            own.append((A, B))
            if len(own) < 250:
                for a, b in own:
                    p[a, b] = 0
        pics[k] = p
    if pics:
        H, size = lay(name, pics, "L")
        print(f"{name}: {len(pics)} twins; {H} high, {size // 1024} KB")
    else:
        print(f"{name}: no broad light beside it")


if __name__ == "__main__":
    who = sys.argv[2:] or sorted(d for d in os.listdir(sys.argv[1]) if os.path.exists(f"{sys.argv[1]}/{d}/told.json"))
    bad = 0
    for w in who:
        if w.startswith("dance_refl"):
            reflection(int(w[-1]))
        else:
            bad += 0 if drawn(sys.argv[1], w) else 1
    sys.exit(1 if bad else 0)
