#!/usr/bin/env python3
"""Audit (art-places): group godot/assets/looks by look name; files, bytes on disk, and memory once decoded
(RGBA8: Godot imports these lossless, compress/mode=0, so w*h*4). Ground blocks (_g_) are streamed near the hero
(look.gd _stream_blocks), so they are counted apart from the sheets, which load whole.
Usage: python3 tools/audit/places_files.py [godot/assets/looks] > out.tsv"""
import os, re, sys, collections
from PIL import Image
root = sys.argv[1] if len(sys.argv) > 1 else 'godot/assets/looks'
G = collections.defaultdict(lambda: dict(files=0, disk=0, sheet_mem=0, blocks=0, block_mem=0, block_disk=0))
for f in os.listdir(root):
    if f.endswith('.import'):
        continue
    m = re.match(r'^(.*?)(_g_-?\d+_-?\d+)?\.(png|webp|json|json\.gz|jpg)$', f)
    name = m.group(1) if m else f
    name = re.sub(r'_pics$', '', name)
    p = os.path.join(root, f)
    g = G[name]; sz = os.path.getsize(p)
    g['files'] += 1; g['disk'] += sz
    if f.endswith(('.png', '.webp')):
        try:
            w, h = Image.open(p).size
        except Exception:
            w = h = 0
        if m and m.group(2):
            g['blocks'] += 1; g['block_mem'] += w*h*4; g['block_disk'] += sz
        else:
            g['sheet_mem'] += w*h*4
print("look\tfiles\tdisk_MB\tsheets_mem_MB\tblocks\tblocks_mem_MB")
for k in sorted(G):
    g = G[k]
    print(f"{k}\t{g['files']}\t{g['disk']/1e6:.2f}\t{g['sheet_mem']/1e6:.1f}\t{g['blocks']}\t{g['block_mem']/1e6:.1f}")
