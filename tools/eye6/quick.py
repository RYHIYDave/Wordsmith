# quick.py out.jpg cols pose-as-json ... : his shape alone, in a second: his skin's points put where a pose puts them, lit from the left, the stone's face (y 24 over the water) and the hole in it drawn
import sys,json,pickle,numpy as np; from rig6 import Pose; from PIL import Image
D=pickle.load(open("rig6.pkl","rb")); L=44.; K=1.202; W,H=1080,620; OX,OY=540,470
def pts(P):
    V=[];N=[];C=[]
    for i,b in enumerate(D['half']):
        v=P.go(i,b['v'])*L; t=b['t']; a,p,c=v[t[:,0]],v[t[:,1]],v[t[:,2]]; n=np.cross(p-a,c-a); n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9); f=b['flesh'][t].mean(1); lp=b['lip'][t].mean(1); col=np.array([70,100,84.])*(1-f[:,None])+np.array([190,60,60.])*f[:,None]; col=col*(1-lp[:,None])+np.array([220,120,120.])*lp[:,None]
        for w in ((1/3,1/3,1/3),(.6,.2,.2),(.2,.6,.2),(.2,.2,.6),(.5,.5,0),(0,.5,.5),(.5,0,.5)): V.append(a*w[0]+p*w[1]+c*w[2]); N.append(n); C.append(col)
    T=D['teeth']; v=P.teeth(T)*L; t=T['t']; a,p,c=v[t[:,0]],v[t[:,1]],v[t[:,2]]; n=np.cross(p-a,c-a); n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9); k=np.linalg.norm(p-a,axis=1)>1e-3
    for w in ((1/3,1/3,1/3),(.6,.2,.2),(.2,.6,.2),(.2,.2,.6),(.5,.5,0),(0,.5,.5),(.5,0,.5)): V.append((a*w[0]+p*w[1]+c*w[2])[k]); N.append(n[k]); C.append(np.tile([235,225,190.],(int(k.sum()),1)))
    return np.vstack(V),np.vstack(N),np.vstack(C)
def pic(q):
    hole=q.pop('hole',(132,124)); q['p']=tuple(q.get('p',(0,-128,0))); q['lean']=tuple(q.get('lean',(0,.04))); P=Pose(**q); V,N,C=pts(P); x,z,y=V[:,0],-V[:,1],V[:,2]; sx=(OX+x*K).astype(int); sy=(OY+(z*.5-(y-24)*.8660254)*K).astype(int); d=z*.8660254+y*.5; e=((x/hole[0])**2+(z/hole[1])**2); zt=z+0*y; ray=z-1.7320508*(y-24)
    under=(y<24)&(((x/hole[0])**2+(ray/hole[1])**2)>1); inst=(y<22)&(y>-34)&(e>1); ok=(sx>=0)&(sx<W)&(sy>=0)&(sy<H)&~under&(y>0); o=np.argsort(d[ok]); im=np.full((H,W,3),(60,55,95),float)
    gy,gx=np.mgrid[:H,:W]; X=(gx-OX)/K; Z=(gy-OY)/K/.5; im[(np.abs(X)<320)&(np.abs(Z)<207)]=(88,87,114); h=((X/hole[0])**2+(Z/hole[1])**2)<1; im[h]=(35,30,60)
    l=np.clip(.35+.75*(N[ok][o]@np.array([-.55,-.35,.76])),.18,1.1)[:,None]; c=C[ok][o]*l; 
    for a,b in ((0,0),(1,0),(0,1),(1,1)): im[np.minimum(sy[ok][o]+b,H-1),np.minimum(sx[ok][o]+a,W-1)]=c
    return im.clip(0,255).astype(np.uint8),dict(in_stone=int(inst.sum()),foot_x=[round(float(v)) for v in (np.r_[x[np.abs(y-24)<6],0].min(),np.r_[x[np.abs(y-24)<6],0].max())],foot_z=[round(float(v)) for v in (np.r_[z[np.abs(y-24)<6],0].min(),np.r_[z[np.abs(y-24)<6],0].max())],top=round(float(y.max()-24)))
if __name__=='__main__':
    n=int(sys.argv[2]); I=[]
    for s in sys.argv[3:]: q=json.loads(s); im,t=pic(q); print(s[:90],t); I.append(im)
    r=(len(I)+n-1)//n; o=np.zeros((H*r,W*n,3),np.uint8)
    for i,m in enumerate(I): o[i//n*H:i//n*H+H,i%n*W:i%n*W+W]=m
    Image.fromarray(o).resize((W*n*2//3,H*r*2//3)).save(sys.argv[1],quality=88)
