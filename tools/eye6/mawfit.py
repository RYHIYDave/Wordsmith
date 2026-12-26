# HOW HE FITS THE HOLE HE MAKES: dots of him that lie in the stone, by picture of his maw and by how far he is lifted, at each of the places he bites: python tools/eye6/mawfit.py
import sys,json,numpy as np; import os; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'meets.py')).read().split("A=float(sys.argv[2])")[0])
B=[(2.6,1.5,3.5,3.3),(8.5,1.1,3.3,3.4),(14.4,1.5,3.5,3.3),(2.2,9.9,3.5,2.9),(14.8,9.9,3.5,2.9)]
G=man['groups']['maw']; N='k0 k1 k34 k24 k15 k7 k9l k9r kj kjl kjr kjo'.split()
Ls=[14,6,0,-10,-20,-30,-45,-60,-80,-100,-130,-160,-200,-250,-300,-360,-420]
print('lift      '+' '.join('%5d'%l for l in Ls))
for s in (0,1,3,4):
    HOLES[:]=[B[s]]; cx,cz=(B[s][0]-8.5)*37.6470588,(B[s][1]-5.5)*37.6470588; print('site',s)
    for i,m in enumerate(G['pics']):
        p=[pic(m[1:5])]+([pic(G['over'][i][1:5])] if G['over'][i][3]>1 else []); X=np.concatenate([q[0] for q in p if q]); Y=np.concatenate([q[1] for q in p if q]); Z=np.concatenate([q[2] for q in p if q]); r=[]
        for l in Ls:
            y=Y+l+SEA; m1=(y>SEA)&(y<-1.5)&(y>-58)&stone(X+cx,Z+cz); vis=m1&~hidden(X+cx,y,Z+cz); r.append('%5d'%int(m1.sum()))
        print('%-4s %4.0f'%(N[i],np.abs(X).max()),' '.join(r))
