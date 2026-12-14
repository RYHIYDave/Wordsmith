# AUDIT ONLY: the report's tables from the runs: python3 tools/audit/report_tables.py <runs> <docs/audit/.../playthrough>
# matrix.md (floor x class), floors.md (every floor line), perf_by_floor.md, errors.md, stall sheets (stalls_N.jpg).
import csv, glob, os, re, sys, collections
from PIL import Image, ImageDraw
R, O = sys.argv[1], sys.argv[2]
runs = sorted(d for d in os.listdir(R) if re.match(r'[ABE]2?_', d))
pat = re.compile(r'AUDIT (\S+) (\S+) \(floor (\d+), laying (\S+)\) (\S+): (\d+) of (\d+) monsters, boss (\S+), (\d+) stalls, (\d+) s game, (\d+) s wall, load (\d+) ms, the way on (.*)')
rows = []
for r in runs:
    txt = ''
    for p in [f'{R}/{r}/log.txt', f'{R}/{r}/floors_' + r.split('_', 1)[1] + '.txt']:
        if os.path.exists(p):
            txt += open(p, errors='replace').read() + '\n'
    seen = set()
    for m in pat.finditer(txt):
        c, t, f, lay, ok, dead, all_, boss, st, g, w, ld, way = m.groups()
        if (r, t) in seen:
            continue
        seen.add((r, t))
        tex = re.search(r'tex (\d+) MB', way)
        wo = re.search(r"state '(\w*)'", way)
        wayv = 'open' if way.startswith('open') else ('shut' if way.startswith('shut') else (wo.group(1) or '-') if wo else 'not looked for')
        rows.append(dict(run=r, cls=c, tag=t, floor=int(f), lay=lay, ok=ok, dead=int(dead), all=int(all_), boss=boss, stalls=int(st), game=int(g), wall=int(w), load=int(ld), way=wayv, tex=int(tex.group(1)) if tex else None))
# floors.md
L = ['| run | level | laying | result | killed | boss | stalls | game s | load ms (busy machine) | way on | pictures MB at the end |', '|---|---|---|---|---|---|---|---|---|---|---|']
for x in rows:
    L.append(f"| {x['run']} | {x['tag']} | {x['lay']} | {x['ok']} | {x['dead']} of {x['all']} | {x['boss']} | {x['stalls']} | {x['game']} | {x['load']} | {x['way']} | {x['tex'] if x['tex'] is not None else '-'} |")
open(f'{O}/floors.md', 'w').write('# Every floor the autopilot played\n\n' + '\n'.join(L) + '\n')
# matrix
cls = ['warrior', 'ranger', 'mage', 'warlock', 'tinkerer', 'brawler']
M = ['| floor | ' + ' | '.join(cls) + ' |', '|---|' + '---|' * len(cls)]
def cell(x):
    s = f"{x['dead']}/{x['all']}, boss {'dead' if x['boss']=='dead' else 'ALIVE'}"
    if x['stalls']:
        s += f", {x['stalls']} stall" + ('s' if x['stalls'] > 1 else '')
    if x['game'] >= 300 and x['boss'] != 'dead':
        s += ', time up'
    return s + f" ({x['lay'].replace('floor','')})"
for f in range(1, 21):
    line = [str(f)]
    for c in cls:
        xs = [x for x in rows if x['cls'] == c and x['floor'] == f and x['tag'].startswith('f') and not x['run'].startswith('E')]
        line.append('<br>'.join(cell(x) + (' [new hero]' if x['run'] in ('A_warrior_killed', 'A_tinkerer') else '') for x in xs) or '-')
    M.append('| ' + ' | '.join(line) + ' |')
for c in ['warrior', 'mage']:
    for x in [x for x in rows if x['cls'] == c and x['tag'].startswith('e')]:
        pass
E = ['| endless level | class | floor (laying) | result |', '|---|---|---|---|']
for x in rows:
    if x['tag'].startswith('e'):
        E.append(f"| {x['tag'][1:]} | {x['cls']} | {x['floor']} ({x['lay']}) | {cell(x)} |")
open(f'{O}/matrix.md', 'w').write('\n'.join(M) + '\n\n' + '\n'.join(E) + '\n')
# perf by floor
P = ['| run | level | frames | median ms | p95 | p99 | max | frames >4x median and >100 ms | draws median/max | nodes max | pictures MB max | alive max |', '|---|---|---|---|---|---|---|---|---|---|---|---|']
for r in runs:
    for p in glob.glob(f'{R}/{r}/perf_*.csv'):
        by = collections.OrderedDict()
        for x in csv.DictReader(open(p)):
            if not x.get('frame_ms'):
                continue
            by.setdefault(x['tag'], []).append(x)
        for t, xs in by.items():
            if t.endswith('_after'):
                continue
            f = sorted(float(x['frame_ms']) for x in xs)
            med = f[len(f) // 2]
            hit = sum(1 for v in f if v > 4 * med and v > 100)
            d = sorted(int(x['draws']) for x in xs)
            P.append(f"| {r} | {t} | {len(f)} | {med:.0f} | {f[int(len(f)*.95)]:.0f} | {f[min(len(f)-1,int(len(f)*.99))]:.0f} | {f[-1]:.0f} | {hit} | {d[len(d)//2]}/{d[-1]} | {max(int(x['nodes']) for x in xs)} | {max(float(x['texmem_mb']) for x in xs):.0f} | {max(int(x['alive']) for x in xs)} |")
open(f'{O}/perf_by_floor.md', 'w').write('# Frames by floor (xvfb, software drawing, a busy 4-core machine: compare rows, not with a phone)\n\n`_load` rows: the frames from leaving the last place to 2 s after arriving.\n\n' + '\n'.join(P) + '\n')
# errors
noise = re.compile(r'ALSA|audio driver|V-Sync|ERR_CANT_OPEN|init_output_device|audio_server|resources still in use|ObjectDB instances were leaked|set_use_vsync')
seen = collections.OrderedDict()
for r in runs + [d for d in os.listdir(R) if d.startswith(('S_', 'SB_', 'L_', 'fps', 'range_', 'doll_', 'saves'))]:
    for p in glob.glob(f'{R}/{r}/*.txt'):
        lines = open(p, errors='replace').read().split('\n')
        for i, l in enumerate(lines):
            if re.search(r'SCRIPT ERROR|^ERROR|^WARNING', l) and not noise.search(l):
                ctx = ' / '.join(x.strip() for x in lines[i + 1:i + 6] if x.strip().startswith(('at:', '[0]', '[1]', '[2]')))
                e = seen.setdefault(l.strip()[:200], {'ctx': collections.Counter(), 'runs': collections.Counter()})
                e['ctx'][ctx[:220]] += 1
                e['runs'][r] += 1
ER = ['| times | runs | line | where (the first lines of its backtrace) |', '|---|---|---|---|']
for k, e in seen.items():
    ER.append(f"| {sum(e['runs'].values())} | {', '.join(sorted(e['runs']))} | `{k}` | " + '<br>'.join(f'`{c}` x{n}' for c, n in e['ctx'].most_common(4)) + ' |')
open(f'{O}/errors.md', 'w').write('# Every error and warning line in the runs (doubles counted, not repeated)\n\nLeft out as the machine\'s own: no sound card (ALSA), no V-Sync under xvfb, and the leak counts printed as the app quits.\n\n' + '\n'.join(ER) + '\n')
# stall sheets
pics = []
for r in runs:
    for p in sorted(glob.glob(f'{R}/{r}/*.png')):
        if re.search(r'(stall|vain|reach|timeup)_', os.path.basename(p)):
            pics.append((r, p))
for old in glob.glob(f'{O}/stalls_*.jpg'):
    os.remove(old)
for k in range(0, len(pics), 12):
    part = pics[k:k + 12]
    sheet = Image.new('RGB', (4 * 480, 3 * 242), (10, 10, 16))
    for i, (r, p) in enumerate(part):
        im = Image.open(p).convert('RGB').resize((480, 222))
        sheet.paste(im, ((i % 4) * 480, (i // 4) * 242 + 20))
        ImageDraw.Draw(sheet).text(((i % 4) * 480 + 4, (i // 4) * 242 + 4), f"{k + i + 1}. {r}/{os.path.basename(p)}", fill=(255, 255, 120))
    sheet.save(f'{O}/stalls_{k // 12 + 1:02d}.jpg', quality=70)
print(len(rows), 'floors;', len(pics), 'stall pictures;', len(seen), 'error lines')
