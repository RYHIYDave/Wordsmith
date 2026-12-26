# THE FORCE CARD OF HIS JAWS (docs/art/ATTACK_STANDARD.md, class NEW, kind "bite"): their points, picture by picture, out of a film's own tells, beside rig6.pkl:
# python bite_force.py <tells> <bite|snap> <which of the film, from 0> <force.json>
#  bite: he comes up round a piece of the floor and shuts on it; contact is the picture in which his teeth meet.   snap: what held them open breaks; contact the same.
# What strikes is his greater half: the weapon is its crown, the chest the middle between his halves, half way up. H his standing height (his shut head, 291 lengths, as the picture shows
# it), as for his arm and his spit. All in the picture's dots, from where he stands. While he is under the stone he is where he knocks from: his crown at its under side.
import sys,json,numpy as np, shots6
from rig6 import Pose,tall,bend
C30=.8660254; DOT=1.202; L=44.; on=lambda p:np.array([p[0],p[2]*.5-p[1]*C30])*DOT
WARN,HIT,OVER=.9,.2,5.25; what=sys.argv[2]
man=json.load(open('/home/user/Wordsmith/godot/assets/eye_feast/feast.json'))['groups']['maw']; name={tuple(int(v) for v in p[1:5]):shots6.GROUPS['maw'][1][k][0] for k,p in enumerate(man['pics'])}
KNOCKS=[(.02,.16),(.16,.20),(.30,.26),(.42,.32),(.53,.42),(.63,.62),(.72,.74),(.80,.90),(.86,1.)]
runs=[]; was=None
for s in open(sys.argv[1]):
    l=json.loads(s); k=l['k']; ok=k==('bite' if what=='bite' else 'jam') or (what=='bite' and runs and was=='bite' and k=='' and len(runs[-1])<62) or (what=='snap' and runs and was=='jam' and k=='' and runs[-1][-1]['t']<OVER+.7)
    if ok:
        if k and was!=k: runs.append([])
        l['at']=l['t'] if k else runs[-1][-1]['at']+1/30; runs[-1].append(l)
    was=k if k else (was if ok else '')
A=runs[int(sys.argv[3])]; A=[l for l in A if l['at']<=WARN+HIT+.45] if what=='bite' else [l for l in A if OVER-.95<=l['at']<=OVER+.40]; at0=WARN+HIT if what=='bite' else OVER; tips={}
def pts(n):
    if n not in tips:
        P=Pose(**shots6.SHOTS[n]['pose']); r=[]
        for i,v in ((1,tall[1]*.96),(0,tall[0]*.5),(1,tall[1]*.5)):
            w=P.go(i,np.array([[-float(bend(v,tall[i])),v,0.]])/L)[0]*L; r.append(np.array([w[0],w[2]-24,-w[1]]))
        tips[n]=(r[0],(r[1]+r[2])/2)
    return tips[n]
ajar=lambda t:(lambda x:x*x*(3-2*x))(min(1.,max(0.,(t-.5)/.4))); W=[];M=[];sw=lambda q,p:np.array([np.floor(q.get('sway',0)*(p[1]*C30*DOT+25)*min(1.,((p[1]*C30*DOT+25)/260.))**2*(3-2*min(1.,(p[1]*C30*DOT+25)/260.))+.5)/DOT,0,0])
foot=next(l['pics']['him']['place'] for l in A if l['pics'].get('him')); foot=np.array([foot[0] if what=='bite' else A[0]['pics']['him']['place'][0],0,foot[2]])
for l in A:
    q=l['pics'].get('him')
    if q and tuple(int(v) for v in q['src']) in name: a=np.array(q['place'],float); a[1]+=24; w,m=pts(name[tuple(int(v) for v in q['src'])]); w,m=w+sw(q,w+a*[0,1,0]),m+sw(q,m+a*[0,1,0])
    else:
        # (unseen, under the stone: he falls back from it and comes up at it again with every knock, less and less far as it stands up over him: eye_feast_draw.gd `_knocked`, `ajar`)
        w,m=pts('k0'); t=l['at']; n=[k for k in KNOCKS if k[0]<=t]; nx=[k for k in KNOCKS if k[0]>t]; u=(t-n[-1][0])/((nx[0][0] if nx else .9)-n[-1][0]) if n else 0; a=foot+np.array([0,-58-w[1]-(30+60*(n[-1][1] if n else 0))*np.sin(np.pi*min(1,u))*(1-ajar(t)),0])
    W.append(on(a+w)-on(foot)); M.append(on(a+m)-on(foot))
c=next(i for i,l in enumerate(A) if l['at']>=at0-.05 and l['pics'].get('him') and name.get(tuple(int(v) for v in l['pics']['him']['src']))=='k7'); near=lambda v:[round(float(x),2) for x in v]
j=dict(move='the swamp eye bites a piece out of the floor' if what=='bite' else 'his jaws break what held them open',**{'class':'NEW'},kind='bite',whose='enemy',made='new',view='as the game shows it',points="from the game: tools/eye6/bite_force.py on a film's tells",H=302.9,struckH=62,gameHitFrame=c,beats=dict(start=0,contact=c,end=len(A)-1),endsOn='through',weapon=[near(v) for v in W],chest=[near(v) for v in M],target=near(W[c]),fx=dict(smear=0,burst=480 if what=='bite' else 300,hold=.1,kick=18,thrown=46,flash=True),notes=dict(contact='the picture in which his teeth meet'))
json.dump(j,open(sys.argv[4],'w')); print('pictures',len(A),'contact',c,'steps',[round(float(np.linalg.norm(np.array(W[i+1])-W[i]))/302.9,2) for i in range(len(W)-1)])
