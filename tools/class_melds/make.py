# THE CLASS MELDS, made from tools/class_melds/design.py (the one source):
#   godot/assets/words/class_melds.json   the game's table (class_melds.gd): words, of, attr, page, color, stones, glyph, tune
#   godot/assets/words/class_melds.png    their stones, 24 x 24 each (two picture pixels to a game pixel), in one sheet
#   docs/mockups/class_melds/stones.png   the picture sheet of all of them for him, big enough to read on a phone
#   docs/mockups/class_melds/stones/<id>.png   each stone, 12 x 12
#   docs/design/class_melds.md            the design: the table of all of them, name, front, behind, on a monster
# Before drawing, it checks what his rules ask (as render6.py did for the High City's): no glyph the same as another, here or among
# every stone before (or one of them turned or mirrored), none an empty or plain box, every one with a glow, and no colour near the
# enemy's pink or gold (his Art Rulebook: Colour 3), each reading on the stone's face.
#   python3 tools/class_melds/make.py
import json, os, sys, colorsys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
exec(open(ROOT + '/tools/class_melds/design.py').read())
G = ROOT + '/godot/assets/'
CW = json.load(open(G + 'words/class_words.json'))
W = json.load(open(G + 'words/words.json'))['words']
W.update(CW['words'])
COLOR = json.load(open(G + 'loot/items.json'))['words']['color']
COLOR.update(CW['color'])

# --- the checks
def norm(g):
    return tuple(r.replace('o', 'X') for r in g)
def turns(g):
    g = [list(r) for r in norm(g)]
    out = []
    for _ in range(4):
        g = [list(r) for r in zip(*g[::-1])]
        out.append(tuple(''.join(r) for r in g))
        out.append(tuple(''.join(r[::-1]) for r in g))
    return set(out)
before = {}
for d in ['meld_runes', 'meld_runes2', 'meld_runes3', 'meld_runes4', 'meld_runes5', 'meld_runes6']:
    for k, v in json.load(open(ROOT + '/docs/mockups/%s/runes.json' % d)).items():
        before[k] = v['glyph']
for k, g in CW['glyph'].items():
    before[k] = g
old_cols = set(c.lower() for c in json.load(open(G + 'words/melds52.json'))['color'].values()) | set(c.lower() for c in COLOR.values())
bad, seen = [], {}
for k, v in R.items():
    g = v['glyph']
    for k2, g2 in list(before.items()) + list(seen.items()):
        if norm(g2) in turns(g):
            bad.append('%s is %s turned or mirrored' % (k, k2))
    seen[k] = g
    n = sum(r.count('X') + r.count('o') for r in g)
    if n < 7:
        bad.append('%s has only %d marks' % (k, n))
    if 'o' not in ''.join(g):
        bad.append('%s has no glow' % k)
    if all(g[0][i] != '.' and g[6][i] != '.' and g[i][0] != '.' and g[i][6] != '.' for i in range(7)) and all(g[y][x] == '.' for y in range(1, 6) for x in range(1, 6)):
        bad.append('%s is a plain box' % k)
    c = v['color'].lstrip('#'); r, gg, b = int(c[0:2], 16) / 255, int(c[2:4], 16) / 255, int(c[4:6], 16) / 255
    h, l, sat = colorsys.rgb_to_hls(r, gg, b)
    h *= 360
    if 300 <= h < 348 and sat > 0.3:
        bad.append("%s colour %s is a pink, the enemy's" % (k, v['color']))
    if 34 <= h < 52 and l > 0.62 and sat > 0.5 and not set(v['of']) & {'lightning', 'fire'}:
        bad.append("%s colour %s is near the enemy's gold" % (k, v['color']))
    if v['color'].lower() in old_cols:
        bad.append('%s colour %s is another word\'s already' % (k, v['color']))
def lum(hx):
    hx = hx.lstrip('#'); cc = [int(hx[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    f = lambda q: q / 12.92 if q <= 0.04045 else ((q + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(cc[0]) + 0.7152 * f(cc[1]) + 0.0722 * f(cc[2])
for k, v in R.items():
    a, b = lum(v['color']), lum('#655868')
    if (max(a, b) + 0.05) / (min(a, b) + 0.05) < 1.3:
        bad.append("%s colour %s is too near the stone's face" % (k, v['color']))
cols = {}
for k, v in R.items():
    cols.setdefault(v['color'].lower(), []).append(k)
for c, ks in cols.items():
    if len(ks) > 1:
        bad.append('the same colour %s for %s' % (c, ', '.join(ks)))
names = set(v['name'] for v in W.values())
for k, v in R.items():
    if v['name'] in names:
        bad.append('%s: the name %s is taken' % (k, v['name']))
# (the set: one meld of each of the two with each word that melds today, and the two together)
MELDS = set()
for f in ('words/melds52.json',):
    for v in json.load(open(G + f))['of'].values():
        MELDS.update(v)
for v in json.load(open(G + 'words/words.json'))['melds']['of'].values():
    MELDS.update(v)
for w in ('smoking', 'charging'):
    have = sorted(v['of'][1] for v in R.values() if v['of'][0] == w and v['of'][1] != 'charging')
    if have != sorted(MELDS):
        bad.append('%s melds with %s, but the words that meld are %s' % (w, have, sorted(MELDS)))
if bad:
    print('\n'.join(bad))
    sys.exit(1)

# --- the stones, by the approved renderer
os.chdir(ROOT + '/docs/mockups/meld_runes')
src = open('render.py').read().split("if __name__=='__main__':")[0]
env = {}
exec(src, env)
env['colors'].update(CW['color'])
env['R'].update(R)
from PIL import Image, ImageDraw, ImageFont
OUT = ROOT + '/docs/mockups/class_melds/'
os.makedirs(OUT + 'stones', exist_ok=True)
for k in R:
    env['stone'](k).save(OUT + 'stones/%s.png' % k)
ids = list(R)
PITCH, COLS = 25, 16
rows = (len(ids) + COLS - 1) // COLS
sheet = Image.new('RGBA', (COLS * PITCH, rows * PITCH), (0, 0, 0, 0))
stones_at = {}
for i, k in enumerate(ids):
    im = env['stone'](k).resize((24, 24), Image.NEAREST)
    x, y = (i % COLS) * PITCH, (i // COLS) * PITCH
    sheet.paste(im, (x, y), im)
    stones_at[k] = [x, y]
sheet.save(G + 'words/class_melds.png')

# --- the picture sheet for him: three to a row so each reads on a phone, its name, its two words, what it shows
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30)
small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
head = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 40)
sc, cw, ch, cols = 16, 400, 12 * 16 + 96, 3
groups = [('SMOKING (the Tinkerer\'s)', [k for k in ids if R[k]['of'][0] == 'smoking' and R[k]['of'][1] != 'charging']),
          ('CHARGING (the Brawler\'s)', [k for k in ids if R[k]['of'][0] == 'charging']),
          ('SMOKING AND CHARGING', [k for k in ids if R[k]['of'] == ['smoking', 'charging']])]
H = 0
for _, g in groups:
    H += 70 + ((len(g) + cols - 1) // cols) * ch
out = Image.new('RGBA', (cols * cw + 20, H + 20), (14, 12, 36, 255))
dr = ImageDraw.Draw(out)
y0 = 10
for title, g in groups:
    dr.text((14, y0 + 10), title, font=head, fill=(159, 246, 255))
    y0 += 70
    for i, k in enumerate(g):
        x = 10 + (i % cols) * cw; y = y0 + (i // cols) * ch
        s = env['stone'](k).resize((12 * sc, 12 * sc), Image.NEAREST); out.paste(s, (x + (cw - 12 * sc) // 2, y), s)
        nm = R[k]['name']
        tw = dr.textlength(nm, font=font)
        dr.text((x + (cw - tw) / 2, y + 12 * sc + 6), nm, font=font, fill=(236, 238, 252))
        sub = '%s + %s' % tuple(W[w]['name'] for w in R[k]['of'])
        tw = dr.textlength(sub, font=small)
        dr.text((x + (cw - tw) / 2, y + 12 * sc + 44), sub, font=small, fill=(160, 166, 206))
    y0 += ((len(g) + cols - 1) // cols) * ch
out.save(OUT + 'stones.png')

# --- the game's table
GEAR = {'smoking': ('Cooldown Recovery or Dexterity', 'Cooldown Recovery or Dexterity'), 'charging': ('Attack Speed or Strength', 'Movement Speed or Strength'),
        'twin': ('Critical Chance or Dexterity', 'Critical Damage or Dexterity'), 'leech': ('Life on Hit or Life on Kill', 'Max Life or Life Regen'),
        'volatile': ('Area of Effect or Intelligence', 'Cooldown Recovery or Intelligence'), 'precise': ('Critical Chance or Dexterity', 'Critical Damage or Dexterity'),
        'frenzied': ('Attack Speed or Strength', 'Movement Speed or Strength'), 'guarding': ('Barrier or Strength', 'Barrier or Strength'),
        'lasting': ('Damage or Intelligence', 'Life Regen or Intelligence'), 'fleeting': ('Cooldown Recovery or Dexterity', 'Cooldown Recovery or Dexterity'),
        'vast': ('Area of Effect or Strength', 'Armour or Strength'), 'power': ('Physical Damage, Added Damage or Strength', 'Armour or Strength'),
        'poison': ('Poison Damage or Poison Resistance', 'Poison Resistance'), 'frost': ('Frost Damage or Frost Resistance', 'Frost Resistance'),
        'fire': ('Fire Damage or Fire Resistance', 'Fire Resistance'), 'lightning': ('Lightning Damage or Lightning Resistance', 'Lightning Resistance'),
        'swift': ('Attack Speed or Dexterity', 'Dodge or Dexterity'), 'heavy': ('Chance to Stun or Strength', 'Armour or Strength'),
        'pulling': ('Pickup Reach', 'Pickup Reach'), 'splitting': ('Damage or Dexterity', 'Dexterity'), 'hexing': ('Damage or Intelligence', 'Intelligence'),
        'stilling': ('Cooldown Recovery or Intelligence', 'Cooldown Recovery or Intelligence'), 'binding': ('Damage or Strength', 'Armour or Strength'),
        'reaping': ('Life on Kill or Intelligence', 'Cooldown Recovery or Intelligence'), 'piercing': ('Critical Damage or Dexterity', 'Critical Damage or Dexterity'),
        'bleeding': ('Physical Damage or Strength', 'Life Regen or Strength'), 'culling': ('Damage or Strength', 'Max Life or Strength'),
        'surging': ('Area of Effect or Intelligence', 'Cooldown Recovery or Intelligence')}
words, of, attr, page, color, glyph, tune = {}, {}, {}, {}, {}, {}, {}
for k, v in R.items():
    a, b = v['of']
    el = None
    for w in (a, b):
        if W[w].get('element'):
            el = W[w]['element']
    words[k] = {'id': k, 'kind': 'meld', 'name': v['name'], 'front': v['name'], 'behind': v['behind'], 'attr': W[a]['attr'], 'element': el,
                'about': '%s and %s, melded. %s' % (W[a]['name'], W[b]['name'], v['idea']), 'frontText': v['front'], 'behindText': v['behindText'],
                'monsterText': v['monster'], 'classMeld': True, 'of': [a, b]}
    of[k] = [a, b]
    attr[k] = W[a]['attr']
    ga, gb = GEAR[a], GEAR[b]
    if ga[0] == gb[0]:
        gb = (gb[1], gb[0])
    page[k] = {'gear': ['Weapon, gloves, ring, amulet: %s, with %s.' % (ga[0], gb[0]), 'Off hand, helm, chest, belt, boots: %s, with %s.' % (ga[1], gb[1])],
               'note': 'One property of each, each a quarter weaker than alone. Two of a kind never pair. Made only by an owner of its hero.'}
    color[k] = v['color']
    glyph[k] = v['glyph']
    tune[k] = v['tune']
OWNER = {'smoking': 'tinkerer', 'charging': 'brawler'}
table = {'_note': 'THE CLASS MELDS (class_melds.gd, docs/design/class_melds.md), made by tools/class_melds/make.py from tools/class_melds/design.py. Read only with class_words.gd on and class_melds.gd CLASS_MELDS on.',
         'order': ids, 'words': words, 'of': of, 'attr': attr, 'page': page, 'color': color, 'stones': stones_at, 'glyph': glyph, 'tune': tune,
         'owner': OWNER}
json.dump(table, open(G + 'words/class_melds.json', 'w'), indent=1)

# --- the design doc
L = ['# The class melds: Smoking and Charging melded', '',
     'Build lane, branch `build/class-melds`. Made from `tools/class_melds/design.py` by `tools/class_melds/make.py` (this table, the game\'s',
     'table `godot/assets/words/class_melds.json`, the stones). Code: `godot/scripts/class_melds.gd` (who may make them, the tables),',
     '`godot/scripts/class_melds_rules.gd` (each one\'s twist at work), `godot/scripts/fx_class_melds.gd` (their looks), the check',
     '`godot/scripts/check_class_melds.gd`. All behind `class_melds.gd CLASS_MELDS` (off) and `--classmelds=0/1`.', '',
     '## His words', '',
     '- 12 Dec 2026: “Gonna have to make melds for the new words”, then “Well made, good looking, proper melds”.',
     '- Asked who may get them, his pick: “Owners only (Recommended)”, as offered: "Only a player who bought the Tinkerer or Brawler can make',
     '  them at the bench; they never drop for anyone else."', '',
     '## The set', '',
     'Smoking (the Tinkerer\'s) and Charging (the Brawler\'s) each meld with every word that melds today: the 26 of them (Binding, Bleeding,',
     'Culling, Flame, Fleeting, Frenzied, Frost, Guarding, Heavy, Hexing, Lasting, Leech, Lightning, Piercing, Poison, Power, Precise, Pulling,',
     'Reaping, Splitting, Stilling, Surging, Swift, Twin, Vast, Volatile; Plundering, Greed, Mirroring and the door words never meld), and with',
     'each other: 26 + 26 + 1 = **%d melds** (the card said about 51; the real list of words that meld is 26, so 53).' % len(R), '',
     'Each does the work of both its words, as every meld does (`words.gd resolve`), and a twist of its own, below. Smoking in front:',
     'what it hits is Smoked (it misses 40% of its blows, and loses you beyond 2 tiles); behind: a Smoke Cloud where the attack lands',
     '(standing in it, enemies outside cannot target you). Charging in front: the attack lunges you up to 3 tiles at the enemy first (25%',
     'harder after 2 tiles); behind: of the Unstoppable (2 s: no knockback, slow, root or freeze, 20% less damage).', '',
     '## Who may make them', '',
     '- **At the bench only, and only an owner**: a Smoking meld only by a player who owns the Tinkerer; a Charging meld only by an owner',
     '  of the Brawler; Ambuscade (Smoking and Charging) only by an owner of both. Anyone else is told so at the bench, and the bench does',
     '  not offer them.',
     '- **Never anywhere else**: no meld drops as loot, sits in a shop or a chest, or comes from any random word roll, for anyone. The',
     '  check rolls the loot thousands of times to be sure.',
     '- **On a monster**: as every meld, only by being laid on an altar by a player who holds it: its monsters then do what each of its',
     '  two words does there (Smoking\'s blinding blows, Charging\'s lunge) and its own twist (the table\'s last column).',
     '- **On gear**: one property of each of its two words, each a quarter weaker than alone (Smoking\'s as Fleeting\'s, Charging\'s as',
     '  Frenzied\'s), as every meld.', '',
     '## Balance', '',
     'Smoking already lets a Tinkerer keep a cloud up. None of these makes a Smoke Cloud last longer, come more often or reach further:',
     'Haze (with Lasting) takes Lasting\'s lengthening off the cloud and puts it on the enemies who leave it; Wisp (with Fleeting) keeps',
     'Fleeting\'s shortening. What a cloud does is given to those near it, never more cloud. No twist hides him from a boss.', '']
for title, g in groups:
    L += ['## %s' % {'SMOKING (the Tinkerer\'s)': 'Smoking (the Tinkerer\'s word)', 'CHARGING (the Brawler\'s)': 'Charging (the Brawler\'s word)'}.get(title, 'Smoking and Charging'), '', '| Meld | Of | Front | Behind | On a monster |', '|---|---|---|---|---|']
    for k in g:
        v = R[k]
        L.append('| **%s** (%s, `%s`) | %s | %s | %s | %s |' % (v['name'], v['idea'].rstrip('.'), k, ' + '.join(W[w]['name'] for w in v['of']), v['front'], v['behindText'], v['monster']))
    L.append('')
L += ['## The stones', '',
      'Each its own glyph, painted on the game\'s rune stone by the approved renderer (`docs/mockups/meld_runes/render.py`), its two',
      'words\' colours at its foot; none the same as any of the stones before (turned or mirrored), and no colour in the enemy\'s pink or',
      'gold. All of them on one sheet: `docs/mockups/class_melds/stones.png`; each alone in `docs/mockups/class_melds/stones/`.', '']
L += ['## The looks', '',
      'His word on the first films, 13 Dec 2026: “Pretty underwhelming I gotta say”, “The effects are too small, make them bigger”; asked',
      'whether he meant what they do or how they look: “How they look”. So the numbers and rules stayed, and the looks',
      '(`fx_class_melds.gd`) were redrawn bold, at each one\'s true size on the floor, to read at the game\'s camera on a phone:',
      '- **Smoke**: his clouds of these billow as thick rolling smoke filling their whole area, each meld\'s colour banded inside the',
      '  cyan edge; Rimefog\'s frosted, Chokedamp\'s green, Cinderhaze\'s full of embers, Thunderhead\'s flickering with lightning.',
      '- **Fire**: real tongues of flame, red to white, flickering and rising (Cinderhaze catching, Comet\'s burning).',
      '- **Lightning**: thick forked bolts, a white core in a yellow glow, a flash where they strike (Thunderhead, Thunderstride).',
      '- **Frost**: ice shards growing out of the floor round what is held, then shattering outward (Rimefog, Floe).',
      '- **Venom**: bubbling green clouds and drops (Chokedamp, Adder).',
      '- **Bursts**: a flash filling the area, a thick shockwave band out to its edge, spikes and debris (Cannonball, Breaker,',
      '  Flashpowder, Trample, Blitz); a pull drawn inward (Haul, Downdraft); a clock face for time stalled (Inexorable, Dusk).',
      '- **Lunges and leaps**: a broad speed ribbon, afterimages, dust where he set off, an impact burst where he lands (every',
      '  Charging meld; Pincer\'s second leap, Outrider\'s riders, Mirage\'s shape of smoke, Ridedown\'s spirits, Blitz\'s spring back).',
      '- **The Unstoppable of these**: a tall shell of six cyan plates round him, a bright band of each meld\'s colour at his feet, and',
      '  each one\'s aura (Comet\'s ring of flames, Adder\'s venom, Inexorable\'s clock, Outrider\'s six shards, Thunderstride\'s crackle).',
      '- **No symbol over anyone**: his word on those films, “Why is there a big dumb symbol over the top of them all?”; the rune that',
      '  flashed over each moment is gone. Each meld\'s own look is its moment; a moment on one is a burst of spikes in its colour.',
      '- **A monster\'s twist on him**: the same, in the enemy\'s pink burning to gold: its warning ring closing, its bolt, its blast, its',
      '  lines of fire and venom on the floor, its ring of smoke round him.', '',
      'Then his word, through the dispatcher: “Follow the art ruleset”. So the looks keep his Art Rulebook (docs/art/RULEBOOK.md), rule by rule:',
      '- **Animations 1 and 2 (as far as it will go; the Wave the measure)**: every moment fills its true area on the floor, a notch too',
      '  big rather than too small: shockwaves out to the edge, flames 16 to 30 game pixels tall, bolts from the sky, shards flung out.',
      '- **Animations 4 (the hero and every warning in sight)**: the Unstoppable shell\'s near plates are only bright edges over him, its',
      '  glass and far plates drawn under him; smoke and auras thin to a breath over the hero and every monster near him; no flash lasts more than a blink.',
      '- **Animations 5 (power you can see)**: crackling bolts, sparks running up the shell, embers, flying debris.',
      '- **Animations 7 (every word its look; stacked words add up)**: a meld does the work of both its words, so both words\' own looks',
      '  play as the game draws them (Heavy\'s Stagger, Hexing\'s circle, Frost\'s chill, Smoking\'s smoke, Charging\'s streak and shell); its',
      '  twist adds its own look on top, in the meld\'s colour.',
      '- **Animations 8 and Pixels 1 (pixel art, crisp, 2:1)**: every corner on the game-pixel grid, every fill laid in rows of whole game',
      '  pixels, no blur, no smoothing, no soft gradient; Pixels 4: shockwaves, spikes, plates and shards lit from the upper left.',
      '- **Pillar 4 and Colour 3**: cyan only on his side; a monster\'s twist only in pink burning to gold; fire honest orange.',
      '- **Colour 4 (words keep their colours)**: each meld its own colour (checked unique by make.py), its two words\' at its stone\'s foot.',
      '- **Words in the world 5**: each meld\'s moment, bright in its colour with a cyan flash, is the clearest thing on screen then.',
      '- **How art is made 9 (no plain balls, boxes or rings)**: shockwaves are jagged, broken bands; flashes are starbursts; smoke is',
      '  lumpy billows lit from above; frost is ice shards.',
      '- **How art is made 6 and 10**: looked at as a phone shows it, at the game\'s own size beside the Brawler and the Tinkerer.',
      '- **Movement 7 and the Animations\' intro**: a lunge of 2 tiles or more lands with the game\'s own hold (a tenth of a second) and',
      '  kicks the screen; blasts hold and kick harder; bolts, flames, frost and leaps kick it.', '']
L += ['## The switch', '',
      '`class_melds.gd`: `static var CLASS_MELDS := false`, and `--classmelds=1` (or `0`) for a run; it needs the class words on too',
      '(`class_words.gd`). **OFF** until his yes to the films. Off, nothing of this is read: Smoking and Charging do not meld',
      '(`words.gd NO_MELD`), none of the 53 is known, no rule of theirs runs, every roll is as before.', '',
      '## Where it is in the code', '',
      '- `class_melds.gd`: the switch, the owner rule (`may`, `makes`, `problem`, `lays`), the tables into the game\'s (words, HUD, loot), the stones.',
      '- `words.gd`: `meld_of` and `meld_problem` ask it first for Smoking and Charging; `resolve` adds each one\'s line; `data` adds the 53.',
      '- `inventory.gd _ws_problem`: the wordsmith\'s hollows take Smoking and Charging for an owner only. `loot.gd`: stones, colours, his pouch, gear.',
      '- `class_melds_rules.gd`: each one\'s twist, reached from `class_words.gd`\'s own moments (made there with the switch on: `cm`) and from',
      '  `hero.gd` (a hit\'s harder blow and sure critical, a blow on him, his dodge), `last_words.gd` (a kill, the Shockwave, the dodge\'s Surge),',
      '  `city_words.gd` (a copy\'s hit) and `monster.gd` (a death, a rising). On a monster: `class_words.gd monster_lunge` and `hero.gd _hurt_by`.',
      '- `fx_class_melds.gd`: their looks. `check_class_melds.gd`: the check. `film_class_melds.gd` and `tools/godot_class_melds_films.sh`: the films.', '',
      '## Checked (12 Dec 2026)', '',
      '- `--only=classmelds --paid=1 --shop=fake --classwords=1 --classmelds=1`: **170 checks, all OK**: the set (53, each a meld of its two,',
      '  its stone, colour, line); at the bench each made by an owner and refused for anyone else (nobody, the Tinkerer\'s owner, the',
      '  Brawler\'s, both); the hollows; never drops (24,000 words rolled on floors 1 to 20, dropped and carried, and every shelf, for an',
      '  owner of all three: none of the 53); each of the 53 in front, behind and on a monster, at work as designed (159 lines).',
      '- `--classmelds=0`: 3 checks, all OK (none known, Smoking and Charging do not meld, no rules of theirs).',
      '- With the switch on and off: `classwords` 38 of 38; `firstmeld` 89 checks, 0 wrong; `runebag` 23 ok, 0 wrong. No script errors.',
      '- In the check only (not in play): four lines of Godot\'s "Lambda capture was freed", from the check freeing monsters the game\'s own',
      '  death and bind code still had a call waiting on.', '',
      '## Films (docs/mockups/class_melds/)', '',
      'Ten films with the game\'s own sound, filmed closer (the camera drawn in half again), each 28 to 37 s, a caption at the top naming each meld, its two words, and what it does in',
      'front and behind (the side being shown marked): `smoking_1.mp4` to `smoking_5.mp4` (the Tinkerer; Ambuscade last, his throw',
      'lunging him in), `charging_1.mp4` to `charging_5.mp4` (the Brawler). Made with `tools/godot_class_melds_films.sh <work dir>`.', '']
open(ROOT + '/docs/design/class_melds.md', 'w').write('\n'.join(L) + '\n')
print(len(R), 'melds; sheet', sheet.size, '; picture', out.size)
