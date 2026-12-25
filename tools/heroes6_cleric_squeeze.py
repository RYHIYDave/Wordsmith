# THE CLERIC'S SHEETS MADE SMALLER on the disk, dot for dot the same: python3 tools/heroes6_cleric_squeeze.py <file.png> ...   (needs `pip install zopfli`)
import struct, sys, zlib
from multiprocessing import Pool
import zopfli.zlib as Z
def one(f):
    b = open(f, 'rb').read(); i, d, ih = 8, b'', b''
    while i < len(b):
        n = struct.unpack('>I', b[i:i+4])[0]; t = b[i+4:i+8]
        if t == b'IHDR': ih = b[i+8:i+8+n]
        if t == b'IDAT': d += b[i+8:i+8+n]
        i += n + 12
    raw = zlib.decompress(d); z = Z.compress(raw, numiterations=5)
    if len(z) >= len(d) or zlib.decompress(z) != raw: return 0
    p = lambda t, c: struct.pack('>I', len(c)) + t + c + struct.pack('>I', zlib.crc32(t + c))
    open(f, 'wb').write(b[:8] + p(b'IHDR', ih) + p(b'IDAT', z) + p(b'IEND', b'')); return len(d) - len(z)
if __name__ == '__main__':
    with Pool(4) as p: print('squeezed:', sum(p.map(one, sys.argv[1:], chunksize=1)) // 1024, 'KB less')
