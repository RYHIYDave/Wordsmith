# FLOORS 9 TO 12 (build/facings-f09-12): a figure baked again from more sides keeps its sides 0 and 1 exactly as they were
# (docs/art/facings.md, "Check"): each frame of sides 0 and 1 in the new bake against the same frame in the old one, pixel by pixel.
#   python3 tools/facings_same01.py <old dir> <new dir> <name> [all]   (`all`: every side, for a figure baked again on changed code)
import json, sys, zlib, struct

def png(path):
    b = open(path, 'rb').read(); i = 8; w = h = 0; ct = 0; data = b''; pal = None; trns = None
    while i < len(b):
        n = struct.unpack('>I', b[i:i+4])[0]; t = b[i+4:i+8]; c = b[i+8:i+8+n]; i += 12 + n
        if t == b'IHDR': w, h, _, ct = struct.unpack('>IIBB', c[:10])
        elif t == b'PLTE': pal = c
        elif t == b'tRNS': trns = c
        elif t == b'IDAT': data += c
    raw = zlib.decompress(data); bpp = 4 if ct == 6 else 1; stride = w * bpp
    out = bytearray(); prev = bytearray(stride); p = 0
    for y in range(h):
        f = raw[p]; p += 1; row = bytearray(raw[p:p+stride]); p += stride
        for x in range(stride):
            a = row[x-bpp] if x >= bpp else 0; up = prev[x]; c = prev[x-bpp] if x >= bpp else 0
            if f == 1: row[x] = (row[x] + a) & 255
            elif f == 2: row[x] = (row[x] + up) & 255
            elif f == 3: row[x] = (row[x] + (a + up) // 2) & 255
            elif f == 4:
                pp = a + up - c; pa, pb, pc = abs(pp-a), abs(pp-up), abs(pp-c)
                row[x] = (row[x] + (a if pa <= pb and pa <= pc else up if pb <= pc else c)) & 255
        out += row; prev = row
    if ct == 3:
        o = bytearray()
        for k in out:
            o += pal[k*3:k*3+3] + bytes([trns[k] if trns and k < len(trns) else 255])
        out = o
    return w, h, bytes(out)

ALL = len(sys.argv) > 4 and sys.argv[4] == 'all'

def rounded(v):
    # (a light's place to a millionth of a pixel: the same picture painted on another machine may differ in the last digit of it)
    if isinstance(v, float): return round(v, 6)
    if isinstance(v, dict): return {k: rounded(x) for k, x in v.items()}
    if isinstance(v, list): return [rounded(x) for x in v]
    return v

def frames(d, name):
    js = json.load(open(f'{d}/{name}.json')); sheets = {}
    at = js['at']; out = {}
    for k in range(0, len(at), 4):
        side, lst, fr, idx = at[k:k+4]
        if side > 1 and not ALL: continue
        s, x, y, w, h, part = js['frames'][idx]
        if s not in sheets: sheets[s] = png(f"{d}/{js['sheets'][s]}")
        W, H, px = sheets[s]
        out[(side, lst, fr)] = (w, h, b''.join(px[((y+r)*W+x)*4:((y+r)*W+x+w)*4] for r in range(h)), json.dumps(rounded(js['parts'][part]), sort_keys=True))
    return out

old, new, name = sys.argv[1:4]
a, b = frames(old, name), frames(new, name)
bad = [k for k in a if a[k] != b.get(k)]
print(f'{name}: {len(a)} frames of ' + ('every side' if ALL else 'sides 0 and 1') + f', {len(bad)} differ' + (f' (first {bad[:5]})' if bad else ''))
# (a side the new bake has more, after the old one's: its true back, src/dev/bake_monsters_page.ts; not compared)
top = max((k[0] for k in a), default=-1)
b = {k: v for k, v in b.items() if k[0] <= top}
sys.exit(1 if bad or set(a) != set(b) else 0)
