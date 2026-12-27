#!/usr/bin/env python3
"""python3 apply.py <root> [--write]: the new lines put into the scripts and the tables; what it did, to done.json beside it, for table.py."""
import sys, os, re, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lines import E
from cards import card
R = sys.argv[1]; W = '--write' in sys.argv
G = R + '/godot/scripts/'; A = R + '/godot/assets/'
files = {}; done = []
def rd(p):
    if p not in files: files[p] = open(p, encoding='utf-8').read()
    return files[p]
for screen, L in E.items():
    for f, a, b in L:
        p = R + '/godot/' + f if f.startswith('assets/') else G + f
        t = rd(p)
        if a not in t: print('MISSING', f, a[:100]); continue
        files[p] = t.replace(a, b); done.append([screen, f, a, b])
SEEN = set()
def one(where, side, s, meld):
    n = card(side, s, meld, where.split(' ')[0])
    if n != s and (s, n) not in SEEN: SEEN.add((s, n)); done.append(['CARDS OF RUNES AND MELDS: ' + side, where, s, n])
    return n
base = json.load(open(A + 'words/words.json'))['words']
MELD = set(json.load(open(A + 'words/melds52.json'))['melds']) | set(json.load(open(A + 'words/class_melds.json'))['order']) | {k for k, v in base.items() if v.get('kind') == 'meld'}
def tree(o, name):
    if isinstance(o, dict):
        for k, v in o.items():
            if isinstance(v, str) and k in ('about', 'frontText', 'behindText', 'monsterText', 'note', 'text', 'desc'): o[k] = one(name, k, v, name in MELD)
            else: tree(v, name if k in ('frontText',) or not isinstance(v, (dict, list)) else k)
            if k == 'page' and isinstance(v, dict):
                for w, t in v.items():
                    if isinstance(t, str): v[w] = one(w, 'monsterText', t, w in MELD)
                    elif isinstance(t, dict): t['gear'] = [one(w, 'gear', x, False) for x in t.get('gear', [])] if 'gear' in t else t.get('gear')
    elif isinstance(o, list):
        for v in o: tree(v, name)
for f in ['words/words.json', 'words/melds52.json', 'words/class_melds.json', 'words/class_words.json', 'talents.json']:
    raw = open(A + f, encoding='utf-8').read(); o = json.loads(raw)
    d = None
    for kw in ({'separators': (',', ':')}, {'indent': 1}, {'indent': 2}, {'indent': '\t'}, {}):
        for asc in (False, True):
            for end in ('', '\n'):
                if json.dumps(o, ensure_ascii=asc, **kw) + end == raw: d = (kw, asc, end)
    if d is None: print('NO ROUND TRIP', f); d = ({'separators': (',', ':')}, False, '')
    tree(o, '')
    files[A + f] = json.dumps(o, ensure_ascii=d[1], **d[0]) + d[2]
for f in ['words.gd', 'melds52.gd', 'class_words.gd', 'class_melds.gd']:
    t = rd(G + f); i = [0]
    def sub(m):
        name = re.findall(r'"([a-z0-9]+)": \{"(?:frontText|behindText|monsterText)', t[:m.end()])
        w = name[-1] if name else ''
        return '"%s": "%s"' % (m[1], one(w + ' (' + f + ')', m[1], m[2], w in MELD))
    files[G + f] = re.sub(r'"(frontText|behindText|monsterText)": "((?:[^"\\]|\\.)*)"', sub, t)
# (the older checks that compare a line)
from checks import C
import glob
for f, a, b in C:
    t = rd(G + f)
    if a not in t: print('MISSING CHECK', f, a[:90])
    files[G + f] = t.replace(a, b)
Q = re.compile(r'"((?:[^"\\\\]|\\\\.)*)"'); same = {}
for s_, f, a, b in done:
    if s_.startswith('CARDS OF RUNES'): continue
    A, B = (Q.findall(a), Q.findall(b)) if '"' in a and f[:6] != 'assets' else ([a], [b])
    if len(A) == len(B): same.update({x: y for x, y in zip(A, B) if x != y and ' ' in x.strip() and '%s' not in y.replace('%s', '', x.count('%s'))})
for p in glob.glob(G + '**/check_*.gd', recursive=True) + [G + 'main.gd']:
    if 'check_percent_words' in p: continue
    t = rd(p)
    for x, y in same.items(): t = t.replace('"%s"' % x, '"%s"' % y)
    files[p] = t
if W:
    for p, t in files.items(): open(p, 'w', encoding='utf-8').write(t)
    json.dump(done, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'done.json'), 'w'), ensure_ascii=False, indent=0)
print(len(done), 'changes')
