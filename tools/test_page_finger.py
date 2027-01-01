#!/usr/bin/env python3
"""THE TEST PAGE, EVERYTHING ON, WITH NOTHING BUT A FINGER (check_test_page.gd _s_finger): tools/test_page_finger.py <out dir> [hero] [--skip] [--exit: out of level 1 by SAVE AND EXIT and back] [--hurry=N: out of town as the Nth thing of the level ahead is being made] [--keepers: the others in town] [--rows=a,b] [--owned=warlock,brawler: bought] [--seen: with pictures]
From the start screen through every hero's card and the first talk to walking about in town, by touches as a phone sends them; an iPhone 16's screen and notch."""
import json, os, re, subprocess, sys, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = [a for a in sys.argv[1:] if not a.startswith('--')]
OUT = os.path.abspath(A[0]); os.makedirs(OUT, exist_ok=True)
NAME = re.search(r'config/name="([^"]+)"', open(f'{ROOT}/godot/project.godot').read())[1]
rows = re.findall(r'^\t\["(\w+)", "', open(f'{ROOT}/godot/scripts/test_page.gd').read(), re.M)
for a in sys.argv:
    if a.startswith('--rows='): rows = a[7:].split(',')
x = tempfile.mkdtemp(); u = f'{x}/godot/app_userdata/{NAME}/test'; os.makedirs(u)
json.dump({'rows': rows, 'starts': 0}, open(f'{u}/on.json', 'w')); open(f'{u}/tester', 'w').write('1')
for a in sys.argv:
    if a.startswith('--owned='): open(os.path.dirname(u) + '/owned.cfg', 'w').write('[owned]\n\nclasses=%s\n' % json.dumps(a[8:].split(',')))
g = os.environ.get('GODOT', 'godot')
log = f'{OUT}/finger.txt'
subprocess.run(['timeout', '-k', '5', os.environ.get('LIMIT', '1500')] + (['xvfb-run', '-a', '-s', '-screen 0 1400x700x24', g, '--rendering-driver', 'opengl3'] if '--seen' in sys.argv else [g, '--headless']) + ['--path', f'{ROOT}/godot', '--fixed-fps', '30', '--', '--only=testpage', '--step=finger', '--splash=0',
    '--phone=1278x589', '--safe=89,0,89,32', '--touchfit=1', '--ptgp=1.333', f'--shots={OUT}', '--shop=fake', '--ad=fake', '--testpage=1', f'--hero={A[1] if len(A) > 1 else ""}', f'--skip={int("--skip" in sys.argv)}', f'--exit={int("--exit" in sys.argv)}', f'--keepers={int("--keepers" in sys.argv)}'] + [x_ for x_ in sys.argv if x_.startswith('--hurry=')],
    stdout=open(log, 'w'), stderr=subprocess.STDOUT, env={**os.environ, 'XDG_DATA_HOME': x})
ls = [l.rstrip() for l in open(log, errors='replace') if l.startswith('TESTPAGE') or 'SCRIPT ERROR' in l or (' at: ' in l and '.gd' in l)]
print('\n'.join(ls))
if not any(' DONE: ' in l for l in ls): print('TESTPAGE finger WRONG: it did not come to its end')
