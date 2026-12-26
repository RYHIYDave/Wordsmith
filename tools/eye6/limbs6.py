# HIS ARM AND HIS TONGUE as the owner said yes to them (docs/audit/2026-12-25/swamp-eye/the_look_2.jpg), laid out straight, one skin each, for eye_feast_limb.gdshader:
# limbs.py's mesh and suckers; the skin anew: the arm in torn sections that lap to its tip, moss on their edges, small eyes along its back; the tongue in torn rings.
import limbs, numpy as np, sys; from sdf import *; from scipy import ndimage as ni
limbs.ROWS=[16,1,17,18,19,9,5,2,12,13]
RA=np.array([47,45,42,38,33,26,17,5])/44.; EYES=[(u,q*k,z) for u,q,z in ((.20,1.78,.27),(.30,1.66,.25),(.385,1.84,.33),(.47,1.68,.29),(.555,1.80,.26),(.63,1.70,.21),(.70,1.80,.17)) for k in (-1,1)]
def skin(kind,Wd=1024,H=384):
    U,Q=np.meshgrid((np.arange(Wd)+.5)/Wd,(np.arange(H)+.5)/H*2*np.pi-np.pi); arm=kind=='arm'; L=14.3 if arm else 8.6; R=np.interp(U,np.linspace(0,1,8),RA) if arm else np.interp(U,[0,.4,1],[1.,.74,.60]); l=U*L; P=np.stack([np.cos(Q)*R,np.sin(Q)*R,l],-1).astype(F); cb=np.cos(Q); w=fbm(P*1.3+(0 if arm else 40),3); fine=fbm(P*5+3,4); big=fbm(P*1.1+9,4); rg=np.random.default_rng(7); grit=ni.gaussian_filter(rg.normal(size=U.shape),.7,mode='wrap')*1.6; hsh=lambda k: (np.sin(k*12.9898)*43758.5453)%1; an=np.arctan2(np.sin(Q),-cb)
    if arm:
        cut=[0.]
        while cut[-1]<L: r0=np.interp(cut[-1]/L,np.linspace(0,1,8),RA); cut.append(cut[-1]+max(.13,r0*rg.uniform(.58,.95)))
        cut=np.array(cut); torn=noise(np.stack([np.cos(Q)*1.5,np.sin(Q)*1.5,l*.7],-1).astype(F)); ll=l+R*(.36*torn+.10*np.sin(an*2+w*2)+.10*fbm(P*2.6+50,3)); k=np.clip(np.searchsorted(cut,ll)-1,0,len(cut)-2); f=np.clip((ll-cut[k])/(cut[k+1]-cut[k]),0,1); hk=hsh(k); back=np.clip((.55-cb)/.5,0,1); lap=(.30+.70*f)*np.clip((1-f)/.07,0,1); gap=np.exp(-((np.sin(an*2.5+hk*6.28)/.13)**2))*np.clip(f*2,0,1)
        r=1+back*(.30*(.65+.6*hk)*lap-.12*gap)+.05*w+.035*noise(P*2.7+5)+.05*back*(ridge(P*2.4+7,2)-.5)+.08*np.clip(noise(P*2.9+4)-.30,0,1)*back/np.maximum(R,.3)-.10*np.clip(cb-.55,0,1)
        moss=fbm(P*1.6+30,4)+.42*fbm(P*6.5+3,4)+.55*(f-.55)-.6*np.clip(cb+.1,0,1); belly=cb+.16*fbm(P*6,3)>.44; sid=np.where(belly,2,np.where(moss>.36,7,0)); edge=np.exp(-(((1-f)*(cut[k+1]-cut[k]))/.045)**2)*back; root=np.exp(-((f*(cut[k+1]-cut[k]))/.05)**2)*back
        off=.34*big+.50*fine+.16*grit+.40*np.exp(-(((1-f)*(cut[k+1]-cut[k])-.09)/.06)**2)*back-1.15*root-.55*gap*back; off=np.where(sid==7,off+.18,off); mo=sid==7; off=off-.6*(ni.binary_dilation(mo,iterations=1)&~mo&~belly); off=np.where(belly,.12*big+.40*fine+.15*grit+.14,off); off=off-.9*(ni.binary_dilation(belly,iterations=2)&~belly)
        dl_=ni.gaussian_filter(r,(3,3),mode=('wrap','nearest')); ao=np.clip(1-7*np.maximum(dl_-r,0)/np.maximum(.12,.12)*.35,.35,1); own=np.zeros(U.shape,bool)
        for u0,q0,z in EYES:
            X=(U-u0)*L; dq=(Q-q0+np.pi)%(2*np.pi)-np.pi; Y=dq*np.interp(u0,np.linspace(0,1,8),RA)*1.15; bump=np.clip(1-((X/(1.95*z))**2+(Y/(1.35*z))**2),0,1); r=r*(1-.8*np.clip(bump*2,0,1))+(1.06+.0*r)*(.8*np.clip(bump*2,0,1))+.30*z*np.sqrt(bump)
            al=np.maximum(np.hypot(X,Y+.98*z)-1.50*z,np.hypot(X,Y-.98*z)-1.50*z); rr=np.hypot(X,Y); lid=(bump>.02)&(al>0); off=np.where(lid,.45-1.3*np.clip(1-al/(.10*z+.02),0,1)+.4*fine+.5*np.clip(-Y/z,-.6,.6),off); sid=np.where(lid&(sid==2),0,sid); op=al<0; iris=op&(rr<.60*z); sid=np.where(op,np.where(iris,9,8),sid); ang=np.arctan2(Y,X); v=np.where(iris,.62-.9*(rr/(.60*z))**2+.25*np.sin(ang*13+z*99),.55-.5*np.abs(X)/(1.3*z)-.5*(Y>.35*z)); v=np.where(iris&(np.abs(X)<.13*z*np.clip(1.3-(Y/(.55*z))**2,0,1.3)),-9,v); off=np.where(op,np.clip(v,-1,1),off); own|=op; ao=np.where(bump>.02,1,ao)
        off=np.where(own&(off<=-1),-1,off)
    else:
        torn=noise(np.stack([np.cos(Q)*1.9,np.sin(Q)*1.9,l*.8],-1).astype(F)); ph=l/.60+.16*np.cos(Q*2+1)+.30*w+.42*torn; k=np.floor(ph); f=ph-k; hk=np.sin(k*7.7)*.5+.5; lap=(.7+.6*hk)*(1-f)**.7*np.clip(f/.10,0,1); mus=np.abs(np.cos(Q*4+l*1.1+w*3))**.6; kn=np.clip(noise(P*2.1+31)-.12,0,1); r=1+(.26*lap+.08*(mus-.5)+.16*kn+.05*w)/np.maximum(R,.5); root=np.exp(-((np.minimum(f,1-f)*.60)/.05)**2); off=.42*big+.42*fine+.10*grit+.45*(lap-.5)+.30*(mus-.6)-1.0*root+.5*kn; sid=np.where(fbm(P*2.2+60,3)>.42,6,5); ao=np.clip(1-.45*root,0,1)
    return U,Q,R,r,sid,off,ao,L
limbs.skin=skin
if __name__=='__main__':
    for k in ('arm','tongue'): f,r,t=limbs.mesh_of(k); np.savez_compressed(f'{sys.argv[1]}/limb_{k}.npz',f=f,runs=np.array(r),tex=t); print(k,len(f)//6,'triangles',t.shape)
