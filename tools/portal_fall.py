#!/usr/bin/env python3
"""THE WAY THROUGH (godot/scripts/portal_fall.gd): what he falls down between the wheel and a level. Two pictures, in one file laid out as the wheel's own
(tools/godot_portal.ts pack), godot/assets/portal/fall.solid:
  strands  the wall of the well: the wheel's water seen from inside, a byte a dot: how light it is there. Its width is once round the well, its height the way down in
           equal shares of the distance's logarithm, so that nothing is drawn out of shape wherever it is; it meets itself both ways. The inks are godot's.
  signs    the wheel's own carved signs, just as src/art/portal_anew.ts has them (SIGNS and signAt are read out of that file and run, nothing is drawn again): how
           far each dot is from the nearest stroke.
  python3 tools/portal_fall.py [--look=<dir>]"""
import gzip, json, os, re, struct, subprocess, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "godot", "assets", "portal", "fall.solid")
W, H = 1024, 512
SEED = 8


# --- the strands ---

def noise(cx, cy, seed, X, Y):
    """Smooth, -1 to 1, `cx` hills over the width and `cy` over the height; meets itself."""
    r = np.random.default_rng(seed).random((cy, cx)) * 2 - 1
    x, y = (X / W * cx) % cx, (Y / H * cy) % cy
    i, j = np.floor(x).astype(int), np.floor(y).astype(int)
    f, g = x - i, y - j
    f, g = f * f * f * (f * (f * 6 - 15) + 10), g * g * g * (g * (g * 6 - 15) + 10)
    i0, i1, j0, j1 = i % cx, (i + 1) % cx, j % cy, (j + 1) % cy
    return (r[j0, i0] * (1 - f) + r[j0, i1] * f) * (1 - g) + (r[j1, i0] * (1 - f) + r[j1, i1] * f) * g


def hsh(*k):
    v = 0.0
    for n, q in enumerate(k):
        v = v + np.asarray(q, dtype=np.float64) * (12.9898, 78.233, 37.719, 93.989)[n]
    return np.modf(np.abs(np.sin(v) * 43758.5453))[0]


def step(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# (rows of them, how many in a row, how wide, how long, their tone, the light along them, their shade, how many of the places have one, how torn their ends; the broad ones first,
# the later over the earlier, as a painter would)
LAYERS = [(5, 2, 0.62, 0.95, -0.25, 0.22, 0.5, 11, 0.95, 0.20), (8, 3, 0.50, 0.85, -0.02, 0.34, 0.6, 12, 0.75, 0.30), (13, 4, 0.46, 0.75, 0.14, 0.45, 0.65, 13, 0.55, 0.42),
          (21, 6, 0.42, 0.66, 0.36, 0.45, 0.6, 14, 0.36, 0.5), (34, 9, 0.40, 0.6, 0.62, 0.35, 0.4, 15, 0.17, 0.5)]


def strands():
    Y, X = np.mgrid[0:H, 0:W].astype(np.float64)
    # (the way the water goes: twice down the whole height in one turn, wavering)
    waver = 26 * noise(4, 3, SEED, X, Y) + 15 * noise(9, 7, SEED + 1, X, Y) + 5 * noise(21, 13, SEED + 2, X, Y)
    N, S = Y - X + waver, X + 10 * noise(7, 5, SEED + 3, X, Y)
    T = -0.55 + 0.18 * noise(6, 5, SEED + 4, X, Y)
    for rows, cells, wide, long, tone, crest, shade, sd, cover, tear in LAYERS:
        pitch = H / rows
        for off in (0.0, 0.5):
            q = N / pitch + off
            i = np.floor(q)
            ii = i % rows
            u = S / W * cells + hsh(ii, sd, 3 + off * 7) * cells
            j = np.floor(u)
            jj = j % cells
            a, b, c, e = (hsh(ii, jj, sd + off * 11, n) for n in (1.0, 2.0, 4.0, 6.0))
            x = (u - j - 0.5) / (long * (0.55 + 0.45 * e) * 0.5)            # -1 where it begins, 1 where it ends
            body = wide * (0.45 + 0.55 * c) * np.clip(1 - np.abs(x) ** 2.6, 0, 1) ** 0.5 * (1 + 0.25 * noise(cells * 7, min(rows * 2, 200), sd + 5, X, Y))
            v = (q - i - 0.5 - 0.22 * (b - 0.5)) / np.maximum(body, 1e-4)      # -1 its lit edge, 1 its dark one
            # (torn: every hair of it ends by itself)
            hair = np.floor((v + 1) * max(2.0, pitch * wide * 0.55))
            on = (np.abs(v) < 1) & (x < 1 - tear * hsh(ii * 31 + jj, hair, sd, 7.0)) & (x > -1 + tear * 0.6 * hsh(ii * 31 + jj, hair, sd, 8.0)) & (a < cover)
            p = tone + 0.34 * (b - 0.5) + crest * np.exp(-((v + 0.42) / 0.30) ** 2) - shade * step(0.05, 0.8, v) - 0.5 * step(0.78, 0.95, v)
            p += 0.10 * (hsh(ii * 7 + jj, np.floor((v + 1) * pitch * wide * 0.30), sd, 9.0) - 0.5) - 0.35 * step(0.72, 1.0, np.abs(x))
            T = np.where(on, p, T)
    T = np.clip(T, -1, 1)
    # (a little softer: godot cuts it into inks, and an edge between two of them is one clean line then)
    for ax in (0, 1):
        T = (np.roll(T, 1, ax) + 2 * T + np.roll(T, -1, ax)) / 4
    return np.round((T + 1) * 127.5).astype(np.uint8)


# --- the signs ---

CELL, ACROSS, REACH, FAR = 56, 6, 1.25, 0.5


def signs():
    src = open(os.path.join(HERE, "..", "src", "art", "portal_anew.ts"), encoding="utf8").read()
    a = src.index("export const SIGNS")
    its = src[src.index("{", a):src.index("\n};", a) + 2]
    b = src.index("export function signAt")
    told = src[b:src.index("\n}", b) + 2]
    told = told.replace("export function signAt(place: number, x: number, y: number): number", "function signAt(place, x, y)")
    js = "const mx = Math.max, mn = Math.min, ab = Math.abs, D = Math.PI / 180;\nconst SIGNS = " + its + ";\n" + told + """
const C = %d, R = %f, F = %f, out = {};
for (const k of Object.keys(SIGNS)) { const L = []; for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) L.push(Math.round(Math.min(1, signAt(Number(k), ((x + 0.5) / C * 2 - 1) * R, (1 - (y + 0.5) / C * 2) * R) / F) * 255)); out[k] = L; }
console.log(JSON.stringify(out));""" % (CELL, REACH, FAR)
    got = json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout)
    down = (len(got) + ACROSS - 1) // ACROSS
    sheet = np.full((down * CELL, ACROSS * CELL), 255, np.uint8)
    for k, L in got.items():
        i = int(k) - 1
        y, x = i // ACROSS * CELL, i % ACROSS * CELL
        sheet[y:y + CELL, x:x + CELL] = np.array(L, np.uint8).reshape(CELL, CELL)
    return sheet, len(got)


def main():
    pics, blobs, at = [], [], 0
    s, many = signs()
    for key, p in (("strands", strands()), ("signs", s)):
        z = gzip.compress(p.tobytes(), 9, mtime=0)
        pics.append({"key": key, "x": 0, "y": 0, "w": p.shape[1], "h": p.shape[0], "at": at, "n": len(z), "whole": p.size})
        blobs.append(z)
        at += len(z)
        for a in sys.argv[1:]:
            if a.startswith("--look="):
                from PIL import Image
                Image.fromarray(p).save(os.path.join(a[7:], key + ".png"))
    raw = json.dumps({"cell": CELL, "across": ACROSS, "reach": REACH, "far": FAR, "many": many, "pics": pics}).encode()
    head = gzip.compress(raw, 9, mtime=0)
    open(OUT, "wb").write(b"PRTL" + struct.pack("<II", len(head), len(raw)) + head + b"".join(blobs))
    print("fall.solid", os.path.getsize(OUT) // 1024, "KB;", many, "signs")


main()
