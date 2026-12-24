#!/bin/bash
# How deadly the giant Amalgamation is, six heroes, two hands, two fights each (check_amalgam_deadly.gd): tools/amalgam_deadly.sh <dir> [0: the old heap]
OUT=$(realpath -m "$1"); ROOT=$(cd "$(dirname "$0")/.." && pwd); mkdir -p "$OUT"; cd "$ROOT/godot"; rm -f "$OUT"/deadly_*.log
for c in "warrior brawler" "mage ranger" "warlock tinkerer"; do
  WS_PROFILE_CLS="$c" timeout 1500 godot --headless --path . --fixed-fps 30 -- --only=amalgamdeadly --boss=amalgam --amalgamgiant="${2:-1}" --shots="$OUT" --phone=1266x585 --touch=1 > "$OUT/deadly_${c% *}.log" 2>&1 &
done; wait
python3 - "$OUT" <<'P'
import glob,json,sys
R=[json.loads(l[9:]) for f in glob.glob(sys.argv[1]+'/deadly_*.log') for l in open(f,errors='replace') if l.startswith('AMDEADLY {')]
for e in [l for f in glob.glob(sys.argv[1]+'/deadly_*.log') for l in open(f,errors='replace') if 'SCRIPT ERROR' in l][:3]: print(e.strip())
# (how many times he used it and struck with it: blows of one move within 3.5 s of each other are one use)
uses=lambda T: sum(1 for i,t in enumerate(T) if i==0 or t-T[i-1]>3.5)
for h in ('middling','never','far'):
    r=[x for x in R if x['hand']==h]; b=[y for x in r for y in x['blows']]
    if not r: continue
    print(f"{h}: fell in {sum(x['falls']>0 for x in r)} of {len(r)} fights, most in one {max(x['falls'] for x in r)}; blows {len(b)}, average {100*sum(y[1] for y in b)/max(1,len(b)):.0f}%, biggest {100*max([y[1] for y in b] or [0]):.0f}% (at the top of its roll {100*max([y[2] for y in b] or [0]):.0f}%)")
    for x in sorted(r,key=lambda x:(x['cls'],x['n'])): print('  ',x['cls'],x['n'],'won' if x['won'] else 'NOT WON',x['t'],'s falls',x['falls'],'flasks',x['flasks'])
    u={}
    for x in r:
        for m,n in x.get('used',{}).items(): u[m]=u.get(m,0)+n
    for m in sorted(set(u)|{y[0] for y in b}): q=[y[1] for y in b if y[0]==m]; k=sum(uses([c[3] for c in x["blows"] if c[0]==m]) for x in r); print(f"   {m}: used {u.get(m,0)}, of them {k} struck, {len(q)} blows"+(f", average {100*sum(q)/len(q):.0f}%, biggest {100*max(q):.0f}%" if q else ''))
for k in ('warned','stood'):
    d={}
    for x in R:
        for a,v in x[k].items(): d.setdefault(a,[]).append(v)
    print('least warning:' if k=='warned' else 'least time from the end of it to his next move:',{a:min(v) for a,v in sorted(d.items())})
P
