#!/usr/bin/env python3
# The sounds of a filmed fight (check_pair_anew.gd): python3 tools/pair_sounds.py <log> <sounds.json> [seconds before the fight in the film]
import json, re, sys
WHO = [('scraper', 'the Scraper'), ('quill', 'the Quill'), ('owl_ruffle', 'the cloth'), ('gust', 'the cloth'), ('flesh_tear', 'the cloth tearing'), ('atkShield', "the Scraper's shell"), ('swing', 'the hero'), ('hit', 'the hero'), ('slam', 'the ground')]
off = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0
out = []
for l in open(sys.argv[1], errors='replace'):
    m = re.match(r'PAIRSOUND (\S+) (\S+) (\S+) (\S+)', l)
    if m:
        f = m[2]; n = re.sub(r'(_\d+)?\.\w+$', '', f)
        out.append({'t': round(float(m[1]) + off, 2), 'name': n, 'file': f, 'db': float(m[3]), 'pitch': float(m[4]), 'who': next((w for k, w in WHO if n.startswith(k)), 'the game')})
json.dump(out, open(sys.argv[2], 'w'), indent=0)
from collections import Counter
print(len(out), 'sounds;', Counter(x['name'] for x in out).most_common(14))
