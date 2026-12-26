#!/usr/bin/env python3
"""WHICH RULE FILES STILL ASK IN THE OLD ORDER: "may he be hurt" before "does it reach him". THE ROLL IS FREE (docs/audit/2026-12-26/roll): a blow that would have reached him while
his roll keeps him safe is one ROLLED THROUGH, so a rule asks first whether the blow reaches him and last of all `finds(hero)` (act1/act1.gd), which tells his roll of it.
  tools/roll_order.py                    the files as they lie here
                                         (THE JOINING: after a branch is merged, run it so, then with --mend, then so again)
  tools/roll_order.py origin/feat/x ...  beforehand: the files that branch has made or changed, as it has them (nothing is checked out; fetch it by its name first)
  --mend    writes what can be put right by itself into the files here (never into a branch), and lists what is left for a hand
Each line: the file, the line, what stands there, and `=>` what it should be where that is plain. It ends with "ROLL ORDER: n in the old order", and 1 as the exit code if n is not 0.
A place that only asks (a boss choosing whom to go for, a mark drawn): `# asks only` at the end of its line, and it is left out."""
import re, subprocess, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent.parent
ROOT = 'godot/scripts/'
SKIP = re.compile(r'/(check_|film_)|/roll\.gd$|/free_roll|/hero\.gd$')
ASK = re.compile(r'\b((?:[A-Z]\w*\.)?)open_to\((_?hero|h|M\.hero|main\.hero|world\.hero)\)')
RAW = re.compile(r'\b(_?hero|h)\._invuln (<= 0\.0|> 0\.0)')
STRIKES = re.compile(r'\b(hurt_by|hurt|_hurt|hurts|harm|harm_hero|blow|_blow|strike|_strike|strikes_him|hit_hero|_hit_him|_lands|_sweep_lands|_shards_struck|_erupt)\(')
WHERE = re.compile(r'distance_to|\.length\(\)|near_line|near_arc|inside|within|_reach|\.dot\(|strikes\(|under\(|on_him|closest_point|\bd <|\bang\b|\br\.[xy]\b|in_lane|in_cone|\balong\b|\baside\b|\bswept\b')


def funcs(lines):
    """[first, last] of every function."""
    at = [i for i, l in enumerate(lines) if re.match(r'(static )?func ', l)] + [len(lines)]
    return [(a, b) for a, b in zip(at, at[1:])]


def tabs(l):
    return len(l) - len(l.lstrip('\t'))


def mended(l, strike_after):
    """The line in the right order, where that can be read off it; else None."""
    m = re.match(r'^(\t*)(if|elif) (.*?)\b((?:[A-Z]\w*\.)?)open_to\((\w+)\) and (.*):(\s*#.*)?$', l)
    if m and WHERE.search(m[6]) and ' or ' not in m[3] + m[6]:
        return f'{m[1]}{m[2]} {m[3]}{m[6]} and {m[4]}finds({m[5]}):{m[7] or ""}'
    m = re.match(r'^(\t*)(if|elif) (.*)\bnot ((?:[A-Z]\w*\.)?)open_to\((\w+)\) or (.*):(\s*#.*)?$', l)
    if m and WHERE.search(m[6]) and ' and ' not in m[3] + m[6]:
        return f'{m[1]}{m[2]} {m[3]}{m[6]} or not {m[4]}finds({m[5]}):{m[7] or ""}'
    m = ASK.search(l)
    if strike_after and re.match(r'^\t*(if|elif) ', l) and WHERE.search(l[:m.start()]) and not WHERE.search(l[m.end():]):
        return l[:m.start()] + f'{m[1]}finds({m[2]})' + l[m.end():]
    return None


def read(name, text):
    lines = text.split('\n')
    out = []
    for a, b in funcs(lines):
        if re.search(r'func (open_to|finds)\(', lines[a]):
            continue
        for i in range(a, b):
            l = lines[i]
            # his safety read straight off him, and his roll never told
            if RAW.search(l) and not l.lstrip().startswith('#') and '# asks only' not in l and 'rolled_through(' not in '\n'.join(lines[a:b]):
                e = next((k for k in range(i + 1, b) if lines[k].strip() and tabs(lines[k]) <= tabs(l)), b)
                e = b if '> 0.0' in l and re.match(r'\t*(return|continue|break)\b', (lines[i + 1:i + 2] or [''])[0]) or re.match(r'^\t*var ', l) else e
                if any(STRIKES.search(x) for x in lines[i:e]):
                    out.append((i, l, None))
                continue
            if not ASK.search(l) or l.lstrip().startswith('#') or '# asks only' in l:
                continue
            # kept under a name: what is asked by that name afterwards, where the blow is struck
            named = re.match(r'^\t*var (\w+)\b[^=]*=\s*((?:[A-Z]\w*\.)?)open_to\(\w+\)( and .*)?$', l)
            if named:
                for j in range(i + 1, b):
                    x = lines[j]
                    if not re.search(rf'\b{named[1]}\b', x) or 'finds(' in x or '# asks only' in x or x.lstrip().startswith('#'):
                        continue
                    e = next((k for k in range(j + 1, b) if lines[k].strip() and tabs(lines[k]) <= tabs(x)), b) if re.match(r'^\t*(if|elif) ', x) else j + 1
                    if any(STRIKES.search(y) for y in lines[j:e]):
                        out.append((j, x, None))
                continue
            # what it guards: the block under an `if`; all that is left of the function after a guard that turns back, or a name it is kept under
            t, end = tabs(l), b
            guard = re.match(r'^\t*(if|elif) ', l) and any(re.match(r'\t*(return|continue|break)\b', x) for x in lines[i + 1:i + 2])
            if re.match(r'^\t*(if|elif) ', l) and not guard:
                end = next((j for j in range(i + 1, b) if lines[j].strip() and tabs(lines[j]) <= t), b)
            under = lines[i + 1:end]
            strikes = [x for x in under if STRIKES.search(x) and 'finds(' not in x] + ([l] if STRIKES.search(ASK.sub('', l)) else [])
            if not strikes:
                continue
            new = mended(l, not guard)
            # the blow itself, called where it has found him: its first lines turn back if he may not be hurt
            if new is None and guard and i - a <= 4 and re.search(r'func _?\w*(hit|strike|blow|hurt|harm)', lines[a]):
                new = ASK.sub(lambda m: f'{m[1]}finds({m[2]})', l)
            out.append((i, l, new))
    return out


def sh(*a):
    return subprocess.run(['git', '-C', str(HERE), *a], capture_output=True, text=True, check=True).stdout


def main():
    mend = '--mend' in sys.argv
    refs = [a for a in sys.argv[1:] if not a.startswith('--')]
    n = 0
    for ref in refs or [None]:
        if ref:
            names = [f for f in sh('ls-tree', '-r', '--name-only', ref, ROOT).split('\n')]
            same = {l.split('\t')[1]: l.split()[2] for l in sh('ls-files', '-s', ROOT).split('\n') if l for l in [re.sub(r'^(\d+) (\w+) (\d+)', r'\1 x \2', l)]}
            there = {l.split('\t')[1]: l.split()[2] for l in sh('ls-tree', '-r', ref, ROOT).split('\n') if l}
            names = [f for f in names if f and there.get(f) != same.get(f)]
            # (as they once were here: not that branch's doing)
            once = {}
            for l in sh('log', '--format=', '--raw', '--no-abbrev', '--', ROOT).split('\n'):
                q = re.match(r':\d+ \d+ (\w+) (\w+) \w+\t(.*)', l)
                if q:
                    once.setdefault(q[3], set()).update([q[1], q[2]])
            names = [f for f in names if there.get(f) not in once.get(f, ())]
        else:
            names = [str(p.relative_to(HERE)) for p in sorted((HERE / ROOT).rglob('*.gd'))]
        for f in names:
            if not f.endswith('.gd') or SKIP.search('/' + f):
                continue
            text = sh('show', f'{ref}:{f}') if ref else (HERE / f).read_text()
            if 'open_to(' not in text:
                continue
            found = read(f, text)
            lines = text.split('\n')
            for i, l, new in found:
                if mend and not ref and new:
                    lines[i] = new
                    print(f'mended {f[len(ROOT):]}:{i + 1}  {new.strip()}')
                    continue
                n += 1
                print(f'{ref + " " if ref else ""}{f[len(ROOT):]}:{i + 1}  {l.strip()}' + (f'\n    =>  {new.strip()}' if new else ''))
            if mend and not ref and found:
                (HERE / f).write_text('\n'.join(lines))
    print(f'ROLL ORDER: {n} in the old order')
    sys.exit(1 if n else 0)


main()
