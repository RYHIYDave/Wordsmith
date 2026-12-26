#!/bin/bash
# both.sh <tag> <"near classes"> <"far classes"> <"seeds"> [args]: whole fights from both distances, four at a time
S=${PAIR_TMP:-/tmp/pair}; mkdir -p $S; tag=$1; near=$2; far=$3; seeds=$4; shift 4
cd $(git rev-parse --show-toplevel)/godot; rm -f $S/b_${tag}_*.log
one() { timeout 500 godot --headless --path . --fixed-fps 30 -- --only=fromfar --what=measure --boss=scraper --cls=$2 --near=$1 --fights=1 --seed=$3 --newfights=pair --placesanew=all --pairintro=0 --pairanewintro=0 --phone=1266x585 --touch=1 --shots=$S/none "${@:4}" > $S/b_${tag}_$1_$2_$3.log 2>&1; }
for sd in $seeds; do for c in $near; do while [ $(jobs -rp | wc -l) -ge 4 ]; do sleep 0.3; done; one 1 $c $sd "$@" & done
for c in $far; do while [ $(jobs -rp | wc -l) -ge 4 ]; do sleep 0.3; done; one 0 $c $sd "$@" & done; done; wait
grep -h "SCRIPT ERROR" -A1 $S/b_${tag}_*.log | sort | uniq -c | head -5
python3 - $S/b_${tag}_ <<'P'
import glob,json,sys
from collections import defaultdict
for d,name in ((1,'near'),(0,'far')):
    R=[json.loads(l[8:]) for f in sorted(glob.glob(sys.argv[1]+'%d_*.log'%d)) for l in open(f,errors='replace') if l.startswith('FROMFAR {')]
    if not R: continue
    print(f"{name}: mean {sum(r['secs'] for r in R)/len(R):.0f} s: "+", ".join(f"{r['cls']} {r['secs']}{'' if r['won'] else ' NOT WON'}" for r in R)+f"; falls {sum(r['falls'] for r in R)}, flasks {sum(r['flasks'] for r in R)}, blows {sum(r['blows'] for r in R)}, worst {max(r['worst'] for r in R)}, stood at most {max([r['stood_most'][-1] for r in R if r['stood_most']] or [0])}, walked after him {max([r['walked_after_most'][-1] for r in R if r['walked_after_most']] or [0])}, out of the picture {max(r['out_of_it_most'] for r in R)}, out in the straw {[r['off_the_middle'] for r in R]}")
    T=defaultdict(lambda:[0,0,0])
    for r in R:
        for k,v in r['moves'].items():
            for i in range(3): T[k][i]+=v[i]
    print("  begun/came to him/struck: "+", ".join(f"{k.split(':')[1]} {v[0]}/{v[1]}/{v[2]}" for k,v in sorted(T.items())))
P
