# WHERE WATER DRIPS FROM HIM: the under edges of what hangs over, on him alone (lengths from his place), for how he stands shut, half open and open: python hang.py <raw>
import numpy as np,sys,json
from ink import DPU,C30
r=np.random.default_rng(6); out={}
for k,n in (('shut','o050'),('half','o260'),('open','o580')):
    z=dict(np.load(f'{sys.argv[1]}/{n}.npz')); al=z['al'].copy(); D=np.nan_to_num(z['dep'].astype(float))*44; H,W=al.shape; b=z['box']; yy,xx=np.mgrid[:H,:W]; X=(b[0]+xx+.5)/DPU*44; U=-(b[1]+yy+.5)/DPU*44; y=C30*U-.5*D-24; zz=-(.5*U+C30*D)
    dn=np.roll(al,-3,0); Dd=np.roll(D,-3,0); m=al&(y>18)&((~dn)|(Dd-D>24)); m[-4:]=False
    ys,xs=np.nonzero(m); p=r.permutation(len(ys)); keep=[]
    for i in p:
        q=np.array([X[ys[i],xs[i]],y[ys[i],xs[i]],zz[ys[i],xs[i]]+3])
        if all(abs(q[0]-o[0])>11 or abs(q[1]-o[1])>26 for o in keep): keep.append(q)
        if len(keep)>=44: break
    out[k]=[[int(round(c)) for c in q] for q in keep]; print(n,len(ys),len(keep),out[k][:4])
f='/home/user/Wordsmith/godot/assets/eye_feast/feast.json'; man=json.load(open(f)); man['hangs']=out; json.dump(man,open(f,'w'),separators=(',',':'))
