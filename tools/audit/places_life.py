#!/usr/bin/env python3
"""Audit (art-places): the life recorded in each place's look (assets/looks/<look>.json, format 2): how many of its things
move (runs of pictures with an fps, in the ground list and among what stands), at what frame rates, and how many frames
each run has (a run of 2-4 frames reads as flicker; the game runs at 30). Usage: python3 tools/audit/places_life.py"""
import json, gzip, os, collections
L = 'godot/assets/looks'
names = ['town', 'campclear', 'rim', 'final', 'practice', 'floor1v4', 'floor2v3', 'floor3v4', 'floor4v4', 'floor5v4', 'floor6v3', 'floor7v3_lookouts',
         'floor8v3', 'floor9', 'floor10v3'] + ['floor%d' % n for n in range(11, 19)] + ['floor19v2', 'floor20']
def load(n):
    p = f'{L}/{n}.json'
    if os.path.exists(p): return json.load(open(p))
    if os.path.exists(p + '.gz'): return json.load(gzip.open(p + '.gz'))
print('look\tformat\tsample rate\tmoving things\tfps seen\tframes per run (min/median/max)')
for n in names:
    d = load(n)
    if d is None:
        print(n, 'no json'); continue
    fps = collections.Counter(); frames = []
    def walk(o):
        if isinstance(o, dict):
            if 'fps' in o:
                fps[o['fps']] += 1
                for k in ('pics', 'frames', 'p'):
                    if isinstance(o.get(k), list): frames.append(len(o[k])); break
            for v in o.values(): walk(v)
        elif isinstance(o, list):
            for v in o: walk(v)
    walk(d.get('items', [])); walk(d.get('ground', []))
    fr = sorted(frames)
    med = fr[len(fr)//2] if fr else '-'
    print(f"{n}\t{d.get('format',1)}\t{d.get('rate','-')}\t{sum(fps.values())}\t{dict(fps)}\t{(fr[0] if fr else '-')}/{med}/{(fr[-1] if fr else '-')}")
