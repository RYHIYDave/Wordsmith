#!/usr/bin/env python3
"""How the far picture of the Quarry must lie and slide on a laying so that HE, in the far wall, is seen: from the first steps, and again and again
   along the way. Reads what tools/quarry_sight.ts told of each laying; prints for each [where the glass's middle lies on the picture at the start of
   the world, x and y, how much of his way it slides, x and y] and from which steps he is seen; writes both to tools/quarry_sight.json: the places he is seen
   from, each with how much of him is free there (0 to 3), more each time the way opens toward him. quarry_sight.py <dir>"""
import gzip, json, os, sys
import numpy as np
D, PW, HX, FACE = sys.argv[1], 1792, 1002, 150
rd = lambda f: json.load(open(f)) if os.path.exists(f) else json.load(gzip.open(f + '.gz'))
out = {}
for n in ['', '_n1', '_n2', '_n3']:
    P = rd(f'godot/assets/floor6v3{n}/boss.json')['perch']
    V = json.load(open(f'{D}/sight{n}.json'))
    M = np.array([[c == '1' for c in v['s']] for v in V]).reshape(-1, 25, 53)
    M[:, :4, :10] = False; M[:, :5, 46:] = False; M[:, 0:3, 15:38] = False; M[:, 22:, 21:33] = False # (under the screen's own things)
    cx, cy = np.array([v['cx'] for v in V]), np.array([v['cy'] for v in V])
    # (where he himself stands in his wall on the glass, the far wall is empty: quarry_anew.gd)
    his = (abs((P['x'] - P['y']) * 32 - cx) < 900) & (abs((P['x'] + P['y']) * 16 - 160 - cy) < 560)
    M[his] = False
    w = np.array([5.0 if i < 3 else 2.0 if i < 6 else 1.0 for i in range(len(V))])
    best = None
    I = np.cumsum(np.cumsum(np.pad(M.astype(float), ((0, 0), (1, 0), (1, 0))), 1), 2)
    def box(x, y, a, b):
        """How much of a box so wide and high about (x, y) of the screen is open."""
        u0, u1 = np.clip(np.round((x - a / 2 + 636) / 24), 0, 53).astype(int), np.clip(np.round((x + a / 2 + 636) / 24), 0, 53).astype(int)
        v0, v1 = np.clip(np.round((y - b / 2 + 300) / 24), 0, 25).astype(int), np.clip(np.round((y + b / 2 + 300) / 24), 0, 25).astype(int)
        k = np.arange(len(V))
        return (I[k, v1, u1] - I[k, v0, u1] - I[k, v1, u0] + I[k, v0, u0]) * 576 / (a * b)
    for s in np.arange(0.02, 0.34, 0.02):
        for x0 in range(0, PW, 24):
            x = (HX - (x0 + cx * s) + 1100) % PW - 1100
            for t in (0.0, 0.02, 0.05):
                for mid in (330, 370, 410, 450): # (the picture's dot at the glass's middle, half way along)
                    y0 = mid - cy.mean() * t
                    at = y0 + cy * t
                    if at.min() < 294 or at.max() > 504: continue
                    h, b = box(x, FACE - at, 130, 130), box(x, FACE + 110 - at, 380, 130)
                    seen = np.clip(h * 0.75 + b * 0.25, 0, 1) ** 1.5
                    q = (seen * w).sum()
                    if best is None or q > best[0]: best = (q, [int(x0), int(y0), round(float(s), 3), t], seen, h)
    S = [i for i in range(len(V)) if best[3][i] > 0.4]
    out[f'floor6v3{n}'] = {'at': best[1], 'seen': [[V[i]['x'], V[i]['y'], min(3, k * 4 // len(S))] for k, i in enumerate(S)]}
    print(f"floor6v3{n}", best[1], 'score %.1f' % best[0], 'seen from steps', [V[i]['i'] for i in range(len(V)) if best[3][i] > 0.5])
json.dump(out, open('tools/quarry_sight.json', 'w'), separators=(',', ':'))
