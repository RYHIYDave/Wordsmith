# THE FORCE CARD OF HIS ARM (docs/art/ATTACK_STANDARD.md): its points, picture by picture, out of a film's own tells: python arm_force.py <tells> <which arm of the film, from 0> <force.json> [smear] [burst] (the film: a hero who stands still under it, tools/eye6/film.sh ... --react=9)
# The weapon is the place of the arm that comes down nearest the hero; the "chest" the arm's own middle, half way along what is out of the water; H his standing height (his shut
# head, 291 lengths, as the picture shows it). All in the picture's dots, from the arm's foot.
import sys,json,numpy as np
C30=.8660254; DOT=1.202; HIT=.88; on=lambda p:np.array([p[0],p[2]*.5-p[1]*C30])*DOT
L=[json.loads(s) for s in open(sys.argv[1])]; arms=[]; was=False
for l in L:
    if l['k']=='arm' and 'arm' in l['limbs']:
        if not was or l['t']<arms[-1][-1]['t']: arms.append([])
        arms[-1].append(l); was=True
    else: was=False
A=arms[int(sys.argv[2])]; J=np.array([l['limbs']['arm']['J'] for l in A]); t=np.array([l['t'] for l in A]); c=int(np.argmax(t>=HIT-1e-6)); h=A[c]['hero']; hero=np.array([(h[0]-8.5)*640/17,30.,(h[1]-5.5)*640/17])
d=np.linalg.norm(J[c][:,[0,2]]-hero[[0,2]],axis=1); d[:10]=1e9; w=int(d.argmin()); foot=on(J[0][3]*[1,0,1,0]); W=[on(q[w])-foot for q in J]; M=[on(q[15])-foot for q in J]; H=291*C30*DOT
st=np.r_[0,np.linalg.norm(np.diff(np.array(W),axis=0),axis=1)]; g=c
while c>1 and st[c]<.25*st[max(0,c-6):c+1].max(): c-=1          # (the picture it lands in: the last one it still comes down in)
near=lambda a: [round(float(v),2) for v in a]; up=np.linspace(0,1,9)[:,None]*np.array([0,40.,0])+[hero[0],0,hero[2]]; T=min((on(p)-foot for p in up),key=lambda p:np.linalg.norm(p-W[c]))
o=dict(move=f"the swamp eye's arm, the slam ({sys.argv[2]})",**{'class':'BOSS'},made='new',view='as the game shows it',points='from the game: tools/eye6/arm_force.py on a film\'s tells',H=round(H,1),struckH=62,gameHitFrame=g,beats=dict(start=0,contact=c,end=len(A)-1),endsOn='buried',weapon=[near(p) for p in W],chest=[near(p) for p in M],target=near(T),fx=dict(smear=float(sys.argv[4]) if len(sys.argv)>4 else 0,burst=float(sys.argv[5]) if len(sys.argv)>5 else 0,hold=.1,kick=11,thrown=20,flash=True),replaces={},notes=dict(joint=w,smear='its own hide drawn out behind it (eye_feast_draw.gd _swept): the longest way a place of the arm goes in the 0.060 s it is drawn for, from the same tells',burst='the setts that leap (_shocks), at their widest, measured on the film by hand'))
json.dump(o,open(sys.argv[3],'w')); print('contact picture',c,'of',len(A),'joint',w,'hero',h)
