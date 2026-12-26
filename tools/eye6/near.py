# HOW FAR BEFORE HIS MIDDLE each picture's front reaches where the water cuts it, as he stands there, and how high he is (for SPIT_NEAR and its like in godot/scripts/act1/eye_feast_draw.gd):
# python near.py <raw> <group ...>, beside shots6.py and raw/
import sys,numpy as np; from concurrent.futures import ThreadPoolExecutor as T
import shots6; from ink import DPU,C30
sm=lambda a,b,v:(lambda u:u*u*(3-2*u))(np.clip((v-a)/(b-a),0,1)); L=44.; raw=sys.argv[1]
def one(n):
    z=dict(np.load(f'{raw}/{n}.npz')); al=z['al']; D=np.nan_to_num(z['dep'].astype(float))*L; H,W=al.shape; b=z['box']; yy,xx=np.mgrid[:H,:W]; X=(b[0]+xx+.5)/DPU*L; U=-(b[1]+yy+.5)/DPU*L; over=C30*U-.5*D; zz=-(.5*U+C30*D)
    o=shots6.SHOTS[n]['pose']['open']; o=float(np.max(o)); lift=-36*(1-sm(36,65,o)); r=[]
    for l in (lift-22,lift,lift+20): m=al&(np.abs(over+l)<5); r.append(round(float(zz[m].max())) if m.any() else None)
    m=al&(over+lift>0); return n,round(o),round(lift),r,round(float((over+lift)[al].max())),(round(float(X[m].min())),round(float(X[m].max())))
for g in sys.argv[2:]:
    N=list(dict.fromkeys(q[0] for q in shots6.GROUPS[g][1]))
    with T(4) as ex:
        for q in ex.map(one,N): print(g,*q)
