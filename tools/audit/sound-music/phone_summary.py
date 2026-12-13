# Audit: phone_speaker_share.tsv summed up: music worst first, the played effects (by name, takes averaged) worst first, voices.
import csv, re, statistics as st, sys
rows = list(csv.DictReader(open(sys.argv[1]), delimiter='\t'))
unplayed = set(open(sys.argv[2]).read().split()) - {'stagger_hit'}
nm = lambda f: re.sub(r'_\d+\.mp3$', '', f.split('/')[-1])
print('## Music, worst first: energy share above 300 Hz, what is left above 300 Hz and above 500 Hz (dB)')
for r in sorted([r for r in rows if '/music/' in r['file']], key=lambda r: float(r['left300_db'])):
    print(f"{r['file'].split('/')[-1]}\t{r['above300_pct']}%\t{r['left300_db']}\t{r['left500_db']}")
fx = {}
for r in rows:
    if '/sound/' in r['file'] and r['above300_pct'] and nm(r['file']) not in unplayed: fx.setdefault(nm(r['file']), []).append(r)
lst = sorted(((k, st.mean(float(x['left300_db']) for x in v), st.mean(float(x['left500_db']) for x in v)) for k, v in fx.items()), key=lambda t: t[1])
print(f'\n## Played effects ({len(lst)} names), worst first: left above 300 Hz, above 500 Hz (dB); median {st.median(t[1] for t in lst):.1f}')
for k, a, b in lst: print(f'{k}\t{a:.1f}\t{b:.1f}')
v = [r for r in rows if '/voices/' in r['file'] and r['above300_pct']]
print(f"\n## Boss and Twisted Wordsmith lines: median left above 300 Hz {st.median(float(r['left300_db']) for r in v):.1f} dB; worst:")
for r in sorted(v, key=lambda r: float(r['left300_db']))[:10]: print(f"{r['file'].split('/')[-1]}\t{r['left300_db']}\t{r['left500_db']}")
