# THE FORCE CARD OF HIS EYE'S STRIKE (docs/art/ATTACK_STANDARD.md, class BOSS): its points, picture by picture, out of a film's own tells, beside rig6.pkl:
# python lash_force.py <tells> <which strike of the film, from 0> <force.json>
# What strikes is the eye: the weapon is its middle, the chest the middle between his halves, half way up, out of the very poses his pictures were made from. It begins as he begins to look for
# the hero (the eye up, over his jaws); contact is the picture in which the eye is in the stone. H his standing height (his shut head, as the picture shows it), as for his arm.
# All in the picture's dots, from where he stands.
import sys,json,numpy as np, shots6
from rig6 import Pose,tall,bend
C30=.8660254; DOT=1.202; L=44.; on=lambda p:np.array([p[0],p[2]*.5-p[1]*C30])*DOT
E={'rise':.5,'split':.45,'climb':.45,'sway':.85,'aim':.38,'strike':.13,'stuck':1.7,'back':.4}; LOOK=E['rise']+E['split']+E['climb']; HIT=LOOK+E['sway']+E['aim']+E['strike']; HOME=HIT+E['stuck']+E['back']
man=json.load(open('/home/user/Wordsmith/godot/assets/eye_feast/feast.json'))['groups']; name={}
for g in ('looms','gape','spit','lash'):
    for k,p in enumerate(man[g]['pics']): name.setdefault((g,)+tuple(int(v) for v in p[1:5]),shots6.GROUPS[g][1][k][0])
runs=[]; was=False
for s in open(sys.argv[1]):
    l=json.loads(s); is_=l['k']=='eye'
    if is_ and (not was or l['t']<runs[-1][-1]['t']): runs.append([])
    if is_: runs[-1].append(l)
    was=is_
A=[l for l in runs[int(sys.argv[2])] if LOOK<=l['t']<=HOME and l['pics'].get('him')]; tips={}
def chest(n):
    if n not in tips:
        P=Pose(**shots6.SHOTS[n]['pose']); r=[]
        for i,v in ((0,tall[0]*.5),(1,tall[1]*.5)): w=P.go(i,np.array([[-float(bend(v,tall[i])),v,0.]])/L)[0]*L; r.append(np.array([w[0],w[2]-24,-w[1]]))
        tips[n]=(r[0]+r[1])/2
    return tips[n]
o=on(np.array([A[0]['pics']['him']['place'][0],0,-376.])); W=[on(np.array(l['eye']))-o for l in A]; M=[]
for l in A: q=l['pics']['him']; a=np.array(q['place'],float); a[1]+=24; M.append(on(a+chest(name[(l['him_g'],)+tuple(int(v) for v in q['src'])]))-o)
c=next(i for i,l in enumerate(A) if l['t']>=HIT-.001); t=np.array([l['t'] for l in A]); near=lambda v:[round(float(x),2) for x in v]
# (the smear: the longest way the eye goes in the 0.060 s it is drawn for, in the pictures before it lands)
sm=max(float(np.hypot(*(W[i]-np.array([np.interp(t[i]-.06,t,[w[k] for w in W]) for k in (0,1)])))) for i in range(c-3,c)); wide=float(sys.argv[4]) if len(sys.argv)>4 else 0
j=dict(move="the swamp eye's eye strikes on its tongue",**{'class':'BOSS'},made='new',view='as the game shows it',points="from the game: tools/eye6/lash_force.py on a film's tells",H=302.9,struckH=62,gameHitFrame=c,beats=dict(start=0,contact=c,end=len(A)-1),endsOn='buried',weapon=[near(v) for v in W],chest=[near(v) for v in M],target=near(W[c]),fx=dict(smear=round(sm,1),burst=wide,hold=.1,kick=17,thrown=28,flash=True),replaces={},notes=dict(contact='the picture in which the eye is in the stone',smear='the eye drawn out behind it (eye_feast_draw.gd _swept), from the same tells',burst='the setts that leap and the stones that fly, at their widest, measured on the film'))
json.dump(j,open(sys.argv[3],'w')); print('pictures',len(A),'contact',c,'smear %.0f'%sm,'steps',[round(float(np.linalg.norm(np.array(W[i+1])-W[i]))) for i in range(c-14,c+3)],'chest from top %.0f'%max(float(np.hypot(*(np.array(M[c])-M[i]))) for i in range(c-6,c)))
