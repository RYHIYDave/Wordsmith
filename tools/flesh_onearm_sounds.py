# Every sound of a film of the Fleshmancer with one great arm (tools/flesh_onearm_fight_film.sh leaves sounds_<name>.json: every sound asked for, by the frame):
#   python3 tools/flesh_onearm_sounds.py <sounds_x.json> <film's name> <out.json>      out: {film, each: {t, name, file, pitch, db, who}}; and it says how many a second, whose, the five most often
import json, re, sys
from collections import Counter
src, film, out = sys.argv[1:4]; L = json.load(open(src))['log']
# (what was heard before the fight began is counted from the game's own start: those are left out)
cut = max([i for i in range(1, len(L)) if L[i]['at'] < L[i - 1]['at']] or [0]); L = L[cut:]
# (his dead, smashed or tied or swelling, the cords and the hand that walks by itself: his helpers; what the hero's own blows and arrows sound like in his fight: the hero's)
DEAD = ('flesh4_thrown', 'flesh3_body', 'flesh3_ring', 'flesh3_slips', 'flesh3_cut', 'flesh3_swell_body', 'flesh3_x_die', 'step_earth')
def who(q):
    by = [b.split(':')[0] for b in q['by']]
    if q['name'].startswith(DEAD): return 'helpers'
    if q['name'].startswith('flesh3_x_') or by[0] == 'kit.gd': return 'hero' if any(b in ('kit.gd', 'hero.gd') for b in by) else 'hall'
    if q['name'].startswith(('flesh3_', 'flesh4_', 'fleshmancer')) or by[0].startswith('flesh') or by[0] == 'boss_voices.gd': return 'boss'
    if by[0] in ('hero.gd', 'roll.gd', 'aimed.gd') or 'hero.gd' in by[:2]: return 'hero'
    if by[0] in ('monster.gd', 'monsters.gd') and any(b.startswith('flesh') for b in by): return 'boss'
    return 'helpers' if by[0] in ('monster.gd', 'monsters.gd') else 'hall'
E = [{'t': round(q['at'] / 30.0, 2), 'name': re.sub(r'(?<=^flesh4_)(.*)_\d$', r'\1', q['name']), 'file': q['file'], 'pitch': round(q['pitch'], 3), 'db': q['db'], 'who': who(q)} for q in L]; T = max(e['t'] for e in E)
json.dump({'film': film, 'each': E}, open(out, 'w'), indent=0)
c = Counter(e['who'] for e in E); print(f"{film}: {len(E)} sounds in {T:.1f} s; a second: " + ', '.join(f'{k} {v / T:.2f}' for k, v in c.most_common()))
for w in ('boss', 'helpers', 'hero', 'hall'):
    m = Counter(e['name'] for e in E if e['who'] == w).most_common(8 if w == 'boss' else 5)
    if m: print(f'  {w}: ' + ', '.join(f'{n} {k}' for n, k in m))
