#!/usr/bin/env python3
"""THE LANDS BEYOND THE TWENTY FLOORS made fit for the portal's deal (godot/scripts/wild_lands.gd): python3 tools/wild_land_fit.py battle
   Writes godot/assets/<land>/layout.json and monsters.json over, again and again alike:
   THE FLOOR WHOSE PLACE IT TAKES: `depth`; everybody's life, blow and pay as the game makes them on that floor (game.ts spawn).
   NO PACKS OF THE MAP'S (`packs`: []), so that each visit's dealing leaves the ranks where they stand (shuffle_visit.gd).
   THE CROWD (battle): the army's ranks are the crowd here. So many more men to each rank, each on open ground, apart, off the middle of the way;
   lighter ones, as a crowd's are. Their ids begin at 1000."""
import json, math, random, sys

DEPTH_LIFE, DEPTH_DMG, DEPTH_XP = 0.35, 0.22, 0.25
LANDS = {'battle': {'floor': 7, 'men': 'snow_spear', 'figures': ['snow_a', 'snow_b', 'snow_c', 'snow_d'], 'more': 26, 'life': 1.1, 'xp': 0.16, 'folk': [('half', 20), ('half', 34), ('xbow', 46), ('xbow', 56), ('half', 62), ('half', 68), ('wall', 74), ('xbow', 78), ('high', 88), ('half', 90)], 'apart': 1.08, 'near': 7.5, 'way': 0.0, 'between': 17, 'least': 2, 'tall': ['cart', 'cart2', 'rearing', 'gallop']}}


def crowd(L, M, land, q):
    w, walk = M['w'], M['walk']
    way = [tuple(p) for p in land['way']]
    rng = random.Random(7)
    # (more of the greater ones where the way has few: [which, by which point of the way])
    land['folk'] = [f for f in land['folk'] if not f.get('more')]
    for i, (k, j) in enumerate(q['folk']):
        x, y = way[j]
        dx, dy = way[j + 1][0] - x, way[j + 1][1] - y
        s, r = (1 if i % 2 else -1), math.hypot(dx, dy)
        land['folk'].append({'k': k, 'x': round(x - dy / r * 2.2 * s, 2), 'y': round(y + dx / r * 2.2 * s, 2), 'more': 1})
    men = L['monsters']
    like = next(m for m in men if m['kind'] == q['men'])
    at = [(m['x'], m['y']) for m in men] + [(f['x'], f['y']) for f in land.get('folk', [])] + [(p['x'], p['y']) for p in M['props']]
    boss = land['spots']['boss']
    ok = lambda x, y: all(walk[int(y + b) * w + int(x + a)] for a in (-.45, .45) for b in (-.45, .45))
    packs = {}
    for m in men:
        packs.setdefault(m['packId'], []).append(m)
    n = 1000
    mids = [(p, sum(m['x'] for m in V) / len(V), sum(m['y'] for m in V) / len(V)) for p, V in sorted(packs.items()) if p >= q['least']]
    # (where the way goes long without a rank, one more)
    for x, y in way[10:]:
        if all(math.dist((x, y), z[1:]) > q['between'] / 2 + 1.5 for z in mids):
            mids.append((500 + len(mids), x, y))
    for p, cx, cy in mids:
        if math.dist((cx, cy), boss) < 19:
            continue
        k = 0
        for t in range(4000):
            if k >= q['more']:
                break
            r, a = q['near'] * math.sqrt(rng.random()), rng.random() * math.tau
            x, y = cx + r * math.cos(a), cy + r * math.sin(a)
            if not ok(x, y) or math.dist((x, y), boss) < 19 or any(math.dist((x, y), z) < q['apart'] for z in at) or min(math.dist((x, y), z) for z in way) < q['way']:
                continue
            d = json.loads(json.dumps(like))
            g = math.atan2(-.785, .62) + (rng.random() - .5) * .5
            d.update(id=n, x=x, y=y, fx=math.cos(g), fy=math.sin(g), packId=p, seed=rng.random(), figure=q['figures'][n % len(q['figures'])], rabble=1)
            men.append(d)
            at.append((x, y))
            n += 1
            k += 1


def flat(M, land, tall):
    """Who walks off the way is held by deep snow: over it one shoots and sees (floor_map.gd SHOOT_OVER); only what stands there holds a shot."""
    w, h = M['w'], M['h']
    high = [((t['x'] / 32 + t['y'] / 16) / 2, (t['y'] / 16 - t['x'] / 32) / 2) for t in land['things'] if t['k'] in tall]
    low = [int(not M['walk'][i] and not M['open'][i] and all(math.dist((i % w + .5, i // w + .5), z) > 1.4 for z in high)) for i in range(w * h)]
    runs, i = [], 0
    while i < w * h:
        if low[i]:
            j = i
            while j < w * h and low[j]:
                j += 1
            runs += [i, j - i]
            i = j
        i += 1
    return {'w': w, 'h': h, 'runs': runs}


def fit(name):
    q = LANDS[name]
    A = 'godot/assets/%s/' % name
    M, L = json.load(open(A + 'layout.json')), json.load(open(A + 'monsters.json'))
    try:
        land = json.load(open(A + 'land.json'))
    except FileNotFoundError:
        land = None
    d = q['floor'] - 1
    M['depth'], M['packs'] = q['floor'], []
    L['monsters'] = [m for m in L['monsters'] if not m.get('rabble')]
    if 'men' in q:
        crowd(L, M, land, q)
    for m in L['monsters']:
        D, lead = L['defs'][m['kind']], 'officer' in m['kind']
        life, xp = D['life'] * (1 + DEPTH_LIFE * d) * (3 if lead else 1), D['xp'] * (1 + DEPTH_XP * d) * (3 if lead else 1)
        if m.get('rabble'):
            life, xp = life * q['life'], xp * q['xp']
        m['life'] = m['maxLife'] = round(life)
        m['xp'] = max(1, round(xp))
        m['dmgMin'], m['dmgMax'] = (D[k] * (1 + DEPTH_DMG * d) * (1.4 if lead else 1) for k in ('dmgMin', 'dmgMax'))
    for f, o in (('layout.json', M), ('monsters.json', L)) + ((('land.json', land),) if 'men' in q else ()):
        json.dump(o, open(A + f, 'w'), separators=(',', ':'), ensure_ascii=False)
    if 'tall' in q:
        json.dump(flat(M, land, q['tall']), open(A + 'flat.json', 'w'), separators=(',', ':'))
    print(name, 'floor', q['floor'], len(L['monsters']), 'there,', sum(1 for m in L['monsters'] if m.get('rabble')), 'of them the crowd; experience', sum(m['xp'] for m in L['monsters']))


for a in sys.argv[1:] or LANDS:
    fit(a)
