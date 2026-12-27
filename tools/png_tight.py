# Greyscale PNGs (tools/png_grey.ts) deflated again as tight as it goes: python3 tools/png_tight.py <png> ...   (needs `pip install zopfli`; four at a time)
import struct, sys, zlib
from multiprocessing import Pool


def tight(f):
    import zopfli.zlib as z
    b = open(f, 'rb').read()
    at, parts, data = 8, [], b''
    while at < len(b):
        n, kind = struct.unpack('>I4s', b[at:at + 8])
        if kind == b'IDAT':
            data += b[at + 8:at + 8 + n]
        else:
            parts.append((kind, b[at + 8:at + 8 + n]))
        at += 12 + n
    new = z.compress(zlib.decompress(data), numiterations=5)
    if len(new) >= len(data):
        return len(b), len(b)
    out = b[:8]
    for kind, d in parts[:-1] + [(b'IDAT', new), parts[-1]]:
        out += struct.pack('>I', len(d)) + kind + d + struct.pack('>I', zlib.crc32(kind + d))
    open(f, 'wb').write(out)
    return len(b), len(out)


if __name__ == '__main__':
    with Pool(4) as p:
        got = p.map(tight, sys.argv[1:], chunksize=1)
    print('packed: %.1f MB, from %.1f' % (sum(g[1] for g in got) / 1e6, sum(g[0] for g in got) / 1e6))
