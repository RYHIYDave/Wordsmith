#!/bin/bash
# How hard the Moth's new fight is, six heroes, two hands (check_moth_hard.gd): tools/moth_hard.sh <dir> [fights each: 2] [more flags]
OUT=$(realpath -m "$1"); N=${2:-2}; shift 2; mkdir -p "$OUT"; cd "$(dirname "$0")/.."; rm -f "$OUT"/hard_*.log
for c in "warrior,brawler" "mage,ranger" "warlock,tinkerer"; do
  timeout 3400 godot --headless --path godot --fixed-fps 30 -- --only=mothanew --what=hard --mothanew=1 --placesanew=20 --cls=$c --fights=$N --shots="$OUT" --phone=1266x585 --touch=1 "$@" > "$OUT/hard_${c%,*}.log" 2>&1 &
done; wait
python3 - "$OUT" <<'P'
import glob,json,sys
L=[l for f in glob.glob(sys.argv[1]+'/hard_*.log') for l in open(f,errors='replace')]
for e in [l for l in L if 'SCRIPT ERROR' in l][:3]: print(e.strip())
R=[json.loads(l[9:]) for l in L if l.startswith('MOTHHARD {')]
for r in R: print(r['cls'],r['hand'],'won' if r['won'] else 'fell' if r['fell'] else 'time',r['t'],'s',r['acts'],'left',r['left'],'% flasks',r['flasks'],'worst',round(100*r['worst']),'%',r['by'])
for h in ('middling','never'):
    r=[x for x in R if x['hand']==h]; w=[x['t'] for x in r if x['won']]
    if r: print(f"{h}: fell in {sum(x['fell'] for x in r)} of {len(r)}; won {len(w)}, {min(w or [0])} to {max(w or [0])} s, on average {sum(w)/max(1,len(w)):.0f}; worst blow {100*max(x['worst'] for x in r):.1f}%")
P
