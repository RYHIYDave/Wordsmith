# HOW HER NEW MOVES ARE BAKED: the page for who builds her in, out of the files themselves.   python3 tools/mage_moves_table.py > docs/audit/2026-12-24/heroes6/mage/BAKED.md
import glob, json, os
D = 'godot/assets/heroes/'; J = json.load(open(D + 'mage_moves.json')); L = J['lists']; SIDES = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side']
from PIL import Image
def size(g):
    j = json.load(open(f'{D}{g}_moves.json')); area = lambda f: (lambda s: s[0] * s[1])(Image.open(D + f).size); held = sum(area(f) for f in j['sheets']); packs = {}
    for p in j['packs']: k = p['name'].split(':')[0]; packs.setdefault(k, []).append(area(p['sheet']))
    return held, packs, sum(os.path.getsize(D + f) for f in j['sheets'] + [p['sheet'] for p in j['packs']]), os.path.getsize(f'{D}{g}_moves.json')
mb = lambda n: f'{n / 1048576:.2f}'
print('''# The Mage's new moves as baked

Made by `tools/mage_moves_bake.sh`; this page by `tools/mage_moves_table.py`. Read by the game's own `baked_hero.gd` (with `named`, as on feat/swipe-hold-all): `BakedHero.new("res://assets/heroes", "mage_moves", "dungeon")`, or `"town"` (there only `roll`). Eight true sides, in `BakedHero.SIDES`' order. Her stand, run and town are where they are (`heroes_anew/mage*.json`): nothing of them is here, so these belong with `--mageanew=1`.

## Her lists

Pictures count from 0.

| list (`names`) | no. | pictures | a second | seconds | the blow: picture (s) | the next may begin at | kept | what |
|---|---|---|---|---|---|---|---|---|''')
WHAT = {'tap1': 'swept from low', 'tap2': 'thrust; begins as tap1 is at its "next"', 'tap3': 'over her head and down; begins as tap2 is at its "next"', 'hold': 'the orb leaves her hand at the blow; up to there it is in her pictures, from there on it is the game\'s, from the palm (below)',
 'roll': 'over in 9 pictures, 3 tiles; 3 to come up; hat crooked at the end. In town out of her town stance and into it', 'big_in': 'the beam may leave the stone at picture 7', 'big_on': 'the whole 3 seconds, played ONCE by how long it has poured; if it pours longer, pictures 30 to 44 round and round',
 'big_walk': 'round; by how far she has gone, backwards when she backs away', 'big_end': 'she falls forward after it, catches herself, stands', 'struck_f': 'from in front', 'struck_b': 'from behind', 'fall': 'her staff goes out by picture 6; the last picture stays', 'hat': 'if she stands still after a roll: she sets it straight. Leave it out and it is straight at once'}
packof = {}
for p in J['packs']:
    for i in range(0, len(p['at']), 5):
        if p['at'][i] == 0: packof[p['at'][i + 2]] = p['name'].split(':')[0]
for n, l in L.items():
    hit = f"{l['hit'] * l['fps']:.0f} ({l['hit']:.3f})" if 'hit' in l else ''; nx = f"{l['next']}" if 'next' in l else ''
    print(f"| {n} | {l['at']} | {l['n']} | {l['fps']} | {l['n'] / l['fps']:.2f} | {hit} | {nx} | {'pack ' + packof[l['at']] if l['at'] in packof else 'held'} | {WHAT[n]} |")
print('''
In each tap the last pictures (after "the next may begin at") bring her back into her guard: shown while she stands, cut off by a step, a move or the next tap. After a pause it is tap1 again. Her feet and hips go as far forward as the pictures show; the rules carry her nowhere for it. Only the roll is carried by the game: the pictures stay on the spot.

## Her staff's stone, and her palm

In the file, for the taps, hold and the beam: `lists.<name>.tip[side][picture]` = [x, y, before] (game dots from the point under her feet, x right, y down; `before` 1: the stone is nearer to us than she is, so its flash goes over her), and for `hold` also `palm`, her left hand with the orb. In the picture of the blow:
''')
print('| list | picture | ' + ' | '.join(SIDES) + ' |\n|---|---|' + '---|' * 8)
f = lambda v: f'{v[0]:g}, {v[1]:g}'
for n, i in (('tap1', 5), ('tap2', 5), ('tap3', 5), ('hold', 8), ('big_on', 0), ('big_on', 44), ('big_walk', 0)): print(f"| {n}{', palm' if n == 'hold' else ''} | {i} | " + ' | '.join(f(L[n]['palm' if n == 'hold' else 'tip'][s][i]) for s in range(8)) + ' |')
print('\n### Where the beam starts\n\nThe stone in EVERY picture of `big_on` and `big_walk`, x, y as above (the same numbers are in the file).\n')
for n in ('big_on', 'big_walk'):
    print(f'\n| {n} | ' + ' | '.join(SIDES) + ' |\n|---|' + '---|' * 8)
    for i in range(L[n]['n']): print(f'| {i} | ' + ' | '.join(f(L[n]['tip'][s][i]) for s in range(8)) + ' |')
print('''
`paths` in `mage_moves.json`: the way of hand, stone and neck through each tap's blow, eight times a picture, in the form `tools/swing_paths.ts` (art/attacks-anew-2) writes; tap2 is a thrust. The torn streak of light behind the stone IS in the tap pictures, as it is in today's Wave: if the attack kit lays a sheet there, look whether it is then too much.

## Her other six staffs: two pictures, one over the other

`mage_moves.json` is she with her own staff, whole. For each other staff take `mage-bare_moves` (nothing in her hands) and lay `mage-<staff>_moves` over it: the same place, side, list and picture, at the same foot. That is all: what of the staff is behind her is not in it. Her braids and pool of light are told in the bare picture's `part`, the staff's own lights in the staff's; `charge` (where the stone burns, how hot) is only in `mage_moves`: take it from the same picture there. It is what the Cannoneer's kegs do. WHY: seven whole copies would be about 20 MB on disk.

## Size

One byte a dot once `tools/pack_pictures.py` has packed them, as every hero's (each file has one list of at most 255 colours for all its sheets).

| file | held, MB | a pack, MB (one to a side) | everything, MB | on disk: pictures + lists, MB |
|---|---|---|---|---|''')
tot = 0; S = {}
for g in ('mage', 'mage-bare', 'mage-crook', 'mage-ebb', 'mage-icicle', 'mage-resonance', 'mage-rod', 'mage-walkingstick'):
    held, packs, disk, js = S[g] = size(g); tot += disk + js; print(f"| {g}_moves | {mb(held)} | " + ', '.join(f'{k} {mb(max(v))}' for k, v in packs.items()) + f" | {mb(held + sum(map(sum, packs.values())))} | {mb(disk)} + {mb(js)} |")
def most(gs): return sum(S[g][0] + sum(sum(v) for k, v in S[g][1].items() if k in ('hold', 'big', 'hat')) for g in gs)
worst = max((g for g in S if g not in ('mage', 'mage-bare')), key=lambda g: most([g]))
print(f"\nOn disk in all {mb(tot)} MB (9 allowed). Held in a dungeon at the very most, with the orb, the beam and the hat from all eight sides within six seconds: {mb(most(['mage']))} MB with her own staff, {mb(most(['mage-bare', worst]))} MB with the largest other one ({worst}) (12 allowed); an ordinary fight is what is held and two or three packs.")
print('''
## What is left for the game's scripts (I touch none)

- The Beam: `"group": "mage_moves"` in `big/mage.gd`'s MOVE and no `"pics"` finds big_in, big_on, big_walk, big_end by name; add `"pics": {"big_on": {"fps": 15}}`. Two things more: big_on is to be played once and not round (see above), and with another staff the group is two files.
- `roll.gd` asks her OWN pictures for `roll`: these lie in this file, so it has to be asked here.
- tap1, tap2, tap3 in turn as the Warrior's three cuts are (`warrior_moves.gd` `strike`); hold, struck_f, struck_b, fall, hat in the places of today's.''')
