# THE FORCE CARD OF HIS SPIT (docs/art/ATTACK_STANDARD.md, class NEW, kind "shot"): its points, picture by picture, out of a film's own tells, beside rig6.pkl:
# python spit_force.py <tells> <which spit of the film, from 0> <force.json>
# What throws is his own head: the weapon is the crown of his greater half, the chest the middle between his halves, half way up; contact is the picture in which the thing leaves him.
# H his standing height (his shut head, 291 lengths, as the picture shows it). All in the picture's dots, from his foot.
import sys,json,numpy as np, shots6
from rig6 import Pose,tall,bend
C30=.8660254; DOT=1.202; L=44.; on=lambda p:np.array([p[0],p[2]*.5-p[1]*C30])*DOT
S={'rise':.5,'chew':.85,'split':.45,'throw':.42,'fly':.64}; B=S['rise']+S['chew']; D=B+S['split']+S['throw']
man=json.load(open('/home/user/Wordsmith/godot/assets/eye_feast/feast.json'))['groups']; name={}
for g in ('looms','gape','split','rise','shut','chew','spit'):
    for k,p in enumerate(man[g]['pics']): name.setdefault(tuple(int(v) for v in p[1:5]) if g!='spit' else ('s',)+tuple(int(v) for v in p[1:5]),shots6.GROUPS[g][1][k][0])
runs=[]; was=False
for s in open(sys.argv[1]):
    l=json.loads(s); is_=l['k']=='spit'
    if is_ and (not was or l['t']<runs[-1][-1]['t']): runs.append([])
    if is_: runs[-1].append(l)
    was=is_
A=[l for l in runs[int(sys.argv[2])] if B-.17<=l['t']<=D+.52 and l['pics'].get('him')]; t=np.array([l['t'] for l in A]); tips={}
def pts(n):
    if n not in tips:
        P=Pose(**shots6.SHOTS[n]['pose']); r=[]
        for i,v in ((1,tall[1]*.96),(0,tall[0]*.5),(1,tall[1]*.5)):
            w=P.go(i,np.array([[-float(bend(v,tall[i])),v,0.]])/L)[0]*L; r.append(np.array([w[0],w[2]-24,-w[1]]))
        tips[n]=(r[0],(r[1]+r[2])/2)
    return tips[n]
W=[];M=[]; o=None
for l in A:
    q=l['pics']['him']; k=tuple(int(v) for v in q['src']); spit=B<=l['t']<D+.36; n=name.get((('s',)+k) if spit else k) or name.get(k) or name.get(('s',)+k); a=np.array(q['place'],float); a[1]+=24; w,m=pts(n); o=on(np.array([a[0],0,-470.])) if o is None else o; W.append(on(a+w)-o); M.append(on(a+m)-o)
c=int(np.argmin(np.abs(t-D))); near=lambda v:[round(float(x),2) for x in v]
j=dict(move='the swamp eye spits what he had swallowed',**{'class':'NEW'},kind='shot',whose='enemy',made='new',view='as the game shows it',points="from the game: tools/eye6/spit_force.py on a film's tells",H=302.9,struckH=62,gameHitFrame=c,beats=dict(start=0,contact=c,end=len(A)-1),endsOn='through',weapon=[near(v) for v in W],chest=[near(v) for v in M],target=near(W[c]),fx=dict(smear=0,burst=0,hold=.1,kick=12,thrown=32,flash=True),notes=dict(contact='the picture in which it leaves him; it lands 0.64 s later'))
json.dump(j,open(sys.argv[3],'w')); print('pictures',len(A),'contact',c,'steps',[round(float(np.linalg.norm(np.array(W[i+1])-W[i]))) for i in range(len(W)-1)])
