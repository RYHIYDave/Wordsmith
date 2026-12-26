# THE FORCE CARD OF HIS EYE'S BLOW IN HIS OWN BELLY (docs/art/ATTACK_STANDARD.md, class BOSS): its points, picture by picture, out of a film's own tells:
# python belly_force.py <tells> <which blow of the film, from 0> <force.json>
# What strikes is the eye: the weapon is its middle. He himself is all round the hero in here: what of his body goes with the blow is his tongue, and the chest is its middle. It begins
# as the eye is drawn off its place over the hero (`aim`); contact is the picture in which it is in the floor (`stuck`). H as for his eye's strike on the stone, the same eye: 302.9 dots.
import sys,json,numpy as np
C30=.8660254; DOT=1.202; on=lambda p:np.array([p[0],p[2]*.5-p[1]*C30])*DOT; WAITS=.03; STRIKE=.16
L=[json.loads(l) for l in open(sys.argv[1])]; L=[l for l in L if l.get('belly')]
hits=[i for i in range(1,len(L)) if L[i]['belly']['eye']=='stuck' and L[i-1]['belly']['eye']=='strike']; c=hits[int(sys.argv[2])]
a=c
while L[a-1]['belly']['eye'] in ('aim','strike'): a-=1
z=c
while z+1<len(L) and L[z+1]['belly']['eye'] in ('stuck','up'): z+=1
A=L[a-1:z+1]; c-=a-1; W=[on(l['eye']) for l in A]; M=[on(l['limbs']['tongue']['J'][len(l['limbs']['tongue']['J'])//2][:3]) for l in A]; t=np.array([l['clock'] for l in A]); near=lambda v:[round(float(x),2) for x in v]
sm=max(float(np.hypot(*(W[i]-np.array([np.interp(t[i]-.06,t,[w[k] for w in W]) for k in (0,1)])))) for i in range(c-3,c))
wide=max(l['flown'][2]-l['flown'][0] for l in A[c:c+12])
j=dict(move="the swamp eye's eye strikes in his belly, into "+(A[c]['belly']['in'] or '?'),**{'class':'BOSS'},made='new',view='as the game shows it',points="from the game: tools/eye6/belly_force.py on a film's tells",H=302.9,struckH=62,gameHitFrame=c,beats=dict(start=0,contact=c,end=len(A)-1),endsOn='buried',weapon=[near(v) for v in W],chest=[near(v) for v in M],target=near(W[c]),fx=dict(smear=round(sm,1),burst=round(wide,1),hold=.1,kick=17,thrown=28,flash=True),replaces={},notes=dict(contact='the picture in which the eye is in the floor',chest='the middle of his tongue: the hero is inside him, no other part of him strikes',smear='the eye drawn out behind it (eye_feast_draw.gd _swiped), from the same tells',burst='what flies up, at its widest in the first 0.4 s, from the same tells'))
json.dump(j,open(sys.argv[3],'w')); print('pictures',len(A),'contact',c,'smear %.0f burst %.0f'%(sm,wide),'steps',[round(float(np.linalg.norm(W[i+1]-W[i]))) for i in range(max(0,c-16),c+3)])
