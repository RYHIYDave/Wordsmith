#!/bin/bash
# How deadly the Moth is, six heroes, two hands (check_ratking_deadly.gd): tools/moth_deadly.sh <dir> <0 today's figure, 1 anew> [fights each: 1]
OUT=$(realpath -m "$1"); ROOT=$(cd "$(dirname "$0")/.." && pwd); mkdir -p "$OUT"; cd "$ROOT/godot"; rm -f "$OUT"/deadly_*.log
for c in "warrior brawler" "mage ranger" "warlock tinkerer"; do
  WS_RK_FIGHTS=${3:-1} WS_PROFILE_CLS="$c" timeout 1500 godot --headless --path . --fixed-fps 30 -- --only=ratkingdeadly --boss=moth --mothanew="${2:-1}" --shots="$OUT" --phone=1266x585 --touch=1 > "$OUT/deadly_${c% *}.log" 2>&1 &
done; wait
python3 - "$OUT" <<'P'
import glob,json,sys
R=[json.loads(l[9:]) for f in glob.glob(sys.argv[1]+'/deadly_*.log') for l in open(f,errors='replace') if l.startswith('RKDEADLY {')]
for e in [l for f in glob.glob(sys.argv[1]+'/deadly_*.log') for l in open(f,errors='replace') if 'SCRIPT ERROR' in l][:3]: print(e.strip())
for h in ('middling','never'):
    r=[x for x in R if x['hand']==h]; b=[y for x in r for y in x['blows']]
    if r: print(f"{h}: fell in {sum(x['falls']>0 for x in r)} of {len(r)} fights, most in one {max(x['falls'] for x in r)}; won {sum(x['won'] for x in r)}; blows {len(b)}, average {100*sum(y[1] for y in b)/max(1,len(b)):.0f}%, biggest {100*max([y[1] for y in b] or [0]):.0f}%")
P
