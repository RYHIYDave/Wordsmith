"""Content audit (13 Dec 2026): each floor's active files as main.gd _files_today picks them, its layings (new_floor), its
monster kinds and bosses, music, and which monster figures in assets/monsters no floor uses. Run from the repo root:
  python3 -I tools/audit/content_floors.py"""
import json, os, collections, sys
A = 'godot/assets/'
OPEN = [1, 3, 4, 5]; LONGER = [2, 3, 4, 5, 6, 7, 8, 10]; LEVELS2 = [1, 7, 8, 10, 19]
music = json.load(open(A + 'music/music.json'))['places']
lay = json.load(open(A + 'newfloor/layouts.json'))
def today(n):
    w = 'floor%d' % n
    if n in OPEN and os.path.exists(A + w + 'v4/layout.json'): return w + 'v4'
    if n in LONGER and os.path.exists(A + w + 'v3/layout.json'): return w + 'v3'
    if n in LEVELS2 and os.path.exists(A + w + 'v2/layout.json'): return w + 'v2'
    return w
def mons(d):
    p = A + d + '/monsters.json'
    if not os.path.exists(p): return None
    j = json.load(open(p)); return j['monsters'] if isinstance(j, dict) else j
used = collections.Counter(); per = {}
out = []
for n in range(1, 21):
    d = today(n); L = [x['name'] for x in lay.get(d, {}).get('layings', [])] or [d]
    kinds = collections.Counter(); bosses = set(); elites = 0
    for l in L:
        ms = mons(l) or []
        for m in ms:
            k = m.get('figure') or m['kind']; kinds[m['kind']] += 1; used[m['kind']] += 1; used[k] += 1
            if m.get('boss'): bosses.add('%s (%s)' % (m.get('name'), m['kind']))
    per[n] = kinds
    mu = music.get('f%d' % n)
    out.append('floor %2d  files %-12s layings %d  kinds %2d  music %-5s bosses: %s' % (n, d, len(L), len(kinds), 'yes' if mu else 'NONE', '; '.join(sorted(bosses))))
    out.append('          ' + ', '.join('%s %d' % kv for kv in kinds.most_common()))
for extra in ['final', 'practice']:
    ms = mons(extra) or []
    c = collections.Counter(m['kind'] for m in ms); [used.update([k]) for k in c]
    out.append('%s: %s' % (extra, dict(c)))
figs = sorted({f[:-5] for f in os.listdir(A + 'monsters') if f.endswith('.json') and not f.endswith('_lists.json')})
base = sorted({f.split('_')[0] for f in figs})
out.append('\nMONSTER FIGURES IN assets/monsters (%d files, %d bases)' % (len(figs), len(base)))
out.append('figures no floor monsters.json names by kind or figure: ' + ', '.join(b for b in base if used[b] == 0))
allk = collections.Counter()
for n, k in per.items():
    for kk in k: allk[kk] += 1
out.append('\nkinds and how many floors carry them: ' + ', '.join('%s %d' % kv for kv in sorted(allk.items(), key=lambda x: -x[1])))
print('\n'.join(out))
