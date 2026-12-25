# WHAT EACH PICTURE OF HIM IS: number 6's own numbers (eye_feast.ts), its groups, counts and rates
import numpy as np
SHOTS={}; TAU=2*np.pi; sm=lambda a,b,v:(lambda u:u*u*(3-2*u))(np.clip((v-a)/(b-a),0,1))
def front(o,ln=.06,x=0.):
    n=f'o{int(round(o*10)):03d}'+(f'_{int(round(ln*100))}' if ln!=.06 else '')+(f'x{int(round(x*100))}' if x else ''); k=float(sm(5,50,o)); SHOTS.setdefault(n,dict(pose=dict(open=o if o>9 else (o,o),face=40-8*k,p=(0,-140+12*k,-12+12*k),lean=(.02*(1-k)+x,.04+(ln-.04)*k),eye=(0,-1.6,4.2) if o>24 else None),split=o>12)); return n
s8=lambda i,n=8,p=0: float(np.sin(i/n*TAU+p))
OPEN=[5,6,8,11,15,20,26,33,41,49,56,62,66,67,65,62,60,58]
if __name__=='__main__': print(len(SHOTS))
for o in OPEN: front(o)
