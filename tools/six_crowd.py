#!/usr/bin/env python3
"""THE SIX IN THE CROWD (godot/scripts/check_six_crowd.gd): every hero against one crowd of a floor, several games side by side; every run a line in a file, and the table made of it.
    python3 tools/six_crowd.py run <out.jsonl> [--heroes=a,b] [--floors=2,6,11,16] [--seeds=1,2,3] [--hand=careless] [--words=none] [--jobs=4] [game flags]
    python3 tools/six_crowd.py table <out.jsonl> [<out2.jsonl> ...]"""
import json, os, statistics as st, subprocess, sys, tempfile, time

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OLD = ['warrior', 'mage', 'ranger']
SIX = ['necromancer', 'assassin', 'cannoneer', 'gladiator', 'cleric', 'spellslinger']
AT_ONCE = {2: 30, 6: 50, 11: 70, 16: 100}


def run(out, args):
    opt = {'heroes': ','.join(OLD + SIX), 'floors': '2,6,11,16', 'seeds': '1,2,3', 'hand': 'middling', 'words': 'fire', 'jobs': '4'}
    more = []
    for a in args:
        k, _, v = a.lstrip('-').partition('=')
        if k in opt: opt[k] = v
        else: more.append(a)
    todo = [(f, h) for f in opt['floors'].split(',') for h in opt['heroes'].split(',')]
    logs = out + '.logs'
    os.makedirs(logs, exist_ok=True)
    live, t0 = [], time.time()
    def start(f, h, seeds=opt['seeds'], again=0):
        log = open(f'{logs}/{h}_{f}_{opt["hand"]}_{opt["words"]}{"_" + str(again) if again else ""}.txt', 'w')
        cmd = ['godot', '--headless', '--path', os.environ.get('PROJECT', 'godot'), '--fixed-fps', '30', '--', '--only=heroes6', '--heroes6=1', '--part=crowd', '--hordes=1', '--crowdpace=0', '--placesanew=all',
               f'--cls={h}', f'--who={h}', f'--floors={f}', f'--seeds={seeds}', f'--hand={opt["hand"]}', f'--words={opt["words"]}', f'--shots={tempfile.gettempdir()}'] + more
        return subprocess.Popen(cmd, cwd=HERE, stdout=log, stderr=subprocess.STDOUT), log.name, f, h, seeds, again, [0, time.time()]
    while todo or live:
        while todo and len(live) < int(opt['jobs']): live.append(start(*todo.pop(0)))
        time.sleep(0.5)
        for p in live[:]:
            txt = open(p[1], errors='replace').read()
            if len(txt) > p[6][0]: p[6][:] = [len(txt), time.time()]
            # (now and then a game stands still between two floors and never goes on: after five minutes without a word it is stopped, and what it had left is begun anew)
            stuck = time.time() - p[6][1] > 300
            if p[0].poll() is None and 'CROWD DONE' not in txt and not stuck: continue
            if p[0].poll() is None: p[0].kill()
            live.remove(p)
            if stuck and 'CROWD DONE' not in txt and p[5] < 2:
                done = [json.loads(l[6:])['seed'] for l in txt.splitlines() if l.startswith('CROWD {')]
                live.append(start(p[2], p[3], ','.join(q for q in p[4].split(',') if int(q) not in done), p[5] + 1))
            got = [l[6:] for l in txt.splitlines() if l.startswith('CROWD {')]
            open(out, 'a').write(''.join(l + '\n' for l in got))
            bad = [l for l in txt.splitlines() if 'SCRIPT ERROR' in l or 'WRONG' in l]
            print(f'{time.time()-t0:5.0f} s  floor {p[2]:>2} {p[3]:<13}', ' | '.join('%s s, low %s, left %s, falls %s' % (q['s'], q['low'], q['left'], q['falls']) for q in map(json.loads, got)), bad[:2] or '', flush=True)


def table(files):
    rows = [json.loads(l) for f in files for l in open(f) if l.strip()]
    for hand, words in [(a, b) for b in ('none', 'fire') for a in ('middling', 'never')]:
        of = [r for r in rows if r['hand'] == hand and r.get('words', 'fire') == words]
        if not of: continue
        floors = sorted({r['f'] for r in of})
        n = len({r['seed'] for r in of})
        print(f'\n### {"His moves alone, no words on them" if words == "none" else "Fire on the tap, Power on the hold"}; {"the middling hand" if hand == "middling" else "the hand that never dodges"}, {n} seed{"s" if n > 1 else ""}\n')
        mean = lambda h, f, k: st.mean([r[k] for r in of if r['cls'] == h and r['f'] == f]) if any(r['cls'] == h and r['f'] == f for r in of) else None
        mid = {f: st.mean([mean(h, f, 's') for h in OLD if mean(h, f, 's')]) if any(mean(h, f, 's') for h in OLD) else None for f in floors}
        print('| Hero | ' + ' | '.join(f'Floor {f}, {AT_ONCE.get(f)} at once: seconds (felled a second)' for f in floors) + ' | Seconds, over the middle of the old three | Lowest life, floor by floor | Left at the end | Lives lost a crowd | Flasks a crowd | Falls |')
        print('|---' * (len(floors) + 7) + '|')
        for h in OLD + SIX:
            R = [r for r in of if r['cls'] == h]
            if not R: continue
            x = [mean(h, f, 's') / mid[f] for f in floors if mean(h, f, 's') and mid[f]]
            print(f'| {h} | ' + ' | '.join('-' if mean(h, f, 's') is None else f'{mean(h, f, "s"):.0f} ({mean(h, f, "a_s"):.1f})' + ('' if all(r['done'] for r in R if r['f'] == f) else ' not done') for f in floors)
                  + f' | {"x%.2f" % st.geometric_mean(x) if x else "-"} | ' + ' / '.join('-' if mean(h, f, 'low') is None else f'{100 * mean(h, f, "low"):.0f}%' for f in floors)
                  + f' | {100 * st.mean(r["left"] for r in R):.0f}% | {st.mean(r["lost"] for r in R):.1f} | {st.mean(r["flasks"] for r in R):.1f} | {sum(r["falls"] for r in R)} in {len(R)} |')


if __name__ == '__main__':
    if sys.argv[1] == 'run': run(os.path.abspath(sys.argv[2]), sys.argv[3:])
    else: table(sys.argv[2:])
