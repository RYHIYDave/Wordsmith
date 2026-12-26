# HIS ARM AND HIS TONGUE, laid out straight and WHOLE: one skin each, never in sections, for the game's shader that bends them (eye_feast_limb.gdshader).
# A point: how far along, how far down and across in its own thickness, its way out (down, across, along), and what it is: 0 the skin (its stuff and tone
# lie in a picture, along by round), .5 a sucker's rim, 1 its cup; last where along a sucker's middle is: it never bends with him. python limbs.py <out dir>
import numpy as np, sys
from sdf import *
CH=10; ROWS=[16,1,17,18,19,9,5,2]
def skin(kind,W=1024,H=384):
    U,Q=np.meshgrid((np.arange(W)+.5)/W,(np.arange(H)+.5)/H*2*np.pi-np.pi); L=14.3 if kind=='arm' else 8.6; R=np.interp(U,np.linspace(0,1,8),np.array([44,41,37,32,26,19,11,4])/44.) if kind=='arm' else np.interp(U,[0,.4,1],[1.,.74,.60]); P=np.stack([np.cos(Q)*R,np.sin(Q)*R,U*L],-1).astype(F); l=U*L; cb=np.cos(Q); w=fbm(P*1.3+(0 if kind=='arm' else 40),3)
    if kind=='arm':
        # (the giant arm's in his bed: a violet hide with grain in it, dot for dot, folded across in sections; moss with torn edges, a line of ink where it
        # ends; its under side dusty flesh. Nothing slow and soft: that looks smeared)
        from scipy import ndimage as ni; rg=np.random.default_rng(12); back=np.clip(-cb*1.4+.35,0,1); fine=fbm(P*5,4); big=fbm(P*1.1+9,4); root=np.clip(1-U*2.2,0,1); grit=rg.normal(size=U.shape); grit=.62*grit+.75*ni.gaussian_filter(grit,1.0,mode='wrap')*2.4
        cut=np.cumsum(np.concatenate([[.10],.30+.34*rg.random(60)*1.])); cut=cut[cut<L]; ll=l+.10*np.sin(Q*1.0+1.)+.10*fbm(P*1.9+70,3); d=np.min(np.abs(ll[...,None]-cut[None,None]),-1); sg=np.min(np.where(ll[...,None]>=cut[None,None],ll[...,None]-cut[None,None],9.),-1); deep=np.clip(.40+1.6*fbm(np.stack([0*U+3,0*U,l*1.1],-1).astype(F),3)+.7*fbm(P*1.4+20,3),0,1)*back
        r=1+.07*w+.05*np.clip(np.minimum(sg,.34)/.34,0,1)**.5*deep-.04*np.exp(-(d/.035)**2)*deep+.10*np.clip(noise(P*2.6+4)-.30,0,1)*back/np.maximum(R,.3)-.10*np.clip(cb-.55,0,1)
        torn=fbm(P*6.5+3,4); moss=fbm(P*1.7+30,3)+.34*root+.42*torn-.5*np.clip(cb,0,1); sid=np.where(cb+.16*torn+.06*fine>.44,2,np.where(moss>.46,7,np.where(moss>.37,1,0)))
        off=.30*big+.55*fine+.15*grit-1.25*np.exp(-(d/.022)**2)*deep+.55*np.exp(-((sg-.075)/.04)**2)*deep
        mo=(sid==7)|(sid==1); lo=np.roll(mo,-2,1)&~mo; off=off+np.where(mo,.22+.5*torn,0)-.9*(ni.binary_dilation(mo,iterations=1)&~mo&(sid==0)); fl=sid==2; off=np.where(fl,.10*big+.40*fine+.15*grit+.16,off); off=off-1.1*(ni.binary_dilation(fl,iterations=2)&~fl)
    else:
        # (pebbles of dull flesh in ridges across it, no two alike, a groove down its middle)
        cl,cq=.23,2*np.pi/13; gl=l/cl+w*.9+.35*np.sin(Q*2+1.7); gq=Q/cq; best=np.full(U.shape,9.); idn=np.zeros(U.shape)
        for a_ in (-1,0,1):
            for b_ in (-1,0,1):
                i_=np.floor(gl)+a_; j_=np.floor(gq+.5*(i_%2))+b_; jm=np.mod(j_-.5*(i_%2)*0,13); h1=np.mod(np.sin(i_*127.1+jm*311.7)*43758.5,1); h2=np.mod(np.sin(i_*269.5+jm*183.3)*43758.5,1); d=np.hypot((gl-i_-.5-.42*(h1-.5))*1.08,(gq+.5*(i_%2)-j_-.5-.55*(h2-.5))*(.80+.35*h1)); m_=d<best; best=np.where(m_,d,best); idn=np.where(m_,h2,idn)
        dome=np.clip(1-(best/.66)**2,0,1); fine=fbm(P*5.5,4); lump=fbm(P*1.2+3,3); groove=np.exp(-(np.abs(Q)/.17)**2)
        r=1+(.085*dome*(.6+.8*idn)+.16*lump+.06*w-.06*groove)/np.maximum(R,.55); sid=np.full(U.shape,5); off=.50*fbm(P*1.3+9,3)+.45*fine+.46*(dome-.5)+.22*(idn-.5)
    off=np.clip(off,-1,1); sm=np.stack([np.concatenate([r[-24:],r,r[:24]])]); from scipy import ndimage as ni; b=sm[0]; k=(ni.gaussian_filter(b,(2.2,2.2*W/L/ (H/6.28)*.5))-ni.gaussian_filter(b,(9,9*W/L/(H/6.28)*.5)))[24:-24]; off=off+np.clip(k*(9 if kind!='arm' else 5),-.45,.45); ao=np.clip(1+k*7,.45,1); return U,Q,R,r,sid,off,ao,L
def mesh_of(kind,nu=150,nv=24):
    U,Q,R,r,sid,off,ao,L=skin(kind); H,W=U.shape; us=np.linspace(0,1,nu+1); qs=np.linspace(-np.pi,np.pi,nv,endpoint=False); iu=np.clip((us*W).astype(int),0,W-1); iq=np.clip(((qs+np.pi)/2/np.pi*H).astype(int),0,H-1); rr=r[np.ix_(iq,iu)].T; Ru=R[0,iu][:,None]; cap=np.sqrt(np.clip(1-np.clip((us-.985)/.015,0,1)**2,0,1))[:,None]; rr=rr*cap; dn,ac=rr*np.cos(qs),rr*np.sin(qs); X=np.stack([dn*Ru,ac*Ru,np.repeat(us[:,None]*L,nv,1)],-1); du=np.gradient(X,axis=0); dq=np.roll(X,-1,1)-np.roll(X,1,1); n=np.cross(dq,du); n/=np.maximum(np.linalg.norm(n,axis=2,keepdims=True),1e-9); n*=np.sign((n*np.stack([np.cos(qs)+0*rr,np.sin(qs)+0*rr,0*rr],-1)).sum(2,keepdims=True)+1e-9)
    vert=np.concatenate([np.repeat(us[:,None],nv,1)[...,None],dn[...,None],ac[...,None],n,np.zeros((nu+1,nv,1))],-1); tri=[[] for _ in range(CH)]; mids={}; reach={}
    for i in range(nu):
        c=min(CH-1,int((i+.5)/nu*CH))
        for j in range(nv): k=(j+1)%nv; tri[c].append((us[i],0,[vert[i,j],vert[i,k],vert[i+1,k],vert[i,j],vert[i+1,k],vert[i+1,j]]))
    if kind=='arm':
        # (ONE ROW, in line with him, on his inner side alone, smaller and smaller to the tip: two beside each other are eyes. Each a thick round rim, that the light
        # falls on from one side, its wall going down, a dish of his own flesh)
        s=.62; prof=[(.0,-.14,1),(.30,-.15,1),(.52,-.13,1),(.58,-.08,.5),(.74,.14,.5),(.82,.22,.5),(.93,.26,.5),(1.03,.20,.5),(1.10,.05,.5),(1.13,-.02,.3),(1.16,-.22,.3)]; k0=0; rg=np.random.default_rng(3); m=20; g=np.linspace(0,2*np.pi,m,endpoint=False)
        while s<L*.975:
            u=s/L; Rl=float(np.interp(u,np.linspace(0,1,8),np.array([44,41,37,32,26,19,11,4])/44.)); z=Rl*.47*rg.choice([.93,1.,1.05])
            for sd in (0,):
                z1=z; z=z1*rg.uniform(.92,1.04); a=rg.uniform(-.05,.05); nn=np.array([np.cos(a),np.sin(a),0]); e2=np.array([-np.sin(a),np.cos(a),0]); e1=np.array([0,0,1.]); c=nn*Rl*.93+e1*(s+(z*.95 if sd>0 else 0)); P=np.array([[c+(e1*np.cos(q)+e2*np.sin(q))*pr*z*(1+.035*np.cos(q*3+k0*2.1)+.03*np.sin(q*5+k0))+nn*hh*z for q in g] for pr,hh,_ in prof]); d1=np.roll(P,-1,1)-np.roll(P,1,1); d0=np.gradient(P,axis=0); N=np.cross(d0,d1); N/=np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-9); N=np.where((N@nn)[...,None][6:7].mean()<0,-N,N)
                ub=np.clip(P[...,2]/L,0,1); Rb=Rl; u0=(c@e1)/L; mids[k0]=u0; reach[k0]=1.7*z/L; vv=np.concatenate([ub[...,None],(P[...,0]/Rb)[...,None],(P[...,1]/Rb)[...,None],N,np.array([q[2] for q in prof])[:,None,None]*np.ones((len(prof),m,1))],-1); ch=min(CH-1,int(u*CH))
                for i in range(len(prof)-1,0,-1):
                    for j in range(m): q=(j+1)%m; T=[vv[i,j],vv[i,q],vv[i-1,q],vv[i,j],vv[i-1,q],vv[i-1,j]]; tri[ch].append((u,1+k0,T))
                k0+=1
                z=z1
            s+=z*2.28
    runs=[]; out=[]; at=0
    for c in range(CH):
        for way in (1,-1):
            q=sorted(tri[c],key=lambda t:(way*t[0]+(reach[t[1]-1] if t[1]>0 else 0),t[1])); f=np.array([[*v,mids[t[1]-1] if t[1]>0 else 0.] for t in q for v in t[2]],np.float32); runs.append([at,len(f)]); at+=f.nbytes; out.append(f)
    tex=np.stack([sid*16+8,np.clip(off*.5+.5,0,1)*255,ao*255],-1).round().astype(np.uint8); return np.vstack(out),runs,tex
if __name__=='__main__':
    for k in ('arm','tongue'): f,r,t=mesh_of(k); np.savez_compressed(f'{sys.argv[1]}/limb_{k}.npz',f=f,runs=np.array(r),tex=t); print(k,len(f)//6,'triangles',t.shape)
