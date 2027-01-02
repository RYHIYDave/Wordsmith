#!/usr/bin/env python3
"""HOW STRONG THE NEW UNIQUES ARE (godot/scripts/check_new_uniques.gd, part ustrength):  python3 tools/new_uniques_strength.py <out dir> <hero> [ids, commas | all] [levels] [seeds] [1 | 10: only at one, only in a crowd]
A minute at one enemy (steady: one game says it) and a minute in a crowd of ten (marks leap and chains run: two games of the same differ by a fifth, so ask for six), each piece against a good rare of its slot, both at the same level and with everything else the same; four games at a time."""
import os, re, subprocess, sys, collections
from concurrent.futures import ThreadPoolExecutor
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); out, hero = os.path.abspath(sys.argv[1]), sys.argv[2]
src = re.findall(r'^\t"(\w+)": \["([^"]+)", "(\w+)", "(\w+)"', open(R + '/godot/scripts/heroes/new_uniques.gd').read(), re.M)
all_ = [(i, n, s) for i, n, h, s in src if h == hero]; want = sys.argv[3] if len(sys.argv) > 3 else 'all'
of = [q for q in all_ if want == 'all' or q[0] in want.split(',')]; levels = (sys.argv[4] if len(sys.argv) > 4 else '30,50').split(','); seeds = int(sys.argv[5]) if len(sys.argv) > 5 else 1; only = sys.argv[6] if len(sys.argv) > 6 else ''
WILD = {'gllaurel', 'glsand', 'cacoat', 'ascloak', 'asmask', 'ssduster', 'ssbrim', 'clreck', 'clheads', 'clbrittle', 'clverdict'}  # (those that live of the blows that come at them: their crowd strikes, and so does the rare's they are held to)
WARD = {'clreck', 'clbrittle', 'clverdict'}  # (those of her ward: she uses it whenever it is ready; the others' hand strikes on)
OWN = WILD - {'clheads'}  # (measured against a rare's under the same blows)
jobs = [(w, lv, sd) for sd in range(seeds) for lv in levels for w in ['rare:mainhand', 'rare:mainhand\t'] * any(i not in OWN for i, _, _ in of) + ['rare:mainhand ', 'rare:mainhand  '] * any(i in OWN for i, _, _ in of) + [i for i, _, _ in of]]
os.makedirs(out, exist_ok=True); got = collections.defaultdict(list)
def run(j):
    w, lv, sd = j; n = f"{hero}_{w.replace(':', '_').replace(' ', '_wild').replace('\t', '_b')}_{lv}_{sd}"
    # (what was measured here already is read, not played again)
    if not (os.path.exists(f'{out}/{n}.log') and open(f'{out}/{n}.log').read().count('\nMINUTE ') >= (1 if only else 2)):
      with open(f'{out}/{n}.log', 'w') as f: subprocess.run(['timeout', '200', 'godot', '--headless', '--path', R + '/godot', '--fixed-fps', '30', '--', '--shots=' + out, '--phone=1266x585', '--touch=1', '--only=newuniques', '--newuniques=1', '--cls=' + hero,
        '--part=ustrength', '--kind=skeleton', '--levels=' + lv, '--worn=' + w.strip(), '--many=' + only, f'--seed={sd + 10 * w.count(" ") + 50 * w.count("\t")}', '--wild=' + str(int(w in WILD or ' ' in w)), '--ward=' + str(int(w in WARD or ' ' in w))], stdout=f, stderr=f, env=dict(os.environ, XDG_DATA_HOME=f'{out}/x_{n}', WS_LAYING='floor4v4'))
    for m, v, b in re.findall(r'^MINUTE \w+ lv \d+ \S+ (\d+): (\d+) a second, blows (\d+)', open(f'{out}/{n}.log').read(), re.M): got[w, lv, m].append((float(v), float(b)))
with ThreadPoolExecutor(4) as X: list(X.map(run, jobs))
# (the rares' games are all the same hero in the same things, whichever slot is asked for)
for k in [k for k in got if k[0].startswith('rare:')]: got['wild' if ' ' in k[0] else 'rare', k[1], k[2]] += got[k]
avg = lambda k, i: sum(q[i] for q in got[k]) / max(1, len(got[k]))
for lv in levels:
    for i, n, s in of:
        print(f'{n:15} lv {lv}  ' + '   '.join(f"{'one' if m == '1' else 'crowd'} {avg((i, lv, m), 0) / max(1, avg(('wild' if i in OWN else 'rare', lv, m), 0)):.2f} ({avg((i, lv, m), 0):.0f}/{avg(('wild' if i in OWN else 'rare', lv, m), 0):.0f}, blows {avg((i, lv, m), 1):.0f}/{avg(('wild' if i in OWN else 'rare', lv, m), 1):.0f})" for m in (only or '1 10').split()))
