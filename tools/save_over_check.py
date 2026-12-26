#!/usr/bin/env python3
"""A SAVE FROM BEFORE, TAKEN OVER (godot/scripts/save_over.gd): a phone made for each kind of old save, the game started on it twice.
   tools/save_over_check.py <out dir> [row ...]"""
import copy, json, os, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.abspath(sys.argv[1]); os.makedirs(OUT, exist_ok=True)
NAME = re.search(r'config/name="([^"]+)"', open(f'{ROOT}/godot/project.godot').read())[1]
OLD = {k: json.load(open(f'{ROOT}/docs/audit/2026-12-23/one-life/old_saves/{k}.json')) for k in ('normal', 'hardcore')}
N, H = OLD['normal']['run'], OLD['hardcore']['run']
def made(kind='normal', heroes=None, **run):
    d = copy.deepcopy(OLD[kind]); d['run'].update(copy.deepcopy(run))
    if heroes: d['heroes'] = {k: {**copy.deepcopy(v), 'cls': k} for k, v in heroes.items()}
    return d
END = dict(cleared=33, way=20, depth=7, bird='mended', birdParts=7, meld='open', furnace='done')
word = next(iter(N['words'])) if N['words'] else 'burning'
keep = {'place': 'floor8', 'x': 20.0, 'y': 20.0, 'life': 3.0, 'foes': [], 'drops': [{'k': 'gold', 'x': 1, 'y': 1, 'amount': 77}, {'k': 'word', 'x': 1, 'y': 1, 'word': word}]}
dead = made(heroes={'mage': H}); dead['run'] = None
real = made(heroes={'mage': H})
test = made(heroes={'assassin': {**N, 'cls': 'assassin'}, 'mage': {**N, 'level': 3}}); test['run']['level'] = 9
# row: (his save, the test page's)
ROWS = {
    'town': (made(), None), 'hardcore': (made('hardcore'), None),
    'on_a_floor': (made(depth=8, way=8, cleared=7, keep=keep), None),
    'fallen': (made(depth=8, way=8, cleared=7, fallen={'by': 'x'}), None),
    'first_floor': (made(caved=True, way=1, cleared=0, depth=1, morning=False, cageUp=False, level=2), None),
    'quest_in_hand': (made(cleared=8, way=9, depth=8, feather='got', rollPages=2, furnace='out'), None),
    'endless': (made(endless=14, endlessFloor=7, rimSeen=14, **END), None),
    'several': (made(heroes={'mage': H, 'warlock': {**N, 'cls': 'warlock'}}), None),
    'nobody_now': (dead, None), 'with_test': (real, test), 'only_test': (None, test),
}
def one(row):
    mine, tests = ROWS[row]
    x = tempfile.mkdtemp(); u = f'{x}/godot/app_userdata/{NAME}'; os.makedirs(u + '/test'); arg = []; out = []
    for d, f, a in ((mine, 'wordsmith_save.json', 'old'), (tests, 'test/wordsmith_save.json', 'test')):
        if d:
            t = json.dumps(d); open(f'{u}/{f}', 'w').write(t); open(f'{OUT}/{row}.{a}.json', 'w').write(t); arg.append(f'--{a}={OUT}/{row}.{a}.json')
    for k in ('', '--second=1'):
        log = f'{OUT}/{row}{"2" if k else ""}.txt'
        subprocess.run(['timeout', '100', 'godot', '--headless', '--path', f'{ROOT}/godot', '--fixed-fps', '30', '--', '--only=saveover', '--splash=0', '--phone=1266x585', '--touch=1',
                        f'--shots={OUT}'] + arg + ([k] if k else []), stdout=open(log, 'w'), stderr=subprocess.STDOUT, env={**os.environ, 'XDG_DATA_HOME': x})
        l = open(log, errors='replace').read().splitlines()
        out += [f'{row}{"/2" if k else ""} ' + q for q in l if q.startswith('SAVEOVER') and ' OK' not in q[:12] or 'SCRIPT ERROR' in q or 'Parse Error' in q or (' at: ' in q and '.gd' in q)]
        if row == 'nobody_now' or not mine and not tests: break
    return out
rows = sys.argv[2:] or list(ROWS)
with ThreadPoolExecutor(int(os.environ.get('WORKERS', 4))) as p:
    for ls in p.map(one, rows): print('\n'.join(ls), flush=True)
