# the tongue with the eye, the arms with their suckers, the slime: one pickle more
import numpy as np, pickle, sys
from sdf import *
from geo import say
def tongue(h=.05):
    pts=[(.05,.55,.2),(-.10,.35,1.5),(-.62,.10,2.9),(-.05,-.15,4.2),(.72,-.45,5.35),(.62,-.75,6.5),(-.05,-1.0,7.55),(-.02,-1.05,8.2)]
    T=Tube(pts,[1.02,.98,.82,.70,.60,.55,.55,.70]); C=np.array([0,-1.2,8.75],F); lo=np.array([-2.7,-2.9,.2],F); p=grid(lo,(2.7,1.9,10.3),h)
    d,l,a,r=T.at(p); f=np.array([0,-.94,.34],F); f/=np.linalg.norm(f); up=np.array([0,.34,.94],F); q=p-C; X=q[...,0]; Y=q@up; Z=q@f
    lens=ell(np.stack([X,Y,Z],-1),(0,0,0),(2.05,1.12,1.18))
    th=np.arctan2(Y*1.6,X); rad_=np.hypot(X/2.05,Y/1.12); hang=0      # the folds that run in to the lids
    alm=np.maximum(np.hypot(X,(Y+1.02)/.92)-1.72,np.hypot(X,(Y-1.05)/.92)-1.72)            # the slit between the lids
    alm=np.maximum(alm,-Z+.15)
    b=np.minimum(d,lens)<.6; pb=p[b]; w=fbm(pb*1.5,3)
    fib=.5+.5*np.cos(a[b]*9+l[b]*.9+w*3); bend=.5+.5*np.cos(l[b]*2*np.pi/.42+w*2.2)
    dt=d[b]-.075*fib**2-.05*bend-.10*w
    cr=ridge(np.stack([np.cos(th[b])*3.1,np.sin(th[b])*3.1,rad_[b]*.55],-1).astype(F),2); brow=np.exp(-((Y[b]-.86)/.26)**2)*np.clip(1-np.abs(X[b])/2.0,0,1); bag=np.exp(-((Y[b]+.88)/.22)**2)*np.clip(1-np.abs(X[b])/1.8,0,1); fr=(Z[b]>-.35); al2=alm[b]; fold=sum(a_*np.exp(-((al2-c_-.05*w)/s_)**2) for c_,s_,a_ in ((.16,.10,.17),(.44,.09,.10),(.70,.08,.07))); cut=sum(a_*np.exp(-((al2-c_-.05*w)/.045)**2) for c_,a_ in ((.31,.10),(.58,.07))); vn=np.clip(ridge(np.stack([X[b]*.75+w*.5,Y[b]*.75,Z[b]*.75],-1).astype(F)+13,1)-.80,0,1)*.55; lid=lens[b]-(fold*np.where(Y[b]>0,1.5,1.0)-cut)*fr-.05*(cr-.45)*np.clip(rad_[b]*1.4-.35,0,1)-.16*w-vn-.30*brow*fr-.24*bag*fr
    rim=np.abs(alm[b])-.02; near=np.clip(1-np.abs(alm[b])/.30,0,1)*(Z[b]>.1)
    o=smin(dt,lid,.42); o=o-.10*near**2; o=smax(o,-(alm[b]+.02),.07); g=np.full(d.shape,9,F); g[:]=np.minimum(d,lens); g[b]=o
    v,t=mesh(g,lo,h); vv=v.astype(F); qq=vv-C; lidm=np.clip(1-ell(np.stack([qq[:,0],qq@up,qq@f],-1),(0,0,0),(2.05,1.12,1.18))/.35,0,1)
    dd,ll,aa,rr=T.at(vv); belly=.5+.5*np.cos(aa)
    al=np.maximum(np.hypot(qq[:,0],((qq@up)+1.02)/.92)-1.72,np.hypot(qq[:,0],((qq@up)-1.05)/.92)-1.72)
    ed=np.clip(1-np.abs(al)/.22,0,1)*((qq@f)>.2)
    return dict(v=v,t=t,lid=lidm,belly=belly,edge=ed,along=ll/T.L[-1]),dict(C=C,f=f,up=up)
FRINGE=[]
ARMS=[([(-5.5,.3,-.9),(-6.9,.1,.9),(-8.0,-.2,3.2),(-7.6,-.5,5.4),(-6.2,-.7,6.1),(-5.35,-.8,5.2),(-5.75,-.9,4.35),(-6.45,-.9,4.6)],[.95,.90,.74,.56,.42,.30,.19,.07],1),
      ([(5.2,.6,-.9),(6.5,.4,1.1),(6.9,.1,3.5),(7.9,-.2,5.2),(9.1,-.4,5.1),(9.45,-.5,4.0),(8.75,-.6,3.45),(8.3,-.6,3.9)],[.92,.86,.70,.54,.40,.29,.18,.07],-1),
      ([(-9.8,-1.6,-.8),(-10.3,-1.7,.9),(-10.0,-1.8,2.4),(-9.2,-1.9,2.7),(-8.95,-1.9,2.05),(-9.3,-1.9,1.75)],[.55,.48,.36,.25,.16,.06],1),
      ([(10.6,-2.0,-.8),(11.2,-2.0,.8),(10.9,-2.1,2.1),(11.5,-2.2,2.9),(12.2,-2.2,2.45),(12.0,-2.2,1.9)],[.52,.45,.34,.24,.15,.06],-1)]
def arm(pts,rad,side,h=.05):
    T=Tube(pts,rad,340); P=T.C; m_=max(1.3,max(rad)*1.25+.3); lo=(P.min(0)-m_).astype(F); hi=P.max(0)+m_; p=grid(lo,hi,h); d,l,a,r=T.at(p); b=d<max(.45,.30*max(rad)); pb=p[b]; w=fbm(pb*1.3,3)
    # the side the suckers sit on: the inside of the curl
    mid=P[int(len(P)*.62):].mean(0); Bdir=[]
    for i,c in enumerate(P):
        v=mid-c; v=v-T.T[i]*np.dot(v,T.T[i]); v=v+np.array([0,-.55,0]); v=v-T.T[i]*np.dot(v,T.T[i]); Bdir.append(v/max(np.linalg.norm(v),1e-6))
    Bdir=np.array(Bdir); 
    for _ in range(12): Bdir[1:-1]=(Bdir[:-2]+Bdir[1:-1]*2+Bdir[2:])/4
    Bdir/=np.linalg.norm(Bdir,axis=1,keepdims=True)
    _,i=T.k.query(pb,workers=4); q=pb-P[i]; cb=(q*Bdir[i]).sum(1)/np.maximum(np.linalg.norm(q,axis=1),1e-4)
    ring=.5+.5*np.cos(l[b]*2*np.pi/.36+w*2); back=np.clip(-cb,0,1)
    o=d[b]-r[b]*(.10*w+.05*ring*back)-.12*np.clip(noise(pb*2.6+4)-.32,0,1)*back+r[b]*.16*np.clip(cb-.55,0,1)
    g=d.copy(); g[b]=o; v,t=mesh(g,lo,h); vv=v.astype(F); _,i=T.k.query(vv,workers=4); q=vv-P[i]; cb=(q*Bdir[i]).sum(1)/np.maximum(np.linalg.norm(q,axis=1),1e-4)
    A=dict(v=v,t=t,belly=np.clip(cb,0,1),along=T.L[i]/T.L[-1])
    # suckers, two rows, each a raised ring with a dark cup
    V=[];Q=[];K=[];n=0; s=.35; k=0; rr=np.random.default_rng(3); prof=[(.0,-.30,1),(.42,-.24,1),(.66,.02,.8),(.80,.20,.35),(.95,.22,0),(1.08,.06,0),(1.12,-.35,0)]
    while s<T.L[-1]*.965:
        i=np.searchsorted(T.L,s); i=min(i,len(P)-1); R=T.R[i]; z=R*.40*rr.uniform(.85,1.12)
        for sd in (-1,1):
            ax=np.cross(T.T[i],Bdir[i]); nn=Bdir[i]+ax*sd*.50; nn/=np.linalg.norm(nn); c=P[i]+nn*R*.93+T.T[i]*(z*.9 if sd>0 else 0); e1=T.T[i]-nn*np.dot(T.T[i],nn); e1/=np.linalg.norm(e1); e2=np.cross(nn,e1); m=18; g=np.linspace(0,2*np.pi,m,endpoint=False)
            for (pr,hh,cup) in prof:
                wv=1+.05*np.cos(g*8+k); V.append(c+np.outer(np.cos(g)*pr*z*wv,e1)+np.outer(np.sin(g)*pr*z*wv,e2)+nn*hh*z); K.append(np.full(m,cup))
            for a0 in range(len(prof)-1):
                for j in range(m):
                    x0=n+a0*m+j; x1=n+a0*m+(j+1)%m; Q+=[(x0,x0+m,x1+m),(x0,x1+m,x1)]
            n+=m*len(prof); k+=1
        s+=z*2.25
    return A,dict(v=np.vstack(V),t=np.array(Q),cup=np.concatenate(K))
def strands(seed=2):
    """spittle: threads that sag between the jaws, thicker where they hold, a drop on their way"""
    from geo import rim,A as AP,jaw
    r=np.random.default_rng(seed); out=[]
    def th(a,b,sag,rad,drip=False):
        t=np.linspace(0,1,40)[:,None]; C=a*(1-t)+b*t+np.array([0,0,-1.])*(sag*4*t*(1-t)); s=t[:,0]; R=rad*(.35+1.5*np.abs(s-.5)**1.5*2.2); 
        for _ in range(r.integers(0,3)): c=r.uniform(.2,.8); R=R+rad*r.uniform(1.2,2.4)*np.exp(-((s-c)/.03)**2)
        if drip: R=rad*(1.4-1.1*s)+rad*2.0*np.exp(-((s-.95)/.05)**2)
        out.append((C,R))
    for k in range(11):
        ph=-r.uniform(.9,2.5); a=rim(-1,ph,.98)+np.array([.25,0,.05]); b=rim(1,ph+r.normal()*.12,.98)+np.array([-.25,0,.05]); th(a,b,r.uniform(.3,.9)*np.linalg.norm(a-b)*.35,r.uniform(.016,.032))
    for k in range(16):
        sg=r.choice([-1,1]); a=rim(sg,-r.uniform(.2,2.7),1.02)+np.array([0,-.22,-.05]); th(a,a+np.array([r.normal()*.03,-.02,-r.uniform(.35,1.3)]),0,r.uniform(.022,.040),True)
    for k in range(9):
        x=r.uniform(-1.5,1.5); a=np.array([x,-1.75+.18*x*x*.5,7.92+.12*x*x]); th(a,a+np.array([0,0,-r.uniform(.4,1.5)]),0,r.uniform(.02,.036),True)
    for k in range(7):
        ph=-r.uniform(.5,2.3); sg=r.choice([-1,1]); a=rim(sg,ph,.98)+np.array([-.25*sg*-1*0,0,.1]); t0=np.array([r.uniform(-.3,.5),-.75,r.uniform(3.2,5.6)]); th(a,t0,r.uniform(.3,.8),r.uniform(.014,.026))
    V=[];Q=[];n=0;m=8;g=np.linspace(0,2*np.pi,m,endpoint=False)
    for C,R in out:
        T,N,B=frames(C); 
        for i in range(len(C)): V.append(C[i]+np.outer(np.cos(g)*R[i],N[i])+np.outer(np.sin(g)*R[i],B[i]))
        for i in range(len(C)-1):
            for j in range(m): a=n+i*m+j; b=n+i*m+(j+1)%m; Q.append((a,b,b+m)); Q.append((a,b+m,a+m))
        n+=len(C)*m
    return dict(v=np.vstack(V),t=np.array(Q))
if __name__=='__main__':
    h=float(sys.argv[1]) if len(sys.argv)>1 else .06; o={}; o['tongue'],o['eye']=tongue(h); say('tongue'); o['arms']=[arm(*a,h=h*(1 if i<2 else .8)) for i,a in enumerate(ARMS)]; say('arms'); o['slime']=strands()
    r=np.random.default_rng(12); V=[];Q=[];n=0; m=9; g=np.linspace(0,2*np.pi,m,endpoint=False)
    for x in (-1.75,-1.42,-1.02,-.62,.70,1.08,1.45,1.78):       # feelers under the eye, each hanging its own way
        x+=r.normal()*.05; L=r.uniform(.55,1.25)*(1.15-.25*abs(x)); a=np.array([x,-1.45+.16*x*x,8.05+.13*x*x]); sw=r.normal(size=2)*.22; t=np.linspace(0,1,16)[:,None]; C=a+t*np.array([np.sign(x)*.10,-.10,-L])+np.sin(t*np.pi*r.uniform(1.1,1.7))*np.array([sw[0],sw[1],0]); R=.115*(1-t[:,0]**1.5*.80)*(1+.10*np.cos(t[:,0]*40)); T_,N_,B_=frames(C)
        for i in range(len(C)): V.append(C[i]+np.outer(np.cos(g)*R[i],N_[i])+np.outer(np.sin(g)*R[i],B_[i]))
        for i in range(len(C)-1):
            for j in range(m): q0=n+i*m+j; q1=n+i*m+(j+1)%m; Q.append((q0,q1,q1+m)); Q.append((q0,q1+m,q0+m))
        n+=len(C)*m
    o['fringe']=dict(v=np.vstack(V),t=np.array(Q)); say('slime'); pickle.dump(o,open('rest.pkl','wb'))
