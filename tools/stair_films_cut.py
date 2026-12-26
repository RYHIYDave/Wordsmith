#!/usr/bin/env python3
"""THE STAIRWELL FILMS CUT (fix/stair-films; the places audit of 13 Dec 2026, its section 7.3).

Each laying's stairwell sheet (godot/assets/looks/<place>_stair.png or .webp, with <place>_stair_pics.json[.gz]) holds the films of
every place the stairs may open (the look's `stairs`, one film each), packed together into one picture up to 4096 x 9805: 161 MB
once loaded, for the one film the boss's fall opens. This cuts it, with every picture as it is, into one sheet a film:
<place>_stair_<k>.<ext> and <place>_stair_<k>_pics.json[.gz], k the stairwell's place in the look's `stairs`. Each sheet holds the
pictures its film shows, each cut from the old sheet by the rectangle the old list gives and laid on the new sheet (rows, at most
4096 wide and 4096 tall, 2 px apart), its anchor as before. Same format as the old (PNG; WebP lossless for the packed layings);
the lists gzipped where the old was.

With --check: nothing written; every film's every picture compared dot for dot, new sheet against old (and the anchors), for the
layings whose cut sheets are there.

  python3 tools/stair_films_cut.py [--check]   (from the repository root)

The old whole sheets are kept, not shipped: set_aside/stair_films/ (outside godot/, so not in the app), moved there by the first
run (`git mv` it after); the cut is made from them, so the tool runs again the same. Only the layings the game lays
(godot/assets/newfloor/layouts.json); a laying with no sheet of its own (floor1v4_n2) goes by its `same` there.
"""
import gzip, io, json, os, sys
from PIL import Image

LOOKS = 'godot/assets/looks'
OLD = 'set_aside/stair_films'
MAXW = 4096
MAXH = 4096
GAP = 2


def jload(path):
    if os.path.exists(path):
        return json.load(open(path))
    if os.path.exists(path + '.gz'):
        return json.load(gzip.open(path + '.gz'))
    return None


def jsave(path, data, gz):
    text = json.dumps(data, separators=(',', ':'))
    if gz:
        with gzip.open(path + '.gz', 'wb') as f:
            f.write(text.encode())
    else:
        open(path, 'w').write(text)


def sheet_of(place):
    for ext in ('png', 'webp'):
        for d in (OLD, LOOKS):
            p = f'{d}/{place}_stair.{ext}'
            if os.path.exists(p):
                return p, ext
    return None, None


def move_old(place):
    """The old whole sheet and its list from the looks to set_aside/stair_films/ (and its .import dropped: not imported there)."""
    os.makedirs(OLD, exist_ok=True)
    for f in os.listdir(LOOKS):
        if f.startswith(place + '_stair.') or f.startswith(place + '_stair_pics.'):
            if f.endswith('.import'):
                os.remove(f'{LOOKS}/{f}')
            else:
                os.replace(f'{LOOKS}/{f}', f'{OLD}/{f}')


def films_of(place):
    look = jload(f'{LOOKS}/{place}.json')
    return [] if look is None else [(k, s['film']) for k, s in enumerate(look.get('stairs', [])) if s.get('film')]


def pack(keys, pics):
    """Rows, tallest first: {key: (x, y)} and the sheet's size."""
    order = sorted(keys, key=lambda k: (-pics[k][3], -pics[k][2], k))
    at, x, y, row, w = {}, 0, 0, 0, 0
    for k in order:
        pw, ph = pics[k][2], pics[k][3]
        if x > 0 and x + pw > MAXW:
            x, y, row = 0, y + row + GAP, 0
        at[k] = (x, y)
        x += pw + GAP
        row = max(row, ph)
        w = max(w, x - GAP)
    h = y + row
    if w > MAXW or h > MAXH:
        raise SystemExit(f'a film does not fit in {MAXW} x {MAXH}: {w} x {h}')
    return at, (w, h)


def cut(place, write=True):
    src, ext = sheet_of(place)
    if src is None:
        return None
    old = Image.open(src).convert('RGBA')
    d = os.path.dirname(src)
    pics_path = f'{d}/{place}_stair_pics.json'
    gz = not os.path.exists(pics_path)
    pics = jload(pics_path)
    report = []
    for k, film in films_of(place):
        keys = sorted(set(film['frames']))
        at, size = pack(keys, pics)
        sheet = Image.new('RGBA', size, (0, 0, 0, 0))
        new_pics = {}
        for key in keys:
            x, y, w, h, ax, ay = pics[key]
            sheet.paste(old.crop((x, y, x + w, y + h)), at[key])
            new_pics[key] = [at[key][0], at[key][1], w, h, ax, ay]
        out = f'{LOOKS}/{place}_stair_{k}.{ext}'
        if write:
            if ext == 'webp':
                sheet.save(out, 'WEBP', lossless=True, quality=100, method=6, exact=True)
            else:
                sheet.save(out, 'PNG', optimize=True)
            jsave(f'{LOOKS}/{place}_stair_{k}_pics.json', new_pics, gz)
        report.append((k, len(film['frames']), len(keys), size))
    same, frames = compare(place)
    return report, same, frames


def compare(place):
    """Every film's every picture, its cut sheet against the old whole one, dot for dot, and its anchor: (all equal, count)."""
    src, ext = sheet_of(place)
    if src is None:
        return None, 0
    old = Image.open(src).convert('RGBA')
    pics = jload(f'{os.path.dirname(src)}/{place}_stair_pics.json')
    n, bad = 0, 0
    for k, film in films_of(place):
        newp = jload(f'{LOOKS}/{place}_stair_{k}_pics.json')
        new = Image.open(f'{LOOKS}/{place}_stair_{k}.{ext}').convert('RGBA')
        if new.width > MAXW or new.height > MAXH:
            bad += 1
        for key in film['frames']:
            x, y, w, h, ax, ay = pics[key]
            nx, ny, nw, nh, nax, nay = newp[key]
            n += 1
            if (w, h, ax, ay) != (nw, nh, nax, nay) or old.crop((x, y, x + w, y + h)).tobytes() != new.crop((nx, ny, nx + w, ny + h)).tobytes():
                bad += 1
    return bad == 0, n


def main():
    check = '--check' in sys.argv
    lay = json.load(open('godot/assets/newfloor/layouts.json'))
    places = sorted(e['name'] for v in lay.values() for e in v['layings'] if sheet_of(e['name'])[0] is not None)
    for place in places:
        if not check:
            move_old(place)
        if check:
            same, n = compare(place)
            print(f'STAIRCUT {place}: {n} frames compared, {"all the same" if same else "DIFFERENT"}')
            continue
        report, same, n = cut(place, write=True)
        for k, frames, distinct, size in report:
            print(f'STAIRCUT {place} film {k}: {frames} frames, {distinct} pictures, sheet {size[0]} x {size[1]}')
        print(f'STAIRCUT {place}: {n} frames compared dot for dot, {"all the same" if same else "DIFFERENT"}')


if __name__ == '__main__':
    main()
