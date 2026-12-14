# AUDIT ONLY: the runs' logs and tables summed up: python3 tools/audit/summarize.py <runs dir> <out dir>
# floors.md (one line a floor), errors.md (every error and warning line, doubles removed, with the runs it was in), perf.md
# (frame time and counters by floor and phase), and stall contact sheets.
import csv, glob, os, re, sys, collections
from PIL import Image, ImageDraw
R, O = sys.argv[1], sys.argv[2]
os.makedirs(O, exist_ok=True)
runs = sorted(d for d in os.listdir(R) if re.match(r'[ABE]2?_', d))
# floors
fl = ["| run | floor | laying | result | monsters killed | boss | stalls | game s | wall s | load ms | way on |", "|---|---|---|---|---|---|---|---|---|---|---|"]
pat = re.compile(r'AUDIT (\S+) (\S+) \(floor (\d+), laying (\S+)\) (\S+): (\d+) of (\d+) monsters, boss (\S+), (\d+) stalls, (\d+) s game, (\d+) s wall, load (\d+) ms, the way on (.*)')
for r in runs:
    log = open(f'{R}/{r}/log.txt', errors='replace').read()
    for m in pat.finditer(log):
        c, t, f, lay, ok, dead, all_, boss, st, g, w, ld, way = m.groups()
        fl.append(f"| {r} | {t} | {lay} | {ok} | {dead} of {all_} | {boss} | {st} | {g} | {w} | {ld} | {way} |")
    ex = re.findall(r'EXIT (\d+) after (\d+) s', log)
    done = 'all done' in log
    fl.append(f"| {r} | end | | {'finished' if done else 'DID NOT FINISH'} exit {ex[-1][0] if ex else '?'} | | | | | {ex[-1][1] if ex else '?'} | | |")
open(f'{O}/floors.md', 'w').write("\n".join(fl) + "\n")
# errors
seen = collections.OrderedDict()
noise = re.compile(r'ALSA|audio driver|V-Sync|ERR_CANT_OPEN|init_output_device|audio_server|resources still in use|ObjectDB instances were leaked|set_use_vsync')
for r in sorted(os.listdir(R)):
    p = f'{R}/{r}/log.txt'
    if not os.path.exists(p):
        continue
    lines = open(p, errors='replace').read().split('\n')
    for i, l in enumerate(lines):
        if re.search(r'SCRIPT ERROR|^ERROR|^WARNING|Invalid|freed instance|null instance|Cannot open|not found|Failed', l) and not noise.search(l):
            ctx = " / ".join(x.strip() for x in lines[i + 1:i + 3] if x.strip().startswith(('at:', '[0]', '[1]')))
            key = re.sub(r'\d+\.\d+', 'N', l.strip())[:300]
            e = seen.setdefault(key, {'ctx': ctx, 'runs': collections.Counter()})
            e['runs'][r] += 1
er = ["| count | runs | line | where |", "|---|---|---|---|"]
for k, e in seen.items():
    er.append(f"| {sum(e['runs'].values())} | {', '.join(sorted(e['runs']))} | `{k}` | `{e['ctx'][:200]}` |")
open(f'{O}/errors.md', 'w').write("\n".join(er) + "\n")
# perf
pr = ["| run | floor/phase | frames | median ms | p95 | p99 | max | hitches >4x median & >100 ms | draws median | draws max | nodes max | mem MB max | tex MB max | alive max |", "|---|---|---|---|---|---|---|---|---|---|---|---|---|---|"]
for r in runs:
    for p in glob.glob(f'{R}/{r}/perf_*.csv'):
        rows = list(csv.DictReader(open(p)))
        by = collections.OrderedDict()
        for x in rows:
            ph = x['tag'] + (' boss' if x['near_boss'] == '1' else '')
            by.setdefault(ph, []).append(x)
        for ph, xs in by.items():
            f = sorted(float(x['frame_ms']) for x in xs)
            if not f:
                continue
            med = f[len(f) // 2]
            hit = sum(1 for v in f if v > 4 * med and v > 100)
            d = sorted(int(x['draws']) for x in xs)
            pr.append(f"| {r} | {ph} | {len(f)} | {med:.0f} | {f[int(len(f)*.95)]:.0f} | {f[int(len(f)*.99)]:.0f} | {f[-1]:.0f} | {hit} | {d[len(d)//2]} | {d[-1]} | {max(int(x['nodes']) for x in xs)} | {max(float(x['mem_mb']) for x in xs):.0f} | {max(float(x['texmem_mb']) for x in xs):.0f} | {max(int(x['alive']) for x in xs)} |")
open(f'{O}/perf.md', 'w').write("\n".join(pr) + "\n")
# stall sheets
pics = []
for r in runs:
    for p in sorted(glob.glob(f'{R}/{r}/*.png')):
        if re.search(r'(stall|vain|reach|timeup)_', os.path.basename(p)):
            pics.append((r, p))
for k in range(0, len(pics), 12):
    part = pics[k:k + 12]
    sheet = Image.new('RGB', (4 * 633, 3 * 312), (10, 10, 16))
    for i, (r, p) in enumerate(part):
        im = Image.open(p).convert('RGB').resize((633, 292))
        sheet.paste(im, ((i % 4) * 633, (i // 4) * 312 + 20))
        ImageDraw.Draw(sheet).text(((i % 4) * 633 + 4, (i // 4) * 312 + 4), f"{k + i + 1}. {r} {os.path.basename(p)}", fill=(255, 255, 120))
    sheet.save(f'{O}/stalls_{k // 12 + 1}.jpg', quality=80)
print(len(fl), len(er), len(pr), len(pics))
