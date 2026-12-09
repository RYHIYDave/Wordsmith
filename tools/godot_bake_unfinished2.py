# THE GODOT PORT: FLOOR 6'S BOSS, THE UNFINISHED, MADE AGAIN (art/unfinished2_sculpt.ts, art/unfinished2_moves.ts), baked into
# godot/assets/monsters as the other figures are (scripts/baked_figure.gd): `unfinished2.json` and its sheets `unfinished2-<n>.png`,
# and his lists in `lists.json` (`unfinished2`). His pictures painted first, every list from in front and from behind (his wall's
# from in front only), with what flies off him (tools/unfinished2_fx.py):
#   tools/unfinished2_bake.sh            paints them into /tmp/uf2b/<front|rear>/<list>/ and runs this
#   python3 tools/godot_bake_unfinished2.py [/tmp/uf2b] [godot/assets/monsters]
# Each picture is cut to what is drawn in it (on the game's grain: two picture pixels to a game pixel), laid on sheets of 2048, a
# list's on sheets of their own; its `part` says its size and where his feet are, in game pixels, and the lights the fire in him
# gives off there (his mark, his eye: the game's glows on the floor, as strong as the fire is).
import glob, json, os, sys
from PIL import Image

SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/uf2b'
DST = sys.argv[2] if len(sys.argv) > 2 else 'godot/assets/monsters'
NAME = 'unfinished2'
SHEET = 2048
# (art/unfinished2_moves.ts UF2_LISTS, in order: the game's list names and paces)
LISTS = [('idle', 10), ('walk', 12), ('attack', 30), ('die', 20), ('reel', 30), ('setOff', 30), ('halt', 30), ('stomp', 30), ('hurl', 30), ('rockslide', 30), ('fusedStand', 10), ('tearFree', 30)]
FRONT_ONLY = {'fusedStand', 'tearFree'}
# (REAL PAINTINGS FOR EVERY DIRECTION, his art rulebook's Monsters 9: a boss from all eight sides, each truly painted, in the order
# the game numbers them: godot/scripts/baked_figure.gd EIGHT_ORDER)
VIEWS = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side']

frames, parts, at, sheets = [], [], [], []
part_of = {}
lens = [[0] * len(LISTS)] + [[0] * (len(LISTS) - len(FRONT_ONLY)) for _ in VIEWS[1:]]
cur = None  # (image, x, y, row)
groups = {}


def close():
    global cur
    if cur is None:
        return
    im, x, y, row, wide = cur
    if wide == 0:
        cur = None
        return
    im = im.crop((0, 0, wide, y + row))
    path = os.path.join(DST, '%s-%d.png' % (NAME, len(sheets)))
    im.save(path, optimize=True)
    sheets.append(os.path.basename(path))
    cur = None


def take(img, ax, ay, meta):
    global cur
    bb = img.getbbox()
    if bb is None:
        bb = (ax - 2, ay - 2, ax + 2, ay + 2)
    x0, y0, x1, y1 = bb
    # (on the game's grain: every edge on an even picture pixel)
    x0 -= x0 % 2
    y0 -= y0 % 2
    x1 += x1 % 2
    y1 += y1 % 2
    cut = img.crop((x0, y0, x1, y1))
    w, h = cut.size
    lights = []
    if meta and not meta[5]:
        g = max(0.0, min(2.5, meta[4]))
        # (only as far as his mark and his eyes face the eye: tools/unfinished2_seen.ts; none glowing through his back)
        cm = max(0.0, min(1.0, (meta[6] + 0.05) / 0.3)) if len(meta) > 6 else 1.0
        ce = max(0.0, min(1.0, (meta[7] + 0.05) / 0.3)) if len(meta) > 7 else 1.0
        if g > 0.12 and meta[0] >= 0 and cm > 0.05:
            mx, my = (meta[0] - x0) / 2, (meta[1] - y0) / 2
            lights.append({'x': round(mx, 2), 'y': round(my, 2), 'r': 27, 'color': '#ff4f8a', 'a': round(min(0.6, 0.36 * g) * cm, 3)})
            lights.append({'x': round(mx, 2), 'y': round(my, 2), 'r': 9, 'color': '#ffb070', 'a': round(min(0.5, 0.32 * g) * cm, 3)})
        if g > 0.12 and meta[2] >= 0 and ce > 0.05:
            lights.append({'x': round((meta[2] - x0) / 2, 2), 'y': round((meta[3] - y0) / 2, 2), 'r': 6, 'color': '#ff4f8a', 'a': round(min(0.6, 0.42 * g) * ce, 3)})
    part = {'w': w // 2, 'h': h // 2, 'ax': (ax - x0) // 2, 'ay': (ay - y0) // 2, 'density': 2, 'lights': lights,
            'aura': {'x': (ax - x0) // 2, 'y': (ay - y0) // 2 - 60, 'r': 70, 'color': '#ff3a78', 'a': 0.18 if lights else 0.0}}
    key = json.dumps(part, sort_keys=True)
    pi = part_of.get(key)
    if pi is None:
        pi = len(parts)
        parts.append(part)
        part_of[key] = pi
    if cur is None:
        cur = [Image.new('RGBA', (SHEET, SHEET), (0, 0, 0, 0)), 0, 0, 0, 0]
    im, x, y, row, wide = cur
    if x + w > SHEET:
        y += row
        x = 0
        row = 0
    if y + h > SHEET:
        close()
        cur = [Image.new('RGBA', (SHEET, SHEET), (0, 0, 0, 0)), 0, 0, 0, 0]
        im, x, y, row, wide = cur
    im.paste(cut, (x, y))
    fi = len(frames)
    frames.append([len(sheets), x, y, w, h, pi])
    cur = [im, x + w, y, max(row, h), max(wide, x + w)]
    return fi


for v, view in enumerate(VIEWS):
    for l, (name, fps) in enumerate(LISTS):
        if v > 0 and name in FRONT_ONLY:
            continue
        d = os.path.join(SRC, view, name)
        info = json.load(open(os.path.join(d, 'info.json')))
        meta = {}
        for mf in glob.glob(os.path.join(d, 'meta_*.json')):
            meta.update(json.load(open(mf)))
        n = info['n']
        for i in range(n):
            img = Image.open(os.path.join(d, '%03d.png' % i)).convert('RGBA')
            fi = take(img, info['ax'], info['ay'], meta.get(str(i)))
            at += [v, l, i, fi]
            # (which sheets each side's list is on, for the game to take in only those it shows: baked_figure.gd `want`)
            g = groups.setdefault('%d:%d' % (v, l), [])
            if frames[fi][0] not in g:
                g.append(frames[fi][0])
        lens[v][l] = n
        close()
        print(view, name, n, 'frames;', len(frames), 'in all,', len(sheets), 'sheets', flush=True)

# (FETCHED AS HE IS SHOWN, not all held while the hero is near: eight sides of him are too many to hold at once on a phone. Only
# those of his sheets he is shown from are taken in, let go of a few seconds after: baked_figure.gd `lazy`, monsters.gd)
out = {'mark': 'godot', 'figure': NAME, 'sheets': sheets, 'frames': frames, 'parts': parts, 'lens': lens, 'at': at, 'groups': groups}
json.dump(out, open(os.path.join(DST, NAME + '.json'), 'w'), separators=(',', ':'))
# (his lists, as the game reads them: monsters/lists.json)
lp = os.path.join(DST, 'lists.json')
L = json.load(open(lp))
L[NAME] = {'sides': len(VIEWS), 'lists': [{'name': n, 'fps': f} for n, f in LISTS]}
json.dump(L, open(lp, 'w'), indent=1, ensure_ascii=False)
size = sum(os.path.getsize(os.path.join(DST, s)) for s in sheets)
print('baked %s: %d frames, %d sheets, %.1f MB of PNG' % (NAME, len(frames), len(sheets), size / 1048576))
