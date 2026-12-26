#!/bin/bash
# THE FREE ROLL AGAINST THREE BOSSES (check_ratking_deadly.gd): tools/free_roll_bosses.sh <out dir>. The Warden, the Rat King, the Drowned Eye; the middling hand with the free roll and
# with the roll of before (--freeroll=0; each asks for a roll as often as it can have one: every 0.6 s and every 1.5 s), and the hand that only rolls and never strikes. HEROES="warrior mage", FIGHTS=2 each. Three runs of the game at a time.
OUT=$(realpath -m "$1"); mkdir -p "$OUT"; HERE=$(cd "$(dirname "$0")/.." && pwd); cd "$HERE/godot"; rm -f "$OUT"/b_*.log
for b in ${BOSSES:-warden ratking eye}; do for w in ${HANDS:-middling:1 middling:0 roller:1}; do for c in ${HEROES:-warrior mage}; do set -- ${w/:/ }; echo "$b $1 $2 $c"; done; done; done |
xargs -P ${JOBS:-4} -L 1 bash -c '[ $2 = 1 ] && export WS_PROFILE_EVADE=0.6 || export WS_PROFILE_EVADE=1.5; WS_PROFILE_CLS="$3" WS_RK_FIGHTS=${FIGHTS:-2} WS_PROFILE_CAP=${CAP:-90} timeout 900 godot --headless --path . --fixed-fps 30 -- --only=ratkingdeadly --boss=$0 --hands=$1 --swipeholdall=1 --freeroll=$2 --bossintros=0 --shots='"$OUT"' --phone=1266x585 --touch=1 > '"$OUT"'/b_$0_$1$2_$3.log 2>&1'
python3 - "$OUT" <<'P'
import glob,json,os,sys
rows={}
for f in sorted(glob.glob(sys.argv[1]+'/b_*.log')):
    b,h,c=os.path.basename(f)[2:-4].split('_')
    rows.setdefault((b,h),[]).extend(json.loads(l[9:]) for l in open(f,errors='replace') if l.startswith('RKDEADLY {'))
for (b,h),r in rows.items():
    q=[y[1] for x in r for y in x['blows']]; s=sum(x['t'] for x in r)
    print(f"{b:8} {h[:-1]:9}{'free roll' if h[-1]=='1' else 'as before'}: {len(r)} fights, won {sum(x['won'] for x in r)}, fell {sum(x['falls'] for x in r)} times, {len(q)} blows, {100*sum(q)/max(1,len(q)):.0f}% of his life a blow, {100*sum(q)/max(1,s)*10:.0f}% in ten seconds; {s/max(1,len(r)):.0f} s a fight; his life left at the end {100*sum(x['left'] for x in r)/max(1,len(r)):.0f}%")
P
