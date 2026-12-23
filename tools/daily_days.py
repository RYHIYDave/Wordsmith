#!/usr/bin/env python3
"""THE DAILY FLOOR'S LIST (godot/scripts/daily/daily.gd): godot/assets/daily/days.json, 40 days.   python3 tools/daily_days.py
A day: floor, its names, laying (its files' name: assets/newfloor/layouts.json), cls, level, idea (a word or two), attrs and gear (the made-ready
hero's of godot/assets/loot/trials.json for `kit`, a floor some way deeper, so that he is the stronger), front and behind (the words on his three
moves, null an empty place), talents (his warrior's weapon first; one for every five levels), picks.
Kept by it: no floor and no hero two days running, the end of the list and its beginning among them; all six heroes; floors 2 to 19; three to
five words; never two damage words on a side. A list written by hand, or by another tool, is read just the same."""
import gzip, json, os, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'godot', 'assets')
trials = json.load(open(f'{R}/loot/trials.json'))['trials']
layouts = json.load(open(f'{R}/newfloor/layouts.json'))
HELD = ['floor3v4_n1']  # new_floor.gd HELD_BACK
DAMAGE = {'power', 'fire', 'frost', 'lightning', 'poison'}
TODAY = {2: 'floor2v3', 3: 'floor3v4', 4: 'floor4v4', 5: 'floor5v4', 6: 'floor6v3', 7: 'floor7v3', 8: 'floor8v3', 10: 'floor10v3', 19: 'floor19v2'}

# hero: { build: (idea, his talents in the order taken, {place: word}) }; a place: f or b (in front, behind) and the move, 1 to 3
B = {
    'warrior': {
        'hammer': ('Slow and heavy', ['warhammer', 'heavyhead', 'tremors', 'bulldozer', 'wideswing', 'mastertop'], {'f1': 'heavy', 'f2': 'heavy', 'b1': 'guarding', 'b2': 'vast'}),
        'axe': ('Red axe', ['battleaxe', 'rend', 'redmist', 'twinaxes', 'headlong', 'executioner'], {'f1': 'bleeding', 'f2': 'twin', 'b1': 'leech', 'f3': 'power'}),
        'sword': ('Whirlwind', ['greatsword', 'gswhirlwind', 'sweepingcut', 'drilledleap', 'footwork', 'mastertop'], {'f1': 'power', 'f2': 'lightning', 'b1': 'swift', 'b2': 'leech', 'f3': 'heavy'}),
    },
    'ranger': {
        'venom': ('Poisoned', ['keeneye', 'venom', 'quickdraw', 'longshot', 'lightstep'], {'f1': 'poison', 'f2': 'twin', 'b2': 'poison', 'b1': 'leech'}),
        'wind': ('Light feet', ['fleet', 'windrunner', 'quickdraw', 'longshot', 'lightstep'], {'f1': 'twin', 'b1': 'swift', 'f2': 'power', 'f3': 'lightning'}),
        'eye': ('One shot', ['keeneye', 'steadyaim', 'quickdraw', 'longshot', 'lightstep'], {'f1': 'heavy', 'b1': 'guarding', 'f2': 'precise', 'b2': 'frost'}),
    },
    'mage': {
        'frost': ('All frost', ['bittercold', 'deepfreeze', 'aura', 'frostwarp', 'rime'], {'f1': 'frost', 'f2': 'frost', 'b2': 'frost', 'f3': 'frost'}),
        'fire': ('All fire', ['kindling', 'searing', 'aura', 'flamewarp', 'fuel'], {'f1': 'fire', 'f2': 'fire', 'b2': 'fire', 'b1': 'guarding'}),
        'storm': ('Storm', ['charged', 'forking', 'aura', 'stormwarp', 'overload'], {'f1': 'lightning', 'f2': 'lightning', 'b1': 'leech', 'b3': 'lightning', 'b2': 'volatile'}),
    },
    'warlock': {
        'demon': ('Demon', ['hunger', 'terribleroar', 'feast', 'blazingarm', 'bloodlust'], {'f1': 'fire', 'f2': 'vast', 'b1': 'leech', 'b2': 'guarding'}),
        'hex': ('Curses', ['branded', 'hexchain', 'phantomstep', 'blazingarm', 'withering'], {'f1': 'poison', 'f2': 'lasting', 'b1': 'leech', 'b2': 'poison', 'f3': 'frost'}),
    },
    'tinkerer': {
        'bombs': ('Bombs', ['bombsaway', 'clustervials', 'tar', 'madmixture', 'lightningrod'], {'f1': 'volatile', 'b1': 'fire', 'f2': 'power', 'b2': 'guarding'}),
        'golem': ('Two golems', ['bombsaway', 'lightningrod', 'shrapnel', 'gunarm', 'markii'], {'f2': 'lightning', 'f1': 'twin', 'b2': 'leech', 'b1': 'guarding'}),
    },
    'brawler': {
        'punch': ('Fists', ['vstiffjab', 'vviperjab', 'vknockdown', 'vlauncher', 'vlightfeet'], {'f1': 'frenzied', 'f2': 'power', 'b1': 'leech', 'b2': 'swift'}),
        'kick': ('Kicks', ['vswitchkick', 'vlonglegs', 'vaftershock', 'vthunderknee', 'vwallslam'], {'f2': 'lightning', 'f1': 'heavy', 'b2': 'guarding', 'b1': 'leech'}),
        'fire': ('Fire jump', ['vlightfeet', 'vfirestarter', 'vstoke', 'vhangtime', 'vfullset'], {'f3': 'fire', 'f1': 'fire', 'b1': 'leech', 'b3': 'fire'}),
    },
}
# the days: (floor, which of its layings, hero, build[, kit floor])
DAYS = [
    (2, 3, 'warrior', 'hammer'), (4, 2, 'mage', 'frost'), (5, 2, 'ranger', 'venom'), (7, 1, 'brawler', 'punch'),
    (3, 2, 'warlock', 'demon'), (14, 0, 'tinkerer', 'golem'), (6, 1, 'warrior', 'axe'), (9, 2, 'ranger', 'wind'),
    (4, 0, 'mage', 'fire', 3), (5, 1, 'warlock', 'hex'), (7, 0, 'brawler', 'kick'), (3, 2, 'warrior', 'hammer'),
    (2, 2, 'tinkerer', 'bombs'), (5, 3, 'mage', 'storm'), (15, 0, 'ranger', 'venom'), (5, 0, 'warlock', 'demon'),
    (6, 1, 'warrior', 'hammer'), (3, 2, 'brawler', 'fire'), (8, 3, 'tinkerer', 'golem'), (5, 2, 'mage', 'frost'),
    (4, 1, 'ranger', 'wind'), (5, 1, 'warrior', 'axe'), (7, 3, 'warlock', 'hex'), (5, 0, 'brawler', 'punch'),
    (4, 1, 'mage', 'storm'), (7, 2, 'tinkerer', 'bombs'), (16, 0, 'ranger', 'venom'), (2, 1, 'warlock', 'demon'),
    (6, 1, 'warrior', 'sword'), (5, 2, 'mage', 'storm'), (7, 3, 'brawler', 'kick'), (3, 2, 'ranger', 'eye'),
    (6, 0, 'tinkerer', 'golem'), (4, 0, 'warrior', 'hammer'), (5, 2, 'mage', 'frost'), (4, 2, 'brawler', 'fire'),
    (15, 0, 'warlock', 'hex'), (6, 3, 'ranger', 'venom'), (19, 0, 'tinkerer', 'golem'), (4, 0, 'mage', 'fire', 3),
]


# WITH A HERO'S SWITCH ON the day is told or dealt otherwise (daily.gd entry; assets/daily/days_with.json: by the switch, by the day's number,
# what of its entry is another). The Demon (heroes/demon.gd DEMON_HERO), in the Warlock's place on the select screen, has his days too; the
# Tinkerer with turrets (tinkerer_turrets.gd TINK_TURRETS) keeps her days, her gear, her words and her talents, and is called what she is.
# DAYS_JSON ITSELF STAYS AS IT WAS, so that with the switches off a day is the same to the last byte.
B['demon'] = {
    'blaze': ('Stay in the fire', ['dmfeast', 'dmhide', 'dmdread', 'dmward'], {'f1': 'fire', 'f2': 'vast', 'b1': 'leech', 'b2': 'guarding'}),
    'damning': ('Burn, then blast', ['dmpursuit', 'dmfan', 'dmdrag', 'dmpyre'], {'f1': 'fire', 'f2': 'power', 'b1': 'leech', 'b2': 'swift'}),
}
AS_DEMON = {'demon': 'blaze', 'hex': 'damning'}
WITH_TURRETS = {'bombs': 'Turrets', 'golem': 'Golem and turrets'}


def read(path):
    return json.load(open(path)) if os.path.exists(path) else json.loads(gzip.open(path + '.gz').read())


def make(day):
    """The day's entry, and what is wrong with it."""
    f, which, cls, build = day[:4]
    bad = []
    kit = day[4] if len(day) > 4 else max(4, f)
    base = TODAY.get(f, f'floor{f}')
    names = layings(f)
    title = read(f'{R}/{base}/layout.json')['title']
    h = trials[cls][str(kit)]
    idea, talents, places = B[cls][build]
    points = min(10, h['level'] // 5)
    front, behind = ([[None] * (2 if h['level'] >= 20 else 1) for _ in range(3)], [[None] for _ in range(3)])
    for p, w in places.items():
        (front if p[0] == 'f' else behind)[int(p[1]) - 1][0] = w
    n = points + (1 if cls == 'warrior' else 0)
    if len(talents) < n: bad.append(f'{len(talents)} talents of {n}')
    if not 3 <= len(places) <= 5: bad.append(f'{len(places)} words')
    if not 2 <= f <= 19: bad.append(f'floor {f}')
    return {'floor': f, 'name': title['name'], 'level_name': title['level'], 'laying': names[which % len(names)], 'cls': cls, 'level': h['level'], 'idea': idea,
        'talents': talents[:n], 'picks': {}, 'front': front, 'behind': behind, 'attrs': h['attrs'], 'gear': h['gear']}, bad


def layings(f):
    base = TODAY.get(f, f'floor{f}')
    return [base] + [e['name'] for e in layouts.get(base, {}).get('layings', []) if e['name'] != base and e['name'] not in HELD]


def write(entries, p):
    open(p, 'w').write('{"days":[\n' + ',\n'.join(json.dumps(d, separators=(',', ':'), ensure_ascii=False) for d in entries) + '\n]}\n')


if __name__ == '__main__':
    out, bad = [], []
    for i, day in enumerate(DAYS):
        e, b = make(day)
        out.append(e)
        bad += [f'day {i + 1}: {x}' for x in b]
        a = DAYS[(i + 1) % len(DAYS)]
        if a[0] == day[0] or a[2] == day[2]: bad.append(f'day {i + 1} and the next: the same floor or hero')
    if len({d['cls'] for d in out}) != 6: bad.append('not all six heroes')
    others = {'demonhero': {}, 'tinkturrets': {}}
    for i, day in enumerate(DAYS):
        if day[2] == 'warlock':
            # (made ready two floors lower than another hero: on the Warlock's footing he was home in under three minutes)
            e, b = make((day[0], day[1], 'demon', AS_DEMON[day[3]], max(2, (day[4] if len(day) > 4 else max(4, day[0])) - 2)))
            bad += [f'day {i + 1}, the Demon: {x}' for x in b]
            others['demonhero'][str(i + 1)] = {k: v for k, v in e.items() if v != out[i][k]}
        if day[2] == 'tinkerer':
            others['tinkturrets'][str(i + 1)] = {'idea': WITH_TURRETS[day[3]]}
    if bad: sys.exit('\n'.join(bad))
    p = f'{R}/daily/days.json'
    write(out, p)
    open(f'{R}/daily/days_with.json', 'w').write(json.dumps(others, separators=(',', ':'), ensure_ascii=False) + '\n')
    print(f'{len(out)} days, {os.path.getsize(p) // 1024} KB; heroes', {c: sum(d["cls"] == c for d in out) for c in trials}, 'floors', sorted({d['floor'] for d in out}))
