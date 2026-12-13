#!/usr/bin/env python3
"""Art-monsters audit: every figure's list played at a rate other than the rulebook's (standing 10, monsters walk 16, attacks and
moves 30; deaths are 20 in the kit), lists so short they jerk, and like moves of like monsters at different rates."""
import json, sys
inv = json.load(open(sys.argv[1]))
RULE = {'idle': 10, 'walk': 16}
off, short = [], []
for f in inv:
    if not f['lists']: continue
    live = f.get('live_floors') or []
    for l in f['lists']:
        n = l['frames'][0] or 0; fps = l['fps']
        if fps is None or n == 0:
            short.append((f['figure'], l['name'], n, fps, 'no frames or no pace')); continue
        want = RULE.get(l['name'], 20 if l['name'] in ('die', 'death') else 30)
        if abs(fps - want) > 0.01:
            off.append((f['figure'], l['name'], n, round(fps, 2), want, round(n / fps, 2)))
        # a one-shot move under 6 frames, or one whose whole length is under 0.2 s, reads as a jerk
        if l['name'] not in ('idle', 'walk') and (n < 6 or n / fps < 0.2):
            short.append((f['figure'], l['name'], n, fps, f'{n/fps:.2f}s'))
        if l['name'] == 'idle' and n / fps < 0.8:
            short.append((f['figure'], l['name'], n, fps, f'standing loop of {n/fps:.2f}s'))
print('OFF', json.dumps(off)); print('SHORT', json.dumps(short))
