# WHAT EVERY WORD AND EVERY MELD IS MADE OF, AND WHAT IT DOES WITH IT, worked out from the game's own lists (godot/assets/words/*.json): docs/audit/2026-12-23/attacks/MATERIALS.md.
#   python3 tools/materials_table.py          writes it
#   python3 tools/materials_table.py --sum    only counts
import collections, json, os, re, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
load = lambda f: json.load(open(f'{R}/godot/assets/words/{f}.json'))
W, M, C, CW = load('words'), load('melds52'), load('class_melds'), load('class_words')
WORDS = W['ids'] + list(CW['words'])
TEXT = {**W['words'], **CW['words'], **M['words'], **C['words']}
PAIR = {**{k: v for k, v in W['melds']['of'].items()}, **{k: M['of'][k] for k in M['melds'] if k in M['of']}, **C['of']}

# THE WORDS: the material it brings (None: it brings none, only a way), and the way.
BRINGS = {
    'fire': ('fire', None), 'frost': ('ice', None), 'lightning': ('lightning', None), 'poison': ('venom', None),
    'power': ('stone', 'broader'), 'heavy': ('stone', 'held'), 'vast': (None, 'broader'), 'volatile': (None, 'goes off'),
    'leech': ('blood', 'drawn in'), 'bleeding': ('blood', 'held'), 'reaping': ('shadow', 'drawn in'), 'culling': ('shadow', 'narrower'), 'hexing': ('shadow', 'held'),
    'precise': ('steel', 'narrower'), 'piercing': ('steel', 'longer'),
    'swift': ('wind', 'quicker'), 'charging': ('wind', 'longer'), 'frenzied': ('wind', 'quicker'), 'surging': ('wind', 'thrown out'),
    'smoking': ('smoke', 'held'), 'guarding': ('light', 'held'),
    'mirroring': ('glass', 'twice'), 'twin': ('glass', 'twice'), 'stilling': ('glass', 'held'),
    'lasting': (None, 'hangs longer'), 'fleeting': (None, 'quicker'), 'pulling': (None, 'drawn in'), 'splitting': (None, 'split'), 'binding': (None, 'held'),
    'plundering': (None, None), 'finisher': (None, 'twice'),
}
# THE WAYS, and what in a meld's own words says that it is this one (asked of what the meld does that neither of its words does by itself, then of all of it in front).
WAYS = [
    ('chained on', r'\blink|\bchain|\barcs?\b|\bjump|spreads?\b|pass(es)? on|passes? (it|to|the)|next enem|nearest (other )?enem|to (the )?nearest|leaps? (on|to)|to another|\bbolts?\b'),
    ('goes off', r'explo|detonat|erupt|\bbursts?\b|shatter|blast|goes off|bomb'),
    ('split', r'\bsplit|copies|\bcopy|\bshards?\b|fork|fragments'),
    ('twice', r'\btwice\b(?! as| that)|\bagain\b|\brepeat|second (hit|blow|strike)|reflection|\becho|lands again|both hits'),
    ('drawn in', r'\bpull|\bdrag|\bdrawn?\b|vortex|toward|\bheals?\b|gather'),
    ('longer', r'pierc|behind the target|\blance\b|along the|\bpath\b|\bline\b|\blunge|\btrail|\bbeyond|past the'),
    ('thrown out', r'shockwave|\bwave\b|every direction|\bflies|\bfly\b|\bthrow|knock|push|\bshove|around you|\bring\b'),
    ('held', r'\bcannot|\bhold|\bheld|\bfreez|\bfroz|\bbound\b|\bbind|\bstun|stagger|\bpinn|\bstill\b|root|barrier|ward circle|slow'),
    ('narrower', r'critical|below \d|reduced aoe|\bmark(ed)?\b|\bkills? enemies'),
    ('quicker', r'action speed|movement speed|attack speed|\bfaster|\bshorter|at once|instantly|speed burst|haste'),
    ('hangs longer', r'\blonger|\blasts?\b|never fades|stays'),
    ('broader', r'\baoe\b|nearby|larger|wider|bigger|grows|within \d'),
]
# WHAT TWO MATERIALS MAKE WHERE THEY MEET (not one laid over the other).
MEET = {
    'fire+ice': 'steam and wet stone: the splinters crack, white steam rolls off them, the floor is left dark and shining',
    'fire+lightning': 'the fork burns on: its line stays as a thread of flame and sparks run along it',
    'fire+venom': 'a green flame that creeps low along the floor, and bubbles',
    'fire+stone': 'molten rock: black slabs, their joints aglow',
    'blood+fire': 'blood that boils off: it leaves the blade red and is a dark crust before it falls',
    'fire+shadow': 'a black flame with a burning rim: it gives light only at its edge',
    'fire+steel': 'white hot metal: a thin edge that throws sparks and goes through red to grey',
    'fire+wind': 'fire driven flat: long, torn tongues lying along the way of the blow',
    'fire+smoke': 'embers inside rolling black: the smoke is lit from within, and closes over it',
    'fire+glass': 'flame behind a pane: the second blow is the same flame turned about, in one hard piece',
    'fire+light': 'a clean, still flame round him: a hearth, no rents in it',
    'ice+lightning': 'a shard that rings and leaps on: the spark runs inside the ice, jumps from splinter to splinter',
    'ice+venom': 'sick ice: green in its heart, it weeps from its points and what drips eats the floor',
    'ice+stone': 'the floor lifted by ice: slabs on edge with frost in their cracks',
    'blood+ice': 'red ice: the drops freeze as they fly and lie as beads',
    'ice+shadow': 'black ice: no light in it but one pale edge; frost creeps out of a shadow',
    'ice+steel': 'one long needle, clear as glass, that goes in and stays',
    'ice+wind': 'a flurry: small splinters all lying one way, driven past',
    'ice+smoke': 'freezing fog: low, heavy, it leaves rime where it has lain',
    'glass+ice': 'the same splinter twice, one clear, one mirrored; both break at once',
    'ice+light': 'a wall of clear ice round him that the light stands in',
    'lightning+venom': 'the fork goes from drop to drop; each it touches spits',
    'lightning+stone': 'the bolt goes into the ground: a black star burnt into cracked slabs',
    'blood+lightning': 'a red fork, thin as a vein, that beats once and is gone',
    'lightning+shadow': 'a dark bolt with a lit rim: it is seen by what it leaves out',
    'lightning+steel': 'a needle and a spark along it, from hilt to point and off the end',
    'lightning+wind': 'a storm\'s gust: the fork lies flat along the blow, bits flung after it',
    'lightning+smoke': 'a thunderhead: the smoke is dark, the bolt lights it from inside, twice',
    'glass+lightning': 'the fork breaks at a pane and goes on from it another way',
    'light+lightning': 'a ring of short sparks standing round him, each to the next',
    'stone+venom': 'the cracks fill with it: slabs that sink in green, bubbling at their joints',
    'blood+venom': 'black blood: it falls in threads, thick, and the drops eat where they lie',
    'shadow+venom': 'rot: dark, spreading from the edges in, threads that hang from nothing',
    'steel+venom': 'a wet needle: one bright line, drops running off its point',
    'venom+wind': 'a spray: drops drawn out into dashes along the blow',
    'smoke+venom': 'a heavy yellow-green cloud with threads falling out of it',
    'glass+venom': 'drops that hang still, each with its double beside it',
    'light+venom': 'thorns with a wet point standing round him',
    'blood+stone': 'red in the cracks: the slab is flung and what is under it runs',
    'shadow+stone': 'slabs that go down, not up: the floor gives way into black',
    'steel+stone': 'one slab cut clean through, its cut faces bright',
    'stone+wind': 'grit and small stones all driven one way, a long scrape in the floor',
    'smoke+stone': 'dust: a low rolling wave of it with stones tumbling in its front',
    'glass+stone': 'the slab stands still in the air, turned, before it comes down a second time',
    'light+stone': 'slabs that rise and stand round him as a wall',
    'blood+shadow': 'blood that runs the wrong way: into the shadow, and is gone',
    'blood+steel': 'one thin cut and after it one clean spray along the blade',
    'blood+wind': 'a long fine spray, drawn out by the blow',
    'blood+smoke': 'a red mist that sinks',
    'blood+glass': 'each drop has its double: two sprays, the second the first turned about',
    'blood+light': 'drops that come back to him and close into a ring',
    'shadow+steel': 'a black needle with a bright edge: it is there only where it cuts',
    'shadow+wind': 'long black rags torn off along the blow',
    'shadow+smoke': 'smoke that does not rise: it lies down and has eyes of nothing in it',
    'glass+shadow': 'his shadow strikes with him, a blow behind',
    'light+shadow': 'a ring of light with the dark pressed against it from outside',
    'steel+wind': 'a cut of air: one hard, very thin line, and the dust parting a moment after',
    'smoke+steel': 'the blade is only seen where it has cut the smoke open',
    'glass+steel': 'one line, and the same line beside it',
    'light+steel': 'a fence of bright points round him',
    'smoke+wind': 'the smoke torn open along the blow and closing after it',
    'glass+wind': 'the gust stands still, a moment: dust hung in lines, then it goes',
    'light+wind': 'a gust that turns round him and keeps off',
    'glass+smoke': 'the smoke keeps his shape after he has gone',
    'light+smoke': 'a clear ring in the smoke, where he stands',
    'glass+light': 'panes standing round him, each showing him',
}
OWN = 'the blade'                       # (a meld of two words that bring no material: the blade's own cyan light)
SAME = re.compile(r"((converts attack damage|increased|reduced|slower|more damage|applies|splits into 3|splits? |effects are|pierces enemies|heals? on|attacks hit twice with|kills reduce|culls|pulls? enemies|enemies hit are)[^.:]*\.$)|on use, gain barrier\.$")

def material(pair):
    ms = sorted({BRINGS[w][0] for w in pair} - {None})
    return ms or [OWN]
def twist(k):
    """What the meld does that is only its own: its sentences without those that say its two words over again."""
    ss = [q.strip() for q in re.split(r'(?<=\.) ', TEXT[k]['frontText']) if q.strip()]
    own = [q for q in ss if not SAME.match(q.lower())]
    return ' '.join(own or ss)
def ways(k, pair):
    own, got = twist(k).lower(), []
    for name, pat in WAYS:
        n = len(re.findall(pat, own))
        if n: got.append((n + (0.5 if name in [BRINGS[w][1] for w in pair] else 0), name))
    got.sort(key=lambda q: -q[0])
    out = [got[0][1]] if got else []
    # (a word that brings no material must be seen by its way; else the meld is no more than its other word)
    for w in pair:
        if BRINGS[w][0] is None and BRINGS[w][1] and BRINGS[w][1] not in out: out.append(BRINGS[w][1])
    if not out: out = [BRINGS[w][1] for w in pair if BRINGS[w][1]][:1] or ['as it is']
    return out[:2]
# WHAT THE TABLE DOES NOT COVER, and why.
LACKS = [
    ('a creature', 'it raises somebody, or somebody rises, acts or stands in: a figure must be drawn, no material is one', r'\braises?\b (?!a spirit\b)|\brises? (as|for|again|once)|in place of a spirit|phantom|\bdecoy|\breflections? (walk|fight|stand)|attacks the enemies beside'),
    ('something falls', 'gold, an item, an orb of life: it lies on the floor when the blow is over, and the game draws it already', r'\bgold\b|magic find|\bloot|\bitems?\b|life orb'),
    ('worn', 'it is on him between the blows (a shield, a pace, a cooldown): the blow itself shows only its two words', r'^(on use, gain barrier\. )?(barrier|while you have barrier|when your barrier|allies|your barrier|on (use|dodge), )'),
]
def lacks(k):
    own = twist(k).lower()
    out = [n for n, _, pat in LACKS if re.search(pat, own) or (n == 'a creature' and re.search('in place of a spirit', TEXT[k]['behindText'].lower()))]
    if not out and not any(re.search(pat, own) for _, pat in WAYS): out = ['only a number']
    return out[:1]

ROWS = []
for k in sorted(PAIR, key=lambda q: TEXT[q]['name']):
    p = PAIR[k]; ms = material(p); ROWS.append((k, p, ms, ways(k, p), lacks(k)))
def key(ms): return ' + '.join(ms)
if __name__ == '__main__':
    n = lambda w: TEXT[w]['name']
    count = collections.Counter(key(r[2]) for r in ROWS); two = {k: v for k, v in count.items() if '+' in k}
    away = collections.Counter(w for r in ROWS for w in r[3][:1])
    assert len(WORDS) == 31 and len(ROWS) == 378, (len(WORDS), len(ROWS))
    assert not [k for k in two if k.replace(' ', '') not in MEET], [k for k in two if k.replace(' ', '') not in MEET]
    print(len(ROWS), 'melds:', sum(two.values()), 'of two materials in', len(two), 'pairs;', len(ROWS) - sum(two.values()) - count[OWN], 'of one;', count[OWN], 'of none')
    print(count.most_common()); print(away); print(collections.Counter(x for r in ROWS for x in r[4]), sum(1 for r in ROWS if r[4]))
    if '--show' in sys.argv:
        for r in ROWS[::int(sys.argv[-1])]: print(n(r[0]), '|', '+'.join(r[1]), '|', key(r[2]), '|', ', '.join(r[3]), '|', r[4], '|', twist(r[0])[:150])
    if '--sum' in sys.argv or '--show' in sys.argv: sys.exit()
    o = []
    say = o.append
    gone = collections.defaultdict(list)
    for r in ROWS:
        for x in r[4]: gone[x].append(n(r[0]))
    of2 = sum(two.values()); of0 = count[OWN]; of1 = len(ROWS) - of2 - of0
    say('# WHAT EVERY ATTACK IS MADE OF\n')
    say('Made by `python3 tools/materials_table.py` from the game\'s own lists (`godot/assets/words/*.json`): change the script, not this page. **Pictures only: what a word or a meld does (its harm,')
    say('its reach, its times) stays exactly as it is.** How a material is made: `KIT.md`. Which are made: the rows of `godot/scripts/attack_materials.gd`.\n')
    say(f'- **{len(WORDS)} words, {len(ROWS)} melds, twelve materials, twelve ways.** {of2} melds are of two materials that meet ({len(two)} meetings, all there can be), {of1} of one, {of0} of none.')
    say('- **A material says what it is by its shape; the way says what is done with it.** A word gives its material, or its way, or both. Of one material and a word that is only a way, the meld is')
    say('  that material done that way (Sleet: ice, split).')
    say('- **Where two materials meet they make a third thing**, never one laid over the other. The blade\'s own edge stays cyan through all of it.')
    say('- The way is read out of what the meld says of itself, without the sentences that only say its two words over again; the script\'s `WAYS` are the words it looks for. A machine read them:')
    say('  before a meld is drawn, its line is held against its text.\n')
    per = collections.Counter(two.values())
    say('- How many melds a meeting covers: ' + '; '.join(f'{v}: {q} meeting' + ('s' if q > 1 else '') for v, q in sorted(per.items(), reverse=True)) + '.\n')
    say('## Changed from the first proposal, because the lists say otherwise\n')
    say('- **Stilling is glass, not shadow**: it leaves a Time Bubble, a clear thing that stands still. So glass is what doubles (Mirroring, Twin) and what stops.')
    say('- **Volatile, Vast, Pulling, Splitting, Binding, Lasting, Fleeting and Finisher bring no material, only a way**: they say how, not what. So a Volatile Flame is fire that goes off.')
    say('- **Two ways more than proposed**: *goes off* (Volatile and all that bursts) and *narrower* (Precise, Culling: all of it on one point). *Quicker* and *hangs longer* are Fleeting and Lasting.')
    say('- **Surging is wind**, thrown out in a ring. **Plundering brings nothing** to a blow: gold falls after it; it and Finisher meld with nobody.\n')
    say('## 1. The words\n\n| word | made of | what it does with it |\n|---|---|---|')
    for w in WORDS: say(f'| {n(w)} | {BRINGS[w][0] or "-"} | {BRINGS[w][1] or ("as it is" if BRINGS[w][0] else "nothing in the blow")} |')
    say('\nThe ranked words (Flame II and the like) are their word, stronger: the same line, half as much again of it.\n')
    say('## 2. Where two materials meet\n\n| the two | melds | what they make |\n|---|---|---|')
    for k, v in sorted(two.items(), key=lambda q: (-q[1], q[0])): say(f'| {k} | {v} | {MEET[k.replace(" ", "")]} |')
    say('\n## 3. Of one material, or of none\n\n| made of | melds |\n|---|---|')
    for k, v in count.most_common():
        if '+' not in k: say(f'| {k if k != OWN else "none: the blade\'s own light, its two ways alone"} | {v} |')
    say('\n## 4. What this table does not cover\n')
    for name, why, _ in LACKS: say(f'- **{name.capitalize()}** ({len(gone[name])}): {why}. {", ".join(gone[name])}.')
    say(f'- **Only a number** ({len(gone["only a number"])}): more harm to this one or that one, nothing that could be seen: such a meld looks like its two materials meeting and no more. {", ".join(gone["only a number"])}.')
    say(f'- **No material** ({of0}): two words that both say only how: the blade\'s own cyan sheet, done those two ways. {", ".join(n(r[0]) for r in ROWS if r[2] == [OWN])}.')
    say('\nTheir line below still says what their blow is made of; only what is named here needs something drawn besides, or nothing.\n')
    say('## 5. Every meld\n\n| meld | its words | made of | what it does with it | not covered |\n|---|---|---|---|---|')
    for k, p, ms, ws, l in ROWS: say(f'| {n(k)} | {n(p[0])}, {n(p[1])} | {key(ms)} | {", ".join(ws)} | {", ".join(l)} |')
    # (what the game reads: attack_words.gd)
    import json
    WAY = lambda s: [q.strip() for q in s.split(',') if q.strip()]
    json.dump({'words': {w: [[BRINGS[w][0]] if BRINGS[w][0] else [], WAY(BRINGS[w][1] or '')] for w in WORDS}, 'melds': {k: [[] if ms == [OWN] else ms, ws, sorted(p), l] for k, p, ms, ws, l in ROWS}},
              open(f'{R}/godot/assets/attacks/words.json', 'w'), separators=(',', ':'), sort_keys=True)
    open(f'{R}/docs/audit/2026-12-23/attacks/MATERIALS.md', 'w').write('\n'.join(o) + '\n')
