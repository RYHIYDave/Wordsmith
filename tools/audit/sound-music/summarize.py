# Audit: the per-file measurements (every_audio_file.tsv) summed up by group, and the outliers listed.
import csv, re, collections, statistics as st, sys
rows = list(csv.DictReader(open(sys.argv[1]), delimiter='\t'))
for r in rows:
    for k in ['secs', 'mean_db', 'active_db', 'peak_db', 'head_s', 'tail_db']: r[k] = float(r[k])
    r['clipped'] = int(r['clipped'])
def grp(f):
    for p, g in [('assets/sound/', 'effects (assets/sound)'), ('assets/voices/hero/', 'hero lines'), ('assets/voices/town/', 'town lines'),
                 ('assets/voices/wsboss/', 'Twisted Wordsmith lines'), ('assets/voices/real/', 'boss lines (real voices)'), ('assets/voices/', 'boss lines (old, retro)')]:
        if f.startswith(p): return g
    return 'music'
G = collections.defaultdict(list)
for r in rows: G[grp(r['file'])].append(r)
print('## groups')
for g, l in G.items():
    print(f"{g}: {len(l)} files; formats {dict(collections.Counter((r['codec'], r['rate'], r['ch']) for r in l))}; "
          f"active level median {st.median(r['active_db'] for r in l):.1f} dB (range {min(r['active_db'] for r in l):.1f} to {max(r['active_db'] for r in l):.1f}); "
          f"peak max {max(r['peak_db'] for r in l):.1f}; files with clipped samples {sum(1 for r in l if r['clipped'] > 0)}; "
          f"late starts (>0.1 s silence) {sum(1 for r in l if r['head_s'] > 0.1)}; tails cut (last 20 ms over -30 dB) {sum(1 for r in l if r['tail_db'] > -30)}")
fx = G['effects (assets/sound)']
def name(f): return re.sub(r'_\d+\.mp3$', '', f.split('/')[-1])
by = collections.defaultdict(list)
for r in fx: by[name(r['file'])].append(r)
print('\n## effects: clipped (samples at full scale)')
for r in sorted(fx, key=lambda r: -r['clipped']):
    if r['clipped'] > 0: print(f"{r['file'].split('/')[-1]}\t{r['clipped']} samples\tpeak {r['peak_db']}")
print('\n## effects: late starts (silence at the head over 0.1 s)')
for r in sorted(fx, key=lambda r: -r['head_s']):
    if r['head_s'] > 0.1: print(f"{r['file'].split('/')[-1]}\t{r['head_s']:.2f} s of {r['secs']:.2f}")
print('\n## effects: cut-off tails (last 20 ms peak over -30 dB)')
for r in sorted(fx, key=lambda r: -r['tail_db']):
    if r['tail_db'] > -30: print(f"{r['file'].split('/')[-1]}\t{r['tail_db']:.1f} dB\t{r['secs']:.2f} s")
print('\n## effects: names whose takes differ by more than 6 dB (active level)')
for n, l in sorted(by.items()):
    a = [r['active_db'] for r in l]
    if len(a) > 1 and max(a) - min(a) > 6: print(f"{n}\t{len(l)} takes\t{min(a):.1f} to {max(a):.1f} dB")
med = st.median(r['active_db'] for r in fx)
print(f'\n## effects: names far from the median ({med:.1f} dB active), by their takes\' mean: over +6 or under -10')
for n, l in sorted(by.items(), key=lambda kv: st.mean(r['active_db'] for r in kv[1])):
    m = st.mean(r['active_db'] for r in l)
    if m > med + 6 or m < med - 10: print(f"{n}\t{m:.1f} dB\t({len(l)} takes)")
print('\n## effects: single-take names (no variation)')
print(' '.join(sorted(n for n, l in by.items() if len(l) == 1)))
print('\n## voices: outliers by group (active level beyond 6 dB of the group median)')
for g in ['hero lines', 'boss lines (real voices)', 'boss lines (old, retro)', 'town lines', 'Twisted Wordsmith lines']:
    l = G[g]; m = st.median(r['active_db'] for r in l)
    out = [r for r in l if abs(r['active_db'] - m) > 6]
    print(f"{g}: median {m:.1f}; {len(out)} beyond 6 dB: " + ', '.join(f"{r['file'].split('/')[-1]} {r['active_db']:.1f}" for r in sorted(out, key=lambda r: r['active_db'])[:20]))
    late = [r for r in l if r['head_s'] > 0.25]
    print(f"   late starts over 0.25 s: {len(late)}: " + ', '.join(f"{r['file'].split('/')[-1]} {r['head_s']:.2f}" for r in sorted(late, key=lambda r: -r['head_s'])[:12]))
    clip = [r for r in l if r['clipped'] > 0]
    print(f"   clipped: {len(clip)}: " + ', '.join(f"{r['file'].split('/')[-1]} {r['clipped']}" for r in clip[:12]))
