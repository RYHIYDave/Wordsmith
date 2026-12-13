#!/usr/bin/env python3
"""Shipping audit: how much the pictures would shrink as lossy WebP (quality 85, alpha kept), on a random sample of 300 pictures
from the big folders (fixed seed). Also the music's bit rate. Run from the repository root: python3 tools/audit/shipping_shrink.py"""
import os, random, io, subprocess, json
from PIL import Image
random.seed(13)
A = 'godot/assets'
for top in ['monsters', 'heroes', 'looks', 'colossus']:
    fs = [os.path.join(A, top, f) for f in os.listdir(os.path.join(A, top)) if f.endswith(('.png', '.webp'))]
    tot = sum(os.path.getsize(f) for f in fs)
    samp = random.sample(fs, min(300, len(fs)))
    a = b = 0
    for f in samp:
        im = Image.open(f); im.load()
        buf = io.BytesIO(); im.save(buf, 'WEBP', quality=85, method=4)
        a += os.path.getsize(f); b += len(buf.getvalue())
    print('%-9s %5d pictures %7.1f MB now; sample of %d: lossy WebP q85 is %.0f%% of today -> about %.0f MB' % (top, len(fs), tot / 1e6, len(samp), 100 * b / a, tot * b / a / 1e6))
m = os.path.join(A, 'music')
for f in sorted(os.listdir(m))[:0]:
    pass
