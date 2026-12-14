# AUDIT ONLY: on each laying's own walk grid (layout.json, zipped or not), whether the boss's tile can be reached from the start,
# going only over open tiles (no heights, levers or doors): python3 tools/audit/boss_reach.py floor6v3 floor6v3_n1 ...
import json, collections, gzip, os, sys
def rd(p):
    return json.load(open(p)) if os.path.exists(p) else json.load(gzip.open(p + '.gz'))
for lay in sys.argv[1:]:
    d = rd(f'godot/assets/{lay}/layout.json')
    w, h, walk = d['w'], d['h'], d['walk']
    s = d['start']; sx, sy = (int(s['x']), int(s['y'])) if isinstance(s, dict) else (int(s[0]), int(s[1]))
    m = rd(f'godot/assets/{lay}/monsters.json'); L = m if isinstance(m, list) else m.get('monsters', [])
    seen = {(sx, sy)}; q = collections.deque([(sx, sy)])
    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in seen and walk[ny * w + nx]:
                seen.add((nx, ny)); q.append((nx, ny))
    for b in [x for x in L if x.get('boss')]:
        bx, by = int(b['x']), int(b['y'])
        ok = any((bx + dx, by + dy) in seen for dx in (-1, 0, 1) for dy in (-1, 0, 1))
        print(f"{lay}: start {(sx, sy)}, boss {b.get('kind')} at {(bx, by)}: reached over open tiles {ok}")
