# WATER AS A BODY, modelled and painted like him: python water.py <raw dir> froth|wave|roll [part of]
#   froth: what is torn off where something heavy meets the water: patches in five shapes, and one thrown up where the wave's lip strikes; five moments each, from a heap
#     of lumps of three sizes to a few streaks. The game strews them, broken, along his foot: never one closed band.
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
# --- froth: what is torn off where he meets the water ---
#   patches, never a ring: heaps of lumps of three sizes, then holes, then streaks. (half as long, half as deep, how high, how they lie: turned that far round)
FROTHS=[(1.55,.46,.42,0.),(.90,.34,.26,.10),(1.15,.38,.36,.62),(.95,.36,.32,1.25),(.50,.26,.20,.2),(2.5,.80,1.9,0.)]; AGES=5
def froth(s,k):
    a,b,H,yaw=FROTHS[s]; q=k/(AGES-1); r=np.random.default_rng(300+s); n=int(7000*a*b/.5+3000); big=s==5; ag=q**.8; a2,b2=a*(1+.28*ag),b*(1+.75*ag); x=r.uniform(-1.35,1.35,n); y=r.uniform(-1.5,1.5,n); f3=lambda fx,fy,o: fbm(np.stack([x*a*fx+o,y*b*fy+o,0*x+s*7.1],-1).astype(F),3)
    body=1-x**2-y**2+2.3*f3(1.7,2.9,1.)-.22; web=np.minimum(np.abs(noise(np.stack([x*a*2.3+.5*y,y*b*4.6,0*x+s*3.3],-1).astype(F))),np.abs(noise(np.stack([x*a*3.9,y*b*6.5+.6*x,0*x+s*3.3+9],-1).astype(F)))); hole=np.clip(q*1.5+(0 if big else .34),0,1); ok=((body>0)|((body>-.7)&(r.random(n)<.02)))&((web<.30*(1-ag)+.045)|(r.random(n)>hole)); lump=np.clip(.25+2.4*f3(1.6,2.3,4.),0,1.5); up=[.62,1.,.72,.34,.08][k] if big else [1.,.80,.46,.20,.05][k]
    z=H*up*np.sqrt(np.clip(body,0,1))*lump*r.random(n)**.6; w=r.random(n); R=(np.where(w>.955,.21,np.where(w>.70,.115,.058))*1.25 if big else np.where((w>.975)&(lump>.55),.17,np.where((w>.80)&(lump>.3),.085,.046)))*(1-.45*ag)*(.6+.5*np.clip(lump,0,1)); P=np.stack([x*a2+.03*r.normal(size=n),y*b2+.03*r.normal(size=n),z*1.],-1)
    if big:              # (thrown up: some of it leaves the heap)
        m=r.random(n)<.10; P[m,2]+=H*up*r.random(m.sum())*.9*lump[m]; P[m,1]-=.5*q; R[m]*=.6
    c,s_=np.cos(yaw),np.sin(yaw); P[:,:2]=P[:,:2]@np.array([[c,s_],[-s_,c]]); P,R=P[ok],R[ok]; h=.045 if not big else .06; v,t=blobs(P,R,h,P.min(0)-.35,P.max(0)+.35,tear=1.1); p_,u=pointy(v,t); m_=v[t].mean(1); f=fbm((m_*np.array([2.4,2.4,3.])+s).astype(F),3); hz=H*up; dark=(m_[:,2]<hz*(.30+.8*f))&(q<.7); Q=Things()
    for kd,q_ in (('glass',dark),('foam',~dark)):
        if q_.any(): us,iv=np.unique(t[q_],return_inverse=True); Q.put([(kd,v[us],iv.reshape(-1,3),dict(pt=p_[us],up=u[us],tone=-.62+1.0*v[us][:,2]/max(hz,.1)+.7*fbm((v[us]*np.array([3.,1.5,1.])).astype(F),2)))])
    return Q
def froths(out):
    for s_ in range(len(FROTHS)):
        for k in range(AGES):
            n=f'froth{s_}{k}'
            if have(out,n): continue
            Q=froth(s_,k); save(out,n,Q,None,-.02); Q.away()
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
    q=i/(WAVES-1); x=np.linspace(-XW,XW,nx); e=bow(x-.8); line=lambda f,sd: fbm(np.stack([x*f+sd,0*x,0*x+q*1.3],-1).astype(F),3); H=H0*np.interp(q,[0,.35,1],[.52,.98,1.0])*(1-.50*e)*(1+.12*line(.10,3)+.035*line(.6,8)); c=np.interp(q,[0,.25,.62,1],[0,.5,1.0,2.0])-.75*e+.42*line(.16,11)+.12*line(.7,4); c=np.where(c>.7,.7+1.3*np.clip((c-.7)/.30,0,1),c) if i>=WAVES-2 else c; S_=smooth(section(np.clip(c,0,2)),nu); lag=3.1*e+.7*line(.12,21); f=S_[...,0]*H[:,None]*.86; z=S_[...,1]*H[:,None]; return x,S_,np.stack([np.repeat(x[:,None],nu,1),lag[:,None]-f,z],-1),H,c
def wave(i):
    x,S_,X,H,c=skin(i); nx,nu=X.shape[:2]; q=i/(WAVES-1); U=np.linspace(0,12,nu)[None]*np.ones((nx,1)); xx=np.repeat(x[:,None],nu,1); Q=Things()
    # what it is at each place: 0 to 6.5 its back and the outside of its lip, from there the hollow of it
    w=np.clip((12-U)/5.4,0,1)*np.ones((nx,1)); inside=U>6.4
    run=fbm(np.stack([xx*3.4+.5*np.sin(U*.8+xx*.3),U*.32+q*3,0*xx],-1).astype(F),3); fine=np.abs(noise(np.stack([xx*5.2+.6*np.sin(U*.7+xx*.4),U*.22+q*2,0*xx+5],-1).astype(F))); w2=w*(1+.42*np.clip(c,0,1)[:,None]); face=np.interp(w2,[0,.10,.32,.55,.74,.84,.90,1],[-.90,-.72,-.30,.08,.80,.82,.55,.40])+.62*run+.34*np.clip(.10-fine,0,1)*8*np.clip(w*2.4,0,1)*np.clip((.86-w)*8,0,1)-.10
    thin=np.clip(c,0,1.2)[:,None]/1.2; face=face-(1-thin)*np.clip(w-.45,0,1)*.7
    long_=fbm(np.stack([xx*.32,U*3.1+q,0*xx],-1).astype(F),3); outer=np.interp(U,[0,3.2,4.4,5.6,6.2,6.5],[-.92,-.70,-.46,.02,.62,.86])+.55*long_+.30*run*np.clip(U-3.6,0,1); tone=np.where(inside,face,outer)
    k,v,t,a=surf(X,'glass',False); a['tone']=tone.reshape(-1)
    # FOAM IS TORN LACE: streaks drawn down its face with holes in them, much of it near the lip and here and there, none in between; thin on its back
    wx=xx+.55*fbm(np.stack([xx*.7,U*.5,0*xx+q],-1).astype(F),3); run_=U*.42+q*2.2; n1=noise(np.stack([wx*1.5,run_*1.25,0*xx+3],-1).astype(F)); n2=noise(np.stack([wx*2.7+.7*np.sin(U),run_*3.1,0*xx+11],-1).astype(F)); patch=np.clip(.30+1.7*fbm(np.stack([xx*.30+4,0*xx+q*.7,0*xx],-1).astype(F),3),0,1); near_=np.where(inside,.25+.75*np.clip((w-.30)/.6,0,1)**1.4,.85*np.clip((U-2.6)/3.6,0,1)); th=(.012+.17*patch*near_)*(.55+.45*np.clip(c,0,1))[:,None]; lace=(np.minimum(np.abs(n1),1.25*np.abs(n2))<th)&(np.abs(n1+n2)>.03)&(~inside|(w<.97)); fr_=np.clip(1.9-np.minimum(np.abs(n1),1.25*np.abs(n2))/np.maximum(th,1e-3),0,1); a['tone']=(tone+.75*fr_*np.clip(th*9,0,1)).reshape(-1); keep_=noise(np.stack([xx*5.,U*3.,0*xx+2],-1).astype(F))>-.28; lace&=keep_
    lt=lace.reshape(-1)[t].sum(1)>=2; n=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]); mid=t[len(t)//4]; flip=np.cross(X[nx//2+4,nu//5]-X[nx//2,nu//5],X[nx//2,nu//5+3]-X[nx//2,nu//5])[2]<0; Q.put([(k,v,t[~lt],a)]+([('foam',v+0.,t[lt],dict(pt=np.full(len(v),.5),up=np.full(len(v),.6)))] if lt.any() else []))
    r=np.random.default_rng(40+i); P=[];R=[]; tip=X[:,int(nu*6.45/12)]; ux=np.linspace(0,nx-1,nx)
    # THE LIP'S BROKEN EDGE, falling forward
    n1=int(11000*np.interp(q,[0,.3,1],[.10,.7,1.])); ix=r.integers(0,nx,n1); torn=fbm(np.stack([x*.62+3,0*x,0*x+q],-1).astype(F),4); d=np.clip(.34+2.6*torn[ix]+.30*np.clip(c[ix]-1,0,1),0,1.2); keep=r.random(n1)<d; ix=ix[keep]; d=d[keep]; g=r.random(len(ix))**1.5; long=(.05+.34*d*np.clip(c[ix],0,1.4))*np.clip(H[ix]/6,.3,1.1); P.append(tip[ix]+np.stack([.05*r.normal(size=len(ix)),-.04-.30*g*long+.04*r.normal(size=len(ix)),.03-1.0*g*long+.03*r.normal(size=len(ix))],-1)); R.append((.045*(1-g)+.040+.05*(r.random(len(ix))>.95))*(.55+.55*d))
    # THE ROLL ALONG ITS FOOT
    foot=X[:,int(nu*11.75/12)]; n2=13000; ix=r.integers(0,nx,n2); hgt=.03+.95*np.clip(.16+2.5*fbm(np.stack([x*.42+q*2,0*x+7,0*x],-1).astype(F),3),0,1.3)[ix]; an=r.uniform(-.2,np.pi+.2,n2); rr=hgt*np.sqrt(r.random(n2)); P.append(foot[ix]+np.stack([.14*r.normal(size=n2),-np.cos(an)*rr*1.5-.15,np.sin(an)*rr],-1)); w3=r.random(n2); cl=np.clip(.5+2.4*fbm(np.stack([x*1.1+3,0*x,0*x+i],-1).astype(F),3),0,1)[ix]; R.append(np.where((w3>.985)&(cl>.6),.40,np.where((w3>.90)&(cl>.35),.15,.048))*(.65+.5*hgt)); n4=9000; jx=r.integers(0,nx,n4); g4=r.random(n4)**1.7; wb=np.minimum(np.abs(noise(np.stack([x[jx]*1.3,g4*2.6,0*g4+i],-1).astype(F))),np.abs(noise(np.stack([x[jx]*2.9+g4,g4*4.4,0*g4+i+5],-1).astype(F)))); ok4=wb<.16*(1-.7*g4); P.append((foot[jx]+np.stack([0*g4,-.35-1.5*g4,.02+0*g4],-1))[ok4]); R.append(np.full(ok4.sum(),.05))
    P,R=np.vstack(P),np.concatenate(R)
    for x0 in np.arange(-XW,XW,6.2):          # (piece by piece: it is long)
        m=(P[:,0]>x0-.5)&(P[:,0]<x0+6.7); lo=np.array([x0-.02,P[m,1].min()-.5,-.3]); hi=np.array([x0+6.22,P[m,1].max()+.5,P[m,2].max()+.6]); v,t=blobs(P[m],R[m],.07,lo,hi,tear=1.5); p_,u=pointy(v,t); Q.put([('foam',v,t,dict(pt=p_,up=u))])
    # SPRAY, blown back off the crest
    cr=X[:,int(nu*4.4/12)]; D=[]
    for _ in range(int(500+900*q)):
        j=int(r.integers(nx)); 
        if torn[j]+.25*r.normal()<-.05: continue
        g_=r.random()**1.7; b=cr[j]+np.array([.3*r.normal()+.3*g_,.05+2.0*g_,.10+.75*g_*r.random()+.2*r.random()]); s=r.uniform(.014,.034); D.append(('foam',)+T.wood([b,b+(s*3.5,s*5.5,s*1.2)],[s,s*.4],1.,_,6,split=0.)[1:])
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
