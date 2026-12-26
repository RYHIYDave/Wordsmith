#!/bin/bash
# How deadly floor 13's pair is, six heroes, two hands, two fights each (check_ratking_deadly.gd, tools/ratking_deadly.sh): tools/pair_deadly.sh <dir> [new|old] [hands: middling,never]
#   new: the lobster and the crane (--newfights=pair); old: the pair of today. HEROES="warrior mage": only these; FIGHTS=1: so many each.
OUT=$(realpath -m "$1"); ROOT=$(cd "$(dirname "$0")/.." && pwd); mkdir -p "$OUT"; cd "$ROOT/godot"; rm -f "$OUT"/deadly_*.log
[ "${2:-new}" = new ] && NEW="--newfights=pair --placesanew=all --pairintro=0 --pairanewintro=0"
for c in ${HEROES:-warrior brawler mage ranger warlock tinkerer}; do
  while [ $(jobs -rp | wc -l) -ge ${JOBS:-4} ]; do sleep 0.5; done
  WS_RK_FIGHTS=${FIGHTS:-2} WS_PROFILE_CLS="$c" timeout 1500 godot --headless --path . --fixed-fps 30 -- --only=ratkingdeadly --boss=scraper --hands="${3:-middling,never}" $NEW --shots="$OUT" --phone=1266x585 --touch=1 > "$OUT/deadly_$c.log" 2>&1 &
done; wait
grep -h "SCRIPT ERROR" -A1 "$OUT"/deadly_*.log | sort | uniq -c | sort -rn | head -4
python3 - "$OUT" <<'P'
import glob,json,sys
R=[json.loads(l[9:]) for f in glob.glob(sys.argv[1]+'/deadly_*.log') for l in open(f,errors='replace') if l.startswith('RKDEADLY {')]
for h in ('middling','never','far'):
    r=[x for x in R if x['hand']==h]; b=[y for x in r for y in x['blows']+x['mate']]
    if not r: continue
    print(f"{h}: {len(r)} fights, mean {sum(x['t'] for x in r)/len(r):.0f} s ({', '.join(x['cls']+' '+str(x['t']) for x in r)}); fell in {sum(x['falls']>0 for x in r)}, most in one {max(x['falls'] for x in r)}; won {sum(x['won'] for x in r)}; flasks {sum(x['flasks'] for x in r)}; blows {len(b)}, average {100*sum(y[1] for y in b)/max(1,len(b)):.0f}%, biggest {100*max([y[1] for y in b] or [0]):.0f}%")
    H={}
    for x in r:
        for k,v in x['hit'].items(): a=H.setdefault(k,[0,0]); a[0]+=v[0]; a[1]+=v[1]
    print('   used and struck: '+', '.join(f"{k} {v[0]}/{v[1]}" for k,v in sorted(H.items())))
P
