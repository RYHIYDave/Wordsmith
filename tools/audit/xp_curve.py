"""THE LAUNCH AUDIT (13 Dec 2026): the hero level on arriving at each floor, worked from the floors' own files and loot.gd's rules
(XP_BY_LEVEL, PAY_HELD, xp_to_next), for a player who kills a share of each floor's monsters and its boss.
python3 tools/audit/xp_curve.py [share ...]"""
import json, random, sys
A = 'godot/assets/'
LIVE = {1: 'floor1v4', 2: 'floor2v3', 3: 'floor3v4', 4: 'floor4v4', 5: 'floor5v4', 6: 'floor6v3', 7: 'floor7v3', 8: 'floor8v3', 9: 'floor9', 10: 'floor10v3'}
for f in range(11, 21):
    LIVE[f] = 'floor%d' % f
LIVE[19] = 'floor19v2'
TARGETS = [1, 2, 5, 6, 8, 10, 11, 11, 13, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25]
PAY = {16: 0.7, 17: 0.7, 18: 0.7, 19: 0.7, 20: 0.7}

def xp_to_next(l): return 3.0 * (45.0 + 33.0 * l + 9.0 * l * l)
def target(p): return TARGETS[p - 1] if p <= 20 else p + 6
def band(p):
    lo = target(p)
    return (lo, lo + 2) if p > 20 else (lo, max(lo + 1, target(p + 1)))
def scale(p, lv):
    lo, hi = band(p)
    s = 1.0
    if lv < lo: s = 1.0 + min(1.0, 0.2 * (lo - lv))
    elif lv > hi: s = max(0.1, 1.0 - 0.3 * (lv - hi))
    if p <= 20: s *= PAY.get(p, 1.0)
    return s

def floor_pay(f):
    j = json.load(open(A + LIVE[f] + '/monsters.json'))
    ph = j.get('payHeld')
    held = min(1.0, 1.15 * ph['old'] / ph['new']) if ph else 1.0
    ms = [(float(m.get('xp', 0)) * (1.0 if m.get('boss') else held), bool(m.get('boss'))) for m in j['monsters']]
    return ms, held

def run(share, seed=1):
    random.seed(seed)
    lv, xp = 1, 0.0
    rows = []
    for f in range(1, 21):
        ms, held = floor_pay(f)
        arrive = (lv, xp / xp_to_next(lv))
        normal = [x for x, b in ms if not b]
        random.shuffle(normal)
        kills = normal[:int(round(len(normal) * share))] + [x for x, b in ms if b]
        got = 0.0
        for x in kills:
            g = x * scale(f, lv)
            got += g
            xp += g
            while xp >= xp_to_next(lv):
                xp -= xp_to_next(lv); lv += 1
        rows.append((f, arrive[0], arrive[1], target(f), sum(x for x, b in ms), held, got, lv))
    return rows

if __name__ == '__main__':
    shares = [float(s) for s in sys.argv[1:]] or [1.0, 0.8, 0.6]
    for s in shares:
        print('A player who kills %d%% of each floor and its boss' % (s * 100))
        print('| floor | level on arriving | the floor\'s hero level (XP_BY_LEVEL) | gap | floor pay in its file | pay held x | XP got | level on leaving |')
        print('|---|---|---|---|---|---|---|---|')
        for f, l, frac, t, pay, held, got, out in run(s):
            print('| %d | %d (+%.0f%%) | %d | %+d | %.0f | %.2f | %.0f | %d |' % (f, l, frac * 100, t, l - t, pay, held, got, out))
        print()
