"""The portal's signs, stroke for stroke, out of its own code into wheel.h: signs.py <portal_anew.ts>"""
import re, sys
ts = open(sys.argv[1]).read(); body = ts[ts.index('export const SIGNS'):]; body = body[:body.index('\n};')]; f = lambda v: repr(float(v)) + 'f'; out = []
for m in re.finditer(r'^  (\d+): (\[.*\]), // (.*)$', body, re.M):
    st = []
    for s in re.finditer(r'\{ c: \[([^\]]+)\], r: ([\d.\-]+), from: ([\d.\-]+), to: ([\d.\-]+)(?:, k: ([\d.\-]+))? \}|\[(-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]', m[2]):
        if s[1]: x, y = s[1].split(','); st.append('{1, %s, %s, %s, %s, %s, %s}' % (f(x), f(y), f(s[2]), f(s[3]), f(s[4]), f(s[5] or 1)))
        else: st.append('{0, %s, %s, %s, %s, 0, 0}' % tuple(map(f, s.group(6, 7, 8, 9))))
    out.append('  {%s, {%s}}, // %s' % (m[1], ', '.join(st), m[3]))
assert len(out) >= 20
h = open('wheel.h').read(); a = h.index('static const map<int, vector<Stroke>> Q = {\n') + len('static const map<int, vector<Stroke>> Q = {\n'); b = h.index('}; return Q; }'); old = h[a:b]; h = h[:a] + '\n'.join(out) + '\n' + h[b:]; open('wheel.h', 'w').write(h)
print(len(out), 'signs;', sum(x != y for x, y in zip(old.strip('\n').split('\n'), out)), 'of them other than before')
