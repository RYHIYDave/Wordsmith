#!/usr/bin/env python3
"""INDEXED SHEETS (13 Dec 2026, the launch audit's memory blocker): a figure's sheets made one byte a dot, dot for dot the same.

    python3 tools/godot_index_sheets.py <figure> [--dir godot/assets/monsters]

Reads <dir>/<figure>.json and every sheet it names (<figure>-N.png, RGBA or palette PNGs). Writes, beside them and under new names
(the figure's own sheets are never touched):
    indexed/<figure>-N.png      one greyscale PNG a sheet, in a folder of its own: each dot the index of its colour in the figure's
                                palette; index 0 = clear (a folder of their own so that the export can leave out a figure's own
                                sheets by one pattern, "assets/monsters/<figure>-*.png", and none of these)
    indexed/<figure>-palette.png  the figure's palette, 256 x 1 RGBA: dot k the colour of index k (dot 0 fully clear)
    <figure>.indexed.json   {"sheets": [...], "palette": "...", "colors": n, "source": [...]}: what baked_figure.gd reads when
                            INDEXED_SHEETS is on.
Every dot whose alpha is 0 is index 0 (drawn, it leaves what is under it as it was: its colour counts for nothing). Every other dot
keeps its exact RGBA through the palette; each sheet is read back and checked dot for dot before the tool says it is done. Stops if
the figure has more than 255 colours that are not clear."""
import sys, os, json
import numpy as np
from PIL import Image

def main():
    args = sys.argv[1:]
    if not args:
        print(__doc__); sys.exit(1)
    fig = args[0]
    d = args[args.index('--dir') + 1] if '--dir' in args else os.path.join(os.path.dirname(__file__), '..', 'godot', 'assets', 'monsters')
    data = json.load(open(os.path.join(d, fig + '.json')))
    sheets = data['sheets']
    rgba = [np.array(Image.open(os.path.join(d, s)).convert('RGBA')) for s in sheets]
    # the figure's colours, clear ones left out, in a fixed order (by count over all its sheets, then by value) so that a run again
    # gives the same files
    counts = {}
    for a in rgba:
        flat = a.reshape(-1, 4)
        flat = flat[flat[:, 3] > 0]
        key = flat.view(np.uint32).ravel() if flat.size else np.zeros(0, np.uint32)
        u, c = np.unique(key, return_counts=True)
        for k, n in zip(u.tolist(), c.tolist()):
            counts[k] = counts.get(k, 0) + n
    if len(counts) > 255:
        sys.exit(f'{fig}: {len(counts)} colours that are not clear: more than one byte can hold; left as it is')
    order = sorted(counts, key=lambda k: (-counts[k], k))
    pal = np.zeros((256, 4), np.uint8)
    for i, k in enumerate(order):
        pal[i + 1] = np.array([k], np.uint32).view(np.uint8)
    lut = {k: i + 1 for i, k in enumerate(order)}
    os.makedirs(os.path.join(d, 'indexed'), exist_ok=True)
    out_names = []
    for s, a in zip(sheets, rgba):
        flat = a.reshape(-1, 4).copy()
        key = flat.view(np.uint32).ravel()
        idx = np.zeros(key.shape, np.uint8)
        clear = flat[:, 3] == 0
        u, inv = np.unique(key, return_inverse=True)
        m = np.array([lut.get(k, 0) for k in u.tolist()], np.uint8)
        idx = m[inv]
        idx[clear] = 0
        idx = idx.reshape(a.shape[:2])
        name = 'indexed/' + s
        Image.fromarray(idx, 'L').save(os.path.join(d, name), optimize=True)
        # read back and check: every dot's colour through the palette is the sheet's own (a clear dot: clear)
        back = np.array(Image.open(os.path.join(d, name)))
        got = pal[back]
        want = a.copy()
        want[want[:, :, 3] == 0] = 0
        if not np.array_equal(got, want):
            sys.exit(f'{fig}: {name} does not read back the same')
        out_names.append(name)
    Image.fromarray(pal.reshape(1, 256, 4), 'RGBA').save(os.path.join(d, 'indexed', fig + '-palette.png'))
    side = {'sheets': out_names, 'palette': 'indexed/' + fig + '-palette.png', 'colors': len(order), 'source': sheets}
    json.dump(side, open(os.path.join(d, fig + '.indexed.json'), 'w'), indent=1)
    disk_png = sum(os.path.getsize(os.path.join(d, s)) for s in sheets)
    disk_idx = sum(os.path.getsize(os.path.join(d, s)) for s in out_names)
    dots = sum(a.shape[0] * a.shape[1] for a in rgba)
    print(f'{fig}: {len(sheets)} sheets, {len(order)} colours; checked dot for dot; pixels as RGBA8 {dots * 4 / 2**20:.1f} MiB, as indices '
          f'{dots / 2**20:.1f} MiB; on disk PNG {disk_png / 2**20:.1f} MiB, index PNGs {disk_idx / 2**20:.1f} MiB')

if __name__ == '__main__':
    main()
