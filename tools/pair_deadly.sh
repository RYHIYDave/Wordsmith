#!/bin/bash
# How deadly floor 13's pair is, six heroes, two hands, two fights each (check_ratking_deadly.gd, tools/ratking_deadly.sh): tools/pair_deadly.sh <dir> [0: as painted today]
OUT=$(realpath -m "$1"); ROOT=$(cd "$(dirname "$0")/.." && pwd); mkdir -p "$OUT"; cd "$ROOT/godot"; rm -f "$OUT"/deadly_*.log
for c in "warrior brawler" "mage ranger" "warlock tinkerer"; do
  WS_PROFILE_CLS="$c" timeout 1500 godot --headless --path . --fixed-fps 30 -- --only=ratkingdeadly --boss=scraper --pairanew="${2:-1}" --shots="$OUT" --phone=1266x585 --touch=1 > "$OUT/deadly_${c% *}.log" 2>&1 &
done; wait
python3 - "$OUT" <<'P'
import glob,json,sys
R=[json.loads(l[9:]) for f in glob.glob(sys.argv[1]+'/deadly_*.log') for l in open(f,errors='replace') if l.startswith('RKDEADLY {')]
for h in ('middling','never'):
    r=[x for x in R if x['hand']==h]; b=[y for x in r for y in x['blows']]
    if not r: continue
    print(f"{h}: fell in {sum(x['falls']>0 for x in r)} of {len(r)} fights, most in one {max(x['falls'] for x in r)}; won {sum(x['won'] for x in r)}; blows {len(b)}, average {100*sum(y[1] for y in b)/max(1,len(b)):.0f}%, biggest {100*max([y[1] for y in b] or [0]):.0f}%")
    for m in sorted({y[0] for y in b}): q=[y[1] for y in b if y[0]==m]; print(f"   {m}: {len(q)} blows, average {100*sum(q)/len(q):.0f}%, biggest {100*max(q):.0f}%")
P
