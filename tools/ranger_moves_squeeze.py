# THE RANGER'S NEW MOVES: his baked sheets packed tighter, not a dot changed (pip install zopfli; without it nothing is done).   python3 tools/ranger_moves_squeeze.py <group> ...
import glob, os, re, struct, sys, zlib
from multiprocessing import Pool
def one(f):
    import zopfli.zlib as z
    b = open(f, 'rb').read(); at, parts = 8, []
    while at < len(b): n = struct.unpack('>I', b[at:at + 4])[0]; parts.append((b[at + 4:at + 8], b[at + 8:at + 8 + n])); at += 12 + n
    raw = zlib.decompress(b''.join(d for t, d in parts if t == b'IDAT')); best = z.compress(raw, numiterations=5); assert zlib.decompress(best) == raw
    out, done = b[:8], False
    for t, d in parts:
        if t == b'IDAT':
            if done: continue
            d, done = best, True
        out += struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    if len(out) < len(b): open(f, 'wb').write(out)
    return len(b), min(len(b), len(out))
if __name__ == '__main__':
    try: import zopfli.zlib
    except ImportError: print('no zopfli: left as they are'); sys.exit()
    fs = [f for g in sys.argv[1:] for f in glob.glob(f'godot/assets/heroes/{g}-*.png') if re.fullmatch(re.escape(g) + r'-(\d+|(big|barrage|fall)-\d)\.png', os.path.basename(f))]
    with Pool(4) as p: r = p.map(one, fs, 1)
    print(f'SQUEEZED {len(fs)} sheets: {sum(a for a, _ in r) / 1048576:.2f} MB to {sum(b for _, b in r) / 1048576:.2f} MB')
