"""The table of tools/gqueen_ranged.sh: each move of hers against one who keeps away: how often begun, how often it struck him, made him move, brought her two tiles nearer, or did nothing."""
import glob, json, sys
d, h = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else 'far'
L = [l for f in sorted(glob.glob(f'{d}/{h}_*.log')) for l in open(f, errors='replace')]
for e in sorted({l.strip() for l in L if 'SCRIPT ERROR' in l})[:4]: print(e)
R = [json.loads(l[7:]) for l in L if l.startswith('RANGED {')]
R = [r for r in R if r['why'] in ('won', 'fell') or r['t'] > 20]
print(f"{h}: {len(R)} fights; {min(r['t'] for r in R):.0f} to {max(r['t'] for r in R):.0f} s, middle {sorted(r['t'] for r in R)[len(R) // 2]:.0f}; falls {sum(r['falls'] for r in R)}; not won {sum(not r['won'] for r in R)}; "
      f"worst blow {100 * max(r['worst'] for r in R):.0f}% ({max(R, key=lambda r: r['worst'])['worst_by']})")
n = sum(r['d']['n'] for r in R)
print(f"   he stood {sum(r['d']['sum'] for r in R) / n:.1f} tiles off (nearer than 4.5: {100 * sum(r['d']['near'] for r in R) / n:.0f}% of the time, 5.5 to 8.5: {100 * sum(r['d']['band'] for r in R) / n:.0f}%); "
      f"she only walked after him at most {max(r['vain']['longest'] for r in R):.1f} s at a stretch, stood still {max(r['vain']['stands'] for r in R):.1f} s; out of the picture {max(r['pic']['longest'] for r in R):.1f} s at most, he {max(r['pic']['hero_out'] for r in R):.1f} s")
print('   shots ' + ', '.join(f"{k} {sum(r['shots'][k] for r in R)}" for k in ('n', 'hit', 'spent', 'stopped', 'seen')))
M = {}
for r in R:
    for m in r['moves']: M.setdefault(m['id'], []).append(m)
for k, v in sorted(M.items(), key=lambda q: -len(q[1])):
    c = len(v); hit = sum(m['hit'] > 0 for m in v); mv = sum(m['moved'] or m['hit'] > 0 for m in v); nr = sum(m.get('near', 0) >= 2 for m in v)
    no = sum(not (m['moved'] or m['hit'] > 0 or m.get('near', 0) >= 2) for m in v)
    print(f"   {k}: {c} times, from {sum(m['d'] for m in v) / c:.1f} tiles; strikes him {hit} ({hit / c:.2f}), {100 * sum(m['took'] for m in v) / max(1, hit):.0f}% each time; he has to move or answer {mv}; she comes two tiles nearer {nr}; nothing {no}")
