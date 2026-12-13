# AUDIT ONLY: the layings each class is given on floors 1-10, so that across the six classes every laying is played: (i + f) % 4.
import json, sys
d = json.load(open(sys.argv[1]))
i = int(sys.argv[2])
by_floor = {}
for k, v in d.items():
    f = int(k[5:].split('v')[0].split('_')[0])
    by_floor[f] = [e['name'] for e in v['layings']]
print(",".join("%d:%s" % (f, by_floor[f][(i + f) % len(by_floor[f])]) for f in sorted(by_floor)))
