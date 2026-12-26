#!/bin/bash
# seeds.sh <near 1|0> <cls> "<seeds>" [args]: film runs without pictures, four at a time: the log's lines that matter
S=${PAIR_TMP:-/tmp/pair}; mkdir -p $S; near=$1; cls=$2; seeds=$3; shift 3
cd $(git rev-parse --show-toplevel)/godot
NEW="--barefilm=1 --newfights=1 --placesanew=all --bossintros=1 --heroes6=1 --heroes6open=1 --swipeholdall=1 --paintedmoves=1 --heroglowbehind=1 --swipetrue=1 --fireanew=1 --cardstrue=1 --talentstrue=1 --heroedge=1 --crowdblows=1 --warrioranew=1 --warriormoves=1 --citysmall=1 --citytwo=1"
one() { mkdir -p $S/sd_$1_$2_$3; XDG_DATA_HOME=$S/sd_$1_$2_$3/data timeout 580 godot --headless --path . --resolution 1266x585 --fixed-fps 30 -- --only=fromfar --what=film --boss=scraper --near=$1 --cls=$2 --seed=$3 --react=0.6 "${@:4}" $NEW --shots=$S/sd_$1_$2_$3 --phone=1266x585 --touch=1 > $S/sd_$1_$2_$3.log 2>&1; }
for sd in $seeds; do while [ $(jobs -rp | wc -l) -ge 4 ]; do sleep 0.3; done; one $near $cls $sd "$@" & done; wait
for sd in $seeds; do f=$S/sd_${near}_${cls}_$sd.log; grep -h "SCRIPT ERROR" -A1 $f | head -4; python3 - $f $sd <<'P'
import json,sys,re
told=''
for l in open(sys.argv[1],errors='replace'):
    if l.startswith('FROMFAR   told'):
        told=re.findall(r'"([\d.]+) ([^"]+)": 1',l)
        told=[(float(a),b) for a,b in told]
    if l.startswith('FROMFAR {'):
        r=json.loads(l[8:])
print('seed',sys.argv[2],r['cls'],'secs',r['secs'],'won',r['won'],'falls',r['falls'],'flasks',r['flasks'],'blows',r['blows'],'worst',r['worst'],'out',r['off_the_middle'],'gone',r['out_of_it_most'],{k.split(':')[1]:v[:3] for k,v in r['moves'].items()})
print('    ',', '.join('%g %s'%x for x in told))
P
done
