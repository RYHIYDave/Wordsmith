"""THE MOTH PAINTED ANEW: her place among the figures (godot/scripts/baked_figure.gd), which has no pictures: python3 tools/moth_anew_index.py
As many moments a list as today's figure has, eight sides, each the one empty picture; her live one is put on her sprite (act3/moth_anew.gd)."""
import json, struct, zlib
D = 'godot/assets/monsters/'
old, info = json.load(open(D+'moth.json')), json.load(open(D+'lists.json'))['moth']
at = [v for s in range(8) for li, n in enumerate(old['lens'][s]) for i in range(n) for v in (s, li, i, 0)]
json.dump({'mark': 'anew', 'figure': 'moth_anew', 'sheets': ['moth_anew-0.png'], 'frames': [[0, 0, 0, 1120, 1000, 0]],
           'parts': [{'w': 560, 'h': 500, 'ax': 280, 'ay': 385, 'density': 2, 'lights': []}], 'lens': old['lens'], 'at': at}, open(D+'moth_anew.json', 'w'), separators=(',', ':'))
json.dump({'moth_anew': info}, open(D+'moth_anew_lists.json', 'w'), separators=(',', ':'))
raw = b''.join(b'\0' + b'\0'*4*4 for _ in range(4))
chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t+d))
open(D+'moth_anew-0.png', 'wb').write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', 4, 4, 8, 6, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw)) + chunk(b'IEND', b''))
