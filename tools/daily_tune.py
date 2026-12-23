#!/usr/bin/env python3
"""THE DAILY FLOOR'S LIST TUNED: each day walked (check_daily_walk.gd) as tools/daily_days.py has it; one that does not come home, or comes
home in under 4 or over 15 minutes, or falls more than once, tried with another kit, laying or build of the same floor and hero, and last
with the longest floors (LONG) that neither neighbour has.   tools/daily_tune.py <out dir> <days, "1 2 3"> [at once]
Every try is a line of <out dir>/tries.txt; what is accepted, a line of <out dir>/good.txt: the day's number, its line for DAYS, the walk."""
import concurrent.futures as cf, os, re, shutil, subprocess, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import daily_days as D
out = os.path.abspath(sys.argv[1]); os.makedirs(out, exist_ok=True)
days = [int(x) for x in sys.argv[2].split()]; at = int(sys.argv[3]) if len(sys.argv) > 3 else 3
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LONG = [5, 4, 3, 7, 9, 2, 6]


def walk(n, day, k):
    e, bad = D.make(day)
    if bad: return None
    home = tempfile.mkdtemp(); lst = f'{out}/list_{n}_{k}.json'
    D.write([e] * 40, lst)
    log = f'{out}/day{n}_{k}.log'
    with open(log, 'w') as f:
        subprocess.run(['timeout', '900', 'godot', '--headless', '--path', f'{ROOT}/godot', '--fixed-fps', '20', '--', '--only=dailywalk', '--run=1', '--daily=1', '--splash=0',
            '--phone=1266x585', '--touch=1', f'--now={20810 * 86400 + 8 * 3600 + (n - 1) * 86400}', f'--shots={out}/p', f'--list={lst}'], stdout=f, stderr=f, env={**os.environ, 'XDG_DATA_HOME': home})
    shutil.rmtree(home); os.remove(lst)
    m = re.search(r'^DAILYWALK day \d+ floor.*$', open(log, errors='replace').read(), re.M)
    return m[0] if m else 'DAILYWALK NO RESULT'


def good(line):
    m = re.search(r'HOME (?:(\d+):)?(\d+):(\d\d), falls (\d+)', line)
    if not m or 'NOT HOME' in line: return False
    s = int(m[1] or 0) * 3600 + int(m[2]) * 60 + int(m[3])
    return 240 <= s <= 900 and int(m[4]) <= 1


def tries(day):
    f, which, cls, build = day[:4]; kit = day[4] if len(day) > 4 else max(4, f)
    lays = len(D.layings(f)); builds = [build] + [b for b in D.B[cls] if b != build]
    yield (f, which % lays, cls, build, kit)
    low = max(2, kit - 1)
    if lays > 1:
        for d in range(1, lays): yield (f, (which + d) % lays, cls, build, kit)
    for b in builds[1:]: yield (f, which % lays, cls, b, kit)
    yield (f, which % lays, cls, build, low)
    yield (f, which % lays, cls, builds[-1], max(2, kit - 2))
    if lays == 1: yield (f, 0, cls, build, max(2, kit - 3))


def tune(n):
    day = D.DAYS[n - 1]
    k = 0
    # (gone on with after a stop: what has been tried is not tried again)
    had = [l.split(' DAILYWALK')[0] for l in open(f'{out}/tries.txt')] if os.path.exists(f'{out}/tries.txt') else []
    near = [D.DAYS[(n - 2) % 40][0], D.DAYS[n % 40][0], day[0]]
    for f in [None] + [x for x in LONG if x not in near]:
        for t in tries(day if f is None else (f, 0, day[2], day[3])):
            k += 1
            if f'{n} {t}' in had: continue
            r = walk(n, t, k)
            if r is None: continue
            with open(f'{out}/tries.txt', 'a') as o: o.write(f'{n} {t} {r}\n')
            if good(r):
                with open(f'{out}/good.txt', 'a') as o: o.write(f'{n}|{t}|{r}\n')
                return
    with open(f'{out}/good.txt', 'a') as o: o.write(f'{n}|NONE|\n')


with cf.ThreadPoolExecutor(at) as ex: list(ex.map(tune, days))
