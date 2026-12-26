# THE FORCE CARD OF HIS PINK LASER (docs/art/ATTACK_STANDARD.md, class NEW, kind beam: none in the game has been measured): its points out of a film's own tells, beside rig6.pkl:
# python laser_force.py <tells> <force.json>
# What strikes is the ray's end: till it bursts out it is in his eye, in the picture in which it burns it is on the stone. From when his light begins to turn pink till his eye falls. The chest: the
# middle between his halves, half way up, out of the very poses his pictures were made from. H his standing height, as for his arm.
import sys,json,numpy as np, shots6
from rig6 import Pose,tall,bend
C30=.8660254; DOT=1.202; L=44.; on=lambda p:np.array([p[0],p[2]*.5-p[1]*C30])*DOT
C,FIRES,ENDS=1.4,2.6,6.2; man=json.load(open('/home/user/Wordsmith/godot/assets/eye_feast/feast.json'))['groups']; name={}; tips={}
for g in ('looms','gape','spit','lash'):
    for k,p in enumerate(man[g]['pics']): name.setdefault((g,)+tuple(int(v) for v in p[1:5]),shots6.GROUPS[g][1][k][0])
def chest(n):
    if n not in tips:
        P=Pose(**shots6.SHOTS[n]['pose']); r=[]
        for i,v in ((0,tall[0]*.5),(1,tall[1]*.5)): w=P.go(i,np.array([[-float(bend(v,tall[i])),v,0.]])/L)[0]*L; r.append(np.array([w[0],w[2]-24,-w[1]]))
        tips[n]=(r[0]+r[1])/2
    return tips[n]
A=[json.loads(s) for s in open(sys.argv[1])]; A=[l for l in A if l['k']=='laser' and C<=l['t']<=ENDS and l['pics'].get('him')]; o=on(np.array([A[0]['pics']['him']['place'][0],0,-376.])); W=[]; M=[]
for l in A:
    W.append((on(np.array(l['eye'])) if l['t']<FIRES-.001 else on(np.array([(l['spot'][0]-8.5)*37.647,0,(l['spot'][1]-5.5)*37.647])))-o); q=l['pics']['him']; a=np.array(q['place'],float); a[1]+=24; M.append(on(a+chest(name[(l['him_g'],)+tuple(int(v) for v in q['src'])]))-o)
c=next(i for i,l in enumerate(A) if l['t']>=FIRES-.001); near=lambda v:[round(float(x),2) for x in v]
j=dict(move='the swamp eye\'s pink laser',**{'class':'NEW'},kind='beam',whose='enemy',made='new',view='as the game shows it',points="from the game: tools/eye6/laser_force.py on a film's tells",H=302.9,struckH=62,gameHitFrame=c,beats=dict(start=0,contact=c,end=len(A)-1),endsOn='through',weapon=[near(v) for v in W],chest=[near(v) for v in M],target=near(W[c]),fx=dict(smear=round(float(np.linalg.norm(W[c]-W[c-1])),1),burst=190,hold=0,kick=15,thrown=0,flash=True),notes=dict(contact='the picture in which the ray is on the stone',smear='the ray itself, from his eye to the stone'))
json.dump(j,open(sys.argv[2],'w')); S=[float(np.linalg.norm(W[i+1]-W[i])) for i in range(len(W)-1)]; print('pictures',len(A),'contact',c,'step at it %.0f'%S[c-1],'fastest after %.0f'%max(S[c+1:]),'chest from top %.0f'%max(float(np.linalg.norm(M[c+3]-M[i])) for i in range(c-6,c+3)))
