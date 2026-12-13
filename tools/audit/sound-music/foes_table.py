# Audit: the AUDITSND foe lines of each floor's run (check_audit_sound.gd part foes) made into one table: for each kind, what it
# played as it woke, while awake (its attacks), as it was struck, as it died; the hero's own sounds (his hurt, his voice, his
# blows), the place's (amb_), and loot's taken out. Verdicts from monster.gd's tables (monster_sound_wiring.tsv).
import re, sys, glob, os, csv
HERO = re.compile(r'^(hurt|warrior_|amb_|gold|pickup|equip|level_up|crit|hit|whirl|rare|word|potion|break_|chest|coin|swing)')
wiring = {r['kind']: r for r in csv.DictReader(open(sys.argv[2]), delimiter='\t')}
# each kind's own script (monster.gd's map of kind to script, and the act scripts): the sound names it plays
G = os.path.join(os.path.dirname(__file__), '../../../godot')
msrc = open(f'{G}/scripts/monster.gd').read()
script_of = dict(re.findall(r'"([a-z0-9]+)": preload\("res://scripts/([a-z0-9_/]+\.gd)"\)', msrc))
def own_names(kind):
    out = set()
    w = wiring.get(kind, {})
    for k in ('voice family', 'boss voice'):
        if w.get(k, '-') != '-': out |= {w[k] + x for x in ('_aggro', '_hurt', '_death', '_roar')}
    a = w.get('attack sound', '')
    out.add('atkBones' if a.startswith('(default') else a)
    f = script_of.get(kind) or (kind + '.gd')
    for cand in (f, 'act1/' + kind + '.gd', 'act2/' + kind + '.gd', 'act3/' + kind + '.gd', kind + '.gd'):
        pth = f'{G}/scripts/{cand}'
        if os.path.exists(pth):
            out |= set(re.findall(r'"([A-Za-z0-9_]+)"', open(pth).read()))
    out |= {'boss_roar', 'monster_die', 'explode', 'swing', kind, 'fire', 'frost', 'zap', 'shot', 'thunder', 'slam', 'gust', 'poison', 'shatter', 'echo', 'lunge'}
    return out
rows = []
for f in sorted(glob.glob(os.path.join(sys.argv[1], 'f_floor*/log.txt')), key=lambda p: int(re.search(r'floor(\d+)', p).group(1))):
    fl = int(re.search(r'floor(\d+)', f).group(1))
    for l in open(f, errors='replace'):
        if not l.startswith('AUDITSND foe '): continue
        m = re.match(r'AUDITSND foe (\S+) \((.*?)\)( BOSS)? \| wake: (.*?) \| 12 s awake: (.*?) \| struck: (.*?) \| killed: (.*)$', l.strip())
        if not m: continue
        kind, name, boss, *parts = m.groups()
        def names(s):
            out = []
            for x in s.split(', '):
                x = re.sub(r' x\d+$', '', x).split('@')[0]
                x = re.sub(r'_\d+$', '', x)
                if x and x != '(nothing)' and not HERO.match(x) and x not in out: out.append(x)
            return out
        w, a, s_, k = (names(p) for p in parts)
        own = own_names(kind)
        keep = lambda l: [x for x in l if x in own or any(x.startswith(o + '_') for o in own if o) or x.startswith(kind)]
        a, s_, k = keep(a), keep(s_), keep(k)
        rows.append((fl, kind, name, bool(boss), w, a, s_, k))
seen = set()
print('| Floor | Kind | Boss | Wakes | Attacks (its own sounds while awake) | Struck | Dies | Verdict |')
print('|---|---|---|---|---|---|---|---|')
for fl, kind, name, boss, w, a, s_, k in rows:
    if kind in seen: continue
    seen.add(kind)
    v = []
    if 'boss_roar' in w or 'boss_roar' in k: v.append('common roar')
    wr = wiring.get(kind, {})
    if 'atkBones' in a and kind not in ('skeleton', 'champion', 'archer', 'marksman', 'beast', 'mite', 'boneward'): v.append('bone rattle (atkBones) for its blow')
    if 'monster_die' in k and not boss: v.append('plain death (2 of 3 of a family, by design)')
    if not w: v.append('wakes silent')
    if not a: v.append('no attack sound of its own heard')
    if not k: v.append('dies silent')
    fmt = lambda l: ', '.join(f'`{x}`' for x in l[:6]) or '—'
    print(f"| {fl} | {name} (`{kind}`) | {'yes' if boss else ''} | {fmt(w)} | {fmt(a)} | {fmt(s_)} | {fmt(k)} | {'; '.join(v) or 'own'} |")
