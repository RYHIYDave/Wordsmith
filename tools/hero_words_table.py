#!/usr/bin/env python3
"""THE SIX WORDS' MEASURES PUT TOGETHER: python3 tools/hero_words_table.py <logs of check_hero_words.gd --part=front / behind ...>
For each word: how much damage a hero's attack (front) or whole fight (behind) does, and behind also what he loses, against the same hero with no word (1.00), the mean of all
heroes and attacks measured, by level and scene. Then the line every new word is held to: none above 1.25 x the best of today, none under the weakest."""
import collections, json, sys
NEW = ['lurking', 'defiant', 'dueling', 'ruthless', 'vengeful', 'unholy']
R = {'HWFRONT': collections.defaultdict(list), 'HWBEHIND': collections.defaultdict(list), 'TOOK': collections.defaultdict(list)}
lost = collections.defaultdict(dict)
for f in sys.argv[1:]:
    for l in open(f, errors='replace'):
        k = l.split(' ', 1)[0]
        if k in R:
            d = json.loads(l.split(' ', 1)[1]); at = (d['word'], d['lv'], d['scene']); R[k][at].append(d['k'])
            if k == 'HWBEHIND': lost[(f, d['scene'])][d['word']] = (at, d['took'])
# (the very first fight on a floor is a milder one: what he loses is held against his losses with the words that only hurt)
for v in lost.values():
    b = [v[w][1] for w in ('power', 'fire', 'precise') if w in v]
    for at, t in v.values(): R['TOOK'][at].append(t / (sum(b) / len(b)))
def mean(v): return sum(v) / len(v)
for name, T in R.items():
    if not T: continue
    print(f"\n{dict(HWFRONT='IN FRONT: damage', HWBEHIND='BEHIND: damage of the whole fight', TOOK='BEHIND: what the hero loses, beside Power, Flame and Precise')[name]} (no word = 1.00)")
    cols = [(l, s) for l in (10, 20, 50) for s in ('one', 'crowd', 'boss') if any(k[1:] == (l, s) for k in T)]
    words = sorted({k[0] for k in T}, key=lambda w: (w in NEW, NEW.index(w) if w in NEW else 0, w))
    print('word'.ljust(12) + ''.join(f'{l}/{s}'.rjust(10) for l, s in cols) + '   mean')
    M = {w: [mean(T[(w, *c)]) if T.get((w, *c)) else None for c in cols] for w in words}
    for w in words: print(w.ljust(12) + ''.join(('-' if v is None else f'{v:.2f}').rjust(10) for v in M[w]) + f"{mean([v for v in M[w] if v is not None]):7.2f}")
    if name == 'TOOK': continue
    old = [w for w in words if w not in NEW]
    for i, c in enumerate(cols):
        o = {w: M[w][i] for w in old if M[w][i] is not None}
        if not o: continue
        hi, lo = max(o, key=o.get), min(o, key=o.get)
        for w in NEW:
            v = M.get(w, [None] * len(cols))[i]
            if v is not None and (v > 1.25 * o[hi] or v < o[lo] - 0.02): print(f'  OUT: {w} at {c[0]} {c[1]}: {v:.2f}; best today {hi} {o[hi]:.2f}, weakest {lo} {o[lo]:.2f}')
