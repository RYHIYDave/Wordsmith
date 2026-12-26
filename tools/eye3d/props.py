from nodes import *; from sdf import *
import numpy as np
def wood(dark=False):
    N=NT('wood'); P=N.obj(); a=N.attr('u'); g=N.noise(N.scale(P,(6,6,1.3)),2.2,6,.65); f=N.noise(P,8,5); c=N.ramp(g,(.28,'#1d130f'),(.46,'#46301f'),(.62,'#75553a'),(.80,'#a98a63')); mo=N.ramp(N.noise(P,1.9,5,.7),(.55,0.),(.66,1.)); c=N.mix(N.m2('MULTIPLY',mo,.7),c,N.ramp(f,(.3,'#23380f'),(.7,'#6c8a2b'))); return N.out(N.bsdf(Base_Color=c,Roughness=.45,Normal=N.bump(g,.6,.04),Coat_Weight=.35,Coat_Roughness=.15))
def rust():
    N=NT('rust'); P=N.obj(); f=N.noise(P,6,6,.7); c=N.ramp(f,(.35,'#2b2a30'),(.5,'#5b5a60'),(.6,'#7b3f1f'),(.75,'#b5642c')); return N.out(N.bsdf(Base_Color=c,Metallic=N.ramp(f,(.48,.9),(.58,.1)),Roughness=N.ramp(f,(.4,.28),(.65,.7)),Normal=N.bump(f,.4,.03)))
def cloth(col='#6d1f24'):
    N=NT('cloth'); P=N.obj(); f=N.noise(P,3,5,.6); w=N.noise(N.scale(P,(14,14,40)),1.,2); c=N.ramp(f,(.3,'#2a0d12'),(.55,col),(.8,'#a9583f')); c=N.mix(N.ramp(N.attr('hem'),(.55,0.),(1,.8)),c,'#1a1a14'); return N.out(N.bsdf(Base_Color=c,Roughness=.75,Normal=N.bump(w,.25,.02),Subsurface_Weight=.05))
def leaf():
    N=NT('leaf'); P=N.obj(); a=N.attr('r'); f=N.noise(P,3.2,5); c=N.ramp(f,(.30,'#1d3a18'),(.52,'#3f6b2a'),(.74,'#8c9f41')); c=N.mix(N.ramp(a,(.80,0.),(1.,.7)),c,'#7a4a24'); c=N.mix(N.ramp(N.attr('vein'),(.75,0.),(1.,.55)),c,'#b9c777'); return N.out(N.bsdf(Base_Color=c,Roughness=.35,Coat_Weight=.4,Coat_Roughness=.12))
def reed():
    N=NT('reed'); a=N.attr('u'); P=N.obj(); f=N.noise(P,2.5,4); c=N.ramp(a,(.0,'#14220f'),(.45,'#40592a'),(.85,'#8f9148'),(1.,'#c0a35e')); c=N.mix(N.m2('MULTIPLY',f,.4),c,'#2c2a16'); return N.out(N.bsdf(Base_Color=c,Roughness=.5))
class Heap:
    def __init__(s): s.v=[];s.t=[];s.u=[];s.n=0
    def tube(s,C,R,m=10,flat=1.):
        C=np.asarray(C,float); T,N,B=frames(C); g=np.linspace(0,2*np.pi,m,endpoint=False); L=np.linspace(0,1,len(C))
        for i in range(len(C)): s.v.append(C[i]+np.outer(np.cos(g)*R[i],N[i])+np.outer(np.sin(g)*R[i]*flat,B[i])); s.u.append(np.full(m,L[i]))
        for i in range(len(C)-1):
            for j in range(m): a=s.n+i*m+j; b=s.n+i*m+(j+1)%m; s.t+=[(a,b,b+m),(a,b+m,a+m)]
        k=len(C)*m; s.v.append(C[[0,-1]]); s.u.append([0,1.]); s.t+=[(s.n+(j+1)%m,s.n+j,s.n+k) for j in range(m)]+[(s.n+k-m+j,s.n+k-m+(j+1)%m,s.n+k+1) for j in range(m)]; s.n+=k+2
    def raw(s,v,t,u): s.v.append(v); s.t+=[tuple(x+s.n for x in q) for q in t]; s.u.append(u); s.n+=len(v)
    def make(s,name,mat): return add_mesh(name,np.vstack(s.v),np.array(s.t),mat,dict(u=np.concatenate(s.u))) if s.v else None
def stuck():
    """what he swallowed and what was thrown at him: spears, a ladder, a wheel, a torn flag"""
    r=np.random.default_rng(8); W,I=Heap(),Heap(); rad=lambda n,a,b=None: np.linspace(a,b or a,n)
    def spear(a,b,w=.055,tip=True):
        a,b=np.array(a,float),np.array(b,float); t=np.linspace(0,1,9)[:,None]; C=a*(1-t)+b*t+np.array([0,0,-.10])*np.sin(t*np.pi)*np.linalg.norm(b-a)*.12; W.tube(C,rad(9,w,w*.8),8)
        d=(b-a)/np.linalg.norm(b-a)
        if tip: I.tube(np.array([b-d*.12,b,b+d*.10,b+d*.34,b+d*.66]),[w*1.4,w*1.5,w*2.9,w*1.9,.004],8,.35)
    spear((-3.3,1.0,4.0),(-6.1,1.3,8.0)); spear((-2.9,1.6,4.4),(-4.5,2.0,9.0),.05); spear((-3.6,.4,2.7),(-6.9,.9,5.0),.05); spear((3.2,1.2,4.1),(5.4,1.5,8.6)); spear((3.5,.8,3.2),(7.0,1.2,6.3),.05); spear((2.6,1.7,4.8),(3.6,2.2,9.2),.045,False)
    a=np.array([3.4,1.9,2.6]); b=np.array([6.3,2.4,7.6]); d=(b-a)/np.linalg.norm(b-a); sd=np.array([.30,-.25,-.10])
    for k in (-1,1): W.tube(np.linspace(a+sd*k,b+sd*k*(1 if k>0 else 1)-(d*.8 if k>0 else 0),6),rad(6,.075),8)
    for k in np.linspace(.18,.92,8): c=a+(b-a)*k; W.tube(np.linspace(c-sd,c+sd*(1 if r.random()>.2 else -.1),4),rad(4,.045),7)
    c=np.array([8.75,-5.6,.10]); g=np.linspace(0,2*np.pi,49); n=np.array([.30,-.52,.80]); n/=np.linalg.norm(n); e1=np.cross(n,[0,0,1.]); e1/=np.linalg.norm(e1); e2=np.cross(n,e1); W.tube(c+np.outer(np.cos(g),e1)*1.0+np.outer(np.sin(g),e2)*1.0,rad(49,.10),8); I.tube(c+np.outer(np.cos(g),e1)*1.10+np.outer(np.sin(g),e2)*1.10,rad(49,.035),6)
    for q in range(8):
        if q==5: continue
        v=np.cos(q*np.pi/4+.3)*e1+np.sin(q*np.pi/4+.3)*e2; W.tube(np.linspace(c,c+v,4),rad(4,.055),7)
    W.tube(np.linspace(c-n*.2,c+n*.28,3),rad(3,.17),12)
    spear((-1.9,2.1,5.0),(-2.5,2.6,10.3),.06); U,V=np.meshgrid(np.linspace(0,1,34),np.linspace(0,1,30),indexing='ij'); p3=np.stack([U*3,V*3,U*0],-1).astype(np.float32); rag=np.where(V>.72+.22*fbm(p3*1.7,3),0,1); X=-2.47-.10*V*0-U*1.75*(1-.12*V); Y=2.55+.22*np.sin(U*7+V*2.4)*U; Z=10.0-.35*U-V*1.9-.10*np.sin(U*5)*U; v=np.stack([X,Y,Z],-1).reshape(-1,3); k=np.arange(34*30).reshape(34,30); t=[(k[i,j],k[i+1,j],k[i+1,j+1],k[i,j+1]) for i in range(33) for j in range(29) if rag[i,j] and not (abs(i-20)<2 and abs(j-9)<2)]
    fl=add_mesh('flag',v,np.array(t),cloth(),dict(hem=V.ravel())); W.make('wood',wood()); I.make('iron',rust())
def plants(avoid):
    r=np.random.default_rng(21); V=[];T=[];R=[];K=[];n=0; m=26; spots=[(-11,-7),(-9.6,-9.8),(-12.4,-3.2),(10.8,-8.4),(12.6,-5.8),(9.6,-11.6),(-11.4,5.6),(10.4,7.2),(5.5,9.5),(-6,10.5)]
    for cx,cy in spots:
        for _ in range(r.integers(4,8)):
            x,y=cx+r.normal()*1.1,cy+r.normal()*1.5; q=r.uniform(.28,.72)
            if avoid(x,y)<q+.25: continue
            a0=r.uniform(0,6.28); g=a0+np.linspace(.12,2*np.pi-.12,m); rr=[0,.35,.7,.93,1.0]; z=[.03,.035,.04,.05,.10]
            for ra,zz in zip(rr,z): V.append(np.stack([x+np.cos(g)*q*ra,y+np.sin(g)*q*ra,np.full(m,zz)+.012*np.cos(g*5+a0)],1)); R.append(np.full(m,ra)); K.append((.5+.5*np.cos((g-a0)*9))**6)
            for a in range(4):
                for j in range(m-1): i=n+a*m+j; T.append((i,i+1,i+1+m,i+m))
            n+=5*m
    add_mesh('pads',np.vstack(V),np.array(T),leaf(),dict(r=np.concatenate(R),vein=np.concatenate(K))); H=Heap(); C=Heap()
    for cx,cy,k in [(-13.2,-10.5,26),(-12.2,-11.8,18),(13.0,-11.0,24),(-13.4,8.5,20),(12.4,10.5,22),(8.6,13.5,14),(-8.8,14,16)]:
        for _ in range(k):
            x,y=cx+r.normal()*.75,cy+r.normal()*.9; hh=r.uniform(1.6,4.2); b=r.normal(size=2)*np.array([.75,.4])*hh*.25; t=np.linspace(0,1,9)[:,None]; P=np.array([x,y,-.2])+t*np.array([b[0]*.3,b[1]*.3,hh])+t**2.6*np.array([b[0],b[1],-abs(b[0])*.35]); H.tube(P,.055*(1-t[:,0]**1.6*.92),5,.35)
            if r.random()<.16: e=P[-1]; C.tube(np.linspace(e-np.array([0,0,.10]),e+np.array([0,0,.50]),6),[.02,.085,.095,.09,.05,.01],8)
    H.make('reeds',reed()); C.make('cattail',wood())
