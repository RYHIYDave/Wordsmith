#!/bin/bash
# How deadly the Physician's new fight is (check_physician_deadly.gd): tools/physician_deadly.sh <dir> [hands: "middling never" or "far"] [fights each] [heroes]
OUT=$(realpath -m "$1"); ROOT=$(cd "$(dirname "$0")/.." && pwd); mkdir -p "$OUT"; cd "$ROOT/godot"; rm -f "$OUT"/deadly_*.log
IFS=, read -ra C <<< "${4:-warrior brawler,mage ranger,warlock tinkerer}"
for c in "${C[@]}"; do
  WS_HANDS="${2:-middling never}" WS_RK_FIGHTS="${3:-2}" WS_PROFILE_CLS="$c" timeout "${LONG:-1500}" godot --headless --path . --fixed-fps 30 -- --only=physiciandeadly --boss=physician --physicianfight=1 --shots="$OUT" --phone=1266x585 --touch=1 > "$OUT/deadly_${c// /_}.log" 2>&1 &
done; wait
python3 - "$OUT" <<'P'
import glob,json,sys
L=[l for f in glob.glob(sys.argv[1]+'/deadly_*.log') for l in open(f,errors='replace')]
R=[json.loads(l[9:]) for l in L if l.startswith('PHDEADLY {')]
for e in sorted({l.strip() for l in L if 'SCRIPT ERROR' in l})[:4]: print(e)
for h in ('middling','never','far'):
    r=[x for x in R if x['hand']==h]; b=[y for x in r for y in x['blows']]
    if not r: continue
    print(f"{h}: fell in {sum(x['falls']>0 for x in r)} of {len(r)} fights, most in one {max(x['falls'] for x in r)}; won {sum(x['won'] for x in r)}; {min(x['t'] for x in r)} to {max(x['t'] for x in r)} s, middle {sorted(x['t'] for x in r)[len(r)//2]}; blows {len(b)}, average {100*sum(y[1] for y in b)/max(1,len(b)):.0f}%, biggest {100*max([y[1] for y in b] or [0]):.0f}%")
    print('  ',' | '.join(f"{x['cls']} {x['t']}s f{x['falls']} fl{x['flasks']}{'' if x['won'] else ' NOT WON'}" for x in sorted(r,key=lambda x:(x['cls'],x['n']))))
    T={}
    for x in r:
        for k,v in x['tally'].items(): q=T.setdefault(k,[0,0]); q[0]+=v[0]; q[1]+=v[1]
    print('   made, hit:',', '.join(f"{k} {v[0]}/{v[1]}" for k,v in sorted(T.items(),key=lambda z:-z[1][0])))
    print('   blows:',', '.join(f"{m} {len(q)} avg {100*sum(q)/len(q):.0f}% max {100*max(q):.0f}%" for m in sorted({y[0] for y in b}) for q in [[y[1] for y in b if y[0]==m]]))
P
