# Audit: the first minutes' film (check_audit_sound.gd part first): every sound started, in order, with its time; the stretches
# over 5 s with nothing started but the music; sounds that begin more than 0.15 s into their file (every_audio_file.tsv head_s:
# heard that late after the thing they belong to); the same sound started twice at once (within 50 ms).
#   first_minutes.py <log.txt> <every_audio_file.tsv> > out.txt
import sys, re, csv, collections
log = [l.split() for l in open(sys.argv[1], errors='replace') if l.startswith('AUDITSTART ')]
head = {r['file'].split('/')[-1].rsplit('.', 1)[0]: float(r['head_s']) for r in csv.DictReader(open(sys.argv[2]), delimiter='\t')}
starts = [(float(p[1]), p[-2], p[-1]) for p in log]
print(f"{len(starts)} sounds started from {starts[0][0]:.1f} s to {starts[-1][0]:.1f} s")
by = collections.Counter(re.sub(r'_\d+$', '', n) for _, n, _ in starts)
print('most started:', ', '.join(f'{k} {v}' for k, v in by.most_common(25)))
print('\n## stretches over 5 s with nothing started (music only)')
prev = starts[0][0]
for t, n, b in starts[1:]:
    if t - prev > 5.0: print(f"{prev:7.1f} to {t:7.1f} s: {t - prev:.1f} s")
    prev = t
print('\n## started late (more than 0.15 s of silence at the head of its file)')
late = collections.Counter(n for _, n, _ in starts if head.get(n, 0) > 0.15)
for n, c in late.most_common(): print(f"{n}: {head[n]:.2f} s late, started {c} times")
print('\n## the same sound twice at once (same name within 50 ms)')
twice = collections.Counter()
last = {}
for t, n, b in starts:
    k = re.sub(r'_\d+$', '', n)
    if k in last and t - last[k] < 0.05: twice[k] += 1
    last[k] = t
for k, c in twice.most_common(): print(f"{k}: {c} times")
print('\n## every sound, in order')
for t, n, b in starts: print(f"{t:8.3f} {n} ({b})")
