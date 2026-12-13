#!/usr/bin/env python3
"""Audit (art-heroes, second pass): the words' table from each word's fx2.tsv. python3 fx2_table.py <fx2w dir> > words_table.md"""
import sys, glob, csv
D = sys.argv[1]
print('| word | in front, hit | in front, kill | behind, hit | behind, kill | noise floor (px) |')
print('|---|---|---|---|---|---|')
for d in sorted(glob.glob(f'{D}/auditfx2_--cases_*')):
    w = d.rsplit('_', 1)[1]
    try: rows = list(csv.reader(open(f'{d}/fx2.tsv'), delimiter='\t'))
    except FileNotFoundError: continue
    fl = rows[0][0].split('hit ')[1].split(',')[0]
    t = {r[0]: r for r in rows[2:] if r}
    def cell(k):
        r = t.get(f'{k}_{w}' if False else k.replace('X', w))
        if not r: return '-'
        return f'{r[2]} figures, peak {r[3]} s, seen {r[4]} s, last {r[5]} s'
    print(f'| {w} | ' + ' | '.join(cell(k) for k in ['front_X_hit', 'front_X_kill', 'behind_X_hit', 'behind_X_kill']) + f' | {fl} |')
