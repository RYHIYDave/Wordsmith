# WHAT EACH PICTURE OF HIM IS, out of the numbers his fight was built on (src/art/eye_feast.ts): the groups, their counts and rates as feast.json has them.
# GROUPS[g] = (fps, [(shot, lift, sway)]): lift in lengths (he goes up and down in the game, cut off at the water there), sway a small lean, laid on in the game.
import numpy as np
from rig import Pose, LEN
S3=np.sin; TAU=2*np.pi
SHOTS={}; GROUPS={}
def shot(n,**k): SHOTS.setdefault(n,k); return n
AL=lambda o: 3+.58*max(0,o-5)             # his `open` (degrees each half fell to a side) -> how far each half leans; 58 -> 34: the approved picture's V
SW=lambda o: .32*(1-np.clip((o-5)/24,0,1))
def front(o,ln=0.,x=0.,**k): n=f'f{int(round(o*10)):03d}'+(f'_{int(round(ln*100))}' if ln else '')+(f'x{int(round(x*100))}' if x else ''); return shot(n,pose=dict(al=AL(o),swell=SW(o),lean=(x,ln),eye=(0,-3.4,8.4) if o>22 else None),split=o>12,**k)
s8=lambda i,n=8,p=0: float(S3(i/n*TAU+p))
RISE=[-500,-410,-318,-230,-152,-90,-36,0]
TILT=[(.20,2,13),(.40,2,24),(.60,2,33),(.78,2,38),(.94,2,41),(1.08,2,43)]      # (he goes under one half first, the other high above it, its teeth over the seam)
def dive(i,y): l,a,b=TILT[i]; return shot(f'd{i}',pose=dict(al=(AL(a),AL(b)),swell=.26,lean=(-l,-.03),at=(1.6*l,0,0)),tilt=1,low=.2)
GROUPS['rise']=(14,[(dive(5,-430),-430,0),(dive(5,-265),-265,0),(dive(4,-215),-215,0),(dive(3,-165),-165,0),(dive(2,-115),-115,0),(dive(1,-66),-66,0),(dive(0,-26),-26,0),(front(5),0,0)])
GROUPS['shut']=(8,[(front(5),4*s8(i),.02*s8(i,8,1)) for i in range(8)])
GROUPS['chew']=(10,[(front(5+[0,5,9,5][i%4],x=[0,.03,0,-.03][i%4]),3*s8(i),.03*s8(i,8,.6)) for i in range(8)])
GROUPS['split']=(15,[(front(o),0,0) for o in (7,14,24,38,52,66,66,60)])
GROUPS['gape']=(8,[(front([58,60,58,56][i%4]) if i%2 else front(58),3*s8(i,8,1),.012*s8(i,8,2)) for i in range(8)])
GROUPS['looms']=(10,[(front(5) if k<.52 else front([7,14,24,38,52,52,60,58,58,58][int((k-.52)/.48*9.99)]),-420*(1-min(1,k/.72))**1.35,.02*S3(i*.8)*(1-k)) for i,k in ((i,i/19) for i in range(20))])
GROUPS['spit']=(14,[(front(o,l),y,0) for o,l,y in ((56,-.10,6),(44,-.22,14),(35,-.34,24),(35,-.34,26),(56,.12,8),(72,.42,-20),(72,.42,-22),(66,.34,-16),(60,.20,-8),(60,.10,-4),(58,0,0))])
OP=[30,40,45,40,27,9,7,12,15,9,13,9,7,7,6,6,6]; Y=[-395,-292,-186,-88,-14,34,62,70,64,56,42,16,-30,-96,-186,-290,-396]; V0=[0,0,0,.04,.12,.3,.44,.55,.62,.7,.78,.9,1.08,1.3,1.5,1.66,1.8]; DOWN=dict(far=(.16,-.5),left=(-.62,.1),right=(.62,.1))
def bite(w):
    dx,dz=DOWN[w]; out=[]
    for j in range(33):
        i=j/2; k=int(i); f=i-k; y=Y[k]*(1-f)+(Y[min(16,k+1)] if f else 0)*f; k=[2,2,2,3,4,5,6,7,8,8,10,10,12,12,14,14,14][k]; v=V0[k]; g=np.clip((k-11)/5,0,1); g=g*g*(3-2*g); same=k<4
        n=shot(f'b{"" if same else w}{k}',pose=dict(al=AL(OP[k]),swell=SW(OP[k])*.8,neck=1.,lean=(float(np.arctan(dx*v)) if not same else 0.,float(np.arctan(dz*v*.8)) if not same else 0.),at=(0,0,0) if same else (float(np.sign(dx)*34*v+dx*90*g)/LEN,-dz*60*v/LEN,0),eye=None),low=-2.6,bit=k,rows='stone'); out.append((n,y-47,.02*(1 if j&2 else -1) if 10<j<24 else 0.))
    return out
for w in DOWN: GROUPS['bite_'+w]=(28,bite(w))
JP=lambda o,**k: dict(dict(al=AL(o),wide=1.06,neck=.35,eye=None),**k)      # (his jaws cannot shut: a slab of the paving stands upright between his teeth)
GROUPS['jam']=(12,[(shot('j_come',pose=JP(50),low=-1.6,slab=1),y,0) for y in (-190,-110,-70)]+[(shot(f'j{[0,1,2,1][k%4]}',pose=JP(50+[0,3,-3][[0,1,2,1][k%4]],lean=(0,.02)),low=-1.6,slab=1),-52+5*s8(k,8,2),.03*s8(k,8,1)) for k in range(8)]+[(shot(f'jb{i}',pose=JP(o,swell=SW(o)),low=-1.6,slab=2+i),-52-26*max(0,i),0) for i,o in enumerate((30,17,7))])
def side(s):
    yaw=1.02*s; out=[]; q=lambda o,fw=0.,x=0.: shot(f'{"l" if s>0 else "r"}{int(o)}_{int(round(fw*100))}',pose=dict(al=AL(o),swell=SW(o),yaw=yaw,lean=(s*fw,.03),at=(s*x/LEN,0,0),eye=(s*2.4,-2.6,7.2) if o>22 else None),split=o>12)
    for o,y in ((6,-306),(8,-180),(22,-74),(44,-20),(60,0),(58,-4)): out.append((q(o),y,0))
    for k in range(8): out.append((q([58,60,58,56][k%4] if k%2 else 58),5*s8(k),.012*s8(k,8,1)))
    for o,fw,x in ((62,-.02,-10),(34,.12,-8),(9,.2,4),(6,.18,2),(6,.15,0)): out.append((q(o,fw,x),0,0))
    return out
GROUPS['left']=(12,side(1)); GROUPS['right']=(12,side(-1))
GROUPS['swallow']=(10,[(shot(f's{o}',pose=dict(al=AL(o)+4*(o>20),swell=SW(o)*.8,wide=1.25,neck=.0,eye=None,lock=1),low=-1,part=.15),y-29,0) for y,o in zip((-430,-330,-240,-178,-150,-146,-142,-140,-138,-134,-130,-128),(48,54,54,54,54,52,48,42,33,22,12,5))])
GROUPS['melt']=(8,[(shot(f'm{(i:=[0,0,2,2,4,4,6,7,8,9,10,11,12,13,14,14][j])}',pose=dict(al=AL(56+26*min(1,i/11)),melt=round((i/15)**1.15,3),eye=None),melts=1),-90 if j==15 else 0,0) for j in range(16)])
if __name__=='__main__': print(len(SHOTS),'pictures of him,',{g:(len(v[1]),len({q[0] for q in v[1]})) for g,v in GROUPS.items()})
