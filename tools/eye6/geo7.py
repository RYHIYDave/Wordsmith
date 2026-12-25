# his tongue with the eye, the two arms arched like gateposts (number 6's lines, traced from its picture), what hangs from him
import numpy as np, pickle, sys, json
from sdf import *
from geo6 import say, half, prof, tall, W, WW, s as LS
CY=4.004; px=lambda x,y,dep:np.array([(x-632)/39.03,dep,(CY+(292-(y+53))/39.03-dep*.5)/.8660])     # a dot of number 6's picture (1264 x 478), this deep
ES=.80; EC=px(628,126,7.05)
def tongue(h=.05):
    pts=[(.40,8.35,-1.2),(.30,8.25,-.2),(.02,8.12,.6),(-.46,7.98,1.25),(-1.02,7.88,1.9),(-1.18,7.80,2.60),(-.75,7.70,3.25),(EC[0],EC[1]+.45,EC[2]-.02)]
    T=Tube(pts,[.92,.84,.75,.66,.60,.56,.52,.50]); C=EC.astype(F); lo=np.array([-3.5,5.4,-1.2],F); p=grid(lo,(3.2,10.0,5.8),h)
    d,l,a,r=T.at(p); f=np.array([.03,-.96,.12],F); f/=np.linalg.norm(f); up=np.array([0,.12,.96],F); up-=f*(up@f); up/=np.linalg.norm(up); q=(p-C)/ES; X=q[...,0]; Y=q@up; Z=q@f
    ax=np.abs(X); lens=ell(np.stack([X,Y-.10*(1-(X/2)**2),Z],-1),(0,0,0),(2.20,1.03,1.20)); cor=ell(np.stack([ax-1.75,Y+.02,Z+.10],-1),(0,0,0),(.98,.30,.55)); lens=smin(lens,cor,.35)     # drawn out to a point at both ends
    U0,L0=.92,-.93; alm=np.maximum(np.hypot(X,(Y+U0)/.92)-1.60,np.hypot(X,(Y+L0)/.92)-1.64); alm=np.maximum(alm,-Z+.15)
    b=np.minimum(d,lens*ES)<.6; pb=p[b]; w=fbm(pb*1.5,3)
    # number 6's rings: each a thick lap of flesh over the next, torn at its edge; knots in it
    tk=noise(np.stack([np.cos(a[b])*1.9,np.sin(a[b])*1.9,l[b]*.8],-1).astype(F)); ph=l[b]/.60+.16*np.cos(a[b]*2+1)+.30*w+.32*tk; fr_=ph-np.floor(ph); mus=np.abs(np.cos(a[b]*4+l[b]*1.1+w*3))**.6; hk=np.sin(np.floor(ph)*7.7)*.5+.5; lap=(.7+.6*hk)*(1-fr_)**.7*np.clip(fr_/.10,0,1); knot=np.clip(1-np.sqrt(np.maximum(0,(np.cos(a[b]*6+np.floor(ph)*2.1)*-1+1)))*.55,0,1)
    dt=d[b]-.31*lap-.08*(mus-.5)-.16*np.clip(noise(pb*2.1+31)-.12,0,1)-.045*knot-.05*w-.03*noise(pb*3.1)
    Xb,Yb,Zb=X[b],Y[b],Z[b]; th=np.arctan2(Yb*1.6,Xb); rad_=np.hypot(Xb/2.05,Yb/1.12); fr=(Zb>-.35); al2=alm[b]; upk=np.where(Yb>0,1.,0.)
    brow=np.exp(-((Yb-.84)/.30)**2)*np.clip(1-np.abs(Xb)/2.1,0,1); bag=np.exp(-((Yb+.80)/.20)**2)*np.clip(1-np.abs(Xb)/1.8,0,1)
    fold=sum(a_*np.exp(-((al2-c_-.05*w)/s_)**2) for c_,s_,a_ in ((.15,.10,.18),(.42,.10,.13),(.70,.09,.10))); cut=sum(a_*np.exp(-((al2-c_-.05*w)/.045)**2) for c_,a_ in ((.29,.12),(.57,.10))); cr=ridge(np.stack([np.cos(th)*3.1,np.sin(th)*3.1,rad_*.55],-1).astype(F),2)
    rag=np.clip(noise(pb*np.array([2.4,2.4,1.0],F)+3)-.05,0,1)*.38*np.clip(rad_*1.5-.75,0,1)
    lid=lens[b]*ES-(fold*np.where(Yb>0,1.5,1.)-cut)*fr-.08*(cr-.45)*np.clip(rad_*1.4-.35,0,1)-.10*w-rag*.55-.30*brow*fr-.18*bag*fr
    near=np.clip(1-np.abs(al2)/.30,0,1)*(Zb>.1)
    o=smin(dt,lid,.30); o=o-.10*near**2-.12*near*upk; o=smax(o,-(al2+.02),.07); g=np.minimum(d,lens*ES); g[b]=o
    v,t=mesh(g,lo,h); vv=v.astype(F); qq=(vv-C)/ES; qs=np.stack([qq[:,0],qq@up,qq@f],-1); lidm=np.clip(1-smin(ell(qs,(0,0,0),(2.20,1.03,1.20)),ell(np.stack([np.abs(qs[:,0])-1.75,qs[:,1]+.02,qs[:,2]+.10],-1),(0,0,0),(.98,.30,.55)),.35)/.33,0,1)
    al=np.maximum(np.hypot(qs[:,0],(qs[:,1]+U0)/.92)-1.60,np.hypot(qs[:,0],(qs[:,1]+L0)/.92)-1.64); ed=np.clip(1-np.abs(al)/.17,0,1)*(qs[:,2]>.2)
    return dict(v=v,t=t,lid=lidm,edge=ed),dict(C=C,f=f,up=up,S=ES)
LINE=[([(300,352),(294,318),(287,262),(277,205),(271,150),(282,96),(312,58),(352,43),(394,52),(422,82),(429,122),(417,162),(396,200)],[1.24,1.21,1.17,1.13,1.08,1.03,.96,.85,.73,.60,.47,.33,.09],(3.0,3.7)),
      ([(972,352),(978,318),(990,262),(993,205),(988,150),(973,98),(945,62),(910,45),(870,53),(840,82),(829,120),(834,160),(854,198)],[1.24,1.21,1.17,1.13,1.08,1.03,.96,.85,.73,.60,.47,.33,.09],(3.0,3.7))]
def arm(pts,rad,dep,seed,h=.05):
    m=len(pts); rad=[q*.91 for q in rad]; P3=[px(x+(4 if x<632 else -5),y+4,dep[0]+(dep[1]-dep[0])*np.sin(np.pi*k/(m-1))) for k,(x,y) in enumerate(pts)]; T=Tube(P3,rad,420); P=T.C; m_=1.75; lo=(P.min(0)-m_).astype(F); hi=P.max(0)+m_; lo[2]=max(lo[2],-1.); p=grid(lo,hi,h); rr=np.random.default_rng(seed)
    mid=P[int(len(P)*.45):].mean(0)*.6+np.array([P[0][0]*.2+P[-1][0]*.8,P[:,1].mean(),P[:,2].max()*.55])*.4; Bd=[]
    for i,c in enumerate(P): v=mid-c; v=v-T.T[i]*np.dot(v,T.T[i]); v/=max(np.linalg.norm(v),1e-6); v=v+np.array([0,-.50,0]); v=v-T.T[i]*np.dot(v,T.T[i]); Bd.append(v/max(np.linalg.norm(v),1e-6))
    Bd=np.array(Bd)
    for _ in range(40): Bd[1:-1]=(Bd[:-2]+Bd[1:-1]*2+Bd[2:])/4
    Bd/=np.linalg.norm(Bd,axis=1,keepdims=True)
    # the sections: as long as number 6's, no two alike
    cut=[0.]; 
    while cut[-1]<T.L[-1]: R=np.interp(cut[-1],T.L,T.R); cut.append(cut[-1]+max(.13,R*rr.uniform(.60,.98)))
    cut=np.array(cut); d,l,a,r=T.at(p); b=d<.75; pb=p[b]; w=fbm(pb*1.3,3); w2=noise(pb*2.7+5); _,i=T.k.query(pb,workers=4); q=pb-P[i]; qn=q/np.maximum(np.linalg.norm(q,axis=1),1e-4)[:,None]; cb=(qn*Bd[i]).sum(1); sd=(qn*np.cross(T.T[i],Bd[i])).sum(1); an=np.arctan2(sd,-cb); R=r[b]
    # (its free edge torn into plates: each plate of a ring ends elsewhere)
    tornk=noise(np.stack([an*2.2,l[b]*.7,an*0],-1).astype(F)); ll=l[b]+R*(.10*np.sin(an*2.5+w*2)+.06*w+.36*tornk); k=np.clip(np.searchsorted(cut,ll)-1,0,len(cut)-2); f=(ll-cut[k])/(cut[k+1]-cut[k]); f=np.clip(f,0,1); hk=np.sin(k*12.9898)*43758.5453; hk-=np.floor(hk); back=np.clip((.55-cb)/.5,0,1)
    lap=(.35+.65*f)*np.clip((1-f)/.055,0,1); gap=np.exp(-(((np.sin(an*2.5+hk*6.28))/.13)**2))*np.clip(f*2,0,1)
    o=d[b]-R*back*(.42*(.70+.6*hk)*lap-.18*gap)-R*(.05*w+.03*w2)-.10*np.clip(noise(pb*2.9+4)-.30,0,1)*back+R*.13*np.clip(cb-.55,0,1)-.045*(ridge(pb*np.array([2.6,2.6,1.6],F)+7,2)-.5)*back
    # small eyes along the back of it, on the side one sees
    LD=[]
    for u,z in ((.345,.20),(.44,.27),(.52,.24),(.60,.22),(.68,.18),(.25,.22)):
        i0=int(u*(len(P)-1)); n0=-Bd[i0]*1.0+np.array([0,-1.05,.15]); n0-=T.T[i0]*np.dot(n0,T.T[i0]); n0/=np.linalg.norm(n0); c0=P[i0]+n0*T.R[i0]*1.10; a1=T.T[i0]*(1 if T.T[i0][0]>=0 else -1); a2=np.cross(n0,a1); a2=a2 if a2[2]>0 else -a2; q3=(pb-c0).astype(F); XX,YY,ZZ=q3@a1.astype(F),q3@a2.astype(F),q3@n0.astype(F); o=smin(o,ell(np.stack([XX,YY,ZZ],-1),(0,0,-.1*z),(1.8*z,1.25*z,1.05*z)),.22*z+.04); al=np.maximum(np.hypot(XX,YY+1.10*z)-1.62*z,np.hypot(XX,YY-1.0*z)-1.62*z); o=smax(o,-np.maximum(al,-ZZ),.05*z); LD.append(dict(c=c0,n=n0,x=a1,y=a2,r=z))
    g=d.copy(); g[b]=o; v,t=mesh(g,lo,h); vv=v.astype(F); _,i=T.k.query(vv,workers=4); q=vv-P[i]; cb=(q*Bd[i]).sum(1)/np.maximum(np.linalg.norm(q,axis=1),1e-4)
    Ar=dict(v=v,t=t,belly=np.clip(cb-.12,0,1)); V=[];Q=[];K=[];n=0; sL=.55; kk=0; pr_=[(.0,-.30,1),(.42,-.24,1),(.66,.02,.8),(.80,.20,.35),(.95,.22,0),(1.08,.06,0),(1.12,-.35,0)]
    while sL<T.L[-1]*.96:
        i=min(np.searchsorted(T.L,sL),len(P)-1); R=T.R[i]; z=R*.36*rr.uniform(.80,1.15)
        for sg in (-1,1):
            a_=np.cross(T.T[i],Bd[i]); nn=Bd[i]+a_*sg*.46; nn/=np.linalg.norm(nn); c=P[i]+nn*R*.95+T.T[i]*(z*.9 if sg>0 else 0); e1=T.T[i]-nn*np.dot(T.T[i],nn); e1/=np.linalg.norm(e1); e2=np.cross(nn,e1); m=18; g=np.linspace(0,2*np.pi,m,endpoint=False)
            for (pp,hh,cup) in pr_: wv=1+.05*np.cos(g*8+kk); V.append(c+np.outer(np.cos(g)*pp*z*wv,e1)+np.outer(np.sin(g)*pp*z*wv,e2)+nn*hh*z); K.append(np.full(m,cup))
            for a0 in range(len(pr_)-1):
                for j in range(m): x0=n+a0*m+j; x1=n+a0*m+(j+1)%m; Q+=[(x0,x0+m,x1+m),(x0,x1+m,x1)]
            n+=m*len(pr_); kk+=1
        sL+=z*2.3
    return Ar,dict(v=np.vstack(V),t=np.array(Q),cup=np.concatenate(K)),LD,(P,T.R,Bd,T.T)
class Ropes:
    def __init__(o): o.V=[];o.Q=[];o.n=0
    def add(o,C,R,m=8):
        g=np.linspace(0,2*np.pi,m,endpoint=False); T,N,B=frames(np.asarray(C)); n=o.n
        for i in range(len(C)): o.V.append(C[i]+np.outer(np.cos(g)*R[i],N[i])+np.outer(np.sin(g)*R[i],B[i]))
        for i in range(len(C)-1):
            for j in range(m): a=n+i*m+j; b=n+i*m+(j+1)%m; o.Q+=[(a,b,b+m),(a,b+m,a+m)]
        o.n+=len(C)*m
    def out(o): return dict(v=np.vstack(o.V),t=np.array(o.Q))
def hang(rp,r,a,L,rad,drip,sway=.12):
    t=np.linspace(0,1,24)[:,None]; sw=r.normal(size=2)*sway*L; C=a+t*np.array([0,0,-L])+np.sin(t*np.pi*r.uniform(.6,1.5))*np.array([sw[0],sw[1]*.5,0]); u=t[:,0]; R=rad*(1.25-.95*u)*(1+.18*np.cos(u*r.uniform(14,30)+r.uniform(0,6)))
    if drip: R=rad*(1.4-1.1*u)+rad*1.7*np.exp(-((u-.95)/.05)**2)
    else: R=np.maximum(R,.008)
    rp.add(C,R)
if __name__=='__main__':
    h=float(sys.argv[1]) if len(sys.argv)>1 else .05; o={}; o['tongue'],o['eye']=tongue(h); say('tongue'); A=[arm(*l,seed=k+3,h=h) for k,l in enumerate(LINE)]; o['arms']=[a[:2] for a in A]; o['lids']=A[0][2]+A[1][2]; say('arms')
    r=np.random.default_rng(12); SL,RT,FR=Ropes(),Ropes(),Ropes()
    for P,R,B,Tn in (a[3] for a in A):        # roots, weed and slime from the under side of the bow and down his two sides
        for k in range(44):
            i=int(len(P)*r.uniform(.08,.88)); z=np.array([0,0,-1.]); z=z-Tn[i]*np.dot(z,Tn[i]); nz=np.linalg.norm(z); sd=np.cross(Tn[i],B[i])*r.choice([-1,1]); dr=(z/nz if nz>.55 else sd*.75+np.array([0,-.55,0])); dr/=np.linalg.norm(dr); sl=k%4==0
            if sl and nz<=.55: continue
            a=P[i]+dr*R[i]*1.02; hang(SL if k%4==0 else RT,r,a,R[i]*r.uniform(.6,1.9)+.15,(.026 if k%4==0 else r.uniform(.05,.10))*(.6+.5*R[i]),k%4==0,.20)
    for k in range(20):       # spittle off his torn lips
        i=k&1; e=1 if k%5 else -1; v=r.uniform(.12,.86)*tall[i]; a=W(half(i,(2 if e<0 else -13)-26*(v/tall[i])**2,v,e*WW*prof(v,tall[i])*(.92 if e<0 else 1.0))); hang(SL,r,a,min(r.uniform(.5,1.9),a[2]+.1),r.uniform(.024,.050),True,.04)
    for k in range(0):        # threads from the tongue to both halves
        i=k&1; v=r.uniform(.25,.7)*tall[i]; a=W(half(i,2-26*(v/tall[i])**2,v,WW*prof(v,tall[i])*.8)); b=np.array([r.uniform(-1.2,.2),7.3,r.uniform(.8,2.6)]); t=np.linspace(0,1,40)[:,None]; C=a*(1-t)+b*t+np.array([0,0,-1.])*(r.uniform(.4,1.0)*4*t*(1-t)); u=t[:,0]; SL.add(C,r.uniform(.016,.028)*(.35+3.3*np.abs(u-.5)**1.5)+.02*np.exp(-((u-r.uniform(.3,.7))/.03)**2))
    for x in (-1.5,1.25):       # feelers under the eye
        a=EC+np.array([x*ES,-.75,-.88+.18*x*x]); hang(FR,r,a,r.uniform(.45,1.05),.085,False,.2)
    for x,L in ((-1.42,.8),(1.02,1.5),(1.36,.55)): hang(SL,r,EC+np.array([x*ES,-.70,(-.90+.17*x*x)*ES]),L,.026,True,.02)
    o['slime']=SL.out(); o['roots']=RT.out(); o['fringe']=FR.out(); pickle.dump(o,open('rest.pkl','wb')); say('done')
