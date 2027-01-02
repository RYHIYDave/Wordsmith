#!/usr/bin/env python3
"""THE 210 MELDS OF THE SIX WORDS AND FINISHER, one table of them:  python3 tools/hero_melds/make.py
docs/audit/2026-12-27/hero_words/melds210.tsv (word, word, name, what it does) + tools/hero_melds/rows.txt (the same line as rules) -> godot/assets/words/hero_melds.json
(hero_melds.gd reads it, hero_melds_rules.gd plays its rules, src/art/runes_hero_melds.ts paints its runes). Says what is wrong and writes nothing then."""
import colorsys, json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); G = R + '/godot/assets/words/'
W = json.load(open(G + 'words.json'))['words']; CW = json.load(open(G + 'class_words.json')); W.update(CW['words'])
HUD = json.load(open(R + '/godot/assets/hud/hud.json')); COLOR = dict(HUD['word_color']); COLOR.update(CW['color'])
bad = []
# --- a word at three quarters of its own, in front and behind (times and waits are not less): as every melded word is told
F = {
 'power': ['19% increased physical damage, 15% increased AOE', 'On hit, gain Might (4.5% increased damage)'],
 'fire': ['Converts attack damage to fire damage. 19% increased fire damage, applies Burn (22.5% of attack damage)', 'Leaves Burning Ground (Burn: 22.5% of attack damage)'],
 'frost': ['Converts attack damage to frost damage. 19% increased frost damage, applies Chill (Slowed by 22.5%)', 'Leaves Frozen Ground (Slowed by 22.5%)'],
 'lightning': ['Converts attack damage to lightning damage. 19% increased lightning damage, applies Shock (30% of attack damage)', 'Leaves Shocked Ground (Shock: 30% of attack damage)'],
 'poison': ['Converts attack damage to poison damage. 19% increased poison damage, applies Poison (15% of attack damage)', 'Leaves a Poison Cloud (19% of attack damage per second)'],
 'volatile': ["Enemies killed explode for 9% of the enemy's life", 'Leaves a Volatile Rune'],
 'leech': ['Heals 1 life per enemy hit', 'Kills have a 35% chance to drop a Life Orb'],
 'twin': ['Attacks hit 2 times for 55% damage each', 'Attacks repeat after 0.8 seconds for 40% damage'],
 'precise': ['30% increased damage, 30% reduced AOE', 'On hit, apply Mark'],
 'heavy': ['50% increased damage, 25% reduced action speed, applies Stagger', 'Leaves Cracked Ground'],
 'frenzied': ['Up to 60% increased damage, the lower your life', 'On hit, gain Frenzy'],
 'guarding': ['On use, gain 10% of your maximum life as Barrier', 'Leaves a Ward Circle'],
 'pulling': ['Pulls enemies up to 1.1m', 'Leaves a Vortex (2.25 seconds)'],
 'swift': ['20% increased action speed', 'On use, gain Speed Burst'],
 'lasting': ['Effects last 50% longer', 'Effects last 50% longer'],
 'fleeting': ['Effects are 33% shorter, Buffs are 33% stronger', 'Effects are 33% shorter, Buffs are 33% stronger'],
 'vast': ['11% reduced damage, 30% increased AOE', 'On hit, deal 25% of attack damage to nearby enemies'],
 'splitting': ['Splits into 3 copies for 30% damage each', 'Releases 6 Shards for 19% of attack damage each'],
 'hexing': ['Applies Hex (15% more damage taken)', 'Leaves a Hex Circle (enemies deal 19% less damage)'],
 'stilling': ['Applies Still (30% reduced action speed)', 'Leaves a Time Bubble (45% reduced action speed)'],
 'binding': ['Applies Bind (1.05 seconds)', 'Leaves a Snare (Bound for 1.35 seconds)'],
 'reaping': ['Kills reduce all cooldowns by 1 second', 'On kill, raise a Spirit'],
 'piercing': ['Pierces enemies', "A Lance strikes along the attack's path for 80% of attack damage"],
 'bleeding': ['Applies Bleed', 'Leaves Thorns'],
 'culling': ['Kills enemies below 15% life', "Leaves a Reaper's Mark"],
 'surging': ['Every 3rd use releases a Shockwave for 80% of attack damage', 'On dodge, release a Surge for 60% of attack damage'],
 'smoking': ['Applies Smoke (the enemy misses 30% of attacks)', 'Leaves a Smoke Cloud'],
 'lurking': ['Each second you wait with this attack ready adds 19% damage, up to 113%', 'After 2 seconds without attacking, your next hit is critical'],
 'defiant': ['4.5% more damage for each enemy near you, up to 45%', 'You take 2.3% less damage for each enemy near you, up to 23%'],
 'dueling': ['38% more damage to bosses and to any enemy standing alone', 'Every 12 seconds one enemy is called out. Your next hit on that enemy is critical and deals 100% more critical damage'],
 'ruthless': ['38% more damage to enemies that are slowed, frozen, staggered, stunned or held', 'For 4 seconds, all your attacks deal 19% more damage to enemies that are slowed, frozen, staggered, stunned or held'],
 'vengeful': ['Adds 2.3 times the damage you took since your last use to the hit', 'Enemies that hit you take 30% of your attack damage'],
 'unholy': ['Costs 2% of your life and deals 38% more damage', 'Costs 2% of your life and leaves a pool of blood for 4 seconds. Enemies in the pool take 15% more damage'],
 'finisher': ['Every third use of the attack lands again at once, for 53% damage', 'Every third use of the attack deals 30% more damage'],
}
exec(re.search(r"^GEAR = \{.*?\}\n", open(R + '/tools/class_melds/make.py').read(), re.S | re.M).group(0).replace('GEAR =', 'G0 ='))
GEAR = G0; GEAR.update({w: GEAR[x] for w, x in CW['imbueLike'].items() if x in GEAR})
GEAR['vengeful'] = ('Damage or Intelligence', 'Barrier or Intelligence')

# --- the rules
EV = 'use hit crit critc more all kill die blow back soul cost wave copy pool inpool enter leave end foes dot live stat count count2 bolt boomed miss'.split()
COND = 'full one alone notboss boss hind slowed stunheld frozen staggered hexed poisoned bleeding still bound smoked first last hurtme inpool copy'.split()
CONDN = 'wait near nth owed big hindnear el uses'.split()
PER = ('wait', 'near', 'streak')
def num(s):
    try: f = float(s); return int(f) if f == int(f) else f
    except ValueError: return s
def rules(name, text):
    out = []
    for part in text.split(' ; '):
        part = part.strip()
        m = re.fullmatch(r'POOL(?:=([\d.]+))?', part)
        if m: out.append({'on': 'hit', 'every': 'use', 'do': 'pool', 'n': num(m.group(1) or '0')}); continue
        left, sep, right = part.partition(': ')
        if not sep: bad.append(f'{name}: no ": " in "{part}"'); continue
        ev, *cs = left.split(); base = {'on': ev}
        if ev not in EV: bad.append(f'{name}: no such event {ev}')
        for c in cs:
            k, e, v = c.partition('=')
            if k == 'every': base['every'] = num(v)
            elif k == 'once': base['once'] = True
            elif not e and k in COND: base.setdefault('if', []).append([k])
            elif e and k in CONDN: base.setdefault('if', []).append([k, num(v)])
            else: bad.append(f'{name}: no such condition {c}')
        for d in right.split(', '):
            t = d.split(); q = dict(base)
            k, e, v = t[0].partition('='); q['do'] = k
            if e: q['n'] = num(v)
            rest = t[1:]
            if k == 'buff': q['what'] = rest.pop(0)
            for x in rest:
                k, e, v = x.partition('=')
                if k in PER and e: a, b = v.split(','); q.update(per=k, each=num(a), cap=num(b))
                elif e: q[k] = num(v)
                elif re.fullmatch(r'[\d.]+', x): q['n'] = num(x)
                else: q[x] = True
            if q['on'] in ('count',) and 'n' not in q: bad.append(f'{name}: a count without its number')
            out.append(q)
    return out
rows = {}
for l in open(R + '/tools/hero_melds/rows.txt', encoding='utf-8'):
    if l.startswith('#') or not l.strip(): continue
    name, behind, rl, *more = [x.strip() for x in l.split(' | ')]
    if name in rows: bad.append(name + ' twice in rows.txt')
    q = {'behind': behind, 'f': rules(name, rl)}; q['b'] = [x for x in q['f'] if not (x['do'] == 'pool' and x['on'] == 'hit')]
    for x in more:
        k, _, v = x.partition(': ')
        if k == 'b': q['b'] = rules(name, v)
        elif k in ('ft', 'bt'): q[k] = v
        elif k == 't': q['ft'] = q['bt'] = v
        else: bad.append(f'{name}: what is "{k}"?')
    q['pool'] = any(x['do'] == 'pool' and x['on'] == 'hit' for x in q['f'])
    rows[name] = q

# --- a colour of its own: between its words' two, never the enemy's pink or gold, never another's
used = {c.lower() for c in COLOR.values()} | {c.lower() for f in ('melds52', 'class_melds') for c in json.load(open(G + f + '.json'))['color'].values()}
def hls(h): return colorsys.rgb_to_hls(*[int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
def own_color(a, b, n):
    ca, cb = COLOR[a], COLOR[b]
    for t in range(400):
        k = (0.5, 0.42, 0.58, 0.35, 0.65)[t % 5]; d = (t // 5) * 0.011 * (1 if t // 5 % 2 else -1)
        rgb = [int(ca[i:i + 2], 16) * (1 - k) + int(cb[i:i + 2], 16) * k for i in (1, 3, 5)]
        h, l, s = colorsys.rgb_to_hls(*[v / 255 for v in rgb]); s = min(0.85, s * 1.25 + 0.06); l = min(0.78, max(0.5, l + d)); h = (h + d / 3) % 1
        if 300 <= h * 360 < 350 and s > 0.25: h = (292 / 360) if h * 360 < 325 else (352 / 360)
        if 34 <= h * 360 < 52 and l > 0.6 and s > 0.5: s = 0.48
        c = '#%02x%02x%02x' % tuple(round(v * 255) for v in colorsys.hls_to_rgb(h, l, s))
        if all(sum(abs(int(c[i:i + 2], 16) - int(u[i:i + 2], 16)) for i in (1, 3, 5)) > 5 for u in used): used.add(c); return c
    bad.append(f'{n}: no colour left'); return ca

order, words, of, attr, page, color, rl = [], {}, {}, {}, {}, {}, {}
known = set(W) | {m for f in ('melds52', 'class_melds') for m in json.load(open(G + f + '.json'))['words']}
low = lambda s: s[0].lower() + s[1:] if not re.match(r'(On |Every|Each|After|For|While|You|Enem|A |Up|Kills|Attacks|[A-Z]\w* \()', s) else s
for l in open(R + '/docs/audit/2026-12-27/hero_words/melds210.tsv', encoding='utf-8'):
    a, b, name, line = l.rstrip('\n').split('\t'); k = re.sub(r'[^a-z]', '', name.lower())
    if name not in rows: bad.append(name + ' has no rules'); continue
    if k in known or k in words: bad.append(f'{k}: an id already there')
    q = rows.pop(name); ft = q.get('ft') or (('Leaves a pool of blood for 4 seconds. ' if q['pool'] else '') + line); bt = q.get('bt') or line
    el = next((W[w]['element'] for w in (a, b) if W[w].get('element')), None)
    conv = sorted((a, b), key=lambda w: not F[w][0].startswith('Converts'))
    words[k] = {'id': k, 'kind': 'meld', 'name': name, 'front': name, 'behind': q['behind'], 'attr': W[a]['attr'], 'element': el, 'of': [a, b],
                'about': f"{W[a]['name']} and {W[b]['name']}, melded.", 'frontText': f"{F[conv[0]][0]}. {F[conv[1]][0]}. {ft}", 'behindText': f"{F[a][1]}. {F[b][1]}. {bt}",
                'monsterText': f"{W[a]['monsterText']} {W[b]['monsterText']}", 'heroMeld': True, 'line': ft, 'lineBehind': bt}
    ga, gb = GEAR[a], GEAR[b]
    if ga[0] == gb[0]: gb = (gb[1], gb[0])
    page[k] = {'gear': [f'Weapon, gloves, ring, amulet: {ga[0]}, with {gb[0]}.', f'Off hand, helm, chest, belt, boots: {ga[1]}, with {gb[1]}.'], 'note': 'A modifier of each word, each 25% weaker. Two words of a kind never pair.'}
    order.append(k); of[k] = [a, b]; attr[k] = W[a]['attr']; color[k] = own_color(a, b, name); rl[k] = {'f': q['f'], 'b': q['b']}
for n in rows: bad.append(n + ' is in rows.txt and not in melds210.tsv')
if len(order) != 210: bad.append(f'{len(order)} melds, not 210')
SAY = [(n, re.compile(x, re.I)) for n, x in json.load(open(R + '/godot/scripts/say_rules.json', encoding='utf-8'))['rules']]
for k, w in words.items():
    for t in ('line', 'lineBehind', 'frontText', 'behindText'):
        for s in re.split(r'(?<=\.) ', w[t]):
            for n, x in SAY:
                if x.search(s): bad.append(f"{w['name']} ({t}): {n}: {s}")
names = {w['name'].lower() for w in W.values()}
for k, w in words.items():
    if w['name'].lower() in names: bad.append(w['name'] + ': a word of that name')
if len({w['behind'] for w in words.values()}) != len(words): bad.append('two of one form behind')
if bad: print('\n'.join(bad)); sys.exit(f'{len(bad)} wrong, nothing written')
T = {'_note': 'THE 210 MELDS OF THE SIX WORDS AND FINISHER (hero_melds.gd), made by tools/hero_melds/make.py. Read only with the six words on (hero_words.gd).',
     'order': order, 'words': words, 'of': of, 'attr': attr, 'page': page, 'color': color, 'colorOf': {w: COLOR[w] for p in of.values() for w in p}, 'rules': rl}
with open(G + 'hero_melds.json', 'w', encoding='utf-8') as f:
    f.write('{\n' + ',\n'.join(f'{json.dumps(k)}: ' + (json.dumps(v, ensure_ascii=False) if not isinstance(v, dict) else '{\n' + ',\n'.join(f' {json.dumps(a)}: {json.dumps(c, ensure_ascii=False)}' for a, c in v.items()) + '\n}') for k, v in T.items()) + '\n}\n')
print(len(order), 'melds;', sum(len(r['f']) for r in rl.values()), 'rules in front,', sum(len(r['b']) for r in rl.values()), 'behind')
