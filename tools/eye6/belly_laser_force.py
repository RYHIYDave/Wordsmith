# THE FORCE CARD OF HIS PINK LASER IN HIS OWN BELLY (docs/art/ATTACK_STANDARD.md, class NEW, kind beam, as laser_force.py is for the stone): its points out of a film's own tells:
# python belly_laser_force.py <tells> <force.json>
# What strikes is the ray's end: till it bursts out it is in his eye, in the picture in which it burns it is on his floor. From when his light begins to turn pink till his eye falls. The hero is
# inside him: what of his body goes with it is his tongue, and the chest is its middle, as for his eye's blow in here (belly_force.py). H 302.9 dots.
import sys,json,numpy as np
C30=.8660254; DOT=1.202; K=37.647/22.627417; on=lambda p:np.array([p[0],p[2]*.5-p[1]*C30])*DOT
L=[json.loads(l) for l in open(sys.argv[1])]; L=[l for l in L if l.get('belly')]
a=next(i for i,l in enumerate(L) if l['belly']['eye']=='load'); c=next(i for i,l in enumerate(L) if l['belly']['eye']=='burn'); z=next(i for i,l in enumerate(L) if l['belly']['eye']=='falls')
A=L[a:z]; c-=a; near=lambda v:[round(float(x),2) for x in v]
# (the floor's height under the spot is the game's own, told with it: the ray's end is on it)
end=lambda l:on(np.array([l['belly']['spot'][0],max(l['belly']['floor'],l['belly']['level']),l['belly']['spot'][1]])*K)
W=[on(l['eye']) if i<c else end(l) for i,l in enumerate(A)]; M=[on(l['limbs']['tongue']['J'][len(l['limbs']['tongue']['J'])//2][:3]) for l in A]
j=dict(move="the swamp eye's pink laser in his belly",**{'class':'NEW'},kind='beam',whose='enemy',made='new',view='as the game shows it',points="from the game: tools/eye6/belly_laser_force.py on a film's tells",H=302.9,struckH=62,gameHitFrame=c,beats=dict(start=0,contact=c,end=len(A)-1),endsOn='through',weapon=[near(v) for v in W],chest=[near(v) for v in M],target=near(W[c]),fx=dict(smear=round(float(np.linalg.norm(W[c]-W[c-1])),1),burst=190,hold=0,kick=15,thrown=0,flash=True),notes=dict(contact='the picture in which the ray is on his floor',chest='the middle of his tongue: the hero is inside him',smear='the ray itself, from his eye to the floor'))
json.dump(j,open(sys.argv[2],'w')); S=[float(np.linalg.norm(W[i+1]-W[i])) for i in range(len(W)-1)]; print('pictures',len(A),'contact',c,'step at it %.0f'%S[c-1],'fastest after %.0f'%max(S[c+1:]),'chest from top %.0f'%max(float(np.linalg.norm(M[c+3]-M[i])) for i in range(max(0,c-6),c+3)))
