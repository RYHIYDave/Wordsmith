# NUMBER 6'S OWN SOLID AS THE FRAME, grown into flesh: his two halves (eye_bog.ts `head`, the pose `gape`), every slab of his a lapping flap of wet hide
import numpy as np, json, pickle, sys, time
from sdf import *
from scipy import ndimage as ni
import geo
t0=time.time()
def say(*a): print(f'{time.time()-t0:5.1f}s',*a,flush=True)
J=json.load(open('n6head.json')); s=.872/39.03; HZ=-376.
def W(p):   # his lengths to this scene
    p=np.asarray(p,float); return np.stack([p[...,0]*s,-(p[...,2]+HZ)*s,(p[...,1]+24)*s],-1)
def D(v): v=np.asarray(v,float); return np.stack([v[...,0],-v[...,2],v[...,1]],-1)
A=J['A']; T,WW,HI=J['SIZE']['out'],J['SIZE']['deep'],J['SIZE']['high']; ax=np.array(A['ax'],float); p0=np.array(A['p'],float); tall=[.95*HI,1.05*HI]; root0=.6
sm=lambda a,b,v:(lambda u:u*u*(3-2*u))(np.clip((v-a)/(b-a),0,1))
def ways(i):
    sg=(-1,1)[i]; a=np.radians(A['open'][i]); f=np.radians(A['face']); u0=np.array([sg*np.cos(f),0,-np.sin(f)]); w0=np.array([sg*np.sin(f),0,np.cos(f)]); v0=np.array([0,1.,0]); M=np.array([u0*np.cos(a)-v0*np.sin(a),u0*np.sin(a)+v0*np.cos(a),w0]); return M@ax
MW=[ways(0),ways(1)]
def prof(v,h): return np.where(v<0,root0,(root0+(1.03-root0)*sm(0,.36,v/h))*np.maximum(.02,1-np.minimum(1,np.maximum(v,0)/h)**2.3))
LU=np.array(J['lump'])
def lump(i,a,v): return ni.map_coordinates(LU[i],[(a+1.7)/3.4*63,(v+120)/600*119],order=1,mode='nearest')
def half(i,u,v,w): return p0+np.multiply.outer(u,MW[i][0])+np.multiply.outer(v,MW[i][1])+np.multiply.outer(w,MW[i][2])
def loc(i,P):       # scene -> his half's own u v w
    q=np.stack([P[...,0]/s,P[...,2]/s-24,-P[...,1]/s-HZ],-1)-p0; return q@MW[i].T
def rows():
    # number 6's own teeth, and between them smaller ones, no two alike
    r=np.random.default_rng(31); out=[]
    for t in J['rec']['teeth']:
        if W(t['c'])[2]<=.30: continue
        if t['e']>0:        # those of the near edge stand on the edge itself, so that one sees them
            m=MW[t['i']]; t=dict(t); t['c']=np.array(t['c'])-m[0]*17+m[2]*9; dd=np.array(t['d'])-m[0]*.45+m[2]*.10; t['d']=dd/np.linalg.norm(dd); t['l']=t['l']*1.12
        out.append(t)
    for i in (0,1):
        for e in (-1,1):
            v=-105.; own=np.array([t['v'] for t in out if t['i']==i and t['e']==e and 'own' not in t])
            while v<tall[i]*.93:
                v+=r.uniform(14,27)*(1 if e<0 else 1.45); 
                if len(own) and np.abs(own-v).min()<9 or v>tall[i]*.93: continue
                pr=prof(v,tall[i]); b=26*(max(v,0)/tall[i])**2; pr=max(pr,.1); c=half(i,np.float64((10 if e<0 else -13)-b+r.uniform(-5,9)),np.float64(v),np.float64(e*WW*pr*(r.uniform(.80,.96) if e<0 else r.uniform(.98,1.05)))); 
                if W(c)[2]<.25: continue
                up=MW[i][1]; inw=-MW[i][0]; ow=MW[i][2]*e; d=inw+up*r.uniform(-.25,.50)+ow*(r.uniform(.05,.75) if e<0 else r.uniform(.0,.35)); d/=np.linalg.norm(d); x=np.cross(d,ow); x/=np.linalg.norm(x); l=(r.uniform(26,74) if e<0 else r.choice([r.uniform(34,52),r.uniform(74,112)]))*(.45+.55*min(1,pr*1.3)); out.append(dict(i=i,e=e,v=v,c=c,d=d,l=l,w=5.5+l*.085,x=x,F=np.cross(x,d),hook=r.uniform(-9,9),timber=False,chip=r.random(),own=0))
    return out
TEETH=rows()
def head(h=.055):
    lo=np.array([-8.4,2.6,-1.1],F); hi=np.array([8.6,14.2,8.2],F); n=np.ceil((hi-lo)/h).astype(int); p=grid(lo,hi,h); say('grid',p.shape)
    d=np.full(p.shape[:3],9,F); fl=np.zeros(p.shape[:3],F); near=np.zeros(p.shape[:3],np.int8)
    for i in (0,1):
        q=loc(i,p).astype(F); u,v,w=q[...,0],q[...,1],q[...,2]; hh=tall[i]; b=26*(np.maximum(v,0)/hh)**2; u1=u+b; pr=prof(v,hh); a=np.arctan2(w/WW,np.maximum(u1,-20)/T); L=lump(i,np.clip(a,-1.7,1.7),v); R=np.hypot(u1/T,w/WW)
        out=(R<pr*L)&(u1>-3)&(v<hh)&(v>-150); pin=np.maximum(.03,prof(np.minimum(hh,v+16),hh*.95)); inn=(np.hypot((u1-5)/(T*.70),w/(WW*.80))<pin)&(v<hh*.93)
        solid=out&~inn; e=(ni.distance_transform_edt(~solid)-ni.distance_transform_edt(solid)).astype(F)*h; e=ni.gaussian_filter(e,1.1)
        near[e<d]=i; d=smin(d,e,.25) if i else e; del q,out,inn,solid
    say('shell')
    # the flaps: every slab of his a thick tongue of hide, fat where it grows, thin at its free torn end
    C=[];R=[];M=[]
    rng=np.random.default_rng(2)
    for o in J['rec']['slabs']:
        m=o['m']
        if m not in('peat','bark','weed','flesh'): continue
        P=np.array(o['P'],float); k=len(P); n_=np.array(o['n'],float); c0=P.mean(0)
        if k==8 and m!='flesh': P=P+np.outer(np.array([0,0,.35,1,.9,1.1,.8,.3]),n_)*rng.uniform(2,9)+(P-c0)*np.array([0,0,.05,.30,.12,.36,.18,.05])[:,None]; c=P.mean(0)+n_*o['high']; f=m=='flesh'
        zc=c0@np.eye(3); vv_=max((c0-p0)@MW[0][1]/tall[0] if c0[0]<p0[0] else 0,(c0-p0)@MW[1][1]/tall[1] if c0[0]>=p0[0] else 0)
        if vv_>.86: P=c0+(P-c0)*.55; c=P.mean(0)+n_*o['high']*.5
        rad=np.full(k,3.0)
        if k==8: rad=np.array([3.6,3.6,3.4,2.6,2.0,1.8,2.2,3.2])
        if k==8 and f: rad=rad*1.25
        for a_ in range(k):
            b_=(a_+1)%k; A3=[c,P[a_],P[b_]]; e=max(np.linalg.norm(A3[1]-A3[0]),np.linalg.norm(A3[2]-A3[1]),np.linalg.norm(A3[2]-A3[0])); m_=int(np.ceil(e/2.4))+1; g=[(x/m_,y/m_) for x in range(m_+1) for y in range(m_+1-x)]; g=np.array(g); C.append(A3[0]*(1-g[:,:1]-g[:,1:])+A3[1]*g[:,:1]+A3[2]*g[:,1:]); R.append(4.8*(1-g[:,0]-g[:,1])+rad[a_]*g[:,0]+rad[b_]*g[:,1]); M.append(np.full(len(g),1. if f else 0.))
    C=W(np.vstack(C)).astype(F); R=(np.concatenate(R)*s).astype(F); M=np.concatenate(M).astype(F); say('flaps',len(C)); kt=cKDTree(C)
    b=(d<1.0)&(d>-.7); pb=p[b]; wp=np.stack([fbm(pb*1.1+k*17,3) for k in range(3)],-1)*.15+np.stack([noise(pb*4.2+k*9) for k in range(3)],-1)*.045      # what was a ruler's edge runs crooked
    dk,ik=kt.query(pb+wp,k=3,workers=4,distance_upper_bound=.75); ok=np.isfinite(dk); rk=np.where(ok,R[np.minimum(ik,len(R)-1)],0); dd=np.where(ok,dk-rk,9).min(1).astype(F); im=np.minimum(ik[:,0],len(M)-1); mf=M[im]
    say('laid'); X=smin(d[b]+.05,dd,.035)
    # what hangs and runs on it, along the way his halves hang
    H_=np.zeros(len(pb),F); ins=np.zeros(len(pb),F); nb=near[b]
    for i in (0,1):
        t=nb==i; q=loc(i,pb[t]).astype(F); u,v,w=q.T; hh=tall[i]; u1=u+26*(np.maximum(v,0)/hh)**2; an=np.arctan2(w/WW,u1/T); pr=prof(v,hh); Rr=np.hypot(u1/T,w/WW)
        inside=np.clip((np.maximum(pr*.90,.04)-Rr)/.07,0,1); lw=np.clip(1-(u1-0)/24,0,1); ins[t]=np.maximum(inside,0)
        wob=fbm(pb[t]*np.array([.7,.7,.7],F),3); Q=np.stack([np.cos(an)*3.6+wob*.6,np.sin(an)*3.6+wob*.6,v*.0075],-1).astype(F); f1=ridge(Q*1.15,2); f2=ridge(Q*2.9+9,2); lm=fbm(pb[t]*1.7+3,3); wart=np.clip(noise(pb[t]*2.7+20)-.42,0,1)*.42; tp=np.clip(pr*1.6,.25,1)
        outer=(.13*(f1-.45)+.10*(f2-.4)+.07*lm+wart*.7)*tp
        bend=v*s+.10*fbm(pb[t]*1.3,2)*3+.35*np.abs(an); rib=(.5+.5*np.cos(bend*2*np.pi/.78))**1.6; inn_=.10*rib+.06*fbm(pb[t]*2.4+5,3)+.07*np.clip(ridge(pb[t]*1.7+31,2)-.55,0,1)*2
        H_[t]=outer*(1-inside)+inn_*inside
    X=X-H_
    # the torn edge of the split: a swollen roll of gum, fat and thin, and a gum round every tooth
    TT=TEETH; LP=[]
    for i in (0,1):
        for e in (-1,1):
            v=np.linspace(-90,tall[i]*.96,240); LP.append(W(half(i,(6 if e<0 else -13)-26*(np.maximum(v,0)/tall[i])**2,v,e*WW*prof(v,tall[i])*(.90 if e<0 else 1.0))))
    LP=np.vstack(LP); kl=cKDTree(LP); dl,_=kl.query(pb+wp*1.2,workers=4); lipr=.20+.11*fbm(pb*1.5+50,2)+.03*noise(pb*5); X=smin(X,(dl-lipr).astype(F),.16)
    G=np.array([W(t['c'])+D(t['d'])*.10 for t in TT]); GR=np.array([t['w']*s*.98 for t in TT]); kg=cKDTree(G); dg,ig=kg.query(pb,workers=4); X=smin(X,(dg-GR[ig]*1.12-.03*noise(pb*4)).astype(F),.10)
    # his small eyes, set deep under the flaps
    LIDS=[]
    for q in J['rec']['slits']:
        c0=W(q['c']); nn=D(q['n']); a1=D(q['x']); a2=D(q['y']); er=q['r']*s*.60; c0=c0+nn*.05
        if nn[1]>.35: continue
        ux=a1*np.cos(.0)+a2*0; q3=(pb-c0.astype(F)); XX=q3@a1.astype(F); YY=q3@a2.astype(F); ZZ=q3@nn.astype(F); bump=ell(np.stack([XX,YY,ZZ],-1),(0,0,-.1*er),(1.8*er,1.25*er,1.05*er))-.05*er*np.cos(np.arctan2(YY*1.4,XX)*7); X=smin(X,bump,.22*er+.05); al=np.maximum(np.hypot(XX,YY+1.10*er)-1.62*er,np.hypot(XX,YY-.98*er)-1.62*er); X=smax(X,-np.maximum(al,-ZZ),.05*er); LIDS.append(dict(c=c0,n=nn,x=a1,y=a2,r=er))
    d[b]=X; say('field',len(LIDS)); v,t=mesh(d,lo,h)
    # crumbs that hang in the air go
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    n=len(v); g=coo_matrix((np.ones(len(t)*2),(np.r_[t[:,0],t[:,1]],np.r_[t[:,1],t[:,2]])),(n,n)); _,lb=connected_components(g,False); cnt=np.bincount(lb); keep=cnt[lb]>2500; idx=np.cumsum(keep)-1; t=idx[t[keep[t].all(1)]]; v=v[keep]; say('skin',len(v))
    vv=v.astype(F); wv=np.stack([fbm(vv*1.1+k*17,3) for k in range(3)],-1)*.20; dk,ik=kt.query(vv+wv,workers=4); mf=np.where(dk<.25,M[ik],-1); inn=np.zeros(len(v),F); D2=np.full(len(v),9.)
    for i in (0,1):
        q=loc(i,vv); u,vq,w=q.T; u1=u+26*(np.maximum(vq,0)/tall[i])**2; pr=prof(vq,tall[i]); Rr=np.hypot(u1/T,w/WW); z=np.clip((pr*.93-Rr)/.05,0,1)*(vq<tall[i]*.97)*(u1>-60); mine=np.sign(vv[:,0]-p0[0]*s+1e-6)==(-1,1)[i]; inn=np.where(mine,z,inn)
    fles=np.where(mf<0,inn,np.where(mf>.5,np.maximum(inn,.9),inn*.9)); dl,_=kl.query(vv+wv,workers=4); dg,ig=kg.query(vv,workers=4); gum=np.clip(1-(dg-GR[ig]*1.30-.05*fbm(vv*2.5+4,2))/.08,0,1); nz=fbm(vv*1.8+8,3)
    lip=np.maximum(np.clip(1-(dl-.22-.22*nz)/.12,0,1),gum)
    depth=np.clip((vv[:,2])/3.,0,1)
    return dict(v=v,t=t,flesh=fles.astype(F),lip=lip.astype(F)),LIDS
def teeth():
    r=np.random.default_rng(9); V=[];Q=[];K=[];O=[];n=0
    for q in TEETH:
        L=q['l']*s*1.06; rad=q['w']*s*.72; d=D(q['d']); x=D(q['x']); o=dict(p=W(q['c'])-d*.05,d=d,c=x*(q['hook']/max(q['l'],1))*1.6+D(q['F'])*-.10+r.normal(size=3)*.05,len=L*1.02,r=rad,broken=q['chip']>.80,seed=int(r.integers(1e6)),turn=0,old=r.random())
        v,t,k=geo.tooth(o); V.append(v); Q.append(t+n); K.append(k); O.append(np.full(len(v),o['old'])); n+=len(v)
    return dict(v=np.vstack(V),t=np.vstack(Q),along=np.concatenate(K),old=np.concatenate(O))
if __name__=='__main__':
    h=float(sys.argv[1]) if len(sys.argv)>1 else .055; b,L=head(h); pickle.dump(dict(body=b,lids=L,teeth=teeth()),open('head.pkl','wb')); say('done')
