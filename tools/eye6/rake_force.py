# THE FORCE CARDS OF HIS RAKE (docs/art/ATTACK_STANDARD.md), its points picture by picture out of a film's own tells: python rake_force.py <tells> <which rake, from 0> <force.json> <what> <burst>
# what 0 or 1: how the arm behind the stone, or the one before it, comes down along it, class BOSS as the arm that slams (arm_force.py, the same rules): the weapon the bend of its rake
# (joint 26: before that part of it one is struck and dragged), the chest the arm's own middle.
import sys,json,numpy as np
C30=.8660254; DOT=1.202; on=lambda p:np.array([p[0],p[2]*.5-p[1]*C30])*DOT; which=int(sys.argv[4]); HIT=1.25+.13*which; key='rake%d'%which
L=[json.loads(s) for s in open(sys.argv[1])]; runs=[]; was=False
for l in L:
    is_=l['k']=='rake' and key in l['limbs']
    if is_ and not was: runs.append([])
    if is_: runs[-1].append(l)
    was=is_
A=[l for l in runs[int(sys.argv[2])] if l['t']<HIT+.75]; J=np.array([l['limbs'][key]['J'] for l in A]); t=np.array([l['t'] for l in A]); c=int(np.argmax(t>=HIT-1e-6)); w=26; foot=on(J[0][3]*[1,0,1,0]); H=291*C30*DOT
# (its end drags on after the blow: the weapon goes with the skin, and that is drawn off along the stone)
W=[on(q[w])-foot for q in J]; M=[on(q[15])-foot for q in J]; st=[float(np.linalg.norm(W[i+1]-W[i])) for i in range(len(W)-1)]; near=lambda a:[round(float(v),2) for v in a]
g=c
while c>1 and st[c-1]<.25*max(st[max(0,c-7):c]): c-=1          # (the picture it lands in: the last one it still comes down in)
sm=max(float(np.linalg.norm(W[i]-np.array([np.interp(t[i]-.06,t,[q[k] for q in W]) for k in (0,1)]))) for i in range(c-3,c+1))
o=dict(move="the swamp eye's rake: the arm %s the stone comes down along it"%('behind' if which==0 else 'before'),**{'class':'BOSS'},made='new',view='as the game shows it',points="from the game: tools/eye6/rake_force.py on a film's tells",H=round(H,1),struckH=62,gameHitFrame=g,beats=dict(start=0,contact=c,end=len(A)-1),endsOn='buried',weapon=[near(p) for p in W],chest=[near(p) for p in M],target=near(W[c]),fx=dict(smear=round(sm,1),burst=float(sys.argv[5]),hold=.1,kick=13,thrown=84,flash=True),replaces={},notes=dict(joint=w))
json.dump(o,open(sys.argv[3],'w')); print('contact',c,'of',len(A),'joint',w,'steps',[round(v) for v in st[max(0,c-9):c+6]],'smear %.0f'%sm)
