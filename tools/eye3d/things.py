# what belongs to him, in the same stuffs: the floor he bites off, the wrecks he spits, blocks, planks. Units as rig.py; every shape is (kind, v, t, attributes).
import numpy as np
from sdf import *
from rig import pointy, LEN
h3=lambda i,j,s: (np.sin(np.asarray(i)*127.1+np.asarray(j)*311.7+s*74.7)*43758.5453)%1
SETT=23.4*np.sqrt(2)/np.sqrt(2)/LEN          # one of his hall's setts, corner to the camera
def stone(f,lo,hi,h,shape):
    p=grid(np.array(lo,F),hi,h); v,t=mesh(f(p).astype(F),lo,h); v=v.astype(F); g,tn=shape(v); pt,up=pointy(v,t); return 'stone',v,t,dict(groove=g,tone=tn,pt=pt,up=up)
def chunk(r=2.36,deep=1.05,sd=3,loose=0.):
    """a piece of the paving, as big as he bit it: its setts on top, broken courses under them, torn all round"""
    s=SETT*1.0
    def uv(p): U=(p[...,0]+p[...,1])/np.sqrt(2)/s; V=(p[...,0]-p[...,1])/np.sqrt(2)/s; w=fbm(p*np.array([1.5,1.5,0],F)+sd,2)*.05; return U+w,V+w
    def cell(p): U,V=uv(p); iu,iv=np.floor(U),np.floor(V); e=np.minimum(np.minimum(U-iu,1-U+iu),np.minimum(V-iv,1-V+iv)); return U,V,iu,iv,e
    def f(p):
        U,V,iu,iv,e=cell(p); a=np.arctan2(p[...,1],p[...,0]); rr=np.hypot(p[...,0],p[...,1]); R=r*(.90+.10*np.cos(a*11)*.5+.16*fbm(np.stack([np.cos(a)*1.6+sd,np.sin(a)*1.6,p[...,2]*1.2],-1).astype(F),3)+.10*(h3(iu,iv,sd)-.5)); z=p[...,2]; top=(h3(iu,iv,sd+1)-.5)*(.10+.28*loose)-.09*np.clip(1-e/.09,0,1)**1.4+((U-iu-.5)*(h3(iu,iv,2)-.5)+(V-iv-.5)*(h3(iu,iv,3)-.5))*(.10+.5*loose)+.05*fbm(p*2.6,3); c=np.floor(-z/.34); m=np.floor(a*(7-c)/2/np.pi*2+.37*c); k=np.abs((-z/.34)%1-.5)*2; j=np.abs((a*(7-c)/np.pi+.37*c)%1-.5)*2; joint=.10*np.clip((k-.86)/.14,0,1)+.10*np.clip((j-.90)/.10,0,1); side=rr-(R-.30*np.clip(-z/deep,0,1)**1.3*r*.55-joint+.16*(h3(m,c,sd+4)-.5)); d=np.maximum(side,z-top); return smax(d,-(z+deep*(.75+.35*fbm(np.stack([p[...,0]*1.3,p[...,1]*1.3,p[...,2]*0+sd],-1).astype(F),2))),.12)
    def sh(v): U,V,iu,iv,e=cell(v); return np.where(v[:,2]>-.12,np.clip(1-e/.09,0,1),.0).astype(F),np.where(v[:,2]>-.12,h3(iu,iv,4),.25).astype(F)
    m=r*1.25; return stone(f,(-m,-m,-deep*1.3),(m,m,.4),.05,sh)
def block(r=.24,sd=0):
    k=np.random.default_rng(sd); n=k.normal(size=(9,3)); n/=np.linalg.norm(n,axis=1,keepdims=True); n[:6]=np.vstack([np.eye(3),-np.eye(3)])+k.normal(size=(6,3))*.10; w=np.r_[k.uniform(.75,1.1,6)*np.tile([1.,.9,.62],2),k.uniform(.9,1.15,3)]*r
    def f(p): d=np.max(np.stack([p@n[i].astype(F)-w[i] for i in range(9)],0),0); return d+.05*r*4*fbm(p*4+sd,3)*.5
    m=r*1.7; return stone(f,(-m,-m,-m),(m,m,m),r/9,lambda v:(np.zeros(len(v),F),np.full(len(v),h3(sd,3,1),F)))
def wood(C,R,flat=1.,sd=0,n=10,kind='wood',split=1.):
    """a beam: grain along it, a split end"""
    C=np.asarray(C,float); m=max(14,int(np.linalg.norm(C[-1]-C[0])/.14)); t=np.linspace(0,1,m); q=np.linspace(0,1,len(C)); P=np.stack([np.interp(t,q,C[:,k]) for k in range(3)],1); rr=np.interp(t,np.linspace(0,1,len(np.atleast_1d(R))),np.atleast_1d(R)); T,N,B=frames(P); g=np.linspace(0,2*np.pi,n,endpoint=False); r=np.random.default_rng(sd); V=[]; ru=1+.10*r.normal(size=n); sq=1/np.maximum(np.abs(np.cos(g)),np.abs(np.sin(g)))**.7
    for i in range(m): w=rr[i]*sq*ru*(1+.05*r.normal(size=n)); V.append(P[i]+np.outer(np.cos(g)*w,N[i])+np.outer(np.sin(g)*w*flat,B[i]))
    split*=min(1.,np.linalg.norm(C[-1]-C[0])/8/max(np.max(R),1e-3))**2      # (a band of iron is cut clean)
    for i,e in ((0,-1),(m-1,1)): V[i]=V[i]+np.outer(r.uniform(-.3,1.6,n)*rr[i]*e*split,T[i])
    V=np.vstack(V+[P[:1]-T[0]*0,P[-1:]]); tri=[]
    for i in range(m-1):
        for j in range(n): a=i*n+j; b=i*n+(j+1)%n; tri+=[(a,b,b+n),(a,b+n,a+n)]
    k=m*n; tri+=[((j+1)%n,j,k) for j in range(n)]+[(k-n+j,k-n+(j+1)%n,k+1) for j in range(n)]; return kind,V,np.array(tri),{}
def plank(a,b,up,w=.13,th=.035,sd=0): a,b,up=map(lambda q:np.asarray(q,float),(a,b,up)); d=(b-a)/np.linalg.norm(b-a); x=np.cross(up,d); x/=np.linalg.norm(x); k,v,t,at=wood([a,b],[w],1.,sd,12); n=np.cross(d,x); c=v-a; al=c@d; return k,a+np.outer(al,d)+np.outer(c@x,x)+np.outer((c@n)*th/w,n),t,at
def ring(c,n,R,r,kind='wood',seg=30,gap=None):
    n=np.asarray(n,float); n/=np.linalg.norm(n); e1=np.cross(n,[0,0,1.]) if abs(n[2])<.9 else np.array([1.,0,0]); e1/=np.linalg.norm(e1); e2=np.cross(n,e1); g=np.linspace(0,2*np.pi,seg+1) if gap is None else np.linspace(gap,2*np.pi,seg+1); C=c+np.outer(np.cos(g),e1)*R+np.outer(np.sin(g),e2)*R; m=8; T,N,B=frames(C); q=np.linspace(0,2*np.pi,m,endpoint=False); V=np.vstack([C[i]+np.outer(np.cos(q)*r,N[i])+np.outer(np.sin(q)*r,B[i]) for i in range(len(C))]); return kind,V,np.array([f for i in range(len(C)-1) for j in range(m) for f in ((i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m),(i*m+j,(i+1)*m+(j+1)%m,(i+1)*m+j))]),{}
def wheel(c,n,R,gone=()):
    c=np.asarray(c,float); n=np.asarray(n,float); n/=np.linalg.norm(n); e1=np.cross(n,[0,0,1.]) if abs(n[2])<.9 else np.array([1.,0,0]); e1/=np.linalg.norm(e1); e2=np.cross(n,e1); out=[ring(c,n,R,R*.10),ring(c,n,R*1.10,R*.035,'iron'),wood([c-n*R*.22,c+n*R*.28],[R*.17],sd=5)]
    for q in range(8):
        if q not in gone: v=np.cos(q*np.pi/4+.3)*e1+np.sin(q*np.pi/4+.3)*e2; out.append(wood([c,c+v*R],[R*.06],sd=q))
    return out
def weed(a,l,sd=0,w=.05):
    w*=.55; r=np.random.default_rng(sd); t=np.linspace(0,1,8)[:,None]; a=np.asarray(a,float); C=a+t*np.array([r.normal()*.10,-.04,-l*1.25])+np.sin(t*5+sd)*np.array([.035,0,0]); k,v,tr,at=wood(C,[w*.8,w*.9,w*.5,.008],.35,sd,6,split=0.); return 'weed',v,tr,at
def cloth(a,b,l,sd=0,out=(0,-1,0),nu=26,nv=22):
    """a torn cloth hung from a to b, l long: folds, holes, a hem in rags"""
    a,b,out=map(lambda q:np.asarray(q,float),(a,b,out)); U,V=np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv),indexing='ij'); p=np.stack([U*3+sd,V*3,U*0],-1).astype(F); keep=(V<.70+.34*fbm(p*1.6,3))&(fbm(p*2.4+7,2)<.30); X=a+(b-a)*U[...,None]+np.array([0,0,-1.])*(V*l*(1+.10*np.sin(U*9)))[...,None]+out*(.16*l*np.sin(U*11+V*2.2+sd)*V)[...,None]; k=np.arange(nu*nv).reshape(nu,nv); t=[f for i in range(nu-1) for j in range(nv-1) if keep[i,j] for f in ((k[i,j],k[i+1,j],k[i+1,j+1]),(k[i,j],k[i+1,j+1],k[i,j+1]))]; return 'cloth',X.reshape(-1,3),np.array(t),{}
def wagon():
    """middle of its bed at 0; two wheels left and a half"""
    o=[]; 
    for i in range(6): y=-.60+i*.235; o.append(plank((-1.30+.12*(i%3),y,0),(1.28-.14*((i+1)%3),y,0),(0,0,1),.115,.05,i))
    for s in (-1,1):
        for k in range(3):
            if not (s>0 and k==2): o.append(plank((-1.22,s*.64,.20+k*.22),(1.24 if not (s<0 and k==2) else .35,s*.64,.22+k*.22),(0,s,0),.105,.045,k+9*s+20))
        for x in (-1.06,-.32,.42,1.08): o.append(wood([(x,s*.70,-.10),(x+.05,s*.72,.82)],[.065],sd=int(x*9)+40))
    for s in (-1,1):
        for k in range(2): o.append(plank((s*1.26,-.60,.22+k*.24),(s*1.26,.60,.22+k*.24),(s,0,0),.11,.045,k+60+s))
    for x,s in ((-.72,-1),(.74,-1),(-.70,1)): o+=wheel((x,s*.90,-.12),(0.06,s,0),.60,(5,) if s>0 else ())
    for x in (-.72,.74): o.append(wood([(x,-.95,-.12),(x,.95,-.12)],[.08],sd=71))
    o.append(wood([(1.25,-.24,.05),(2.0,-.20,-.10),(2.72,-.14,-.22)],[.075,.06],sd=80)); o.append(wood([(1.25,.24,.05),(2.25,.24,-.26)],[.075,.06],sd=81)); o.append(cloth((-1.0,-.78,.86),(.5,-.78,.80),.75,3)); o+=[weed((-.9+i*.5,-.80,.55),.4+.13*i,i) for i in range(4)]; return o
def ram():
    o=[wood([(-2.1,0,0),(-.7,.03,.03),(.7,-.02,0),(1.9,0,0)],[.27,.30,.28,.27],sd=3,n=14)]
    for x in (-1.55,-.6,.45,1.35): o.append(('iron',)+wood([(x-.09,0,0),(x+.09,0,0)],[.325],sd=int(x*7)+30,n=16)[1:])
    o.append(('iron',)+wood([(1.80,0,0),(2.05,0,0),(2.45,0,.02),(2.78,0,-.04)],[.33,.40,.30,.12],sd=9,n=16)[1:])
    for s in (-1,1): o.append(('iron',)+wood([(2.05,s*.26,.12),(1.95,s*.62,.36),(2.25,s*.80,.48)],[.13,.10,.02],sd=12+s,n=9)[1:])          # (a beast's horned head, worn blunt)
    for x in (-1.0,.85): o.append(wood([(x,-.75,0),(x+.05,.75,0)],[.075],sd=17))
    o+=[weed((-1.7+i*.8,-.27,-.12),.35+.12*(i%3),i+9) for i in range(5)]; return o
def mast():
    o=[wood([(-3.0,0,0),(-1.2,.04,.05),(1.0,-.03,0),(2.7,0,0)],[.21,.22,.19,.16],sd=8,n=12),wood([(1.15,-1.5,.06),(1.3,1.55,-.02)],[.115],sd=21)]
    for x in (-1.8,1.85): o.append(('iron',)+wood([(x-.09,0,0),(x+.09,0,0)],[.25],sd=int(x*5)+30,n=16)[1:])
    for i in range(3): k,v,t,a=cloth((1.22,-1.35+i*.9,.14),(1.26,-.62+i*.9,.14),1.35,i+4,(.5,0,.5)); c=v-np.array([1.22,0,.14]); v=np.stack([1.22-c[:,2]*-.86*1.0,v[:,1],.16+c[:,2]*.32+.10*np.sin(c[:,1]*7)],1); o.append((k,v,t,a))
    o+=[weed((-2.5+i*1.1,-.19,-.08),.35+.12*(i%3),i+19) for i in range(5)]; return o
def turned(parts,R,o=(0,0,0),k=1.): R=np.asarray(R,float); return [(q[0],(np.asarray(q[1],float)*k)@R.T+np.asarray(o,float),q[2],q[3]) for q in parts]
def turn(ax,a): ax=np.asarray(ax,float); ax/=np.linalg.norm(ax); K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
