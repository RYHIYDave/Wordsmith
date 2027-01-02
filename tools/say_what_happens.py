#!/usr/bin/env python3
"""EVERY TEXT IN THE GAME SAYS WHAT HAPPENS, before every update: python3 tools/say_what_happens.py [--all]
Every text of godot/scripts and of the quests' tables that a player can read, held to godot/scripts/say_rules.json: a text that names nothing ("it", "these"), does not say
what happens ("gone", "gets", "stronger" with no number), or uses another word (property, flask, tile) is written out; the last line counts them and must say 0 fail.
A text that may stay (a townsman speaking, a name, an old menu nobody opens) stands in godot/scripts/say_ok.json, each looked at by eye: --ok adds today's failing ones there.
The cards of words, melds, talents and attacks are checked in the running game: --only=noit."""
import re, sys, glob, os, json
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); G = R + '/godot/scripts/'; A = R + '/godot/assets/'
RULES = [(n, re.compile(r, re.I)) for n, r in json.load(open(G + 'say_rules.json', encoding='utf-8'))['rules']]
OKF = G + 'say_ok.json'; OK = set(json.load(open(OKF, encoding='utf-8'))) if os.path.exists(OKF) else set()
S = re.compile(r'"((?:[^"\\]|\\.)*)"')
SKIP = re.compile(r"(?:^|/)(?:check|film|diag)_|/check\d|_sounds\.gd|/main_tests\.gd")
TABLES = ['act1/quest610', 'act1/muster_quest', 'act2/quest1115', 'act2/quest1620', 'companions/companions', 'endless/splash', 'quests/one_floor']
SENTENCE = re.compile(r"[A-Za-z]{2,} [A-Za-z%\"\\]|[A-Za-z]{2,}[.,!?:] |^[A-Z][A-Z ]{5,}$")
CODE = re.compile(r'uniform |varying |void |res://|vec[234]|\bfloat\b|COLOR|=> |\\t|--')
def fails(s): return [n for n, r in RULES if r.search(s)]
def texts():
    for p in sorted(glob.glob(G + '**/*.gd', recursive=True)):
        r = os.path.relpath(p, G)
        if SKIP.search('/' + r): continue
        L = open(p, encoding='utf-8').read().split('\n')
        end = next((n for n, l in enumerate(L, 1) if 'func offer_word' in l), 10**9) + 5 if r == 'main.gd' else 10**9
        for n, l in enumerate(L, 1):
            if n > end: break
            if l.strip().startswith('#') or re.search(r'\b(?:print|printerr|push_error|push_warning|_line|_ok|assert)\(', l): continue
            for m in S.finditer(l):
                s = m.group(1)
                if l[:m.start()].count('"') % 2 or '# ' in S.sub('', l[:m.start()]) or not SENTENCE.search(s) or CODE.search(s): continue
                yield f'{r}:{n}', s
    def walk(o, p):
        if isinstance(o, dict):
            for k, v in o.items():
                if k not in ('_', '_note', 'about', 'note', 'why', 'what'): yield from walk(v, p + '/' + k)
        elif isinstance(o, list):
            for i, v in enumerate(o): yield from walk(v, p + '/%d' % i)
        elif isinstance(o, str) and SENTENCE.search(o): yield p, o
    for f in TABLES: yield from walk(json.load(open(A + f + '.json', encoding='utf-8')), f)
k = 0; bad = []
for w, s in texts():
    k += 1; b = fails(s)
    if b and s not in OK: bad.append(s)
    if (b and s not in OK) or '--all' in sys.argv: print(f"{w} | {', '.join(b) or 'right'} | {s}")
if '--ok' in sys.argv: json.dump(sorted(OK | set(bad)), open(OKF, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(f'SAY WHAT HAPPENS: {k} texts, {len(bad)} fail, {len(OK)} may stay'); sys.exit(1 if bad and '--ok' not in sys.argv else 0)
