"""THE LAUNCH AUDIT (13 Dec 2026): the balance report's tables from the runs' files in docs/audit/2026-12-13/balance/raw.
python3 tools/audit/make_tables.py > docs/audit/2026-12-13/balance/tables.md"""
import re, glob, os, csv, statistics as st
R = 'docs/audit/2026-12-13/balance/raw/'
CLS = ['warrior', 'ranger', 'mage', 'warlock', 'tinkerer', 'brawler']


def dps():
    rows = {}
    kinds = {}
    for f in glob.glob(R + 'log_dps_*_f*.txt'):
        m = re.search(r'log_dps_(\w+)_f(\d+)\.txt', f)
        c, fl = m.group(1), int(m.group(2))
        txt = open(f, errors='replace').read()
        d = {}
        a = re.search(r'ARRIVE level (\d+) .*?life (\d+) barrier (\d+) armour-cut ([\d.]+) dodge ([\d.]+)', txt)
        if not a:
            continue
        d['lv'], d['life'], d['bar'], d['arm'], d['dodge'] = int(a.group(1)), int(a.group(2)), int(a.group(3)), float(a.group(4)), float(a.group(5))
        for rk in ['normal', 'elite', 'champion', 'boss']:
            x = re.search(r'AUDITCURVE   %s\s+n\s+(\d+)\s+life avg\s+(\d+)\s+blow avg\s+([\d.]+) \(\s*(\d+)%%' % rk, txt)
            if x:
                d[rk + '_life'] = int(x.group(2)); d[rk + '_blow'] = float(x.group(3)); d[rk + '_pct'] = int(x.group(4))
            y = re.search(r'kill time %s\s+n\s+(\d+)\s+mean\s+([\d.]+) s\s+median\s+([\d.]+) s\s+longest\s+([\d.]+)' % rk, txt)
            if y:
                d[rk + '_n'] = int(y.group(1)); d[rk + '_ttk'] = float(y.group(3)); d[rk + '_ttkmax'] = float(y.group(4))
        l = re.search(r'LEAVE .*?(\d+) of (\d+) dead.*?(\d+) s; .*?his damage (\d+) in (\d+) s engaged = (\d+) a second', txt)
        if l:
            d['dead'], d['all'], d['t'], d['dps'] = int(l.group(1)), int(l.group(2)), int(l.group(3)), int(l.group(6))
        for rk in ['normal', 'minion', 'elite', 'champion', 'boss', 'other']:
            b = re.search(r'blows on him by %s\s+(\d+) \((\d+) dodged\)\s+landed avg\s+([\d.]+) =\s+(\d+)%% of life\+barrier, biggest\s+([\d.]+) =\s+(\d+)%%' % rk, txt)
            if b:
                d['hit_' + rk] = (int(b.group(1)), int(b.group(2)), int(b.group(4)), int(b.group(6)))
        for k in re.finditer(r'kind (\S+)\s+seen awake\s+(\d+),\s+(\d+) s awake in all; walks ([\d.]+) tiles a second; stands still.*?,\s+(\d+)% of its awake time; moves begun: (.*?); NEVER begun: (.*)', txt):
            nm = k.group(1)
            e = kinds.setdefault(nm, {'seen': 0, 'awake': 0, 'walk': [], 'still': [], 'moves': {}, 'never': set(), 'floors': set()})
            e['seen'] += int(k.group(2)); e['awake'] += int(k.group(3)); e['walk'].append(float(k.group(4))); e['still'].append(int(k.group(5)))
            e['floors'].add(fl)
            if k.group(6) != 'none':
                for mv in k.group(6).split(', '):
                    nmv, per = mv.rsplit(' ', 1)
                    e['moves'].setdefault(nmv, []).append(float(per.replace('/min', '')))
            if k.group(7).strip() != '-':
                for mv in k.group(7).strip().split(', '):
                    e['never'].add(mv)
        rows[(c, fl)] = d
    return rows, kinds


def table_dps(rows):
    fls = sorted(set(f for c, f in rows))
    out = ['| floor | hero | level | life / barrier | his damage a second, engaged | monsters killed in 90 s | normal: life, dies in (median) | elite: life, dies in | champion: life, dies in | a normal\'s blow landed, % of his life+barrier | biggest blow landed % |', '|---|---|---|---|---|---|---|---|---|---|---|']
    for f in fls:
        for c in CLS:
            d = rows.get((c, f))
            if not d:
                continue
            def t(rk):
                if rk + '_life' not in d:
                    return '-'
                return '%d, %s' % (d[rk + '_life'], ('%.2f s' % d[rk + '_ttk']) if rk + '_ttk' in d else 'none killed')
            hn = d.get('hit_normal')
            big = max([v[3] for k, v in d.items() if k.startswith('hit_')] or [0])
            out.append('| %d | %s | %d | %d / %d | %s | %s | %s | %s | %s | %s | %d%% |' % (f, c, d['lv'], d['life'], d['bar'], d.get('dps', '-'),
                '%d of %d' % (d['dead'], d['all']) if 'dead' in d else '-', t('normal'), t('elite'), t('champion'), ('%d%%' % hn[2]) if hn else '-', big))
    return '\n'.join(out)


def table_kinds(kinds):
    out = ['| kind | floors seen | awake, s | walks, tiles/s | stands still in no move, him >2.5 off | moves begun a minute | never begun |', '|---|---|---|---|---|---|---|']
    for k, e in sorted(kinds.items(), key=lambda kv: sum(sum(v) / len(v) for v in kv[1]['moves'].values())):
        mv = ', '.join('%s %.1f' % (m.split(':')[-1], sum(v) / len(v)) for m, v in e['moves'].items()) or 'none'
        never = sorted(n for n in e['never'] if n not in e['moves'])
        out.append('| %s | %s | %d | %.2f | %d%% | %s | %s |' % (k, ','.join(str(x) for x in sorted(e['floors'])), e['awake'], st.mean(e['walk']), round(st.mean(e['still'])), mv, ', '.join(never) or '-'))
    return '\n'.join(out)


def bosses():
    out = ['| boss | player | hero | fight, s | in no move | a move begun every | harms landed | on a FULL barrier | reaching life | barrier full, share of the fight |', '|---|---|---|---|---|---|---|---|---|---|']
    agg = {}
    for f in sorted(glob.glob(R + 'audit_boss_*.txt')):
        for ln in open(f, errors='replace'):
            m = re.match(r'on (\w+) (\w+) (\w+): fight (\d+) s \(([^)]*)\), boss in no move (\d+)% of it, moves begun (\d+) \(one every ([\d.]+) s.*?harms landed (\d+), on a FULL barrier (\d+) \((\d+)%\), reaching life (\d+) \((\d+)%\).*?barrier full (\d+)% of the fight', ln)
            if not m:
                continue
            pl, cl, b = m.group(1), m.group(2), m.group(3)
            nobar = m.group(14) == '0' and m.group(11) == '100'
            out.append('| %s | %s | %s | %s%s | %s%% | %s s | %s | %s | %s | %s |' % (b, pl, cl, m.group(4), '' if (m.group(5) == 'he fell' and int(m.group(4)) < 149) else ' (not won, the 150 s cap)', m.group(6), m.group(8), m.group(9),
                'no barrier' if nobar else m.group(11) + '%', m.group(13) + '%', 'no barrier' if nobar else m.group(14) + '%'))
            a = agg.setdefault((b, pl), {'fight': [], 'idle': [], 'every': [], 'full': [], 'life': [], 'barfull': []})
            a['fight'].append(int(m.group(4))); a['idle'].append(int(m.group(6))); a['every'].append(float(m.group(8)))
            if not nobar and int(m.group(9)) > 0:
                a['full'].append(int(m.group(11))); a['life'].append(int(m.group(13))); a['barfull'].append(int(m.group(14)))
    s = ['| boss | player | fight, s (6 heroes, mean) | in no move | a move every | harms on a FULL barrier (heroes with one) | harms reaching life | barrier full, share of fight |', '|---|---|---|---|---|---|---|---|']
    for (b, pl), a in sorted(agg.items()):
        mm = lambda v: ('%.0f' % st.mean(v)) if v else '-'
        s.append('| %s | %s | %s | %s%% | %s s | %s%% | %s%% | %s%% |' % (b, pl, mm(a['fight']), mm(a['idle']), '%.1f' % st.mean(a['every']), mm(a['full']), mm(a['life']), mm(a['barfull'])))
    return '\n'.join(s), '\n'.join(out)


def words():
    p = R + 'audit_words.tsv'
    if not os.path.exists(p):
        return ''
    rows = list(csv.DictReader(open(p), delimiter='\t'))
    return rows


if __name__ == '__main__':
    rows, kinds = dps()
    print('## The curve: each test hero on his floor (90 s of the autopilot)\n')
    print(table_dps(rows))
    print('\n## What each monster kind did\n')
    print(table_kinds(kinds))
    s, full = bosses()
    print('\n## Bosses: barrier and idle time, summary\n')
    print(s)
    print('\n## Bosses: every fight\n')
    print(full)
