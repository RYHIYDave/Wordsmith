#!/usr/bin/env python3
"""THE NEW WAY TO PLAY, ONE BUILD, CHECKED (godot/scripts/check_play_join.gd): real saves in homes of their own, the app truly opened and closed.
    tools/play_join_check.py <out dir> [days life back ...] [--heroes=demon,tinkerer] [--flag=--cardstrue=0 ...]
  days   the daily list, switches on and off        life   a hero each: falls, rises, rift, home, lost, begun again (each paid one bought)
  apart  each switch off alone with all the others on, played by a hero it touches (life)
  back   a floor left halfway or closed on the question, opened with the heroes' switches turned"""
import copy, json, os, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = [a for a in sys.argv[1:] if a.startswith('--')]
OUT = os.path.abspath(args[0]); os.makedirs(OUT, exist_ok=True); WHAT = args[1:] or ['days', 'life', 'back']
SEEN = '--seen' in opt
MORE = [a[7:] for a in opt if a.startswith('--flag=')]
HEROES = next((a[9:].split(',') for a in opt if a.startswith('--heroes=')), ['warrior', 'ranger', 'mage', 'demon', 'tinkerer', 'brawler', 'warlock'])
NAME = re.search(r'config/name="([^"]+)"', open(f'{ROOT}/godot/project.godot').read())[1]
PAINT = ['--warrioranew=1', '--rangeranew=1', '--mageanew=1', '--heroglowbehind=1']
ALL = PAINT + ['--demonhero=1', '--tinkturrets=1', '--cardstrue=1', '--talentstrue=1', '--truehand=1']
OLD = json.load(open(f'{ROOT}/docs/audit/2026-12-23/one-life/old_saves/normal.json'))
TRIAL = json.load(open(f'{ROOT}/godot/assets/loot/trials.json'))['trials']


def save(cls, other='warrior', talents=(), one_life=True):
    d = copy.deepcopy(OLD); kit = TRIAL[cls]['5']; r = d['run']
    r.update(cls=cls, level=20, attrs=kit['attrs'], gear=kit['gear'], bag=[], front=[[None], [None], [None]], behind=[[None], [None], [None]], words={}, talents=list(talents), picks={},
             way=4, cleared=3, depth=4, meld='open', furnace='done', caved=True, b5Mended=True, points=0)
    if one_life: r['oneLife'] = True
    r.pop('visit', None)
    d['heroes'] = {other if other != cls else 'mage': {**copy.deepcopy(OLD['run']), 'cls': other if other != cls else 'mage', 'oneLife': True}}
    return d


def home(d):
    x = tempfile.mkdtemp(); u = f'{x}/godot/app_userdata/{NAME}'; os.makedirs(u)
    json.dump(d, open(f'{u}/wordsmith_save.json', 'w'))
    open(f'{u}/owned.cfg', 'w').write('[owned]\n\nclasses=["warlock", "tinkerer", "brawler"]\n')
    return x, u


def run(x, log, flags):
    g = ['timeout', '900'] + (['xvfb-run', '-a'] if SEEN else []) + ['godot'] + (['--rendering-driver', 'opengl3'] if SEEN else ['--headless'])
    p = f'{OUT}/{log}.txt'
    end = subprocess.run(g + ['--path', f'{ROOT}/godot', '--fixed-fps', '30', '--', '--only=playjoin', '--run=1', '--splash=0', '--phone=1266x585', '--touch=1', '--shop=fake', '--ad=fake',
                        '--whirl1=1', f'--shots={OUT}'] + MORE + flags, stdout=open(p, 'w'), stderr=subprocess.STDOUT, env={**os.environ, 'XDG_DATA_HOME': x}).returncode
    out = [l.rstrip() for l in open(p, errors='replace') if l.startswith('PLAYJOIN') or 'SCRIPT ERROR' in l or (' at: ' in l and '.gd' in l)]
    # (each error of a script once, with where)
    seen = set(); out = [l for i, l in enumerate(out) if l.startswith(('PLAYJOIN', 'TESTPAGE')) or not (l in seen or seen.add(l))]; out = [l for l in out if l.startswith(('PLAYJOIN', 'TESTPAGE'))] + [l for l in out if not l.startswith(('PLAYJOIN', 'TESTPAGE'))][:12]
    if not any(' DONE: ' in l and 'first part' not in l for l in out): out.append(f'PLAYJOIN {log} WRONG: it did not come to its end (it stopped with {end})')
    return out


def days(on):
    x, _ = home(save('warrior'))
    return run(x, f'days_{"on" if on else "off"}', ['--step=days'] + (ALL if on else []))


def life(c, off=None):
    x, _ = home(save(c, talents=['greatsword'] if c == 'warrior' else []))
    return [f'PLAYJOIN --- {off or "all on"}'] + run(x, f'life_{c}{off or ""}', ([off] if off else []) + ['--step=life', f'--hero={c}'] + ALL)


APART = [('mage', '--cardstrue=0'), ('mage', '--talentstrue=0'), ('mage', '--mageanew=0'), ('tinkerer', '--tinkturrets=0'), ('warlock', '--demonhero=0'), ('warrior', '--warrioranew=0'), ('ranger', '--rangeranew=0'),
         ('demon', '--heroglowbehind=0'), ('brawler', '--questsonefloor=0'), ('warrior', '--daily=0'), ('demon', '--rift=0'), ('tinkerer', '--bossfallen=0')]


T_OLD = ['bombsaway', 'clustervials', 'contraptions']
def back(row):
    """(the switches as he left; as he comes back; the hero; his talents; fallen as he left)"""
    a, b, c, talents, fell = {
        'tree': ([], ALL, 'tinkerer', T_OLD, 0), 'tree_fell': ([], ALL, 'tinkerer', T_OLD, 1), 'tree_off': (ALL, [], 'tinkerer', T_OLD, 0),
        'demon_off': (ALL, [], 'demon', ['dmfeast'], 0), 'mage': ([], ALL, 'mage', ['kindling'], 0)}[row]
    x, u = home(save(c, talents=talents))
    one = run(x, f'left_{row}', ['--step=left', f'--hero={c}', f'--fell={fell}'] + a)
    old = f'{OUT}/{row}.json'; d = json.load(open(f'{u}/wordsmith_save.json')); json.dump(d, open(old, 'w'))
    return one + run(x, f'back_{row}', ['--step=back', f'--hero={c}', f'--old={old}'] + b)


jobs = []
for w in WHAT:
    jobs += {'days': [(days, True), (days, False)], 'life': [(life, c) for c in HEROES], 'apart': [(lambda q: life(*q), q) for q in APART], 'back': [(back, r) for r in ['tree', 'tree_fell', 'tree_off', 'demon_off', 'mage']]}[w]
with ThreadPoolExecutor(int(os.environ.get('WORKERS', 4))) as p:
    for ls in p.map(lambda j: j[0](j[1]), jobs): print('\n'.join(ls), flush=True)
