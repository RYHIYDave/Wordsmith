#!/usr/bin/env python3
"""Shipping audit: the pictures' size in memory. Every PNG/WebP under godot/assets is imported Lossless (compress/mode=0, checked
in the .import files), so on the GPU each is width x height x 4 bytes (RGBA8, no VRAM compression). Sums that by top folder.
Run from the repository root: python3 tools/audit/shipping_pixels.py"""
import os, collections
from PIL import Image
A = 'godot/assets'
by = collections.Counter(); n = collections.Counter(); big = []
for dp, _, fs in os.walk(A):
    for f in fs:
        if f.endswith(('.png', '.webp')):
            p = os.path.join(dp, f)
            try:
                w, h = Image.open(p).size
            except Exception:
                continue
            top = os.path.relpath(p, A).split('/')[0]
            by[top] += w * h * 4; n[top] += 1
            big.append((w * h * 4, w, h, os.path.relpath(p, A)))
print('folder\tpictures\tGPU_MB_if_all_loaded')
for k, v in sorted(by.items(), key=lambda x: -x[1]):
    print('%s\t%d\t%.0f' % (k, n[k], v / 1e6))
print('ALL\t%d\t%.0f' % (sum(n.values()), sum(by.values()) / 1e6))
big.sort(reverse=True)
print('\nlargest pictures:')
for b in big[:15]:
    print('%.1f MB\t%dx%d\t%s' % (b[0] / 1e6, b[1], b[2], b[3]))
print('\nover 4096 px a side (some older phones cap textures at 4096):', sum(1 for b in big if b[1] > 4096 or b[2] > 4096))
print('over 8192 px a side:', sum(1 for b in big if b[1] > 8192 or b[2] > 8192))
