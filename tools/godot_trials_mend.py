"""THE LEVEL SELECT'S TEST HEROES MENDED (fix/trial-heroes, 14 Dec 2026; the launch audit's balance part, ten worst 10).
godot/assets/loot/trials.json was made by tools/godot_loot.ts from the first game's Game.forTrial, whose LEVEL_SELECT.level table
stopped at floor 16 (21): every floor past it took 21, though the game's own hero level for floors 17 to 20 is 22 to 25
(loot.gd XP_BY_LEVEL.targets). And the floor 2 to 4 test Ranger, Warlock and Tinkerer drew no cloth piece, so they had no Barrier
at all (the Barrier needs some on the gear: loot.gd derive), where the other three wear the floor's Linen Slippers.
This mends the file in place, the way forTrial makes a hero, and touches nothing else in it:
  1. Each floor's test hero at the game's own hero level for the floor (XP_BY_LEVEL.targets): his level, and the attribute points
     of the levels added given as forTrial gives them (TUNE.attrPerLevel 5 a level; of every three, two to his class's own
     attribute, the third to the other two in turn: game.ts readyFor). His gear is already of the floor's item level (forTrial's
     min(floor, level) is the floor from floor 2), his words the floor's: both unchanged.
  2. A test hero with no cloth piece (Linen, Silk, Velvet) on a floor where the other classes' wear one: his boots made the
     floor's Linen Slippers the others wear (the same piece the game rolled for them; a plain magic piece any class may wear).
python3 tools/godot_trials_mend.py   (idempotent: a hero already right is left as he is)"""
import json, re, copy

P = 'godot/assets/loot/trials.json'
TARGETS = [1, 2, 5, 6, 8, 10, 11, 11, 13, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25]
PRIMARY = {'warrior': 'str', 'brawler': 'str', 'ranger': 'dex', 'mage': 'int', 'warlock': 'int', 'tinkerer': 'int'}
ATTRS = ['str', 'dex', 'int']
CLOTH = re.compile(r'\b(Linen|Silk|Velvet)\b')


def raise_to(h, cls, level):
    lv = int(h['level'])
    if lv >= level:
        return False
    prim = PRIMARY[cls]
    others = [a for a in ATTRS if a != prim]
    # (the picks forTrial made for levels 2 to lv: k = 0 .. lv-2; the others' count so far)
    other = sum(1 for k in range(0, lv - 1) if k % 3 >= 2)
    for k in range(lv - 1, level - 1):
        if k % 3 < 2:
            a = prim
        else:
            a = others[other % len(others)]
            other += 1
        h['attrs'][a] = int(h['attrs'][a]) + 5
    h['level'] = level
    return True


def has_cloth(h):
    return any(it and CLOTH.search(str(it.get('base', ''))) for it in h['gear'].values())


d = json.load(open(P))
T = d['trials']
said = []
for cls, floors in T.items():
    for f, h in floors.items():
        n = int(f)
        if raise_to(h, cls, TARGETS[n - 1]):
            said.append('%s floor %d: level %d' % (cls, n, h['level']))
for cls, floors in T.items():
    for f, h in floors.items():
        if has_cloth(h):
            continue
        give = None
        for other, of in T.items():
            b = of[f]['gear'].get('boots')
            if other != cls and has_cloth(of[f]) and b and CLOTH.search(str(b.get('base', ''))):
                give = b
                break
        if give is not None:
            h['gear']['boots'] = copy.deepcopy(give)
            said.append('%s floor %s: boots %s' % (cls, f, give['name']))
json.dump(d, open(P, 'w'), separators=(',', ':'))
print('\n'.join(said) if said else 'nothing to mend')
