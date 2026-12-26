# THE DROWNED EYE, his shape: a head split down the middle, two jaws leaning apart, teeth along both, the eye on his tongue, arms.
import numpy as np, time, sys, pickle
from sdf import *
t0=time.time()
def say(*a): print(f'{time.time()-t0:5.1f}s',*a,flush=True)
AL=np.radians(35); A=np.array([0,0,1.2],F)
def jaw(sg):
    u=np.array([sg*np.sin(AL),0,np.cos(AL)],F); n=np.array([sg*np.cos(AL),0,-np.sin(AL)],F); return u,n
S0,RS,RD,RW=3.0,2.86,2.15,-.2
def rim(sg,ph,k=1.0,w=RW):
    """a point of the lip: ph 0 at the tip, +-pi at the hinge; minus = toward us"""
    u,n=jaw(sg); s=S0+RS*k*np.cos(ph); d=RD*k*np.sin(ph)*(1-.30*np.cos(ph))
    return A+u*s+n*(w+.10*np.sin(ph*5+sg))+np.array([0,1,0],F)*d
def body(h=.05,low=-1.2):
    lo=np.array([-6.6,-4.2,low],F); p=grid(lo,(6.6,4.4,7.6),h); say('grid',p.shape)
    x,y,z=p[...,0],p[...,1],p[...,2]
    base=np.full(x.shape,9,F); cav=np.full(x.shape,9,F)
    for sg in (-1,1):
        u,n=jaw(sg); q=p-A; s=q@u; w=q@n; e=1-.30*(s-S0)/3.4; d=y/np.clip(e,.35,2)
        o=ell(np.stack([s,d,w],-1),(S0,0,.55),(3.35,2.62,1.30)); c=ell(np.stack([s,d,w],-1),(S0-.1,0,-.45),(2.9,2.16,1.42))
        base=smin(base,o,.35) if sg>0 else o
        cav=np.minimum(cav,c)
    # the trunk: swollen where it stands in the water
    r=np.hypot(x/1.28,y); zz=np.maximum(z,-.5) if low<-1.2 else z; tr=np.maximum(r-(2.55+.95*np.exp(-(zz+.4)*.75)),z-2.6)
    base=smin(base,tr.astype(F),1.0)
    # the throat goes on down
    thr=np.hypot(x/1.15,y+.1)-np.interp(z,[-1,.6,1.6,2.6],[.55,.8,1.25,1.6]).astype(F); thr=np.maximum(thr,z-3)
    cav=smin(cav,thr,.5)
    f0=np.maximum(base,-cav); b=np.abs(f0)<.75; pb=p[b]; say('band',b.sum())
    xb,yb,zb=pb.T
    # OUTSIDE: folds that hang and run down like wax, warts, a ragged skirt at the water
    ang=np.arctan2(yb,xb/1.28); rr=np.hypot(xb/1.28,yb)
    wob=fbm(pb*np.array([.55,.55,.30],F),3)*1.6
    q=np.stack([np.cos(ang)*3.4+wob*.5,np.sin(ang)*3.4+wob*.5,zb*.20],-1)
    f1=ridge(q*1.05,2); f2=ridge(q*2.6+9,2); lump=fbm(pb*1.5+3,3)
    fold=.62*(f1-.45)+.17*(f2-.4)*np.clip(1.2-zb*.12,.4,1)+.16*lump
    wart=np.clip(noise(pb*2.3+20)-.44,0,1)*.50
    ob=base[b]-(fold+wart)*np.clip((6.6-zb)/2.5,.35,1).astype(F)
    # INSIDE: ribs across the palate, veins, a wet furrow
    rib=np.zeros_like(xb); 
    for sg in (-1,1):
        u,n=jaw(sg); q2=pb-A; s=q2@u; side=(np.sign(xb)==sg)
        bend=s+.55*np.abs(yb)+.18*fbm(pb*1.3,2); rib=np.where(side,.5+.5*np.cos(bend*2*np.pi/.62),rib)
    rib=rib**1.5
    cb=cav[b]+.13*rib+.07*fbm(pb*2.4+5,3)+.05*np.clip(ridge(pb*1.7+31,2)-.55,0,1)*2
    d=smax(ob,-cb,.16)
    # LIPS: a fat roll along the edge, and a gum round every tooth
    L=np.concatenate([[rim(sg,ph) for ph in np.linspace(-np.pi,np.pi,700)] for sg in (-1,1)]); k=cKDTree(L); dl,_=k.query(pb,workers=4)
    lip=dl.astype(F)-(.235+.075*fbm(pb*1.9+50,2)); d=smin(d,lip,.22)
    if TEETH:
        G=np.array([np.asarray(t['p'])+np.asarray(t['d'])*t['r']*.30 for t in TEETH]); R=np.array([t['r'] for t in TEETH]); kk=cKDTree(G); dg,ig=kk.query(pb,workers=4)
        d=smin(d,(dg-R[ig]*1.27).astype(F),.10)
    global LIDS
    LIDS=[]
    for (ex,ez,er,tilt) in SMALL:
        # find the skin at this place of the front, looking in from us
        yy=np.linspace(-4.1,0,83); col=np.array([np.interp(q_,lo[1]+h*np.arange(f0.shape[1]),f0[int((ex-lo[0])/h),:,int((ez-lo[2])/h)]) for q_ in yy]); k0=np.argmax(col<0); c0=np.array([ex,yy[k0],ez],F)
        i,j,m=[int((c0[a_]-lo[a_])/h) for a_ in range(3)]; g0=np.array([f0[i+2,j,m]-f0[i-2,j,m],f0[i,j+2,m]-f0[i,j-2,m],f0[i,j,m+2]-f0[i,j,m-2]]); nn=g0/np.linalg.norm(g0); nn=nn+np.array([0,-.8,.25]); nn/=np.linalg.norm(nn)
        ux=np.cross([0,0,1.],nn); ux/=np.linalg.norm(ux); uz=np.cross(nn,ux); a1=ux*np.cos(tilt)+uz*np.sin(tilt); a2=-ux*np.sin(tilt)+uz*np.cos(tilt); q3=pb-c0.astype(F); X=q3@a1.astype(F); Y=q3@a2.astype(F); Z=q3@nn.astype(F)
        bump=ell(np.stack([X,Y,Z],-1),(0,0,-.1*er),(1.75*er,1.18*er,1.05*er))-.05*er*np.cos(np.arctan2(Y*1.4,X)*7+ex*9); d=smin(d,bump,.22*er+.05)
        al=np.maximum(np.hypot(X,Y+1.05*er)-1.62*er,np.hypot(X,Y-1.05*er)-1.62*er); d=smax(d,-np.maximum(al,-Z),.05*er); LIDS.append(dict(c=c0,n=nn,x=a1,y=a2,r=er))
    f=np.maximum(base,-cav); f[b]=d; say('field'); v,t=mesh(f,lo,h); say('skin',len(v))
    # what is flesh and what is hide: how far inside the mouth a dot lies
    vv=v.astype(F); inn=np.full(len(v),9.,F)
    for sg in (-1,1):
        u,n=jaw(sg); q=vv-A; s=q@u; w=q@n; e=1-.30*(s-S0)/3.4; dd=vv[:,1]/np.clip(e,.35,2)
        inn=np.minimum(inn,ell(np.stack([s,dd,w],-1),(S0-.1,0,-.45),(2.9,2.16,1.42)))
    inn=np.minimum(inn,np.where(vv[:,2]<3,np.hypot(vv[:,0]/1.15,vv[:,1]+.1)-1.35,9)); dl,_=k.query(vv,workers=4)
    dgv,igv=kk.query(vv,workers=4); gum=np.clip(1-(dgv-R[igv]*1.52-.05*fbm(vv*2.5+4,2))/.09,0,1)
    return dict(v=v,t=t,flesh=np.clip(1-(inn-.02)/.34,0,1).astype(F),lip=np.maximum(np.clip(1-(dl-.12)/.3,0,1),gum).astype(F))
def teeth(seed=4):
    r=np.random.default_rng(seed); out=[]
    for sg in (-1,1):
        u,n=jaw(sg); ph=-2.92 if sg<0 else -2.78
        while ph<2.8:
            big=np.interp(abs(ph),[0,.35,1.1,1.9,2.5,3.1],[.62,.95,1.0,.86,.55,.3]); 
            ln=big*r.uniform(1.0,1.75); 
            if r.random()<.22: ln*=.55
            rad=.105+.115*ln**.8*r.uniform(.85,1.15); p=rim(sg,ph,.985,RW-.04)
            ctr=A+u*S0+n*RW; rd=(p-ctr); rd=rd/np.linalg.norm(rd)
            d=-n*1.0+rd*r.uniform(.10,.42)+np.array([0,-.10,.16])+r.normal(size=3)*.10; d/=np.linalg.norm(d)
            curl=-rd*r.uniform(.25,.6)+np.array([0,0,.25])
            out.append(dict(p=p,d=d,c=curl,len=ln*1.18,r=rad,broken=r.random()<.17,seed=int(r.integers(1e6)),turn=r.uniform(0,6.28),old=r.random()))
            step=(rad*2.35+r.uniform(.02,.16)); ph+=step/np.hypot(RS*np.sin(ph),RD*np.cos(ph)*1.0+.2)
        # a second, smaller row further in
        for ph in np.arange(-2.3,2.3,.34):
            if r.random()<.25: continue
            ln=r.uniform(.28,.52); p=rim(sg,ph+r.normal()*.05,.80,RW+.42); ctr=A+u*S0+n*RW; rd=p-ctr; rd/=np.linalg.norm(rd); d=-n+rd*.15+r.normal(size=3)*.12; d/=np.linalg.norm(d)
            out.append(dict(p=p,d=d,c=-rd*.3,len=ln,r=.075+.05*ln,broken=False,seed=int(r.integers(1e6)),turn=r.uniform(0,6.28),old=r.random()))
    return out
def tooth(T,nu=40,nv=32):
    """a real tooth: a swollen root in the gum, a crown that curves and tapers, two keels, a flat flank, chips"""
    r=np.random.default_rng(T['seed']); t=np.linspace(0,1,nu+1); d,c=T['d'],T['c']; L=T['len']
    end=r.uniform(.66,.82) if T['broken'] else 1
    C=T['p']+np.outer((t*end-.14)*L,d)+np.outer((t*end)**1.9*L*.86,c)
    TT,N,B=frames(C); g=np.linspace(0,2*np.pi,nv,endpoint=False); V=[];K=[]
    s=t*end; prof=(1-s**1.35)**.80*(1+.24*np.exp(-((s-.13)/.09)**2)-.13*np.exp(-((s-.29)/.08)**2))
    see=np.array([0,-.866,.5]); off=r.choice([-1,1])*r.uniform(.15,.55); sh=r.uniform(.8,1.2)
    for i in range(nu+1):
        a=g; ca,sa=np.cos(a),np.sin(a); av=np.arctan2(see@B[i],see@N[i])+off*(1-.5*s[i]); da=(a-av+np.pi)%(2*np.pi)-np.pi; k_=np.clip((s[i]-.16)/.14,0,1)
        keel=k_*sh*(.26*np.exp(-(da/.26)**2)-.13*np.exp(-((da-.80)/.38)**2)-.13*np.exp(-((da+.80)/.38)**2)+.16*np.exp(-((np.abs(da)-1.75)/.24)**2))
        ring=.05*np.sin(s[i]*46+T['seed']%7)*np.exp(-((s[i]-.24)/.12)**2)
        w=T['r']*prof[i]*(1+keel+ring)
        rag=(r.normal(size=nv)*.10*T['r'] if (T['broken'] and i==nu) else 0)
        V.append(C[i]+np.outer(w*ca,N[i])*1.0+np.outer(w*sa,B[i])*.78+np.outer(np.ones(nv)*rag,TT[i])); K.append(np.full(nv,s[i]))
    V.append(C[-1:]+TT[-1]*(.0 if T['broken'] else .01*L)-(TT[-1]*.12*T['r'] if T['broken'] else 0)); K.append([-.4 if T['broken'] else s[-1]]); V=np.vstack(V); K=np.concatenate(K); tri=[]
    for i in range(nu):
        for j in range(nv):
            a,b=i*nv+j,i*nv+(j+1)%nv; e,f=a+nv,b+nv; tri+=[(a,b,f),(a,f,e)]
    m=(nu+1)*nv; tri+=[(nu*nv+j,nu*nv+(j+1)%nv,m) for j in range(nv)]
    return V,np.array(tri),K
TEETH=teeth()
SMALL=[(-2.95,2.95,.36,.5),(-2.45,1.65,.25,-.3),(-1.65,.95,.20,.1),(2.95,2.55,.36,-.6),(2.55,1.25,.24,.25),(-3.95,4.35,.23,.8),(1.35,.75,.17,-.2),(-2.75,.75,.18,.2),(3.05,.95,.18,-.1)]
LIDS=[]
if __name__=='__main__':
    out={}; say(len(TEETH),'teeth'); out['body']=body(float(sys.argv[1]) if len(sys.argv)>1 else .06)
    V=[];Q=[];K=[];O=[];n=0
    for T in TEETH:
        v,t,k=tooth(T); V.append(v);Q.append(t+n);K.append(k);O.append(np.full(len(v),T['old']));n+=len(v)
    out['lids']=LIDS; out['teeth']=dict(v=np.vstack(V),t=np.vstack(Q),along=np.concatenate(K).astype(F),old=np.concatenate(O).astype(F)); say('teeth')
    pickle.dump(out,open('head.pkl','wb')); say('done')
