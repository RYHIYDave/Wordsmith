"""Contact sheets of a baked hero (godot/assets/heroes/<group>.json), as the game reads it (godot/scripts/baked_hero.gd): one row
per painted side, and for each move its first frame, the frames a third and two thirds through, and its last, at `K` times the
game's size; the standing frame at the game's own size at the row's start.
  python3 hero_sheet.py <assets dir> <group> <out prefix> [place] [moves per sheet]"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

D, G, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
PLACE = sys.argv[4] if len(sys.argv) > 4 else 'dungeon'
PER = int(sys.argv[5]) if len(sys.argv) > 5 else 3
CELLW = int(os.environ.get('CELLW', '120'))
CELLH = int(os.environ.get('CELLH', '170'))
K = 3
SIDES = ["front", "back", "toward", "frontL", "sideL", "backL", "away", "side"]
SIDE_WORDS = {"front": "front (down-right)", "back": "back (up-right)", "toward": "toward (down)", "frontL": "front-left (down-left)",
              "sideL": "side-left (left)", "backL": "back-left (up-left)", "away": "away (up)", "side": "side (right)"}
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 12)
B = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
d = json.load(open(os.path.join(D, G + '.json')))
keys = d['keys']
key, ki = None, -1
for n, k in enumerate(keys):
    if k['place'] == PLACE and (key is None or (key['vet'] and not k['vet'])):
        key, ki = k, n
if key is None:
    key, ki = keys[0], 0
lens = key['lens']
lists = [[[None] * int(c) for c in per] for per in lens]
at = key['at']
for i in range(0, len(at), 4):
    lists[at[i]][at[i + 1]][at[i + 2]] = ('f', at[i + 3])
for pi, pk in enumerate(d.get('packs', [])):
    pat = pk['at']
    for n in range(0, len(pat), 5):
        if pat[n] != ki:
            continue
        lists[pat[n + 1]][pat[n + 2]][pat[n + 3]] = ('p', pi, pat[n + 4])
sheets = {}
def sheet(name):
    if name not in sheets:
        sheets[name] = Image.open(os.path.join(D, name)).convert('RGBA')
    return sheets[name]
def frame(side, li, i):
    e = lists[side][li][i]
    if e is None:
        return None
    if e[0] == 'f':
        s, x, y, w, h, part = d['frames'][e[1]]
        im = sheet(d['sheets'][s]).crop((x, y, x + w, y + h))
    else:
        pk = d['packs'][e[1]]
        x, y, w, h, part = pk['frames'][e[2]]
        im = sheet(pk['sheet']).crop((x, y, x + w, y + h))
    p = d['parts'][part]
    return im, p
# (the lists' names, as art/heroes3.ts HERO_PICKS lays them, then bakeLists)
n = len(lens[0])
VET = ['jab', 'cross', 'hook', 'roundkick', 'dodge', 'push', 'elbow', 'uppercut', 'knee', 'spinkick', 'spinkickClose', 'hammerfist', 'flyknee']
HEAVY = ['runEmpty', 'runCatch', 'twinRunCatch', 'cleaveAppear', 'twinThrow', 'twinBraced', 'twinCatch', 'chopCrouch', 'chargeCrouch']
fixed_tail = 4 + 9 + 8 + 2 + 13 * 2 + 13 * 3 + 2 + 1 + 9 + 4
names = None
for swap in (0, 4):
    P = n - 21 - fixed_tail - swap
    if 0 <= P <= 40:
        names = ['stand', 'start', 'walk', 'walkWay1', 'walkWay2', 'walkWay3'] + [f'settle{k}' for k in range(8)] + ['attack'] + [f'attackWalk{k}' for k in range(4)] + ['attack2', 'heavy'] + [f'punch{k}' for k in range(P)] + [f'heavyWalk{k}' for k in range(4)] + ['leap', 'roll', 'hold', 'holdStart', 'release', 'whirl', 'land', 'reel', 'lurch'] + [f'reelWalk{k}' for k in range(4)] + [f'lurchWalk{k}' for k in range(4)] + ['change', 'fall'] + ['vet-' + v for v in VET] + ['vetHalf-' + v for v in VET] + [f'vetFx-{v}-{l}' for v in VET for l in ('ground', 'behind', 'front')] + ['idleA', 'idleB', 'ready'] + HEAVY + [f'attack2Walk{k}' for k in range(4)] + (['snare', 'rally', 'ball', 'spear'] if swap else [])
        break
if names is None or len(names) != n:
    names = [f'list{k}' for k in range(n)]
SKIP = ('walkWay', 'settle', 'attackWalk', 'heavyWalk', 'reelWalk', 'lurchWalk', 'vetHalf', 'vetFx', 'attack2Walk', 'start', 'punch')
moves = [li for li in range(n) if max(len(lists[s][li]) for s in range(len(lens))) > 0 and not names[li].startswith(SKIP)]
print(G, 'sides', len(lens), 'lists', n, 'moves', [names[m] for m in moves])
def picks(c):
    if c <= 0: return []
    if c <= 3: return list(range(c))
    return sorted(set([0, c // 2, c - 1]))
nsides = len(lens)
for part_i in range(0, len(moves), PER):
    mv = moves[part_i:part_i + PER]
    rows = []
    for s in range(nsides):
        cells = []
        st = frame(s, 0, 0)
        cells.append(('stand 1x', st, 1))
        for li in mv:
            c = len(lists[s][li])
            for i in picks(c):
                cells.append((f'{names[li]}#{li} {i}/{c}', frame(s, li, i), K))
        rows.append((s, cells))
    # (each cell a fixed box round the anchor, as wide as the move needs up to CELLW)
    W, H = CELLW, CELLH
    cw = W
    ncol = max(len(c) for _, c in rows)
    sheet_im = Image.new('RGBA', (150 + ncol * (cw + 4), 30 + nsides * (H + 22)), (28, 28, 38, 255))
    dr = ImageDraw.Draw(sheet_im)
    dr.text((8, 6), f'{G} ({PLACE}): moves {", ".join(names[m] for m in mv)}', font=B, fill=(235, 235, 245, 255))
    for r, (s, cells) in enumerate(rows):
        y = 30 + r * (H + 22)
        dr.text((6, y + H // 2), SIDE_WORDS.get(SIDES[s], SIDES[s]) if nsides == 8 else ['front', 'back'][s], font=F, fill=(160, 230, 240, 255))
        for c, (lab, fr, k) in enumerate(cells):
            x = 150 + c * (cw + 4)
            dr.text((x, y), lab, font=F, fill=(200, 200, 210, 255))
            box = Image.new('RGBA', (cw, H), (44, 44, 58, 255))
            if fr:
                im, p = fr
                dd = p.get('density', 1)
                big = im.resize((max(1, int(im.width / dd * k)), max(1, int(im.height / dd * k))), Image.NEAREST)
                ax, ay = p['ax'] * k, p['ay'] * k
                box.alpha_composite(big, (int(cw // 2 - ax), int(H - 14 - ay)))
            sheet_im.alpha_composite(box, (x, y + 16))
    path = f'{OUT}_{part_i // PER}.png'
    sheet_im.save(path)
    print(path, sheet_im.size)
