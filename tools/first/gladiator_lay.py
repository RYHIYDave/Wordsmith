# THE GLADIATOR'S BAKE (tools/first/bake.ts) LAID OUT AS THE GAME KEEPS ITS SIX (godot/scripts/heroes/six_art.gd): python3 tools/first/gladiator_lay.py
# Out of godot/assets/first/gladiator*/ as the bake writes it: godot/assets/first/gladiator/gladiator_anew.json and gladiator_two_anew.json with their sheets (a byte a dot), what flies of his, his colours
# by weapon (`looks`) and by the crowd's favour (`worn`), and beside them gladiator.json and gladiator-two.json: no pictures, only what first/gladiator.gd asks (his room, what a blow is answered with).
# The bake's own files are kept in .bake/first/<hero>/raw (they are not the game's), so that this can be run again without it.
# SMALL SHEETS, TAKEN IN WHEN FIRST SHOWN AND LET GO SIX SECONDS AFTER (baked_hero.gd PACKS): only how he stands and runs is always in the memory. A large list has a sheet for each side he is seen from, a
# small one (ONE) a sheet for all eight.
# WHAT THE CROWD GIVES HIM (gladiator-arena, gladiator-arenatwo) is laid out the same way in files of its own, gladiator_arena_anew.json and gladiator_two_arena_anew.json (first/gladiator_arena.gd).
import json, math, os, shutil, sys
import numpy as np
from PIL import Image
ROOT = os.path.realpath(os.path.join(os.path.dirname(__file__), '../..'))
TO = f'{ROOT}/godot/assets/first/gladiator'
TILE, SPIN = 39.19, [0, 90, -45, -90, -135, 180, 135, 45]
# --- his stuffs, darkest first (src/art/first/gladiator.ts), and what they are with another weapon
STEEL = ['#1d1c4e', '#4a64a0', '#94b8d0', '#e2f2f2', '#fffef6']
RED = ['#4a1046', '#74103a', '#bd1a2a', '#f2402c', '#ff8c56']
SIGN = ['#8a6a5a', '#e8c070', '#ffe9a8', '#fffbe4']
FIRE = ['#0b4a68', '#1295b2', '#22d0e0', '#7af0f0', '#d8fffa']
LOOKS = {
    'plain': ('steel, red shield', STEEL, RED, SIGN),
    'ivory': ('a blade of ivory, blue shield', ['#4a3050', '#8a7078', '#c4ae8c', '#efe2b8', '#fffdf0'], ['#0a1034', '#183f78', '#1f6fa0', '#3aa0c8', '#8ad8e8'], SIGN),
    'night': ('black iron, dark shield, its griffin in his own light', ['#0e0a22', '#322c60', '#5c5498', '#9a90d0', '#e8e2ff'], ['#0e0a22', '#1a1436', '#2a224e', '#4a3e78', '#7a6eaa'], ['#0f6f8e', '#2ab8d0', '#7af0f0', '#d8fffa']),
    'verdigris': ('green bronze, green shield', ['#123040', '#2e6464', '#58a088', '#b0e0b4', '#f4ffe4'], ['#0e1a30', '#16323e', '#2e6a54', '#4a9a6c', '#8ac890'], SIGN),
}
LOOPS = {'stand', 'run', 'town_stand', 'town_walk', 'run_bare', 'stand_bare', 'big_1', 'big_2', 'big_3', 'card'}
# (always there)
HOT = {'stand', 'run', 'card'}
# (a list smaller than this, in dots, has one sheet for all eight sides)
ONE = 1300000


def on_screen(p, side):
    a = math.radians(SPIN[side])
    x, y = p[0] * math.cos(a) - p[1] * math.sin(a), -(p[0] * math.sin(a) + p[1] * math.cos(a))
    return [round((x - y) * 32 / TILE / 2, 1), round(((x + y) * 16 / TILE - p[2]) / 2, 1)]


def shelves(cuts, W):
    """[(x, y)] of each on sheets W wide, tallest first; [(sheet, x, y)], heights"""
    at, hs, x, y, row, sheet = [None] * len(cuts), [0], 0, 0, 0, 0
    for i in sorted(range(len(cuts)), key=lambda i: -cuts[i].shape[0]):
        h, w = cuts[i].shape
        if x + w + 1 > W:
            x, y, row = 0, y + row + 1, 0
        if y + h + 1 > 2048:
            hs.append(0)
            sheet, x, y, row = sheet + 1, 0, 0, 0
        at[i] = (sheet, x, y)
        x, row, hs[sheet] = x + w + 1, max(row, h), max(hs[sheet], y + h)
    return at, hs


def one_sheet(pc):
    """Pictures on one sheet, as square as they will go, no wider than they need: the sheet, [(x, y)]"""
    if not pc:
        return np.zeros((4, 4), np.uint8), []
    room, best = sum((c.shape[0] + 1) * (c.shape[1] + 1) for c in pc), None
    for W in (64, 128, 256, 384, 512, 768, 1024, 1536, 2048):
        if W < max(c.shape[1] for c in pc) + 1 or room / W > 2000:
            continue
        pat, phs = shelves(pc, W)
        if len(phs) == 1 and (best is None or W * phs[0] < best[0]):
            best = (W * phs[0], W, pat, phs[0])
    _, W, pat, h = best
    sheet = np.zeros((h + 3 & ~3, W), np.uint8)
    for q, (_, x, y) in enumerate(pat):
        sheet[y:y + pc[q].shape[0], x:x + pc[q].shape[1]] = pc[q]
    return sheet, [(x, y) for _, x, y in pat]


def taken(hero):
    """What the bake wrote of `hero`, moved out of the game's folder: its list, its sheets"""
    here, raw = f'{ROOT}/godot/assets/first/{hero.split("-")[0]}', f'{ROOT}/.bake/first/{hero}/raw'
    if os.path.exists(f'{here}/{hero}.json') and json.load(open(f'{here}/{hero}.json')).get('frames'):
        shutil.rmtree(raw, ignore_errors=True)
        os.makedirs(raw)
        for s in json.load(open(f'{here}/{hero}.json'))['sheets'] + [f'{hero}.json']:
            shutil.move(f'{here}/{s}', f'{raw}/{s}')
        if here != TO and not os.listdir(here):
            os.rmdir(here)
    J = json.load(open(f'{raw}/{hero}.json'))
    return J, [np.array(Image.open(f'{raw}/{s}')) for s in J['sheets']]


def gone(group):
    for old in os.listdir(TO) if os.path.isdir(TO) else []:
        if old.startswith(f'{group}-') and (old.endswith('.png') or old.endswith('.png.import')) and old != f'{group}-things.png' and old != f'{group}-things.png.import':
            os.remove(f'{TO}/{old}')
    os.makedirs(TO, exist_ok=True)


def lay_arena(hero, group):
    J, sheets = taken(hero)
    F, L = J['frames'], J['lists']
    gone(group)
    lists, files = {}, []

    def cut(i):
        s, x, y, w, h = F[i * 7:i * 7 + 5]
        return sheets[s][y:y + h, x:x + w]

    # (a picture of nothing, two dots wide: the weapon is not on him in it)
    nothing = {i for i in range(len(F) // 7) if F[i * 7 + 3] <= 1 and F[i * 7 + 4] <= 1 and not cut(i).any()}
    for n, q in L.items():
        alike = all(q['at'][k] == q['at'][0] for k in range(8))
        each = [[0]] if alike else [list(range(8))] if sum(cut(i).size for side in q['at'] for i in set(side) - nothing) < ONE else [[k] for k in range(8)]
        e = {'n': q['n'], 'fps': q['fps'], 'sides': [None] * 8}
        for sides in each:
            want = sorted({i for k in sides for i in q['at'][k]} - nothing)
            pc = [cut(i) for i in want]
            sheet, pat = one_sheet(pc)
            name = f'{group}-{n}.png' if len(each) == 1 else f'{group}-{n}-{sides[0]}.png'
            Image.fromarray(sheet).save(f'{TO}/{name}', optimize=True)
            files.append({'sheet': name, 'frames': [[x, y, pc[k].shape[1], pc[k].shape[0], F[want[k] * 7 + 5], F[want[k] * 7 + 6]] for k, (x, y) in enumerate(pat)]})
            for k in range(8) if alike else sides:
                e['sides'][k] = [len(files) - 1, [want.index(i) if i not in nothing else -1 for i in q['at'][k]]]
        lists[n] = e
    # (`sheets`, `keys`, `packs`: as tools/pack_pictures.py and tools/old_files.py look for the names of a hero's files)
    json.dump({'mark': 'anew', 'group': group, 'sheets': [], 'frames': [], 'keys': [], 'packs': files, 'lists': lists, 'inks': [c[:7] if c.endswith('ff') else c for c in J['inks']], **J.get('more', {})}, open(f'{TO}/{group}.json', 'w'), separators=(',', ':'))
    told(group, 'nothing always held', len(files), len(J['inks']), [Image.open(f'{TO}/{f["sheet"]}').size for f in files])


def once(group):
    """A sheet that is another's byte for byte (his hold by its old name is the net's) is that one's file."""
    J, had = json.load(open(f'{TO}/{group}.json')), {}
    for p in J['packs']:
        if os.path.exists(f'{TO}/{p["sheet"]}'):
            one = had.setdefault(open(f'{TO}/{p["sheet"]}', 'rb').read(), p['sheet'])
            if one != p['sheet']:
                for q in (p['sheet'], p['sheet'] + '.import'):
                    if os.path.exists(f'{TO}/{q}'):
                        os.remove(f'{TO}/{q}')
                p['sheet'] = one
    json.dump(J, open(f'{TO}/{group}.json', 'w'), separators=(',', ':'))


def told(group, first, packs, inks, sizes):
    big = sorted((w * h for w, h in sizes), reverse=True)
    print(group, first + ';', packs, 'packs, together', sum(big) >> 20, 'MB, the largest', round(big[0] / 1048576, 2), 'MB;', inks, 'colours;', round(sum(os.path.getsize(f'{TO}/{f}') for f in os.listdir(TO) if f.startswith(group) and not f.endswith('.import')) / 1048576, 1), 'MB on the disk')


def lay(hero, group):
    here = f'{ROOT}/godot/assets/first/{hero}'
    J, sheets = taken(hero)
    F, L = J['frames'], J['lists']
    # (what asks for his hold by its old name is shown the net's)
    L['hold'] = {**L['hold_net']}
    L['card'] = {**L['stand'], 'room': L['stand'].get('room')}
    names = list(L)
    # --- the colours: what changes is told by the fourth byte
    inks, worn, looks = ['#00000000'], [{} for _ in range(9)], {k: {'what': v[0], 'inks': {}} for k, v in LOOKS.items()}
    # (`marks`: which inks are his blades', lightest to darkest no matter, and which his griffin's: there the crowd's favour shows, first/gladiator_kit.gd colours; `worn`, his mane by it, as it was before)
    marks = {'blade': [], 'sign': []}
    for n, c in enumerate(J['inks'][1:], 1):
        rgb, a = c[:7], int(c[7:9] or 'ff', 16)
        inks.append(rgb if a >= 244 else c)
        tone = lambda T: min(range(len(T)), key=lambda i: sum((int(T[i][q:q + 2], 16) - int(rgb[q:q + 2], 16)) ** 2 for q in (1, 3, 5)))
        if 244 <= a <= 251:
            for s in range(9):
                worn[s][str(n)] = FIRE[tone(RED)] if 251 - a < s else rgb
        elif a in (252, 253, 254):
            which = {254: 1, 253: 2, 252: 3}[a]
            if which != 2:
                marks['blade' if which == 1 else 'sign'].append([n, tone(LOOKS['plain'][which]) / (len(LOOKS['plain'][which]) - 1)])
            for k, v in LOOKS.items():
                looks[k]['inks'][str(n)] = v[which][tone(LOOKS['plain'][which])]
    # --- the pictures, each once
    parts, pnum, place, packs = [], {}, {}, []

    def cut(i):
        s, x, y, w, h = F[i * 7:i * 7 + 5]
        return sheets[s][y:y + h, x:x + w]

    def part(i):
        w, h, ax, ay = F[i * 7 + 3:i * 7 + 7]
        k = (w, h, ax, ay)
        if k not in pnum:
            pnum[k] = len(parts)
            parts.append({'w': w / 2, 'h': h / 2, 'ax': ax / 2, 'ay': ay / 2, 'density': 2, 'aura': {'x': ax / 2, 'y': ay / 2 - 18, 'r': 28, 'color': '#28dcf0', 'a': 0.2}})
        return pnum[k]

    always = sorted({i for n in names if n in HOT for side in L[n]['at'] for i in side if i >= 0})
    cuts = [cut(i) for i in always]
    at, hs = shelves(cuts, 2048)
    out = [np.zeros((h + 3 & ~3, 2048), np.uint8) for h in hs]
    frames = []
    for k, i in enumerate(always):
        s, x, y = at[k]
        h, w = cuts[k].shape
        out[s][y:y + h, x:x + w] = cuts[k]
        place[i] = k
        frames.append([s, x, y, w, h, part(i)])
    gone(group)
    for s, d in enumerate(out):
        Image.fromarray(d).save(f'{TO}/{group}-{s}.png', optimize=True)
    KEYS = ['dungeon', 'town', 'card']
    CARD = {'stand', 'run', 'card'}
    lens = {p: [[L[n]['n'] if (p != 'card' or n in CARD) and not (p == 'town' and n in ('stand', 'run')) else 0 for n in names] for _ in range(8)] for p in KEYS}
    ats = {p: [] for p in KEYS}
    for li, n in enumerate(names):
        if n in HOT:
            for side in range(8):
                for p in KEYS:
                    if lens[p][side][li]:
                        for fr, i in enumerate(L[n]['at'][side]):
                            ats[p] += [side, li, fr, place[i]]
            continue
        small = sum(cut(i).size for i in {i for side in L[n]['at'] for i in side if i >= 0}) < ONE
        for sides in [range(8)] if small else [[q] for q in range(8)]:
            want = sorted({i for side in sides for i in L[n]['at'][side]} - set(place) - {-1})
            pc = [cut(i) for i in want]
            name = f'{group}-{n}.png' if len(sides) == 8 else f'{group}-{n}-{sides[0]}.png'
            sheet, pat = one_sheet(pc)
            Image.fromarray(sheet).save(f'{TO}/{name}', optimize=True)
            pk = {'name': n if len(sides) == 8 else f'{n}:{sides[0]}', 'sheet': name, 'frames': [[x, y, pc[q].shape[1], pc[q].shape[0], part(want[q])] for q, (x, y) in enumerate(pat)], 'at': []}
            for side in sides:
                mine = L[n]['at'][side]
                for ki, p in enumerate(KEYS):
                    if lens[p][side][li]:
                        for fr, i in enumerate(mine):
                            # (one that is bare is the one before it: nobody asks for it)
                            i = i if i >= 0 else next(q for q in mine if q >= 0)
                            if i in place:
                                ats[p] += [side, li, fr, place[i]]
                            else:
                                pk['at'] += [ki, side, li, fr, want.index(i)]
            packs.append(pk)
    # --- what is known of each list: where his points are in it, by sides
    info = {}
    for li, n in enumerate(names):
        q = L[n]
        e = {'at': li, 'n': q['n'], 'fps': q['fps'], 'secs': round(q['n'] / q['fps'], 3), 'hit': round(q['hit'] / q['fps'], 4) if 'hit' in q else None, 'loop': 0 if n in LOOPS else None}
        if 'stride' in q:
            e['stride'] = q['stride']
        for k in ('tip', 'root', 'crest', 'tip2'):
            if q.get('room') and k in q['room']:
                e[k] = [[on_screen(v, side) for v in q['room'][k]] for side in range(8)]
        info[n] = e
    # --- what flies of his, the shield; the tongues of flame over a crest that burns whole: as they were laid first (gladiator_anew-things.png)
    things = json.load(open(f'{TO}/{group}.json'))['things']
    doc = {'mark': 'anew', 'group': group, 'sheets': [f'{group}-{s}.png' for s in range(len(out))], 'frames': frames, 'parts': parts, 'names': {n: i for i, n in enumerate(names)},
           'keys': [{'cls': 'gladiator', 'place': p, 'vet': False, 'lens': lens[p], 'at': ats[p]} for p in KEYS], 'packs': packs, 'lists': info, 'worn': {'steps': 8, 'inks': worn}, 'marks': marks, 'looks': looks, 'things': things, 'inks': inks}
    json.dump(doc, open(f'{TO}/{group}.json', 'w'), separators=(',', ':'))
    json.dump({'hero': hero, 'tall': J['tall'], 'sheets': [], 'inks': ['#00000000'], 'frames': [], 'more': J.get('more', {}), 'lists': {n: {k: v for k, v in L[n].items() if k in ('n', 'fps', 'hit', 'stride', 'blow', 'room')} for n in names if not n.startswith('air_')}},
              open(f'{TO}/{hero}.json', 'w'), separators=(',', ':'))
    told(group, f'{len(always)} pictures always held, {sum(d.size for d in out) / 1048576:.1f} MB', len(packs), len(inks), [Image.open(f'{TO}/{p["sheet"]}').size for p in packs])


for who, name, how in [('gladiator', 'gladiator_anew', lay), ('gladiator-two', 'gladiator_two_anew', lay), ('gladiator-arena', 'gladiator_arena_anew', lay_arena), ('gladiator-arenatwo', 'gladiator_two_arena_anew', lay_arena)]:
    if len(sys.argv) < 2 or who in sys.argv[1:]:
        how(who, name)
        once(name)
