# THE HEADSMAN'S NEW FIGHT, LEFT AND RIGHT: for each of his eight sides, where his blade is in the picture (headsman_fight_points.json) beside where the rule
# strikes at that moment (headsman_fight.gd STROKE, STROKE_D, NECK), degrees to his left. From the repository's root: python3 tools/headsman_fight_sides.py
import json,math
P=json.load(open('godot/assets/monsters/headsman_fight_points.json'))
scr=lambda x,y:((x-y)*32,(x+y)*16)
def ground(px,py,h):   # screen dots, height tiles -> ground
    a=px/32; b=(py+h*39.2)/16; return ((a+b)/2,(b-a)/2)
O=['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];R=['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side']
def face_of(s):
    a=math.radians(45*R.index(O[s])); return (math.cos(a),math.sin(a))
bad=0
for l,blow,done,thr,fps in (('stroke',.76,.97,1.3,24),('strokeD',.74,.86,.7,24),('neck',1.0,1.24,None,24)):
  if l not in P: print(l,'no points',list(P)[:5]); continue
  for s in range(8):
    f=face_of(s); row=P[l][s]; out=[]
    for i in range(int(blow*fps)+(1 if l!='neck' else 0), min(int(done*fps)+1,len(row))):
      p=row[i]
      if len(p)==5: continue
      t=i/fps; u=min(1,max(0,(t-blow)/(done-blow)))
      rule=thr*u if thr else -1.7+4.2*u
      gx,gy=ground(p[0],p[1], .25 if l!='neck' else 1.5)
      fw=gx*f[0]+gy*f[1]; le=gx*f[1]-gy*f[0]
      out.append((round(math.degrees(math.atan2(le,fw))),round(math.degrees(rule)),round(math.hypot(gx,gy),1)))
    d=[ (a-b+180)%360-180 for a,b,_ in out]
    # does it go to his left as the rule does?
    turn=sum(((out[k+1][0]-out[k][0]+180)%360-180) for k in range(len(out)-1))
    ok= turn>0 
    bad+= not ok
    print(l,s,'OK' if ok else 'WRONG','blade/rule bearing, reach:',out,'turn',turn)
print('wrong',bad)
