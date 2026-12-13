#!/usr/bin/env python3
"""Audit (art-heroes, 13 Dec 2026): every baked hero group's lists, per side: frames held, how many are truly
different pictures (pixel hash), the longest run of one picture held, and the 'beats' (picture changes) per second
when played at the game's 30 a second. Usage: python3 tools/audit/hero_frames.py [group ...] > out.tsv"""
import json, sys, os, hashlib
from PIL import Image
D = os.path.join(os.path.dirname(__file__), '..', '..', 'godot', 'assets', 'heroes')
SIDES = ["front", "back", "toward", "frontL", "sideL", "backL", "away", "side"]
_img = {}
def sheet(name):
    if name not in _img:
        _img[name] = Image.open(os.path.join(D, name)).convert('RGBA')
    return _img[name]
def h(name, x, y, w, hh):
    return hashlib.md5(sheet(name).crop((x, y, x + w, y + hh)).tobytes() + bytes([w % 256, hh % 256])).hexdigest()
def group(g, place='dungeon', cls=''):
    d = json.load(open(os.path.join(D, g + '.json')))
    keys = d['keys']; ki = -1; key = None
    for n, k in enumerate(keys):
        if k['place'] == place and (cls == '' or k.get('cls', '') == cls) and (key is None or (key['vet'] and not k['vet'])):
            key, ki = k, n
    if key is None:
        key, ki = keys[0], 0
    lists = [[[None] * int(n) for n in side] for side in key['lens']]
    at = key['at']
    for i in range(0, len(at), 4):
        lists[at[i]][at[i + 1]][at[i + 2]] = ('f', at[i + 3])
    for pi, pk in enumerate(d.get('packs', [])):
        pat = pk['at']
        for n in range(0, len(pat), 5):
            if pat[n] != ki: continue
            lists[pat[n + 1]][pat[n + 2]][pat[n + 3]] = ('p', pi, pat[n + 4])
    def hashof(ref):
        if ref is None: return 'MISSING'
        if ref[0] == 'f':
            f = d['frames'][ref[1]]; return h(d['sheets'][f[0]], f[1], f[2], f[3], f[4])
        pk = d['packs'][ref[1]]; f = pk['frames'][ref[2]]
        return h(pk['sheet'], f[0], f[1], f[2], f[3])
    out = []
    for s, per in enumerate(lists):
        for li, refs in enumerate(per):
            if not refs: continue
            hs = [hashof(r) for r in refs]
            changes = sum(1 for i in range(len(hs)) if hs[i] != hs[i - 1])  # looped
            run = best = 1
            for i in range(1, len(hs)):
                run = run + 1 if hs[i] == hs[i - 1] else 1; best = max(best, run)
            holds = []
            r = 1
            for i in range(1, len(hs)):
                if hs[i] == hs[i-1]: r += 1
                else: holds.append(r); r = 1
            holds.append(r)
            out.append(dict(group=g, key=key['place'] + ('/vet' if key['vet'] else ''), side=SIDES[s] if len(lists) == 8 else str(s), list=li,
                            n=len(hs), distinct=len(set(hs)), maxhold=best, beats_per_s=round(changes * 30.0 / len(hs), 1),
                            holds=','.join(map(str, holds[:40])), missing=hs.count('MISSING'), packed=sum(1 for r in refs if r and r[0] == 'p')))
    return out
if __name__ == '__main__':
    gs = sys.argv[1:] or sorted(f[:-5] for f in os.listdir(D) if f.endswith('.json') and f not in ('clips.json', 'spells.json') and not f.endswith('_fx.json'))
    cols = ['group', 'key', 'side', 'list', 'n', 'distinct', 'maxhold', 'beats_per_s', 'missing', 'packed', 'holds']
    print('\t'.join(cols))
    for g in gs:
        try:
            rows = group(g)
        except Exception as e:
            print(g + '\tERROR\t' + repr(e)); continue
        for r in rows:
            print('\t'.join(str(r[c]) for c in cols))
        sys.stdout.flush()
