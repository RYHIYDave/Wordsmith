# what stands drowned round him, where number 6's picture has it: stakes behind him, a scaffold, a post with rags, a fence, a ladder, a wheel; the runed pillars at the stone's corners
import numpy as np, props
from props import Heap, wood, rust, cloth
from nodes import *; from sdf import *
from geo7 import px
FOOT=[]
rad=lambda n,a,b=None: np.linspace(a,a if b is None else b,n)
def at0(x,y,z=0.):       # the dot of his picture that lies on the water
    dep=((4.004+(292-(y+53))/39.03)-z*.8660)*2; return np.array([(x-632)/39.03,dep,z])
def standing():
    r=np.random.default_rng(6); Wd,I=Heap(),Heap()
    def beam(a,b,w=.10,m=8,sag=.0):
        a,b=np.array(a,float),np.array(b,float)
        if a[2]<-.2: FOOT.append(a[:2])
        t=np.linspace(0,1,9)[:,None]; C=a*(1-t)+b*t+np.array([0,0,-1.])*sag*np.sin(t*np.pi)+r.normal(size=(9,3))*w*.10; Wd.tube(C,rad(9,w,w*.88)*(1+.08*r.normal(size=9)),m)
    def stake(x,y,hh,w=.10,ln=(0,0)):
        a=at0(x,y,-.6); FOOT.append(at0(x,y)[:2]); b=at0(x,y)+np.array([ln[0],ln[1],hh]); d=(b-a)/np.linalg.norm(b-a); t=np.linspace(0,1,8)[:,None]; C=np.vstack([a*(1-t)+b*t,b+d*.16,b+d*.42]); Wd.tube(C,np.r_[rad(8,w,w*.95),w*.75,.006],7); return a,b
    def fence(x0,y0,x1,y1,n,hh,gap=()):
        T=[]
        for k in range(n):
            u=k/(n-1); 
            if k in gap: continue
            T.append(stake(x0+(x1-x0)*u,y0+(y1-y0)*u,hh*r.uniform(.72,1.12),.085*r.uniform(.8,1.2),r.normal(size=2)*.13)[1])
        a,b=at0(x0,y0),at0(x1,y1); e=(b-a)/np.linalg.norm(b-a)*.25; beam(a-e+[0,-.10,hh*.42],b+e+[0,-.10,hh*.50],.055); beam(a-e*.4+[0,-.10,hh*.70],a+(b-a)*.62+[0,-.10,hh*.66],.05)
    fence(452,86,700,74,12,2.0,(5,)); fence(1048,436,1204,424,8,1.35,(3,)); fence(1110,196,1010,150,5,1.5)
    # the scaffold at the left: four posts, two storeys, braces, a hanging wall of planks
    p=[at0(118,232),at0(232,236),at0(142,190),at0(250,196)]; tops=[6.1,5.2,5.6,4.7]
    for q,t in zip(p,tops): beam(q+[0,0,-.7],q+[r.normal()*.06,0,t],.12)
    for (i,j,za,zb) in ((0,1,1.7,1.8),(0,1,3.6,3.5),(2,3,1.9,1.8),(2,3,3.7,3.6),(0,2,1.7,1.9),(0,2,3.6,3.7),(1,3,1.8,1.8),(1,3,3.5,3.6),(0,1,.3,3.4),(2,3,3.6,1.9),(0,1,5.0,4.9)): beam(p[i]+(p[i]-p[j])*.06+[0,-.05,za],p[j]+(p[j]-p[i])*.06+[0,-.05,zb],.07)
    a,b=p[0],p[1]
    for k in range(7):
        c=a+(b-a)*(.30+k*.105)+np.array([0,-.16,0]); hh=r.uniform(1.35,1.62); lo=1.75-hh+.10; Wd.tube(np.linspace(c+[0,0,lo],c+[r.normal()*.03,0,1.95],5),rad(5,.165),6,.28)
    # the post with the rag of a sail, at the right
    q=at0(1086,206); beam(q+[0,0,-.7],q+[.05,0,5.6],.14); beam(q+[-1.6,-.1,4.6],q+[2.2,-.1,5.0],.08); beam(q+[.05,-.1,3.4],q+[1.5,-.1,4.85],.06)
    U,V=np.meshgrid(np.linspace(0,1,44),np.linspace(0,1,40),indexing='ij'); p3=np.stack([U*4,V*3,U*0],-1).astype(np.float32); end=.45+.45*fbm(np.stack([U*5,U*0,U*0+3],-1).astype(np.float32),3)+.18*np.sin(U*17); X=q[0]+.25+U*1.75; Y=q[1]-.17+.06*np.sin(U*11+V*3); Z=q[2]+4.84+.105*(U*1.75+.2)-V*1.9
    k=np.arange(44*40).reshape(44,40); rag=(V<np.clip(end+.25,.3,.98))&(fbm(p3*1.6+4,3)>-.42); t=[(k[i,j],k[i+1,j],k[i+1,j+1],k[i,j+1]) for i in range(43) for j in range(39) if rag[i,j] and rag[i+1,j] and rag[i,j+1]]
    add_mesh('flag',np.stack([X,Y,Z],-1).reshape(-1,3),np.array(t),props.cloth(),dict(hem=V.ravel()))
    # a ladder against nothing sinks: it stands on the bed, its foot under water, leaning on the fence at the right
    a=at0(1012,478,-.5); b=at0(1066,452)+[.1,.35,2.1]; d=b-a; sd=np.array([.34,-.12,-.06])
    for g in (-1,1): beam(a+sd*g,b+sd*g,.065)
    for u in np.linspace(.22,.94,7): Wd.tube(np.linspace(a+d*u-sd,a+d*u+sd,4),rad(4,.045),7)
    # half a wheel, sunk
    c=at0(122,416)+np.array([0,0,.05]); g=np.linspace(-.25,np.pi+.35,40); n=np.array([.18,-.90,.38]); n/=np.linalg.norm(n); e1=np.cross([0,0,1.],n); e1/=np.linalg.norm(e1); e2=np.cross(n,e1); R=1.32
    Wd.tube(c+np.outer(np.cos(g),e1)*R+np.outer(np.sin(g),e2)*R,rad(40,.12),8); I.tube(c+np.outer(np.cos(g),e1)*(R+.13)+np.outer(np.sin(g),e2)*(R+.13),rad(40,.04),6)
    for q_ in (0,1,2,4): v=np.cos(q_*np.pi/4+.12)*e1+np.sin(q_*np.pi/4+.12)*e2; Wd.tube(np.linspace(c,c+v*R,4),rad(4,.065),7)
    Wd.tube(np.linspace(c-n*.22,c+n*.30,3),rad(3,.19),12)
    # spears and poles of those who came before
    for x,y,hh,l in ((96,300,2.6,.5),(206,418,2.4,-.35),(232,410,1.7,.2),(1150,250,3.0,.4),(36,446,2.2,.3)):
        a=at0(x,y,-.6); b=at0(x,y)+np.array([l,0,hh]); d=(b-a)/np.linalg.norm(b-a); Wd.tube(np.linspace(a,b,7),rad(7,.05,.042),7); I.tube(np.array([b-d*.1,b,b+d*.10,b+d*.32,b+d*.58]),[.06,.07,.13,.085,.004],8,.35)
    Wd.make('wood',props.wood()); I.make('iron',props.rust())
def pillars(stone,rune):
    """number 6's four runed pillars; two of them stand in the picture, at the far corners of the stone"""
    V=[];Q=[];n=0; RV=[];RQ=[];rn=0
    for sg in (-1,1):
        cx,cy=sg*7.72,1.35; prof=[(.44,-1.2),(.44,.28),(.40,.36),(.33,.42),(.31,2.1),(.27,2.72),(.10,2.98)]
        for (w,z) in prof: V.append(np.array([[cx-w,cy-w,z],[cx+w,cy-w,z],[cx+w,cy+w,z],[cx-w,cy+w,z]]))
        for a in range(len(prof)-1):
            for j in range(4): Q.append((n+a*4+j,n+a*4+(j+1)%4,n+a*4+4+(j+1)%4,n+a*4+4+j))
        Q.append(tuple(n+(len(prof)-1)*4+j for j in range(4))); n+=4*len(prof)
        yf=cy-.335
        for (x0,z0,x1,z1) in ((-.12,.75,-.12,1.45),(.12,.60,.12,1.25),(-.12,1.10,.12,.90),(-.12,1.55,.12,1.75),(.12,1.45,.12,2.25),(-.12,1.75,-.12,2.40),(-.12,2.10,.12,1.95)):
            a,b=np.array([cx+x0,yf,z0]),np.array([cx+x1,yf,z1]); d=(b-a)/np.linalg.norm(b-a); o=np.array([-d[2],0,d[0]])*.034; a=a-d*.03; b=b+d*.03
            a[1]+=.02*(z0>2.1); b[1]+=.02*(z1>2.1); RV.append(np.array([a-o,b-o,b+o,a+o])); RQ.append((rn,rn+1,rn+2,rn+3)); rn+=4
    m=np.vstack(V); add_mesh('pillars',m,np.array(Q),stone,dict(groove=np.zeros(len(m)),tone=np.full(len(m),.5)),smooth=False); add_mesh('runes',np.vstack(RV),np.array(RQ),rune,smooth=False)
