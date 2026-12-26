# A WAY OUT OF HIS JAWS FOR HIS TONGUE (tongue_way.py measures it): tried at random round a first guess, whichever keeps clear of his skin and his teeth, lies on the stone, bends evenly:
# python tongue_find.py <which of his five places> <seed> <thick> <seconds>; it writes way<place>_<seed>.json. Its best stand in godot/scripts/act1/eye_feast_draw.gd TONGUE_WAY.
import sys,numpy as np,time,json; from tongue_way import *
site=int(sys.argv[1]); r=np.random.default_rng(int(sys.argv[2])); names=['kj','kjl','kjr','kjo']; th=float(sys.argv[3]); LONG=float(sys.argv[4])
B=[(2.6,1.5),(8.5,1.1),(14.4,1.5),(2.2,9.9),(14.8,9.9)]; b=np.array(B[site]); U=640/17
lerp=lambda a,b,k:a+(b-a)*k
j=lerp(b,np.array([8.5,6.2]),1.12) if site>=3 else (lerp(b,np.array([8.5,6.4]),.68) if abs(b[0]-8.5)>1.5 else lerp(b,np.array([11.4,6.6]),.92)); e=np.array([(j[0]-b[0])*U,46.,(j[1]-b[1])*U]); s=np.sign(e[0]); near=site>=3
Q0=np.array([[0,30,0],[-10,95,56],[-14,90,108],[s*43,18,142],[s*99,16,133],e+[-s*34,-20,-6],e+[0,-6,-14]] if not near else [[0,30,0],[s*13,91,65],[s*40,93,121],[s*76,67,124],[s*150,20,62],[lerp(s*150,e[0],.62),18,lerp(62,e[2],.62)],e+[-s*12,-14,6]],float); free=[1,2,3,4]
edge=207-(b[1]-5.5)*U
[skin(n) for n in names]
def cost(Q):
    P,R=way(Q,th); c=[];t=[]
    for n in names[:3]:
        V,N,k,kt=skin(n); d,i=k.query(P,k=6); sg=np.sign(((P[:,None]-V[i])*N[i]).sum(-1).mean(1)); c.append(d[:,0]*sg-R); t.append(kt.query(P)[0]-R)
    c=np.min(c,0)[3:]; t=np.min(t,0)[3:]; fl=P[:,1]-R*.62; on=(P[:,2]<edge)&((P[:,0]/132)**2+(P[:,2]/118)**2>1.15); L=np.linalg.norm(np.diff(P,axis=0),axis=1); T=np.diff(P,axis=0)/L[:,None]; bd=1-(T[1:]*T[:-1]).sum(1); ev=np.abs(L-L.mean()).max()/L.mean()
    return (np.minimum(c-7,0)**2).sum()+.35*(np.minimum(t+2,0)**2).sum()+.004*L.sum()+3600*(np.maximum(bd-.05,0)**2).sum()+(np.minimum(fl[on]+1,0)**2).sum()*.3+6*max(0,ev-.55)
best=cost(Q0); Q=Q0.copy(); t0=time.time(); st=14.
while time.time()-t0<LONG:
    q=Q.copy(); k=free[r.integers(len(free))]; q[k]+=r.normal(size=3)*st*r.choice([.25,.6,1.])
    if q[k][1]<8 or q[k][1]>140: continue
    c=cost(q)
    if c<best: best=c; Q=q
    st=max(3.,st*.9996)
P,R,c,t=clear(Q,names,th); json.dump(dict(site=site,cost=best,jaws=float(c[3:].min()),teeth=float(t[3:].min()),Q=np.round(Q).astype(int).tolist()),open(f'way{site}_{sys.argv[2]}.json','w')); print(site,sys.argv[2:],'cost %.1f'%best,'jaws %.1f teeth %.1f'%(c[3:].min(),t[3:].min()),'end',np.round(e),np.round(Q).astype(int).tolist())
