#!/bin/bash
# How hard the Crier's new fight is (check_ratking_fight.gd): tools/ratking_hard.sh <dir> [fights each: 2] [more flags]. Six heroes, two hands; then the Ranger and the Mage who keep off.
OUT=$(realpath -m "$1"); N=${2:-2}; shift 2; mkdir -p "$OUT"; cd "$(dirname "$0")/.."; rm -f "$OUT"/hard_*.log
run() { timeout 3000 godot --headless --path godot --fixed-fps 30 -- --only=ratkingfight --what=hard --placesanew=12 --ratkingfight=1 --bosslife=1 --shots="$OUT" --phone=1266x585 --touch=1 "$@" > "$OUT/hard_$TAG.log" 2>&1; }
TAG=a run --cls=warrior,brawler --fights=$N "$@" & TAG=b run --cls=mage,ranger --fights=$N "$@" & TAG=c run --cls=warlock,tinkerer --fights=$N "$@" & TAG=d run --cls=ranger,mage --hand=far --fights=1 "$@" & wait
python3 - "$OUT" <<'P'
import glob,json,sys
L=[l for f in glob.glob(sys.argv[1]+'/hard_*.log') for l in open(f,errors='replace')]
for e in sorted({l.strip() for l in L if 'SCRIPT ERROR' in l})[:4]: print(e)
R=[json.loads(l[7:]) for l in L if l.startswith('RKHARD {')]
for r in R: print(r['cls'],r['hand'],'won' if r['won'] else 'fell' if r['fell'] else 'time',r['t'],'s, left',r['left'],'% flasks',r['flasks'],'worst',round(100*r['worst']),'%',r['by'],r['told'],"washed",r["washed"])
for h in ('middling','never','far'):
    r=[x for x in R if x['hand']==h]; w=[x['t'] for x in r if x['won']]
    if not r: continue
    print(f"{h}: fell in {sum(x['fell'] for x in r)} of {len(r)}; won {len(w)}, {min(w or [0])} to {max(w or [0])} s, on average {sum(w)/max(1,len(w)):.0f}; worst blow {100*max(x['worst'] for x in r):.1f}%")
    for k in ("string","shake","roll","tower","star","river","dart","away"):
        u=sum(x['told'].get(k,[0,0])[0] for x in r); g=sum(x['told'].get(k,[0,0])[1] for x in r); print(f"   {k}: {u} times, hit in {g} ({100*g/max(1,u):.0f}%)")
P
