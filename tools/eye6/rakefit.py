import sys,json,pickle,numpy as np,shots6
from rig6 import Pose
D=pickle.load(open('rig6.pkl','rb')); w=json.load(open('/home/user/Wordsmith/godot/assets/eye_feast/feast.json'))['worn']; al=lambda a,s: np.interp(np.clip(s*2,0,len(a)-1.001),range(len(a)),a)
def on(u,v): return (u>0)&(u<17)&(v>0)&(v<11)&(np.maximum.reduce([al(w['far'],u)-v,v-11+al(w['near'],u),al(w['left'],v)-u,u-17+al(w['right'],v)])<0)
C={}
for g in ('rakel','raker'):
    for n,_,_ in shots6.GROUPS[g][1]:
        P=Pose(**shots6.SHOTS[n]['pose']); V=[]
        for i in (0,1): q=P.go(i,D['half'][i]['v'])*44; V.append(np.c_[q[:,0],q[:,2]-24,-q[:,1]])
        T=P.teeth(D['teeth'])*44; V.append(np.c_[T[:,0],T[:,2]-24,-T[:,1]]); C[n]=np.vstack(V)[::3]
for g,s in (('rakel',1),('raker',-1)):
    for U,V in ((-5.8,.8),(-6.0,.8),(-5.8,.4),(-6.1,1.1)):
        r=[]
        for n,_,_ in shots6.GROUPS[g][1]:
            k=int(n[2:]); into=(40 if k in (9,10,11,12,13) else 30 if k==8 else 20 if k>13 else 0); X=C[n]; u0=U if s>0 else 17-U; x=X[:,0]+(u0-8.5)*37.647+s*into*.62; z=X[:,2]+(V-5.5)*37.647+into*.5; y=X[:,1]-(36 if k in(0,1,2,9,10,11,12,13) else 30); low=(y>-24)&(y<6); u,v=x/37.647+8.5,z/37.647+5.5; hit=low&on(u,v); ob=np.hypot(x-s*-354,z-20.7)[(y>-24)&(y<150)].min(); r.append((n,int(hit.sum()),round(float(ob))))
        print(g,U,V,'in stone',max(r,key=lambda q:q[1])[:2],'total',sum(q[1] for q in r),'nearest obelisk',min(r,key=lambda q:q[2])[::2])
