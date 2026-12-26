# HE CAN MOVE: number 6's two halves (geo6.py's flesh), each built once in its own space (u away from the split, v up along it, w toward us), then turned about
# his root as number 6's painter turned them (eye_bog.ts `head`: open, face, hill). LEN lengths are a unit; the water lies at 0; y away from us.
import numpy as np, json, pickle, sys, time
from sdf import *
from scipy import ndimage as ni
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
import geo
from rig import pointy
LEN=44.0; DOT=1.202; DPU=LEN*DOT; s=1/LEN
J=json.load(open('n6head.json')); A0=J['A']; T,WW,HI=J['SIZE']['out'],J['SIZE']['deep'],J['SIZE']['high']; AX0=np.array(A0['ax'],float); P0=np.array(A0['p'],float)
t0=time.time()
def say(*a): print(f'{time.time()-t0:5.1f}s',*a,flush=True)
sm=lambda a,b,v:(lambda u:u*u*(3-2*u))(np.clip((np.asarray(v,float)-a)/(b-a),0,1)); lerp=lambda a,b,k:a+(b-a)*k
def ways(i,op,face,ax):
    sg=(-1,1)[i]; a=np.radians(op); f=np.radians(face)*sm(0,34,op); u0=np.array([sg*np.cos(f),0,-np.sin(f)]); w0=np.array([sg*np.sin(f),0,np.cos(f)]); v0=np.array([0,1.,0]); return np.array([u0*np.cos(a)-v0*np.sin(a),u0*np.sin(a)+v0*np.cos(a),w0])@ax
MW=[ways(i,A0['open'][i],A0['face'],AX0) for i in (0,1)]
TALL=lambda i,hill: (lerp(.95,.80,hill),lerp(1.05,.92,hill))[i]*HI
def prof(v,h,hill=0.,root=None,grow=.36): root=lerp(.6,1.02,hill) if root is None else root; return np.where(v<0,root,(root+(1.03-root)*sm(0,grow,v/h))*np.maximum(.02,1-np.minimum(1,np.maximum(v,0)/h)**lerp(2.3,3.6,hill)))
bend=lambda v,h: 26*(np.maximum(v,0)/h)**2
LU=np.array(J['lump'])
def lump(i,a,v): return ni.map_coordinates(LU[i],[(a+1.7)/3.4*63,(v+120)/600*119],order=1,mode='nearest')
loc=lambda i,p: (np.asarray(p,float)-P0)@MW[i].T; way=lambda i,d: np.asarray(d,float)@MW[i].T          # his picture's space -> a half's own
tall=[TALL(0,0),TALL(1,0)]
lip_u=lambda e: 6 if e<0 else -13; lip_w=lambda e: .90 if e<0 else 1.0
def rows():
    r=np.random.default_rng(31); out=[]
    for t in J['rec']['teeth']:
        i=t['i']; c=loc(i,t['c'])
        if c[1]<-55: continue
        d=way(i,t['d']); q=dict(i=i,e=t['e'],v=c[1],c=c,d=d,l=t['l'],w=t['w'],x=way(i,t['x']),F=way(i,t['F']),hook=t['hook'],chip=t['chip'],own=1)
        if t['e']>0: q['c']=c+np.array([-17,0,9]); dd=d+np.array([-.45,0,.10]); q['d']=dd/np.linalg.norm(dd); q['l']*=1.12
        out.append(q)
    for i in (0,1):
        for e in (-1,1):
            v=-62.; own=np.array([t['v'] for t in out if t['i']==i and t['e']==e and t['own']])
            while v<tall[i]*.93:
                v+=r.uniform(14,27)*(1 if e<0 else 1.45)
                if np.abs(own-v).min()<9 or v>tall[i]*.93: continue
                pr=max(float(prof(v,tall[i])),.1); c=np.array([(10 if e<0 else -13)-float(bend(v,tall[i]))+r.uniform(-5,9),v,e*WW*pr*(r.uniform(.80,.96) if e<0 else r.uniform(.98,1.05))]); d=np.array([-1,r.uniform(-.25,.5),e*(r.uniform(.05,.75) if e<0 else r.uniform(0,.35))]); d/=np.linalg.norm(d); x=np.cross(d,[0,0,e]); x/=np.linalg.norm(x); l=(r.uniform(26,74) if e<0 else r.choice([r.uniform(34,52),r.uniform(74,112)]))*(.45+.55*min(1,pr*1.3)); out.append(dict(i=i,e=e,v=v,c=c,d=d,l=l,w=5.5+l*.085,x=x,F=np.cross(x,d),hook=r.uniform(-9,9),chip=r.random(),own=0))
    return out
TEETH=rows()
def half_of(i,h):
    lo=np.array([-1.9,-3.6,-3.9],F); hi=np.array([4.3,tall[i]*s+.7,3.9],F); p=grid(lo,hi,h); hh=tall[i]; u,v,w=p[...,0]/s,p[...,1]/s,p[...,2]/s; b=bend(v,hh); u1=u+b; pr=prof(v,hh); a=np.arctan2(w/WW,np.maximum(u1,-20)/T); L=lump(i,np.clip(a,-1.7,1.7),v); R=np.hypot(u1/T,w/WW)
    out=(R<pr*L)&(u1>-3)&(v<hh); pin=np.maximum(.03,prof(np.minimum(hh,v+16),hh*.95)); inn=(np.hypot((u1-5)/(T*.70),w/(WW*.80))<pin)&(v<hh*.93); solid=out&~inn; d=ni.gaussian_filter((ni.distance_transform_edt(~solid)-ni.distance_transform_edt(solid)).astype(F)*h,1.1); del out,inn,solid,a,L,R
    C=[];RR=[];M=[]; rng=np.random.default_rng(2+i)
    for o in J['rec']['slabs']:
        m=o['m']
        if m not in('peat','bark','weed','flesh'): continue
        P=np.array(o['P'],float); c0=P.mean(0)
        if (0 if (loc(0,c0)[0]>-30 and c0[0]<P0[0]+ (0)) else 1)!=i: continue
        P=loc(i,P); n_=way(i,o['n']); c0=P.mean(0); k=len(P)
        if k==8 and m!='flesh': P=P+np.outer(np.array([0,0,.35,1,.9,1.1,.8,.3]),n_)*rng.uniform(2,9)+(P-c0)*np.array([0,0,.05,.30,.12,.36,.18,.05])[:,None]
        c=P.mean(0)+n_*o['high']; f=m=='flesh'
        if c0[1]/hh>.86: P=c0+(P-c0)*.55; c=P.mean(0)+n_*o['high']*.5
        rad=np.array([3.6,3.6,3.4,2.6,2.0,1.8,2.2,3.2]) if k==8 else np.full(k,3.0)
        if k==8 and f: rad=rad*1.25
        for a_ in range(k):
            b_=(a_+1)%k; A3=[c,P[a_],P[b_]]; e=max(np.linalg.norm(A3[1]-A3[0]),np.linalg.norm(A3[2]-A3[1]),np.linalg.norm(A3[2]-A3[0])); m_=int(np.ceil(e/2.4))+1; g=np.array([(x/m_,y/m_) for x in range(m_+1) for y in range(m_+1-x)]); C.append(A3[0]*(1-g[:,:1]-g[:,1:])+A3[1]*g[:,:1]+A3[2]*g[:,1:]); RR.append(4.8*(1-g[:,0]-g[:,1])+rad[a_]*g[:,0]+rad[b_]*g[:,1]); M.append(np.full(len(g),1. if f else 0.))
    C=(np.vstack(C)*s).astype(F); RR=(np.concatenate(RR)*s).astype(F); M=np.concatenate(M).astype(F); kt=cKDTree(C); say(i,'flaps',len(C)); off=np.array([31.*i,0,0],F)
    b=(d<1.0)&(d>-.7); pb=p[b]; q_=pb+off; wrp=lambda q: np.stack([fbm(q*1.1+k*17,3) for k in range(3)],-1)
    wp=wrp(q_)*.15+np.stack([noise(q_*4.2+k*9) for k in range(3)],-1)*.045; dk,ik=kt.query(pb+wp,k=3,workers=4,distance_upper_bound=.75); ok=np.isfinite(dk); dd=np.where(ok,dk-np.where(ok,RR[np.minimum(ik,len(RR)-1)],0),9).min(1).astype(F); X=smin(d[b]+.05,dd,.035)
    u,v,w=(pb/s).T; u1=u+bend(v,hh); an=np.arctan2(w/WW,u1/T); pr=prof(v,hh); Rr=np.hypot(u1/T,w/WW); inside=np.clip((np.maximum(pr*.90,.04)-Rr)/.07,0,1); wob=fbm(q_*.7,3); Q=np.stack([np.cos(an)*3.6+wob*.6,np.sin(an)*3.6+wob*.6,v*.0075+7*i],-1).astype(F); wart=np.clip(noise(q_*2.7+20)-.42,0,1)*.42; tp=np.clip(pr*1.6,.25,1)
    outer=(.13*(ridge(Q*1.15,2)-.45)+.10*(ridge(Q*2.9+9,2)-.4)+.07*fbm(q_*1.7+3,3)+wart*.7)*tp; bd=v*s+.30*fbm(q_*1.3,2)+.35*np.abs(an); rib=(.5+.5*np.cos(bd*2*np.pi/.78))**1.6; inn_=.10*rib+.06*fbm(q_*2.4+5,3)+.07*np.clip(ridge(q_*1.7+31,2)-.55,0,1)*2; X=X-(outer*(1-inside)+inn_*inside)
    LP=[]
    for e in (-1,1): v_=np.linspace(-150,hh*.96,300); LP.append(np.stack([lip_u(e)-bend(v_,hh),v_,e*WW*prof(v_,hh)*lip_w(e)],1)*s)
    LP=np.vstack(LP); kl=cKDTree(LP); dl,_=kl.query(pb+wp*1.2,workers=4); X=smin(X,(dl-(.20+.11*fbm(q_*1.5+50,2)+.03*noise(q_*5))).astype(F),.16)
    TT=[t for t in TEETH if t['i']==i]; G=np.array([(t['c'])*s+t['d']*.10 for t in TT]); GR=np.array([t['w']*s*.98 for t in TT]); kg=cKDTree(G); dg,ig=kg.query(pb,workers=4); X=smin(X,(dg-GR[ig]*1.12-.03*noise(q_*4)).astype(F),.10)
    LIDS=[]
    for q in J['rec']['slits']:
        if q['i']!=i: continue
        c0=loc(i,q['c'])*s; nn=way(i,q['n']); a1=way(i,q['x']); a2=way(i,q['y']); er=q['r']*s*.60; c0=c0+nn*.05; q3=(pb-c0.astype(F)); XX,YY,ZZ=(q3@k.astype(F) for k in (a1,a2,nn)); bump=ell(np.stack([XX,YY,ZZ],-1),(0,0,-.1*er),(1.8*er,1.25*er,1.05*er))-.05*er*np.cos(np.arctan2(YY*1.4,XX)*7); X=smin(X,bump,.22*er+.05); al=np.maximum(np.hypot(XX,YY+1.10*er)-1.62*er,np.hypot(XX,YY-.98*er)-1.62*er); X=smax(X,-np.maximum(al,-ZZ),.05*er); LIDS.append(dict(i=i,c=c0,n=nn,x=a1,y=a2,r=er))
    d[b]=X; v,t=mesh(d,lo,h); n=len(v); g=coo_matrix((np.ones(len(t)*2),(np.r_[t[:,0],t[:,1]],np.r_[t[:,1],t[:,2]])),(n,n)); _,lb=connected_components(g,False); cnt=np.bincount(lb); keep=cnt[lb]>2500; idx=np.cumsum(keep)-1; t=idx[t[keep[t].all(1)]]; v=v[keep]
    vv=v.astype(F); qv=vv+off; wv=wrp(qv)*.20; dk,ik=kt.query(vv+wv,workers=4); mf=np.where(dk<.25,M[ik],-1); u,vq,w=(vv/s).T; u1=u+bend(vq,hh); pr=prof(vq,hh); inn=np.clip((pr*.93-np.hypot(u1/T,w/WW))/.05,0,1)*(vq<hh*.97)*(u1>-60); fl=np.where(mf<0,inn,np.where(mf>.5,np.maximum(inn,.9),inn*.9)); dl,_=kl.query(vv+wv,workers=4); dg,ig=kg.query(vv,workers=4); gum=np.clip(1-(dg-GR[ig]*1.30-.05*fbm(qv*2.5+4,2))/.08,0,1); lip=np.maximum(np.clip(1-(dl-.22-.22*fbm(qv*1.8+8,3))/.12,0,1),gum); pt,_=pointy(v,t); say(i,'skin',len(v)); return dict(v=v.astype(F),t=t,flesh=fl.astype(F),lip=lip.astype(F),pt=pt,rest=qv),LIDS
def build(h=.055):
    o={}; o['half']=[]; o['lids']=[]
    for i in (0,1): b,L=half_of(i,h); o['half'].append(b); o['lids']+=L
    r=np.random.default_rng(9); V=[];Q=[];K=[];O=[];I=[];n=0
    for j,q in enumerate(TEETH):
        L=q['l']*s*1.06; z=dict(p=q['c']*s-q['d']*.05,d=q['d'],c=q['x']*(q['hook']/max(q['l'],1))*1.6+q['F']*-.10+r.normal(size=3)*.05,len=L*1.02,r=q['w']*s*.72,broken=q['chip']>.80,seed=int(r.integers(1e6)),turn=0,old=r.random()); v,t,k=geo.tooth(z); V.append(v);Q.append(t+n);K.append(k);O.append(np.full(len(v),z['old']));I.append(np.full(len(v),j)); n+=len(v)
    o['teeth']=dict(v=np.vstack(V).astype(F),t=np.vstack(Q),along=np.concatenate(K).astype(F),old=np.concatenate(O).astype(F),i=np.concatenate(I)); say('teeth',len(TEETH))
    # what drips off his lips: where it holds (a half, its place), then how it hangs
    r=np.random.default_rng(12); D=[]
    for k in range(26): i=k&1; e=1 if k%5 else -1; v=r.uniform(.12,.86)*tall[i]; D.append((i,np.array([(2 if e<0 else -13)-float(bend(v,tall[i])),v,e*WW*float(prof(v,tall[i]))*(.92 if e<0 else 1.0)]),r.uniform(.5,1.9),r.uniform(.024,.050)))
    o['drip']=D; return o
LIDC=[]
class Pose:
    """number 6's own numbers: open (each half, degrees), hill (0 open and lean, 1 shut, a dome), face, p (lengths, his root), lean (across, toward us), melt"""
    def __init__(q,open=(58,54),hill=None,face=32.,p=(0,-128,0),lean=(0.,.06),yaw=0.,eye=(0,-1.6,4.2),base=None,grow=.36,slim=1.,floor=.22,melt=0.):
        q.melt=melt
        q.grow=grow; q.slim=slim; q.floor=floor; q.base=base          # (how thick he is at his root, of his whole, and how far up he grows to it: narrower where he comes up through a hole in the floor; `slim` all of him, a bud, while he goes through it; `floor` how high over the water a tooth's root must be to be there)
        op=(open,open-4) if np.isscalar(open) else tuple(open); q.open=op; q.hill=1-float(sm(4,34,(op[0]+op[1])/2)) if hill is None else hill; q.p=np.array(p,float); up=np.array([lean[0],1,lean[1]]); up/=np.linalg.norm(up); z=np.array([np.sin(yaw),0,np.cos(yaw)]); x=np.cross(up,z); x/=np.linalg.norm(x); q.ax=np.array([x,up,np.cross(x,up)]); q.M=[ways(i,op[i],face,q.ax) for i in (0,1)]; q.eye=eye
    def world(q,i,l):          # a half's own lengths -> the scene
        P=q.p+l@q.M[i]; W_=np.stack([P[...,0]*s,-P[...,2]*s,(P[...,1]+24)*s],-1); return q.wax(i,W_) if q.melt else W_
    def wax(q,i,p):
        """HE RUNS DOWN LIKE WAX: his hide sags off him in broad tongues, what is high sinks most and fastest, some places long before others; at the water it spreads. His halves fall
        outward, away from each other, till they lie"""
        g=q.melt; x,y,z=p[...,0],p[...,1],p[...,2]; w=.5+.5*np.sin(x*2.3+1.3*np.sin(y*1.7+i*2.)+i)*np.cos(y*1.9+.6+i*1.3); up=np.maximum(z,0.); d=np.clip(g*(.42+.72*w)+.55*np.clip((g-.62)/.38,0,1)**1.5,0,1); z1=np.where(z>0,up*(1-d)*(1-.25*g),z); fat=1+.42*g*(1-np.clip(z1/6.,0,1)); sag=.34*np.sin(np.pi*min(1.,g*1.15))*np.clip(up/5.,0,1); return np.stack([x*fat+(-1 if i==0 else 1)*sag*1.2,y*(1+.20*g)-sag*.9,z1],-1)
    def morph(q,i,l):
        """from open and lean to shut and round"""
        if q.hill<=0 and q.base is None: return l
        h0,h1=tall[i],TALL(i,q.hill); v=l[...,1]; v1=np.where(v>0,v*h1/h0,v); f=prof(v1,h1,q.hill,q.base,q.grow)/np.maximum(prof(v,h0,0.),.05)*q.slim; f=np.clip(f,.5*q.slim,2.6); return q.shut(i,(l[...,0]+bend(v,h0))*f,v1,l[...,2]*f,h1,l)
    def shut(q,i,u,v,w,h,l):
        """SHUT HE IS A MAW, NOT A BOULDER (number 6's shut head): his lips stand apart in one long almond at the front, from under his crown to the water; his hide hangs in heavy folds
        from the crown down"""
        k=q.hill; x=np.clip(v/h,0,1); an=np.arctan2(w/WW,np.maximum(u,-20)/T); g=(an+1.7)*3.1+.55*np.sin(x*4.2+i*2.0)+.25*np.sin(x*11+an*3)+i*.9; d=np.abs(g-np.round(g)); deep=.055+.075*np.abs(np.sin(np.round(g)*2.7+i)); fold=1-k*deep*np.exp(-(d/.10)**2)*sm(.02,.2,x+.25)*(1-sm(.80,.98,x))+k*.035*np.cos(g*2*np.pi)*-1
        for j,c,r in LIDC:          # (none through his small eyes)
            if j==i: fold=1+(fold-1)*(1-np.exp(-(((l-c)**2).sum(-1)/(2.0*r)**2)**1.5))
        u=u*fold; w=w*fold; gap=(31+5*np.sin(x*9+i*1.9))*np.sin(np.pi*np.clip((x+.10)/.98,0,1))**.75; u=u+k*gap*np.exp(-(np.maximum(u+6,0)/70.)**2)*sm(8,75,w)
        return np.stack([u-bend(v,h),v,w],-1)
    def go(q,i,v): return q.world(i,q.morph(i,np.asarray(v,float)/s))
    def teeth(q,D):
        v=D['v'].astype(float)/s; out=np.zeros_like(v)
        for j,t in enumerate(TEETH):
            m=D['i']==j; i,e=t['i'],t['e']; c=q.morph(i,t['c'][None])[0]; o=v[m]-t['c']; k=1-float(sm(6,30,q.open[i]))
            if k>0:      # (shut they lie over the seam, on the front of the other half, those of the two halves between each other)
                d0=t['d']; d1=np.array([-1.,.50*np.sin(j*2.4),(.36 if t['l']>60 else .46)*e]); d1/=np.linalg.norm(d1); d2=d0*(1-k)+d1*k; d2/=np.linalg.norm(d2); ax_=np.cross(d0,d2); sn=np.linalg.norm(ax_); an=np.arctan2(sn,d0@d2)
                if sn>1e-6: ax_/=sn; o=o*np.cos(an)+np.cross(np.broadcast_to(ax_,o.shape),o)*np.sin(an)+ax_*(o@ax_)[:,None]*(1-np.cos(an))
                o=o*(1+(.10 if t['l']>60 else -.1)*k)*(1 if e>0 else 1-.75*k); c=c+np.array([(4 if e>0 else 0)*k,0,e*13*k])
            if q.world(i,c)[2]<q.floor: o=o*0.          # (what grows under the water is not seen: no tooth without its gum)
            out[m]=q.world(i,c+o)
        return out
    def drips(q,D):
        from sdf import frames; V=[];Q=[];n=0; r=np.random.default_rng(4); g=np.linspace(0,2*np.pi,8,endpoint=False)
        for i,c,L,rad in D:
            a=q.go(i,c[None]*s)[0]; L=min(L,a[2]+.1)*(1-.75*q.hill)
            if L<.12: L=.12
            t=np.linspace(0,1,24)[:,None]; sw=r.normal(size=2)*.04*L; C=a+t*np.array([0,0,-L])+np.sin(t*np.pi*1.2)*np.array([sw[0],sw[1],0]); u=t[:,0]; R=rad*(1.4-1.1*u)+rad*1.7*np.exp(-((u-.95)/.05)**2); T_,N_,B_=frames(C)
            for j in range(24): V.append(C[j]+np.outer(np.cos(g)*R[j],N_[j])+np.outer(np.sin(g)*R[j],B_[j]))
            for j in range(23):
                for k in range(8): x=n+j*8+k; y=n+j*8+(k+1)%8; Q+=[(x,y,y+8),(x,y+8,x+8)]
            n+=192
        return np.vstack(V),np.array(Q)
if __name__=='__main__':
    h=float(sys.argv[1]) if len(sys.argv)>1 else .055; pickle.dump(build(h),open('rig6.pkl','wb'),protocol=4); say('done')
