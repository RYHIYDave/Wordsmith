# DOES A LIST STEP BACK? python3 tools/city_two_order.py [folders of godot/assets, by commas] [another root]: names each list that shows a picture again after
# a later one, from the baked files alone (<figure>.json `at`, lists.json): f36x2<-3 is frame 36, for 2 frames, last seen 3 frames before; E where the list ends
# in it (a move that ends in the pose it began with, a body come to rest: harmless); s4 on how many sides. Lists that go round are left out. A picture that is
# DRAWN twice (a gulp, a gallop, embers on a body lying still) is named too: look at it. The fault is a picture HELD, rounded back past the quick ones.
import glob, json, os, sys
SETS = 'city_small,palace_small,city_two,small,dead,cult,monsters,act3,cellrow,climber,foreman,breach,dunefolk,canyonfolk'
LOOP = ('idle', 'walk', 'doze', 'run', 'stand', 'glide', 'float', 'carry')
def lists(d, k):
    out = None
    for p in sorted(glob.glob(f'{d}/lists.json') + glob.glob(f'{d}/*_lists.json')):
        j = json.load(open(p))
        if 'lists' in j:
            if p.endswith(f'/{k}_lists.json'): return j['lists']
        elif k in j: out = j[k]['lists']
        elif out is None and k.rstrip('0123456789').rstrip('_') in j: out = j[k.rstrip('0123456789').rstrip('_')]['lists']
    return out
def shown(j):
    """{(side, list): the picture each frame shows}"""
    m = {}; a = j['at']
    for i in range(0, len(a), 4): m.setdefault((a[i], a[i + 1]), {})[a[i + 2]] = a[i + 3]
    return {k: [s[f] for f in sorted(s)] for k, s in m.items()}
def back(q):
    """[(frame, how many frames, how long ago it was last seen, whether the list ends in it)]"""
    last, f, out = {}, 0, []
    while f < len(q):
        g = f + 1
        if q[f] in last and last[q[f]] != f - 1:
            while g < len(q) and last.get(q[g], f) < f: g += 1
            out.append((f, g - f, f - last[q[f]], g >= len(q)))
        for h in range(f, g): last[q[h]] = h
        f = g
    return out
if __name__ == '__main__':
    root = sys.argv[2] if len(sys.argv) > 2 else '.'; figs = 0
    for dn in (sys.argv[1] if len(sys.argv) > 1 else SETS).split(','):
        d = f'{root}/godot/assets/{dn}'
        for p in sorted(glob.glob(d + '/*.json')):
            k = os.path.basename(p)[:-5]; j = json.load(open(p))
            if not isinstance(j, dict) or not isinstance(j.get('at'), list) or not j['at'] or not isinstance(j['at'][0], int): continue
            figs += 1; L = lists(d, k); res = {}
            for (v, l), q in shown(j).items():
                n = L[l]['name'] if L and l < len(L) else f'#{l}'
                if n in LOOP or n.startswith('glide'): continue
                for b in back(q): res.setdefault(n, {}).setdefault(b, []).append(v)
            for n, r in res.items(): print(dn, k, n, ' '.join(f'f{f}x{c}<-{g}{"E" if e else ""}(s{len(v)})' for (f, c, g, e), v in r.items()))
    print(f'{figs} figures looked at')
