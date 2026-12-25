# WATER AS A BODY, modelled and painted like him: python water.py <raw dir> crown|wave|roll [part of]
#   crown: thrown up where something heavy goes in or comes out: a thick torn wall at its foot, lumps over it, at the last single drops that fly outward in arcs.
#     Four of them (three as wide as he, one as wide as an arm), ten moments each: up in .2 s, it hangs .1, down in .4.
#   wave: one long bow that leads in the middle; its hollow face, its lip thrown forward, foam at the lip and along the foot, and what it carries.
#   roll: what is left of it on the stone: a low churning front.
from bake import *; import things as T, belongs as BE
from things import turn, turned
from scipy import ndimage as ni
from belly import surf
L_=1/LEN; TAU_=2*np.pi
def glassm(): N,P=base('gl'); return fin(N,31.,N.m2('ADD',N.attr('tone'),N.m2('MULTIPLY',ce(N,N.noise(P,3.,4)),.10)))
KIND['glass']=glassm; KIND['foam']=lambda:simple('fo',30.,3.,.9); KIND['wat']=lambda:simple('wa',29.,2.2,.8); KIND['leaf']=mats.leafm
def save(out,n,Q,box=None,low=0.,at=(0,0,0)):
    f=f'{out}/{n}.npz'; t=time.time(); box=box or bounds(Q.o,low); a=shoot(box,None); np.savez_compressed(f+'.tmp.npz',eye=np.full(3,np.nan),box=np.array(box),low=low,**a); os.replace(f+'.tmp.npz',f); say(n,box,round(time.time()-t,1))
have=lambda out,n: os.path.exists(f'{out}/{n}.npz')
def blobs(P,R,h,lo,hi,iso=.5,tear=0.):
    """the skin round many small balls that run together"""
    dim=np.ceil((np.array(hi)-lo)/h).astype(int)+1; D=np.zeros(dim,F); q=np.rint((P-lo)/h).astype(int); ok=((q>=0)&(q<dim)).all(1); q=q[ok]; R=R[ok]; b=np.clip(np.digitize(R,[.055,.08,.115,.16,.22,.30]),0,6)
    for i,rr in enumerate((.045,.066,.095,.135,.19,.26,.36)):
        m=b==i
        if m.any(): A=np.zeros(dim,F); np.add.at(A,tuple(q[m].T),1.); s=rr/h*.62; D+=ni.gaussian_filter(A,s)*(2*np.pi)**1.5*s**3*1.05
    if tear: g=grid(np.array(lo,F),np.array(lo)+(np.array(D.shape)-1.5)*h,h)[:D.shape[0],:D.shape[1],:D.shape[2]]; w=fbm(g*np.array([1.9,2.6,2.6],F),2)+.55*noise(g*6.); D[:g.shape[0],:g.shape[1],:g.shape[2]]=np.minimum(D[:g.shape[0],:g.shape[1],:g.shape[2]],1.4)*np.clip(1.+tear*w,0,1.6)
    D=np.pad(D,1); D[D>1.6]=1.6; v,t,_,_=marching_cubes(D,iso,spacing=(h,)*3); return v+np.array(lo)-h,t
def lift(t,up=.24,all_=.70): return np.where(t<up,1-(1-np.clip(t/up,0,1))**2.2,1-np.clip((t-up)/(all_-up),0,1.4)**1.9)
TIMES=[.04,.09,.15,.22,.30,.38,.46,.54,.62,.69]
def crown(k,rx,ry,H,sd,big):
    """`k` its moment; H how high its greatest mass goes; no two of its sides alike"""
    r=np.random.default_rng(sd); t=TIMES[k]; n=int(26000*big+7000); a=r.uniform(0,TAU_,n); s=r.random(n)**.85; m=np.stack([np.cos(a),np.sin(a)],-1)
    M=sum(w*np.exp(-(np.abs((a-c+np.pi)%TAU_-np.pi)/d)**2) for c,d,w in zip(r.uniform(0,TAU_,4),r.uniform(.30,.62,4),(1.,.78,.6,.5))); nz=lambda f,o: fbm(np.stack([m[:,0]*f+sd,m[:,1]*f,s*o],-1).astype(F),3)
    hi=np.clip(.22+.62*M+.42*nz(1.6,.0)+.22*nz(4.,.0),.10,1.25); out=(.30+.95*hi)*(.35+.65*s); tau=np.clip(t-.05*(1-s)*r.random(n),0,None); z=H*hi*s*lift(tau,.20+.06*s,.46+.26*s)
    # it tears: holes open from above, what is left draws together in lumps
    age=np.clip((t-.12)/.42,0,1); cell=np.stack([a*(9*big+4)/TAU_*2.2,s*5.5],-1); ci=np.floor(cell); j=lambda q: np.mod(np.sin(ci[:,0]*127.1+ci[:,1]*311.7+q*74.7+sd)*43758.5,1); c=ci+.5+.5*(np.stack([j(1),j(2)],-1)-.5); g=(age*np.clip(s*1.5-.15,0,1))*.86; cell=cell+(c-cell)*g[:,None]; a=cell[:,0]/((9*big+4)*2.2)*TAU_; s2=cell[:,1]/5.5; z=np.where(g>.05,H*hi*s2*lift(tau,.20+.06*s,.46+.26*s),z); keep=(j(3)>age*(.25+.75*s)*.80)|((s<.22)&(nz(2.6,0.)>-.75+1.35*np.clip((t-.34)/.30,0,1)))
    scale=1. if big>.6 else .55; R=rx*(1+.05*np.sin(a*3+sd)+.16*nz(1.3,0.)+.05*nz(5.,0.))+out*(t/.7)*2.1*scale+.045*scale*r.normal(size=n)*(1-.6*s)+.10*scale*nz(9.,3.); X=np.stack([np.cos(a)*R,np.sin(a)*R*ry/rx,z+.05*r.random(n)],-1); rad=(.085*(1-s)**2+.062+.075*j(4)**2*g+.05*(r.random(n)>.93))*(1.2 if big>.6 else .75)*(1-.45*np.clip((t-.4)/.3,0,1)); ok=keep&(z>-.06)
    X,rad=X[ok],rad[ok]; h=.052 if big>.6 else .032; lo=np.array([-rx*1.9-1.2*scale,-ry*1.9-1.2*scale,-.25]); hi_=np.array([rx*1.9+1.2*scale,ry*1.9+1.2*scale,H*1.35+.3]); v,tr=blobs(X,rad,h,lo,hi_); p_,u=pointy(v,tr); Q=Things()
    # (its body is water one sees into, darkest at its foot, drawn up in threads; its torn upper edge and what has come off it is foam)
    nb=48; ab=lambda q: ((np.arctan2(q[:,1]*rx/ry,q[:,0])%TAU_)/TAU_*nb).astype(int)%nb; Hz=np.zeros(nb); np.maximum.at(Hz,ab(X),X[:,2]); Hz=np.maximum(ni.maximum_filter1d(Hz,3,mode='wrap'),.12); Hz=ni.gaussian_filter1d(Hz,1.,mode='wrap')
    va=np.arctan2(v[:,1]*rx/ry,v[:,0]); rel=np.clip(v[:,2]/Hz[ab(v)],0,1.3); thr=fbm(np.stack([np.cos(va)*9,np.sin(va)*9,v[:,2]*.7+sd],-1).astype(F),3); tone=-.86+1.25*rel**1.15+1.1*thr+.5*fbm((v*1.4).astype(F),2)
    top=v[tr].mean(1); rt=rel[tr].mean(1); f=fbm((top*np.array([3.2,3.2,1.6])+sd).astype(F),3); white=(rt+1.05*f+.22*age>.90)|(top[:,2]<.02+.55*np.clip(f-.05,0,1)); parts=[]
    for kd,mm in (('glass',~white),('foam',white)):
        if mm.any(): us,iv=np.unique(tr[mm],return_inverse=True); parts.append((kd,v[us],iv.reshape(-1,3),dict(pt=p_[us],up=u[us],tone=tone[us])))
    # single drops, outward in arcs
    D=[]; nd=int(26+60*big); da=r.uniform(0,TAU_,nd); dv=r.uniform(.6,1.25,nd); dh=np.interp((da)%TAU_,np.sort(a%TAU_)[::50],hi[np.argsort(a%TAU_)][::50]) if len(hi)==len(a) else np.full(nd,.7)
    for i in range(nd):
        tt=t-.05-.10*r.random(); zz=H*(.25+.95*dh[i])*dv[i]*float(lift(np.array(tt*.92),.26,.72)) if tt>0 else -1; RR=rx+(.5+1.1*dv[i])*scale*tt/.5*1.5; q=r.uniform(.035,.085)*(1. if big>.6 else .7)
        if zz>.05: b=np.array([np.cos(da[i])*RR,np.sin(da[i])*RR*ry/rx,zz]); vel=np.array([np.cos(da[i])*1.4,np.sin(da[i]),(-3 if tt>.26 else 2.)]); vel/=np.linalg.norm(vel); D.append(('foam',)+T.wood([b-vel*q*1.3,b,b+vel*q*1.3],[q*.5,q,q*.45],1.,i,7,split=0.)[1:])
    if D: V=np.vstack([d[1] for d in D]); o=np.cumsum([0]+[len(d[1]) for d in D]); TT=np.vstack([d[2]+o[i] for i,d in enumerate(D)]); parts.append(('foam',V,TT,dict(pt=np.full(len(V),.5))))
    return Q.put(parts)
CROWNS=[(2.35,1.75,3.3,5,1.),(2.45,1.7,2.7,18,1.),(2.2,1.8,3.7,31,1.),(.72,.52,1.7,9,.25)]
def crowns(out):
    for c,q in enumerate(CROWNS):
        for k in range(10):
            n=f'crown{c}{k}'
            if have(out,n): continue
            Q=crown(k,*q); Q0=Q; save(out,n,Q,None,-.02); Q.away()
# --- the wave ---
XW=18.6; WAVES=9; ROLLS=5
#   (its section, from the foot of its back over the crest to the tip of the lip, and back under it down the hollow face to its foot: how far toward us, how high)
SWELL=np.array([(-3.4,0),(-2.4,.22),(-1.5,.60),(-.6,.93),(-.1,1.0),(.10,.97),(.17,.93),(.17,.87),(.15,.78),(.15,.56),(.25,.32),(.50,.12),(.95,.0)],float)
CURL =np.array([(-3.1,0),(-2.2,.24),(-1.45,.62),(-.62,.95),(-.05,1.06),(.36,1.02),(.62,.88),(.52,.87),(.24,.90),(-.10,.70),(-.06,.36),(.26,.12),(.95,.0)],float)
FALLS_=np.array([(-2.9,0),(-1.9,.27),(-1.0,.66),(-.2,.92),(.45,.96),(.98,.70),(1.26,.20),(1.10,.24),(.72,.66),(.20,.66),(.02,.38),(.30,.12),(.95,.0)],float)
def section(c):
    """`c` 0 a steep swell, 1 its lip thrown forward, 2 the lip on the ground"""
    c=np.asarray(c,float)[...,None,None]; u=np.clip(c,0,1); w=np.clip(c-1,0,1); u=u*u*(3-2*u); return (SWELL*(1-u)+CURL*u)*(1-w)+FALLS_*w
def smooth(P,n):
    """rounded through its points: P (x, 13, 2) -> (x, n, 2)"""
    m=P.shape[1]-1; t=np.linspace(0,m,n); k=np.minimum(t.astype(int),m-1); f=(t-k)[None,:,None]; a,b,c,d=P[:,np.maximum(k-1,0)],P[:,k],P[:,k+1],P[:,np.minimum(k+2,m)]; return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3)
def bow(x): return (x/XW)**2
def skin(i,nx=1150,nu=170,H0=6.6):
    q=i/(WAVES-1); x=np.linspace(-XW,XW,nx); e=bow(x-.8); line=lambda f,sd: fbm(np.stack([x*f+sd,0*x,0*x+q*1.3],-1).astype(F),3); H=H0*np.interp(q,[0,.35,1],[.52,.98,1.0])*(1-.50*e)*(1+.12*line(.10,3)+.035*line(.6,8)); c=np.interp(q,[0,.25,.62,1],[0,.5,1.0,2.0])-.75*e+.42*line(.16,11)+.12*line(.7,4); S_=smooth(section(np.clip(c,0,2)),nu); lag=3.1*e+.7*line(.12,21); f=S_[...,0]*H[:,None]*.86; z=S_[...,1]*H[:,None]; return x,S_,np.stack([np.repeat(x[:,None],nu,1),lag[:,None]-f,z],-1),H,c
def wave(i):
    x,S_,X,H,c=skin(i); nx,nu=X.shape[:2]; q=i/(WAVES-1); U=np.linspace(0,12,nu)[None]*np.ones((nx,1)); xx=np.repeat(x[:,None],nu,1); Q=Things()
    # what it is at each place: 0 to 6.5 its back and the outside of its lip, from there the hollow of it
    w=np.clip((12-U)/5.4,0,1)*np.ones((nx,1)); inside=U>6.4
    run=fbm(np.stack([xx*3.4+.5*np.sin(U*.8+xx*.3),U*.32+q*3,0*xx],-1).astype(F),3); fine=np.abs(noise(np.stack([xx*5.2+.6*np.sin(U*.7+xx*.4),U*.22+q*2,0*xx+5],-1).astype(F))); w2=w*(1+.42*np.clip(c,0,1)[:,None]); face=np.interp(w2,[0,.10,.32,.55,.74,.84,.90,1],[-.98,-.80,-.34,.06,.80,.74,-.50,-.86])+.62*run+.34*np.clip(.10-fine,0,1)*8*np.clip(w*2.4,0,1)*np.clip((.86-w)*8,0,1)-.10
    thin=np.clip(c,0,1.2)[:,None]/1.2; face=face-(1-thin)*np.clip(w-.45,0,1)*.7
    long_=fbm(np.stack([xx*.32,U*3.1+q,0*xx],-1).astype(F),3); outer=np.interp(U,[0,3.2,4.4,5.6,6.2,6.5],[-.92,-.70,-.52,-.20,.30,.60])+.75*long_+.30*run*np.clip(U-3.6,0,1); tone=np.where(inside,face,outer)
    k,v,t,a=surf(X,'glass',False); a['tone']=tone.reshape(-1); n=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]); mid=t[len(t)//4]; flip=np.cross(X[nx//2+4,nu//5]-X[nx//2,nu//5],X[nx//2,nu//5+3]-X[nx//2,nu//5])[2]<0; Q.put([(k,v,t,a)])
    r=np.random.default_rng(40+i); P=[];R=[]; tip=X[:,int(nu*6.45/12)]; ux=np.linspace(0,nx-1,nx)
    # THE LIP'S BROKEN EDGE, falling forward
    n1=int(11000*np.interp(q,[0,.3,1],[.10,.7,1.])); ix=r.integers(0,nx,n1); torn=fbm(np.stack([x*.62+3,0*x,0*x+q],-1).astype(F),4); d=np.clip(.40+2.0*torn[ix]+.25*np.clip(c[ix]-1,0,1),0,1.2); keep=r.random(n1)<d; ix=ix[keep]; d=d[keep]; g=r.random(len(ix))**1.5; long=(.10+.95*d*np.clip(c[ix],0,1.4))*np.clip(H[ix]/6,.3,1.1); P.append(tip[ix]+np.stack([.10*r.normal(size=len(ix)),-.10-.42*g*long+.10*r.normal(size=len(ix)),.12-1.05*g*long+.07*r.normal(size=len(ix))],-1)); R.append((.10*(1-g)+.055+.09*(r.random(len(ix))>.94))*(.6+.6*d))
    # THE ROLL ALONG ITS FOOT
    foot=X[:,int(nu*11.75/12)]; n2=13000; ix=r.integers(0,nx,n2); hgt=.13+.72*np.clip(.42+1.9*fbm(np.stack([x*.42+q*2,0*x+7,0*x],-1).astype(F),3),0,1.3)[ix]; an=r.uniform(-.2,np.pi+.2,n2); rr=hgt*np.sqrt(r.random(n2)); P.append(foot[ix]+np.stack([.14*r.normal(size=n2),-np.cos(an)*rr*1.5-.15,np.sin(an)*rr],-1)); R.append(np.where(r.random(n2)>.93,.20,.085)*(.7+.5*hgt))
    P,R=np.vstack(P),np.concatenate(R)
    for x0 in np.arange(-XW,XW,6.2):          # (piece by piece: it is long)
        m=(P[:,0]>x0-.5)&(P[:,0]<x0+6.7); lo=np.array([x0-.02,P[m,1].min()-.5,-.3]); hi=np.array([x0+6.22,P[m,1].max()+.5,P[m,2].max()+.6]); v,t=blobs(P[m],R[m],.07,lo,hi,tear=1.5); p_,u=pointy(v,t); Q.put([('foam',v,t,dict(pt=p_,up=u))])
    # SPRAY, blown back off the crest
    cr=X[:,int(nu*4.4/12)]; D=[]
    for _ in range(int(160+330*q)):
        j=int(r.integers(nx)); 
        if torn[j]+.25*r.normal()<-.05: continue
        g_=r.random()**1.7; b=cr[j]+np.array([.3*r.normal()+.3*g_,.05+2.0*g_,.10+.75*g_*r.random()+.2*r.random()]); s=r.uniform(.022,.060); D.append(('foam',)+T.wood([b,b+(s*2.5,s*2.5,s*.6)],[s,s*.5],1.,_,6,split=0.)[1:])
    o=np.cumsum([0]+[len(d[1]) for d in D]); Q.put([('foam',np.vstack([d[1] for d in D]),np.vstack([d[2]+o[k] for k,d in enumerate(D)]),dict(pt=np.full(o[-1],.5)))])
    # WHAT IT CARRIES, half sunk in its face, higher and higher, and over
    for j,(x0,kd) in enumerate(((-9.4,'plank'),(-6.2,'wheel'),(-3.6,'spear'),(-1.0,'shield'),(2.1,'plank'),(4.4,'plank2'),(7.3,'shield'),(10.2,'spear'),(12.6,'plank'))):
        ii=int((x0+XW)/(2*XW)*(nx-1)); w0=np.clip(.10+.12*(j%4)+.62*q,0,.86); iu=int((12-w0*5.4)/12*(nu-1)); c0=X[ii,iu]; tu=X[ii,iu-3]-X[ii,iu+3]; tu/=np.linalg.norm(tu); ax=X[ii+4,iu]-X[ii-4,iu]; ax/=np.linalg.norm(ax); nn=np.cross(tu,ax); nn=nn if nn[1]<0 else -nn; M=np.stack([ax,tu,nn],1)@turn((0,0,1),.9*np.sin(j*2.3+q*2.))@turn((1,0,0),.5*np.sin(j*1.7+q*3)); 
        ps={'plank':lambda:[T.plank((-.75,0,0),(.75,.05,0),(0,0,1),.15,.05,j)],'plank2':lambda:[T.plank((-.6,0,0),(.7,.05,0),(0,0,1),.15,.05,j),T.plank((-.4,.30,.02),(.8,.28,0),(0,0,1),.13,.05,j+9)],'wheel':lambda:T.wheel((0,0,0),(0,0,1),.72,(3,)),'spear':lambda:[T.wood([(-1.3,0,0),(1.1,0,.03)],[.05],1.,4,8),('iron',)+T.wood([(1.1,0,.03),(1.2,0,.03),(1.5,0,.03)],[.06,.10,.005],.5,5,8,split=0.)[1:]],'shield':lambda:BE.shield()}[kd](); Q.put(turned(ps,M,c0+nn*.05,1.15))
    return Q
def waves(out):
    part,of=(int(sys.argv[3]),int(sys.argv[4])) if len(sys.argv)>4 else (0,1)
    for i in range(WAVES):
        n=f'wave{i}'
        if i%of!=part or have(out,n): continue
        Q=wave(i); save(out,n,Q,(-972,-470,972,236),-.02); Q.away()
def roll(i):
    """what runs on over the stone and beside it: a churning front, lower and lower, water drawn thin behind it"""
    q=i/(ROLLS-1); r=np.random.default_rng(70+i); nx=1150; x=np.linspace(-XW,XW,nx); e=bow(x-.8); L=lambda f,sd: fbm(np.stack([x*f+sd,0*x+i*3.1,0*x],-1).astype(F),3); H=(1.45-1.0*q)*(1-.35*e)*np.clip(.62+1.5*L(.33,2)+.5*L(1.1,5),.16,1.6); lag=3.1*e+1.1*L(.2,9)+.35*L(.9,7); Q=Things(); m=int(30000*(1-.35*q)); ix=r.integers(0,nx,m); an=r.uniform(-.15,np.pi+.1,m); rr=np.sqrt(r.random(m)); y=lag[ix]-np.cos(an)*rr*H[ix]*1.25; back=r.random(m)<.30; y=np.where(back,lag[ix]+.5+2.4*r.random(m)**1.5,y); z=np.where(back,.10*r.random(m)*H[ix],np.sin(an)*rr*H[ix]); hole=fbm(np.stack([x[ix]*.8,y*1.4,0*y+i],-1).astype(F),3); ok=~back|(hole>.02); P=np.stack([x[ix]+.1*r.normal(size=m),y,z],-1)[ok]; R=(np.where(r.random(m)>.85,.25,.12)*(.55+.45*H[ix])*np.where(back,.55,1))[ok]
    for x0 in np.arange(-XW,XW,6.2):
        mm=(P[:,0]>x0-.5)&(P[:,0]<x0+6.7); lo=np.array([x0-.02,P[mm,1].min()-.5,-.25]); hi=np.array([x0+6.22,P[mm,1].max()+.5,P[mm,2].max()+.6]); v,t=blobs(P[mm],R[mm],.07,lo,hi,tear=1.3); p_,u=pointy(v,t); c=v[t].mean(1); hx=np.interp(c[:,0],x,H); lx=np.interp(c[:,0],x,lag); f=fbm((c*np.array([1.6,1.6,2.2])+i).astype(F),3); dark=(c[:,2]<hx*(.42+.9*f))&(c[:,1]<lx+.5); 
        for kd,q_ in (('glass',dark),('foam',~dark)):
            if q_.any(): us,iv=np.unique(t[q_],return_inverse=True); Q.put([(kd,v[us],iv.reshape(-1,3),dict(pt=p_[us],up=u[us],tone=-.75+1.0*v[us][:,2]/np.interp(v[us][:,0],x,H)+.7*fbm((v[us]*np.array([3.,1.,1.])).astype(F),2)))])
    return Q
def rolls(out):
    for i in range(ROLLS):
        if not have(out,f'roll{i}'): Q=roll(i); save(out,f'roll{i}',Q,(-972,-250,972,130),-.02); Q.away()
if __name__=='__main__':
    for g in [q for q in sys.argv[2:] if not q.isdigit()]: globals()[g+'s'](sys.argv[1])
    say('ALL DONE')
