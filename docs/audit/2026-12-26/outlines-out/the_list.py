"""THE LIST: how much dark outline every figure of the new game has. python3 the_list.py <out dir>: list.md, list.json; the_sheet.py lays the worst beside each other.
Each figure: standing (picture 0) and two of a blow (at 40 and 65 of 100 of it), from two sides (0 toward us, 1 or 4 away)."""
import glob, json, multiprocessing as mp, os, re, sys, warnings
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, os.path.join(H, '..', 'tools')]
import figures as G, outlines as O
A = G.A
BLOW = ['attack', 'punch', 'shot', 'strike', 'swing', 'slam', 'smash', 'sing', 'rush', 'bite', 'tap1', 'throw', 'act', 'shout', 'reap', 'roll', 'giant_slam', 'dead_strike']


def names(d, n, j):
    for f in (f'{d}/{n}_lists.json', f'{d}/lists.json', f'{d}/{n[:-1]}_lists.json', f'{d}/cantor_fight_lists.json', f'{d}/pair_anew_lists.json', f'{d}/{re.sub("_anew.*", "", n)}_anew_lists.json'):
        if os.path.exists(f'{A}/{f}'):
            q = json.load(open(f'{A}/{f}'))
            if isinstance(q, dict) and n in q: return [l['name'] for l in q[n]['lists']]
    if isinstance(j.get('names'), dict): return [k for k, _ in sorted(j['names'].items(), key=lambda t: t[1])]
    if isinstance(j.get('lists'), dict) and isinstance(next(iter(j['lists'].values())), dict): return [k for k, v in sorted(j['lists'].items(), key=lambda t: t[1].get('at', 0))]
    return None


def six(path):
    """[(what, RGBA)]: standing and two of a blow, two sides."""
    if path.startswith('solid:'):
        _, f, who, *ls = path.split(':'); fr, li, sh = G.solid(f)[who]; out = []
        for l in ls or ['idle', 'act']:
            if l not in li: continue
            for k in ([0] if l == ls[0] else [.4, .65]):
                x, y, w, h = fr[li[l][int(k * len(li[l]))]][:4]; out.append((f'{l} {int(k * len(li[l]))}', sh[y:y + h, x:x + w]))
        return out
    f = G.F(path); out = []
    if f.kind == 'packs' and f.j.get('frames'):  # (a hero: what he does most lies in `frames`, a move of its own in a pack)
        n = len(f.j['frames'])
        for i in (0, int(n * .06), int(n * .4), int(n * .7)):
            a, x, y, w, h = f.j['frames'][i][:5]; out.append((f'picture {i}', f.sheet(a)[y:y + h, x:x + w]))
        return out
    if f.kind == 'at':
        N = names(f.d, f.n, f.j) or []; L = f.lens[0]; b = next((N.index(x) for x in BLOW if x in N and N.index(x) < len(L) and L[N.index(x)]), min(2, len(L) - 1))
        still = next((i for i in range(len(L)) if L[i]), 0)
        for v in (0, 4 if f.sides == 8 else 1 if f.sides > 1 else 0):
            if v and v >= f.sides: continue
            for l, k in ((still, 0), (b, .4), (b, .65)):
                key = (v, l, int(k * f.lens[v][l])) if l < len(f.lens[v]) else None
                if key in f.map: out.append((f'{N[l] if l < len(N) else l} {key[2]} side {v}', f.pic(key)))
            if f.sides == 1: break
    elif f.kind == 'packs':
        N = names(f.d, f.n, f.j) or []; P = {p['name']: p for p in f.j['packs']}
        for v in (0, 4):
            for want, ks in ((['stand', 'dead_stand', 'giant_stand', 'idle', 'all', 'wheel_1'], [0]), (BLOW + ['dead', 'all'], [.4, .65])):
                p = next((P[q] for w in want for q in (f'{w}:{v}', w) if q in P), None)
                if p and p['frames']:
                    for k in ks: i = int(k * len(p['frames'])); out.append((f"{p['name']} {i}", f.pic((p['name'], i))))
    else:
        g = {}
        for k in f.keys: a, n = k.rsplit(':', 1) if ':' in k else (k, '0'); g.setdefault(a, []).append(int(n) if n.isdigit() else 0)
        ks = list(g); still = [k for k in ks if re.search('stand|idle', k)] or ks; blow = [k for k in ks if re.search('punch|shot|attack|slam|combo|snap', k)] or ks
        for a in ([k for k in still if 'front' in k] or still)[:1] + ([k for k in still if 'away' in k] or still)[:1]: out.append((a, f.pic(next(k for k in f.keys if k.startswith(a + ':') or k == a))))
        for a in ([k for k in blow if 'front' in k] or blow)[:1] + ([k for k in blow if 'away' in k] or blow)[:1]:
            for q in (.4, .65): k = f'{a}:{int(q * len(g[a]))}'; out += [(k, f.pic(k))] if k in f.j['pics'] else []
    return out


def one(a):
    group, path = a
    try:
        S = [(w, *O.count(Image.fromarray(p))[:4], p.shape[:2]) for w, p in six(path) if min(p.shape[:2]) > 8]
        S = [s for s in S if s[1] > 60]
        if not S: return group, path, 'empty'
        return group, path, [[s[0], *[round(float(x), 1) for x in s[1:5]]] for s in S]
    except Exception as e:
        return group, path, repr(e)[:120]


def G_(d, pat='*', drop=()): return sorted(f'{d}/{os.path.basename(f)[:-5]}' for f in glob.glob(f'{A}/{d}/{pat}.json') if 'lists' not in f and not any(x in f for x in drop))


NEW = ['necro_new/necromancer_anew_' + k for k in ('giant', 'wheel', 'rib', 'lance', 'wall')]
GROUPS = {
    'monster': G_('dead', 'dead_*') + G_('cult', 'cult_*') + G_('small', 'small_*') + G_('small_trolls', 'troll_*') + G_('mountain2', 'two_*', ['_m_']) + G_('golem_right', 'two_r*') + G_('city_small', 'city_*') + G_('city_two', 'city2_*')
    + G_('palace_small', 'palace_*') + G_('palace_guards', 'guard_*', ['things']) + G_('dancers_small', 'dance_*') + G_('dunefolk', 'dune_*') + G_('canyonfolk', 'canyon_*') + ['monsters/minifm_anew', 'monsters/climber8'],
    "a hero's helper": ['heroes_anew/tinkerer_roller', 'heroes_anew/tinkerer_roller_turrets', 'heroes_anew/golem_wheel', 'heroes/tinkerer_dragons', 'heroes/necromancer_anew_small', 'heroes/necromancer_anew_dead', ] + G_('companions', '*_anew', ['companions_anew']) + NEW,
    'in a hall': [f'monsters/cantor_singer{k}' for k in range(4)] + ['monsters/crier_square', 'monsters/princess_swan', 'monsters/princess_heap', 'monsters/fleshmancer_dead_anew', 'monsters/fleshmancer_dead_both', 'monsters/fleshmancer_dead_cult', 'monsters/breachdead', 'monsters/breachfm', 'monsters/breachgolem', 'monsters/mite', 'monsters/beast', 'monsters/irons8', 'things/irons_anew8'],
    'town': [f'solid:{p}_anew/folk.solid:{w}:{s}:{b}' for p in ('town', 'camp', 'rim') if os.path.exists(f'{A}/{p}_anew/folk.solid') for w, s, b in (('armourer', 'idle', 'act'), ('mystic', 'idle', 'act'), ('wordsmith', 'idle', 'act'), ('stranger', 'gaze0', 'thanks0'))],
    'boss': ['monsters/' + b for b in 'warden_anew headsman_fight chained_fight0 stoker_anew amalgam fleshmancer_anew flesh_fight unfinished_fight queen_anew stag_anew mistwolf_anew cantor_fight chief_anew scraper_anew quill_anew crier_fight ratking physician_fight censor_anew princess_fight prince_fight gqueen_fight gking_anew wsboss_anew turnkey_anew'.split()] + ['foreman/foreman'],
    'hero': ['brawler_anew/brawler', 'heroes_anew/mage', 'heroes_anew/tinkerer', 'heroes/warrior-anew', 'heroes/ranger_anew', 'heroes/warlock', 'heroes/demon-anew', 'heroes/assassin_anew', 'heroes/cannoneer_anew', 'heroes/gladiator_anew', 'heroes/gladiator_two_anew', 'heroes/cleric_anew', 'heroes/spellslinger_anew', 'necro_new/necromancer_anew'],
}
if __name__ == '__main__':
    out = sys.argv[1]; jobs = [(g, p) for g, L in GROUPS.items() for p in L]
    with mp.Pool(4) as pool: R = pool.map(one, jobs, chunksize=2)
    json.dump(R, open(f'{out}/list.json', 'w'), indent=0)
    for g, p, s in R:
        if isinstance(s, str): print('NOT READ', g, p, s)
    ok = [(g, p, s, np.mean([q[2] for q in s]), np.mean([q[3] for q in s])) for g, p, s in R if not isinstance(s, str)]
    ok.sort(key=lambda t: -(t[3] / 9 + t[4] / 60))
    EYE = dict(l.rstrip('\n').split('\t') for l in open(f'{H}/by_eye.txt') if '\t' in l)
    def table(T): return ['| | figure | whose | stands: line | edge | six pictures: line | edge | by eye |', '|---|---|---|---|---|---|---|---|'] + [
        f"| {i + 1} | {p.replace('solid:', '').replace('/folk.solid', '').split('/')[-1]} | {g} | {s[0][2]} | {s[0][3]:.0f} | {l:.1f} | {e:.0f} | {EYE.get(p.split(':')[0 if p[:5] != 'solid' else 2].split('/')[-1], 'none')} |" for i, (g, p, s, l, e) in enumerate(T)]
    small, big = [t for t in ok if t[0] not in ('boss', 'hero')], [t for t in ok if t[0] in ('boss', 'hero')]
    open(f'{out}/LIST.md', 'w').write('\n'.join(['# The list: dark outlines, worst first', '', 'Counted with docs/audit/2026-12-26/tools/outlines.py. Standing; then the mean of six: standing and two of a blow, toward us and away.', 'By eye: whether a dark line really follows the forms.', '', '## Small figures', ''] + table(small) + ['', '## Bosses and heroes: only counted, nothing of them is changed', ''] + table(big)) + '\n')
    for g, p, s, l, e in ok: print(f'{g:16s} {p:46s} line {l:5.1f} edge {e:5.1f}  | stands {s[0][2]:5.1f} {s[0][3]:5.1f} | {len(s)} pictures {int(s[0][1])} dots')
