# THE GLADIATOR'S BAKE (tools/first/bake.ts) LAID OUT AS THE GAME KEEPS ITS SIX (godot/scripts/heroes/six_art.gd): python3 tools/first/gladiator_lay.py
# Out of godot/assets/first/gladiator*/ as the bake writes it: godot/assets/first/gladiator/gladiator_anew.json and gladiator_two_anew.json with their sheets (a byte a dot), what flies of his, his colours
# by weapon (`looks`) and by the crowd's favour (`worn`), and beside them gladiator.json and gladiator-two.json: no pictures, only what first/gladiator.gd asks (his room, what a blow is answered with).
# The bake's own files are kept in .bake/first/<hero>/raw (they are not the game's), so that this can be run again without it.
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
LOOPS = {'stand', 'run', 'town_stand', 'town_walk', 'run_bare', 'stand_bare', 'hold_on', 'big_1', 'big_2', 'big_3', 'card'}
# (seldom seen: each from one side on a sheet of its own, taken in when it is wanted)
PACKS = {'fall', 'stand2', 'stand3', 'town_stand', 'town_walk', 'hold_on', 'hold_end', 'stand_bare', 'run_bare', 'big_end', 'struck_f', 'struck_b'}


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


def lay(hero, group):
    here, raw = f'{ROOT}/godot/assets/first/{hero}', f'{ROOT}/.bake/first/{hero}/raw'
    if os.path.exists(f'{here}/{hero}.json') and json.load(open(f'{here}/{hero}.json')).get('frames'):
        shutil.rmtree(raw, ignore_errors=True)
        os.makedirs(raw)
        for s in json.load(open(f'{here}/{hero}.json'))['sheets'] + [f'{hero}.json']:
            shutil.move(f'{here}/{s}', f'{raw}/{s}')
        if here != TO and not os.listdir(here):
            os.rmdir(here)
    J = json.load(open(f'{raw}/{hero}.json'))
    sheets = [np.array(Image.open(f'{raw}/{s}')) for s in J['sheets']]
    F = J['frames']
    L = J['lists']
    L['card'] = {**L['stand'], 'room': L['stand'].get('room')}
    names = list(L)
    # --- the colours: what changes is told by the fourth byte
    inks, worn, looks = ['#00000000'], [{} for _ in range(9)], {k: {'what': v[0], 'inks': {}} for k, v in LOOKS.items()}
    for n, c in enumerate(J['inks'][1:], 1):
        rgb, a = c[:7], int(c[7:9] or 'ff', 16)
        inks.append(rgb if a >= 244 else c)
        tone = lambda T: min(range(len(T)), key=lambda i: sum((int(T[i][q:q + 2], 16) - int(rgb[q:q + 2], 16)) ** 2 for q in (1, 3, 5)))
        if 244 <= a <= 251:
            for s in range(9):
                worn[s][str(n)] = FIRE[tone(RED)] if 251 - a < s else rgb
        elif a in (252, 253, 254):
            which = {254: 1, 253: 2, 252: 3}[a]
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

    always = sorted({i for n in names if n not in PACKS for side in L[n]['at'] for i in side} | {side[0] for n in PACKS & set(names) for side in L[n]['at']})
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
    for old in os.listdir(TO) if os.path.isdir(TO) else []:
        if old.startswith(f'{group}-') and old.endswith('.png'):
            os.remove(f'{TO}/{old}')
    os.makedirs(TO, exist_ok=True)
    for s, d in enumerate(out):
        Image.fromarray(d).save(f'{TO}/{group}-{s}.png', optimize=True)
    KEYS = ['dungeon', 'town', 'card']
    CARD = {'stand', 'run', 'card'}
    lens = {p: [[L[n]['n'] if (p != 'card' or n in CARD) and not (p == 'town' and n in ('stand', 'run')) else 0 for n in names] for _ in range(8)] for p in KEYS}
    ats = {p: [] for p in KEYS}
    for li, n in enumerate(names):
        for side in range(8):
            mine = L[n]['at'][side]
            if n in PACKS:
                want = sorted(set(mine[1:]) - set(place))
                pc = [cut(i) for i in want]
                pat, phs = shelves(pc, 1024)
                name = f'{group}-{n}-{side}.png'
                sheet = np.zeros((max(4, phs[0] + 3 & ~3), 1024), np.uint8)
                for q, (s, x, y) in enumerate(pat):
                    assert s == 0
                    sheet[y:y + pc[q].shape[0], x:x + pc[q].shape[1]] = pc[q]
                Image.fromarray(sheet).save(f'{TO}/{name}', optimize=True)
                pk = {'name': f'{n}:{side}', 'sheet': name, 'frames': [[x, y, pc[q].shape[1], pc[q].shape[0], part(want[q])] for q, (s, x, y) in enumerate(pat)], 'at': []}
                for ki, p in enumerate(KEYS):
                    if lens[p][side][li]:
                        for fr, i in enumerate(mine):
                            if i in place:
                                ats[p] += [side, li, fr, place[i]]
                            else:
                                pk['at'] += [ki, side, li, fr, want.index(i)]
                packs.append(pk)
                continue
            for p in KEYS:
                if lens[p][side][li]:
                    for fr, i in enumerate(mine):
                        ats[p] += [side, li, fr, place[i] if i >= 0 else place[mine[0]]]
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
    # --- what flies of his: the shield; the tongues of flame over a crest that burns whole, as they were
    disc, old = Image.open(f'{ROOT}/.bake/first/gladiator-disc.png'), json.load(open(f'{ROOT}/godot/assets/heroes/{group}.json'))['things']
    was = Image.open(f"{ROOT}/godot/assets/heroes/{old['sheet']}").convert('RGBA')
    fl = old['flame']
    S = Image.new('RGBA', (36 * 12, 36 + 16))
    S.paste(disc, (0, 0))
    fat = []
    for q, (x, y, w, h) in enumerate(fl['at']):
        S.paste(was.crop((x, y, x + w, y + h)), (q * w, 36))
        fat.append([q * w, 36, w, h])
    S.save(f'{TO}/{group}-things.png', optimize=True)
    things = {'sheet': f'{group}-things.png', 'disc': {'what': 'the shield in flight, one turn', 'fps': 30, 'middle': [18, 18], 'big': 1.0, 'at': [[36 * i, 0, 36, 36] for i in range(12)]}, 'flame': {**fl, 'at': fat}}
    doc = {'mark': 'anew', 'group': group, 'sheets': [f'{group}-{s}.png' for s in range(len(out))], 'frames': frames, 'parts': parts, 'names': {n: i for i, n in enumerate(names)},
           'keys': [{'cls': 'gladiator', 'place': p, 'vet': False, 'lens': lens[p], 'at': ats[p]} for p in KEYS], 'packs': packs, 'lists': info, 'worn': {'steps': 8, 'inks': worn}, 'looks': looks, 'things': things, 'inks': inks}
    json.dump(doc, open(f'{TO}/{group}.json', 'w'), separators=(',', ':'))
    json.dump({'hero': hero, 'tall': J['tall'], 'sheets': [], 'inks': ['#00000000'], 'frames': [], 'more': J.get('more', {}), 'lists': {n: {k: v for k, v in L[n].items() if k in ('n', 'fps', 'hit', 'stride', 'blow', 'room')} for n in names if not n.startswith('air_')}},
              open(f'{TO}/{hero}.json', 'w'), separators=(',', ':'))
    print(group, len(always), 'pictures always held,', len(out), 'sheets', sum(d.size for d in out) >> 20, 'MB;', len(packs), 'packs;', len(inks), 'colours;', sum(os.path.getsize(f'{TO}/{f}') for f in os.listdir(TO) if f.startswith(group) and not f.endswith('.import')) >> 10, 'KB on the disk')


lay('gladiator', 'gladiator_anew')
lay('gladiator-two', 'gladiator_two_anew')
