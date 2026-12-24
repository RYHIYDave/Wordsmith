#!/usr/bin/env python3
"""floor 6: where the far wall lies and slides (tools/quarry_sight.json) put into the baked layings' heads; their pictures stay as they are.
   (Only if the hoists stand as before with it: they keep out of his face.) solid_head.py [laying ...]"""
import gzip, json, os, struct, sys
J = json.load(open('tools/quarry_sight.json'))
for n in sys.argv[1:] or J:
    p = f'godot/assets/quarry_anew/{n}.solid'; b = open(p, 'rb').read(); k = struct.unpack('<I', b[4:8])[0]
    h = json.loads(gzip.decompress(b[12:12 + k])); was = h['more']['sight']
    h['more']['sight'], h['more']['seen'] = J[n]['at'], J[n]['seen']
    j = json.dumps(h, separators=(',', ':')).encode(); z = gzip.compress(j, 9)
    open(p + '.new', 'wb').write(b'SOLD' + struct.pack('<II', len(z), len(j)) + z + b[12 + k:]); os.replace(p + '.new', p)
    print(n, was, '->', J[n]['at'], len(J[n]['seen']))
