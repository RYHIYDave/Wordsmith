#!/usr/bin/env python3
"""Audit (art-heroes, second pass): THE RATES, one table. For each hero and each move: pictures (side 'toward', dungeon), the rate
the world plays it at and how it is stepped (clock, ground covered, or the attack's pace), the gear screen's rate, the class card's,
and the town's pictures; and every look's standing loop in the world against the gear screen. Reads clips.json and the bakes;
the stepping rules are the code's: kit.gd picture()/attack_frame()/held_frame(), hero.gd _show() (the Warrior with the greatsword,
no kit), inventory.gd _draw_doll (30 fixed), class_cards.gd _fig_frame. python3 rates_table.py > rates.md"""
import json, os, glob
D = os.path.join(os.path.dirname(__file__), '..', '..', 'godot', 'assets', 'heroes')
C = json.load(open(os.path.join(D, 'clips.json')))
NAMES = {0: 'stand', 1: 'set off', 2: 'run', 14: 'attack (tap)', 15: 'attack walking', 19: 'attack 2 (combo)', 20: 'heavy (hold/swipe)',
         35: 'heavy walking', 39: 'leap / dodge', 40: 'roll', 41: 'hold (channel)', 42: 'hold start', 43: 'release', 44: 'whirl', 45: 'land',
         46: 'reel (hit)', 47: 'lurch', 56: 'change (demon)', 57: 'fall (death)', 129: 'snare', 130: 'rally', 131: 'ball', 132: 'spear'}
def key(g, place):
    d = json.load(open(os.path.join(D, g + '.json')))
    ks = [k for k in d['keys'] if k['place'] == place] or [k for k in d['keys'] if k['place'].endswith(place.capitalize()) or k['place'] == place]
    return ks[0] if ks else None
def n(k, li, side=2):
    if k is None: return 0
    s = side if len(k['lens']) > side else 0
    L = k['lens'][s]; return L[li] if li < len(L) else 0
def card(cls):
    d = json.load(open(os.path.join(D, 'cards.json'))); k = [k for k in d['keys'] if k.get('cls') == cls][0]
    return k
print('## Rates, hero by hero\n')
print('Rulebook (docs/art/RULEBOOK.md:253): standing 10 a second, heroes run 30, attacks and moves 30. "pace" = played over the')
print("attack's own time at the hero's attack speed (kit.gd attack_frame: the wind-up stretched or squeezed to the blow, the rest at his pace).\n")
print('| hero | move | pictures | world: rate | world: stepped by | loop / length (s) | gear screen | class card | in town (pictures) | against the rulebook |')
print('|---|---|---|---|---|---|---|---|---|---|')
for cls in ['warrior', 'ranger', 'mage', 'warlock', 'tinkerer', 'brawler']:
    c = C[cls]; kd = key(cls, 'dungeon'); kt = key(cls, 'town'); kc = card(cls); cc = c.get('card', {}) or {}
    lists = [li for li in NAMES if n(kd, li)]
    for li in lists:
        p = n(kd, li); pt = n(kt, li)
        if li == 0:
            rate = 30 if cls == 'warrior' else c['idleFps']; how = 'clock'
            if cls == 'warrior': how = 'clock (hero.gd IDLE_FPS, no kit)'
            gear = '30 (fixed)'; cardr = f"{cc.get('idleFps')}/s, {cc.get('idle')} pictures" if cc else ''
        elif li == 2:
            if c.get('walkStride'): rate = f"{p} pictures a {c['walkStride']:.2f} tiles"; how = 'ground covered'
            else: rate = 30; how = 'clock (hero.gd RUN_FPS)'
            gear = ''; cardr = f"{cc.get('walkFps')}/s, {cc.get('walk')} pictures (on the spot)" if cc else ''
        else:
            L = (c.get('lists') or {}).get(str(li)); rate = L['fps'] if L else 30
            how = 'pace' if li in (14, 15, 19, 20, 35) else ('held loop' if li == 41 else 'clock')
            if cls == 'warrior' and li in (39,): how = 'flight (how far through the leap)'
            if cls == 'warrior' and li == 44: how = 'clock x spin pace'
            gear = ''; cardr = ''
        ln = f'{p / rate:.2f}' if isinstance(rate, (int, float)) and rate else ''
        flag = ''
        if li == 0:
            flag = 'rulebook behind (painted for 30)' if rate == 30 and p >= 60 else ('meets 10' if rate == 10 else '')
            if cls == 'warrior' and pt == 12: flag += '; TOWN: 12 pictures at 30 = 0.4 s loop'
            if cls == 'tinkerer': flag += '; GEAR SCREEN 3x fast'
        elif isinstance(rate, (int, float)) and abs(rate - 30) > 0.5 and li not in (2,):
            flag = f'off 30 ({rate:g})'
        print(f'| {cls} | {NAMES[li]} | {p} | {rate if not isinstance(rate, float) else f"{rate:g}"} | {how} | {ln} | {gear} | {cardr} | {pt if pt else "-"} | {flag} |')
print('\n## Every look\'s standing loop: world against gear screen\n')
print('The gear screen draws the look the hero wears (hero.art) at 30 a second; the world at the class\'s rate (clips.json idleFps;')
print('the Warrior with the greatsword at hero.gd IDLE_FPS 30; with the axe or the hammer at warrior_arms.gd, clips `warrior:axe` /')
print('`warrior:hammer` idleFps 30). One rate a class, whatever the look holds.\n')
print('| look | town: pictures | dungeon: pictures | world rate | world loop (s), town / dungeon | gear loop (s), town / dungeon | differs |')
print('|---|---|---|---|---|---|---|')
for f in sorted(glob.glob(os.path.join(D, '*.json'))):
    g = os.path.basename(f)[:-5]; cls = g.split('-')[0]
    if cls not in C or g == 'cards': continue
    d = json.load(open(f))
    kt = [k for k in d['keys'] if k['place'] == 'town' or k['place'].endswith('Town')]
    kd = [k for k in d['keys'] if not (k['place'] == 'town' or k['place'].endswith('Town') or k['place'].endswith('lame') or k['place'] == 'blaze' or k['place'].endswith('Blaze'))]
    pt = n(kt[0], 0) if kt else 0; pd = n(kd[0], 0) if kd else 0
    rate = 30 if cls == 'warrior' else C['warlock:demon']['idleFps'] if g == 'warlock-demon' else C[cls]['idleFps']
    wl = f'{pt / rate:.1f} / {pd / rate:.1f}'; gl = f'{pt / 30:.1f} / {pd / 30:.1f}'
    diff = []
    if rate != 30: diff.append(f'gear screen {30 / rate:.0f}x fast')
    if pd and pd / rate > 10: diff.append(f'world loop {pd / rate:.0f} s (slow)')
    if pt and pt / rate < 1: diff.append(f'town loop {pt / rate:.1f} s (flicker)')
    print(f'| {g} | {pt} | {pd} | {rate} | {wl} | {gl} | {"; ".join(diff)} |')
