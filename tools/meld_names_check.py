#!/usr/bin/env python3
"""IS EVERY NEW MELD'S NAME ITS OWN? python3 tools/meld_names_check.py <list.tsv> (word, word, name, what happens) [--used: writes out every name there is]
Held against every word, meld, rune, attack, talent, unique item, hero and boss of the game: the same name, the same stem (Duelist, Dueling), or the same but for an ending."""
import glob, json, re, sys
G = 'godot/scripts/'; A = 'godot/assets/'; used = {}
def add(n, what):
    n = re.sub(r'\s+', ' ', str(n)).strip()
    if 2 < len(n) < 32 and re.match(r"^[A-Za-z][A-Za-z' -]+$", n): used.setdefault(n.lower(), what)
for f in ('words', 'melds52', 'class_melds', 'class_words'):
    d = json.load(open(A + f'words/{f}.json', encoding='utf-8'))
    for k, v in d['words'].items(): add(v['name'], 'word or meld'); add(re.sub('^of (the )?', '', v.get('behind', '')), 'word or meld'); add(v.get('front', ''), 'word or meld')
    for k, v in (d.get('extra') or {}).items():
        if isinstance(v, dict): add(v.get('name', ''), 'word or meld')
for t in re.findall(r'"([A-Z][A-Za-z\' -]+)"', open(G + 'attack_names.gd', encoding='utf-8').read()): add(t, 'attack or a word before one')
def walk(o, what):
    if isinstance(o, dict):
        for k, v in o.items():
            if k in ('name', 'title') and isinstance(v, str): add(v.title() if v.isupper() else v, what)
            walk(v, what)
    elif isinstance(o, list): [walk(v, what) for v in o]
walk(json.load(open(A + 'talents.json', encoding='utf-8')), 'talent'); walk(json.load(open(A + 'words/words.json', encoding='utf-8')).get('skills'), 'attack'); walk(json.load(open(A + 'loot/items.json', encoding='utf-8')), 'item')
for f in glob.glob(G + '**/*.gd', recursive=True):
    if re.search(r'/(check|film)_', f): continue
    what = 'boss' if 'boss' in f else 'talent or attack' if 'heroes' in f or 'talent' in f else 'item' if 'unique' in f else ''
    if what or re.search(r'loot|items|free_roll|hold_rings|monster|roll', f):
        for n in re.findall(r'"(?:name|title)": "([^"]+)"', open(f, encoding='utf-8').read()): add(n.title() if n.isupper() else n, what or 'item or monster')
    # (the trees of the six and the Demon are lists: "clnumb": ["Numbing", ...; a path of theirs, THE BONFIRE, without its THE)
    if 'tree' in f:
        x = open(f, encoding='utf-8').read()
        for n in re.findall(r'"\w+": \["([^"]+)"', x) + [q.title().removeprefix('The ') for q in re.findall(r'"name": "([^"]+)"', x)]: add(n, 'talent')
for f in glob.glob(A + '**/*.json', recursive=True):
    if re.search(r'unique|boss|monsters', f) and 'figures' not in f:
        try: walk(json.load(open(f, encoding='utf-8')), 'unique or monster')
        except Exception: pass
for t in ("Mage Warrior Ranger Brawler Tinkerer Demon Necromancer Assassin Cannoneer Gladiator Cleric Spellslinger Warlock Smoked Burn Chill Shock Stagger Stun Might Frenzy Barrier Hexed Bleeding Surge Shockwave Ward").split(): add(t, 'hero or state')
if '--used' in sys.argv: print(len(used)); print(', '.join(sorted(used))); sys.exit()
def stem(n): n = re.sub(r"[^a-z]", '', n.lower()); return re.sub(r'(ing|ness|ist|est|ful|er|ed|es|y|s|e)$', '', n) if len(n) > 5 else n
stems = {}
for n, w in used.items(): stems.setdefault(stem(n), (n, w))
bad, seen, pairs = [], {}, {}
rows = [l.rstrip('\n').split('\t') for l in open(sys.argv[1], encoding='utf-8') if l.strip() and not l.startswith('#')]
for r in rows:
    if len(r) != 4: bad.append(f'not four parts: {r}'); continue
    a, b, n, t = r; k = '+'.join(sorted((a, b)))
    if k in pairs: bad.append(f'{a}+{b} twice')
    pairs[k] = n
    if n.lower() in used: bad.append(f'{n} ({a}+{b}): there is a {used[n.lower()]} of that name')
    elif stem(n) in stems: bad.append(f'{n} ({a}+{b}): like {stems[stem(n)]}')
    if stem(n) in seen: bad.append(f'{n} ({a}+{b}): like {seen[stem(n)]} in this list')
    seen[stem(n)] = n
    if len(n.split()) > 2 or re.search(r'\bthe\b|\bof\b', n, re.I): bad.append(f'{n}: more than two words, or "the"')
    if len(t) > 150: bad.append(f'{n}: its line is {len(t)} long')
R = [(n, re.compile(x, re.I)) for n, x in json.load(open(G + 'say_rules.json', encoding='utf-8'))['rules']]
for r in rows:
    for s in re.split(r'(?<=\.) ', r[-1]):
        for n, x in R:
            if x.search(s): bad.append(f'{r[2]}: {n}: {s}')
OLD = 'power fire frost lightning poison volatile leech twin precise heavy frenzied guarding pulling swift lasting fleeting vast splitting hexing stilling binding reaping piercing bleeding culling surging smoking'.split(); SIX = 'lurking defiant dueling ruthless vengeful unholy'.split()
want = {'+'.join(sorted((s, o))) for s in SIX + ['finisher'] for o in OLD} | {'+'.join(sorted((a, b))) for i, a in enumerate(SIX + ['finisher']) for b in (SIX + ['finisher'])[:i]}
for k in sorted(want - set(pairs)): bad.append('missing ' + k)
for k in sorted(set(pairs) - want): bad.append('not wanted ' + k)
print('\n'.join(bad)); print(f'MELD NAMES: {len(rows)} rows, {len(want)} wanted, {len(used)} names in use, {len(bad)} wrong')
