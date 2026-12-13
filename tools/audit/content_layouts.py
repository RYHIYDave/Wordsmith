"""Content audit: what each floor's active layout carries (waypoint, ways, boss, hazards, doors, levers, chests, title).
  python3 -I tools/audit/content_layouts.py"""
import json, os, sys
sys.path.insert(0, 'tools/audit')
A = 'godot/assets/'
OPEN = [1, 3, 4, 5]; LONGER = [2, 3, 4, 5, 6, 7, 8, 10]; LEVELS2 = [1, 7, 8, 10, 19]
def today(n):
    w = 'floor%d' % n
    for cond, suf in ((n in OPEN, 'v4'), (n in LONGER, 'v3'), (n in LEVELS2, 'v2')):
        if cond and os.path.exists(A + w + suf + '/layout.json'): return w + suf
    return w
def n_of(v):
    if v is None: return 0
    if isinstance(v, (list, dict)): return len(v)
    return 1
for n in range(1, 21):
    d = today(n); L = json.load(open(A + d + '/layout.json'))
    t = L.get('title', {})
    hz = L.get('hazards') or []
    hk = {}
    for h in hz if isinstance(hz, list) else []:
        k = h.get('kind', h.get('type', '?')) if isinstance(h, dict) else '?'; hk[k] = hk.get(k, 0) + 1
    chests = sum(1 for p in (L.get('props') or []) if isinstance(p, dict) and 'chest' in str(p.get('kind', p.get('type', ''))))
    print('%2d %-10s %3dx%-3d title=%r waypoint=%s ways=%s boss=%s doors=%d levers=%d chests=%d hazards=%s keys=%s' % (
        n, d, L.get('w', 0), L.get('h', 0), t.get('level', t) if isinstance(t, dict) else t, 'waypoint' in L and bool(L['waypoint']),
        n_of(L.get('ways')), bool(L.get('boss')), n_of(L.get('doors')), n_of(L.get('levers')), chests, hk,
        ','.join(k for k in L if k not in ('tiles','cut','height','walk','low','stair','step','open','rooms','props','packs','title','w','h','seed','depth','body','variant','hazards','doors','levers','ways','waypoint','boss','start'))))
