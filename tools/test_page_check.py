#!/usr/bin/env python3
"""THE TEST PAGE, CHECKED through real starts of the game (godot/scripts/check_test_page.gd): tools/test_page_check.py <out dir> [--seen: with pictures]
What it proves above all: a real save, everything on, a hero lost, everything off: the real files have the same bytes, after every start."""
import copy, hashlib, json, os, re, shutil, subprocess, sys, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.abspath(sys.argv[1]); os.makedirs(OUT, exist_ok=True); SEEN = '--seen' in sys.argv
NAME = re.search(r'config/name="([^"]+)"', open(f'{ROOT}/godot/project.godot').read())[1]
OLD = json.load(open(f'{ROOT}/docs/audit/2026-12-23/one-life/old_saves/normal.json'))
x = tempfile.mkdtemp(); u = f'{x}/godot/app_userdata/{NAME}'; os.makedirs(u)
d = copy.deepcopy(OLD); d['run']['cls'] = 'warrior'; d['heroes'] = {'ranger': {**copy.deepcopy(OLD['run']), 'cls': 'ranger', 'level': 9}}
json.dump(d, open(f'{u}/wordsmith_save.json', 'w'))
open(f'{u}/wordsmith_save.json.bak', 'w').write(json.dumps(OLD))
open(f'{u}/owned.cfg', 'w').write('[owned]\n\nclasses=["warlock", "tinkerer", "brawler"]\n')
KEEP = ['wordsmith_save.json', 'wordsmith_save.json.bak', 'owned.cfg', 'daily.json', 'wordsmith_save.json.new']


def marks(): return {f: hashlib.sha256(open(f'{u}/{f}', 'rb').read()).hexdigest()[:16] if os.path.exists(f'{u}/{f}') else '-' for f in KEEP}


SCREEN = False
bad = 0
def step(name, testpage=1):
    global bad
    g = ['timeout', '400'] + (['xvfb-run', '-a', 'godot', '--rendering-driver', 'opengl3'] if SEEN else ['godot', '--rendering-driver', 'opengl3'] if SCREEN else ['godot', '--headless'])
    log = f'{OUT}/{name}.txt'
    subprocess.run(g + ['--path', f'{ROOT}/godot', '--fixed-fps', '30', '--', '--only=testpage', f'--step={name}', '--splash=0', *(['--phone=585x1266', '--upright=1'] if '--upright' in sys.argv else ['--phone=1266x585']), '--touch=1', f'--shots={OUT}', '--shop=fake', '--ad=fake']
                   + [f'--testpage={testpage}'], stdout=open(log, 'w'), stderr=subprocess.STDOUT, env={**os.environ, 'XDG_DATA_HOME': x})
    ls = [l.rstrip() for l in open(log, errors='replace') if l.startswith('TESTPAGE') or 'SCRIPT ERROR' in l or (' at: ' in l and '.gd' in l)]
    # (each error of a script once, with where)
    seen = set(); ls = [l for i, l in enumerate(ls) if l.startswith(('PLAYJOIN', 'TESTPAGE')) or not (l in seen or seen.add(l))]; ls = [l for l in ls if l.startswith(('PLAYJOIN', 'TESTPAGE'))] + [l for l in ls if not l.startswith(('PLAYJOIN', 'TESTPAGE'))][:12]
    if not any(' DONE: ' in l for l in ls): ls.append(f'TESTPAGE {name} WRONG: it did not come to its end')
    bad += sum(' WRONG: ' in l or 'SCRIPT ERROR' in l for l in ls)
    same = marks() == first
    bad += not same
    print('\n'.join(ls)); print(f'TESTPAGE {name} {"OK" if same else "WRONG"}: the real files {"have the same bytes" if same else "CHANGED"}: {marks()}', flush=True)


first = marks(); print('TESTPAGE the real files before:', first)
step('find')
if '--upright' in sys.argv: sys.exit()
step('test'); step('real')
t = f'{u}/test'
print('TESTPAGE the test folder:', sorted(os.listdir(t)))
rows = ['all', 'run', 'crowds', 'swipehold', 'paint', 'heroes6', 'melds', 'floors', 'town', 'items', 'menus', 'fights', 'monsters']
json.dump({'rows': rows, 'starts': 2}, open(f'{t}/on.json', 'w')); step('broken')
json.dump({'rows': rows, 'starts': 0}, open(f'{t}/on.json', 'w')); step('gate', 0)
if not SEEN:
    # (on a screen of its own that outlives the first of the two: the engine does not hand its --headless on to the one it opens)
    os.remove(f'{t}/on.json'); screen = subprocess.Popen(['Xvfb', ':77', '-screen', '0', '1280x1024x24'], stderr=subprocess.DEVNULL); os.environ['DISPLAY'] = ':77'
    SCREEN = True; step('again')
    import time
    for i in range(90):
        if os.path.exists(f'{t}/again'): break
        time.sleep(1)
    w = open(f'{t}/again').read() if os.path.exists(f'{t}/again') else 'it never came'; bad += 'paint' not in w
    time.sleep(8); screen.terminate()
    print('TESTPAGE again', 'OK' if 'paint' in w else 'WRONG', 'opened again by itself:', w)
print(f'TESTPAGE ALL: {bad} WRONG')
