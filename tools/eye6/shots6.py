# WHAT EACH PICTURE OF HIM IS: number 6's own numbers (eye_feast.ts), its groups, counts and rates
import numpy as np
SHOTS={}; TAU=2*np.pi; sm=lambda a,b,v:(lambda u:u*u*(3-2*u))(np.clip((v-a)/(b-a),0,1))
def front(o,ln=.06,x=0.):
    n=f'o{int(round(o*10)):03d}'+(f'_{int(round(ln*100))}' if ln!=.06 else '')+(f'x{int(round(x*100))}' if x else ''); k=float(sm(5,50,o)); SHOTS.setdefault(n,dict(pose=dict(open=o if o>9 else (o,o),face=40-8*k,p=(0,-140+12*k,-12+12*k),lean=(.02*(1-k)+x,.04+(ln-.04)*k),eye=(0,-1.6,4.2) if o>24 else None),split=o>12)); return n
s8=lambda i,n=8,p=0: float(np.sin(i/n*TAU+p))
OPEN=[5,6,8,11,15,20,26,33,41,49,56,62,66,67,65,62,60,58]
if __name__=='__main__': print(len(SHOTS))
for o in OPEN: front(o)
F=lambda o,**k: front(o,**k)
GROUPS={}
GROUPS['rise']=(14,[(F(5),y,0) for y in (-440,-350,-262,-186,-122,-76,-30,0)])
GROUPS['shut']=(8,[(F(5),6*s8(i),.02*s8(i,8,1)) for i in range(8)])
GROUPS['chew']=(10,[(F([5,8,11,8][i%4]),3*s8(i),.03*s8(i,8,.6)) for i in range(8)])
GROUPS['split']=(15,[(F(o),0,0) for o in (8,11,20,33,49,66,66,62)])
GROUPS['gape']=(8,[(F([58,60,58,56][i%4]),5*s8(i,8,1),.010*s8(i,8,2)) for i in range(8)])
# he comes up shut, slowly, then faster, hangs a moment, and TEARS: at thirty pictures a second (`COME` of them till the first tear)
COME=36; UP=20; TEAR=[20,15,15,20,26,33,41,49,56,62,66,67,65,62,60,58]      # (his tongue stands between the two halves already: they come up a hand apart, draw together, and tear)
GROUPS['looms']=(30,[(F(UP),-430*(1-float(sm(0,COME-5,i))),.02*np.sin(i*.35)*(1-i/COME)) for i in range(COME)]+[(F(o),0,0) for o in TEAR])
