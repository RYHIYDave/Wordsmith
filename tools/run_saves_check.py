#!/usr/bin/env python3
"""THE RUN'S RULES AND THE SAVES: every row of the table (godot/scripts/check_run_saves.gd): a save as the live game writes it, opened
with RUN on, then what that left opened with RUN off.   tools/run_saves_check.py <out dir> [row ...]"""
import json, os, subprocess, sys, tempfile, copy
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.abspath(sys.argv[1]); os.makedirs(OUT, exist_ok=True)
OLD = {k: json.load(open(f'{ROOT}/docs/audit/2026-12-23/one-life/old_saves/{k}.json')) for k in ('normal', 'hardcore')}
def made(kind='normal', heroes=None, **run):
    d = copy.deepcopy(OLD[kind]); d['run'].update(run)
    if heroes: d['heroes'] = heroes
    return d
def visit(n): return {'place': f'floor{n}', 'seed': 12345}
END = dict(cleared=33, way=20, depth=7, bird='mended', birdParts=7, meld='open', furnace='done')
N, H = OLD['normal']['run'], OLD['hardcore']['run']
dead = made(heroes={'mage': H}); dead['run'] = None
ROWS = {
 'town_normal': made(), 'town_hardcore': made('hardcore'),
 'mid_floor': made(depth=8, visit=visit(8)),
 'floor1_normal': made(caved=True, way=1, cleared=0, depth=1, morning=False, cageUp=False, level=2, visit=visit(1)),
 'floor1_hardcore': made(caved=True, way=1, cleared=0, depth=1, morning=False, cageUp=False, level=2, mode='hardcore', visit=visit(1)),
 'before_boss': made('hardcore', cleared=19, way=20, depth=20, bird='mended', birdParts=7, visit=visit(20)),
 'endless': made(endless=14, endlessFloor=7, rimSeen=14, visit=visit(7), **END),
 'endless_delved': made('hardcore', endless=9, endlessFloor=3, rimSeen=9, delve=4, visit=visit(3), **END),
 'bottom_open': made(endless=6, endlessFloor=2, rimSeen=6, finalOpen=True, **END),
 'at_bottom': made(endless=6, endlessFloor=2, rimSeen=6, finalOpen=True, **END),
 'bottom_again': made(endless=6, endlessFloor=2, rimSeen=6, finalOpen=True, oneLife=True, atBottom=True, risenOn='final', steps=[6, 1], **END),
 'bird_lost': made('hardcore', cleared=19, way=19, bird='asked', birdParts=1, depth=19),
 'several': made(heroes={'mage': H, 'ranger': {**N, 'cls': 'ranger', 'endless': 3, 'endlessFloor': 5}}),
 'dead': dead,
}
def run(row, half, src):
    x = tempfile.mkdtemp(); u = f'{x}/godot/app_userdata/{NAME}'; os.makedirs(u)
    old = f'{OUT}/{row}.{half}.json'; json.dump(src, open(old, 'w')); json.dump(src, open(f'{u}/wordsmith_save.json', 'w'))
    log = f'{OUT}/{row}.{half}.txt'
    subprocess.run(['timeout', '280', 'godot', '--headless', '--path', f'{ROOT}/godot', '--fixed-fps', '30', '--', '--only=runsaves', f'--run={int(half == "on")}', f'--row={row}',
        f'--half={half}', f'--old={old}', '--cavein=1', '--whirl1=1', '--splash=0', '--phone=1266x585', '--touch=1', f'--shots={OUT}'] + os.environ.get('MORE', '').split(), stdout=open(log, 'w'), stderr=subprocess.STDOUT, env={**os.environ, 'XDG_DATA_HOME': x})
    return json.load(open(f'{u}/wordsmith_save.json')), [l.rstrip() for l in open(log, errors='replace') if l.startswith('RUNSAVES') or 'SCRIPT ERROR' in l or ' at: ' in l and '.gd' in l]
import re
NAME = re.search(r'config/name="([^"]+)"', open(f'{ROOT}/godot/project.godot').read())[1]
def one(row):
    left, a = run(row, 'on', ROWS[row]); _, b = run(row, 'off', left); return a + b
rows = sys.argv[2:] or list(ROWS)
with ThreadPoolExecutor(int(os.environ.get("WORKERS", 4))) as p:
    for r, ls in zip(rows, p.map(one, rows)): print('\n'.join(ls), flush=True)
