# What the king's film stands on (tools/sandking_film.ts reads it): a sheet of plain sand, and the Brawler's own baked frames.
#   python3 tools/sandking_film.py <dir>
import json, sys, importlib.util, types
import numpy as np
from PIL import Image
d = sys.argv[1]
src = open('tools/sandking_sheet.py').read()
ns = {}
exec(src[src.index('def rgb'):src.index('def hero')], {'np': np}, ns) if False else None
code = src[src.index('def rgb'):src.index('def hero')]
g = {'np': np}; exec(code, g)
a = g['sand'](1900, 1100, 4000, 4000).clip(0, 255).astype('uint8')
open(d + '/sand.rgb', 'wb').write(a.tobytes())
B = json.load(open('godot/assets/heroes/brawler.json'))
S = [Image.open('godot/assets/heroes/' + n).convert('RGBA') for n in B['sheets']]
out, blob = [], b''
at = B['keys'][0]['at']
T = {}
for i in range(0, len(at), 4): T[tuple(at[i:i + 3])] = at[i + 3]
for side in (4, 5):
    for lst, n in ((0, 60), (2, 16)):
        for f in range(n):
            q = T.get((side, lst, f))
            if q is None: continue
            s, x, y, w, h, p = B['frames'][q]
            P = B['parts'][p]
            b = S[s].crop((x, y, x + w, y + h)).tobytes()
            out.append({'side': side, 'list': lst, 'f': f, 'w': w, 'h': h, 'ax': P['ax'] * 2, 'ay': P['ay'] * 2, 'at': len(blob)}); blob += b
open(d + '/hero.rgba', 'wb').write(blob); json.dump(out, open(d + '/hero.json', 'w'))
print(len(out), 'hero frames')
