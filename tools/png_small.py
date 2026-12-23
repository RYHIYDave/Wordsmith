# The PNGs named packed again as small as they go, dot for dot the same picture (needs `pip install zopfli`; without it they are left as they are):
#   python3 tools/png_small.py godot/assets/monsters/chained_anew*.png
import struct, sys, zlib
from concurrent.futures import ProcessPoolExecutor
try:
    import zopfli.zlib as zopfli
except ImportError:
    print('zopfli is not here: left as they are'); sys.exit(0)

def small(p):
    b = open(p, 'rb').read(); i = 8; data = b''; out = [b[:8]]; put = -1
    while i < len(b):
        n, = struct.unpack('>I', b[i:i + 4]); kind = b[i + 4:i + 8]
        if kind == b'IDAT':
            if put < 0: put = len(out); out.append(b'')
            data += b[i + 8:i + 8 + n]
        else: out.append(b[i:i + n + 12])
        i += n + 12
    raw = zlib.decompress(data); z = zopfli.compress(raw, numiterations=6)
    assert zlib.decompress(z) == raw
    out[put] = struct.pack('>I', len(z)) + b'IDAT' + z + struct.pack('>I', zlib.crc32(b'IDAT' + z))
    q = b''.join(out)
    if len(q) < len(b): open(p, 'wb').write(q)
    return len(b), min(len(q), len(b))

if __name__ == '__main__':
    with ProcessPoolExecutor(4) as pool: r = list(pool.map(small, sys.argv[1:]))
    print(f'{len(r)} pictures: {sum(a for a, _ in r) / 1e6:.2f} MB, now {sum(b for _, b in r) / 1e6:.2f}')
