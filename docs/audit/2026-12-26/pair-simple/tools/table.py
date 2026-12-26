# table.py <run.log> [film start s]: moves second by second (film time), counts, mean seconds till the next begins; longest pause between great moves; openings
import re,sys
M={'snap','smash','shot','stabs','dive','wind','drop','smash3','shot2','dive3','claw'}
PLAIN={'snap','stabs'}; GREAT=M-PLAIN-{'wind'}
OPEN={'on his back':2.0,'her beak is stuck':1.8,'her beak is in his claw':3.0}
for f in sys.argv[1:]:
    t=None
    for l in open(f,errors='replace'):
        if l.startswith('FROMFAR   told'): t=[(float(a),b) for a,b in re.findall(r'"([\d.]+) ([^"]+)": 1',l)]
    if not t: print(f,'no told'); continue
    off=9.0
    print(f); print('  '+', '.join(f"{a+off:.1f} {b}" for a,b in t))
    mv=[(a,b) for a,b in t if b in M]
    nxt={}
    for i,(a,b) in enumerate(mv):
        e=mv[i+1][0] if i+1<len(mv) else None
        if e: nxt.setdefault(b,[]).append(e-a)
    print('  counts '+', '.join(f"{b} {sum(1 for x in mv if x[1]==b)}x (next after {sum(v)/len(v):.1f})" if (v:=nxt.get(b)) else f"{b} {sum(1 for x in mv if x[1]==b)}x" for b in dict.fromkeys(b for _,b in mv)))
    n=len(mv); p=sum(1 for _,b in mv if b in PLAIN); print(f"  {n} moves, plain {p} = {100*p/n:.0f}%")
    g=[a for a,b in mv if b not in PLAIN]; print('  between two great moves '+f"{sum(y-x for x,y in zip(g,g[1:]))/max(1,len(g)-1):.1f} s, longest {max(y-x for x,y in zip(g,g[1:])):.1f}")
    o=[a for a,b in t if b in OPEN or b=='drop']; print('  long openings '+f"{len(o)}, every {(o[-1]-o[0])/max(1,len(o)-1):.1f} s")
