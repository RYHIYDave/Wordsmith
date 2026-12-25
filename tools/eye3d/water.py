# WATER AS A BODY, modelled and painted like him: python water.py <raw dir> wave|roll [part of]
#   wave: one long bow that leads in the middle; its hollow face, its lip thrown forward, and what it carries. Nine moments till its lip hangs, three more of its fall. Its paint
#         is the swamp's own (sea.py's strokes): long broken strokes ALONG it, bent with its body; light in its upper third alone, shining through; a broken line of light on
#         its crest. The crest is whole but for four places, there it breaks: a heavy sheet falls, dark within, torn below. NO FOAM, no white but that line, no drops on its back.
#   roll: what runs on over the stone: a low dark glassy roll, a broken line of light along its top.
from bake import *; import things as T, belongs as BE
from things import turn, turned
from scipy import ndimage as ni
from belly import surf
L_=1/LEN; TAU_=2*np.pi
_nz,_fb=noise,fbm      # (their table does not close at 0: asked far from it)
def noise(p): return _nz(np.asarray(p,F)+F(64))
def fbm(p,*k): return _fb(np.asarray(p,F)+F(64),*k)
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
# --- the wave ---
XW=18.6; WAVES=9; FALLEN=3; ROLLS=5
#   (its section, from the foot of its back over the crest to the tip of the lip, and back under it down the hollow face to its foot: how far toward us, how high)
SWELL=np.array([(-3.4,0),(-2.4,.22),(-1.5,.60),(-.6,.93),(-.1,1.0),(.10,.97),(.17,.93),(.17,.87),(.15,.78),(.15,.56),(.25,.32),(.50,.12),(.95,.0)],float)
CURL =np.array([(-3.1,0),(-2.2,.24),(-1.45,.62),(-.62,.95),(-.05,1.06),(.36,1.02),(.62,.88),(.52,.87),(.24,.90),(-.10,.70),(-.06,.36),(.26,.12),(.95,.0)],float)
FALLS_=np.array([(-2.9,0),(-1.9,.27),(-1.0,.66),(-.2,.92),(.45,.96),(.98,.70),(1.26,.20),(1.10,.24),(.72,.66),(.20,.66),(.02,.38),(.30,.12),(.95,.0)],float)
HEAPS=np.array([[(-2.8,0),(-1.8,.22),(-.95,.52),(-.15,.75),(.55,.76),(1.12,.50),(1.42,.03)],[(-2.0,0),(-1.3,.17),(-.65,.33),(0,.46),(.65,.47),(1.24,.31),(1.56,.03)],[(.02,0),(.28,.09),(.55,.17),(.82,.23),(1.14,.24),(1.48,.17),(1.72,.03)]],float)
HEAPS=np.concatenate([HEAPS,np.stack([np.stack([h[-1,0]+np.array([-.04,-.09,-.15,-.22,-.30,-.40]),np.array([.02,.015,.01,.005,0,0])],1) for h in HEAPS])],1)      # (nothing is hollow any more)
def section(c):
    """`c` 0 a steep swell, 1 its lip thrown forward, 2 the lip on the ground"""
    c=np.asarray(c,float)[...,None,None]; u=np.clip(c,0,1); w=np.clip(c-1,0,1); u=u*u*(3-2*u); return (SWELL*(1-u)+CURL*u)*(1-w)+FALLS_*w
def smooth(P,n):
    """rounded through its points: P (x, 13, 2) -> (x, n, 2)"""
    m=P.shape[1]-1; t=np.linspace(0,m,n); k=np.minimum(t.astype(int),m-1); f=(t-k)[None,:,None]; a,b,c,d=P[:,np.maximum(k-1,0)],P[:,k],P[:,k+1],P[:,np.minimum(k+2,m)]; return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3)
def bow(x): return (x/XW)**2
DOTS=LEN*1.202
def _strokes():
    r=np.random.default_rng(8); H,W=512,1024; g=lambda s: (lambda a:(a-a.mean())/a.std())(ni.gaussian_filter(r.normal(size=(H,W)),s,mode='wrap')); o=.95*g((.62,9))+.50*g((1.5,28))+.32*g((4,80))+.30*g((22,170)); return o/o.std()
STROKES=_strokes(); LINES={}
def stroke(down,along): return STROKES[np.floor(down).astype(int)%512,np.floor(along).astype(int)%1024]
def gaps(x,sd,f=.62): return (fbm(np.stack([x*f+sd,0*x,0*x+sd*.7],-1).astype(F),2)+.35*noise(np.stack([x*f*3.7,0*x+sd,0*x],-1).astype(F)))>.045
BREAKS=((-13.4,1.9,1.2,.30,.62),(-6.9,1.5,2.1,.16,.80),(.4,5.4,4.6,.0,1.),(8.3,1.3,1.8,.24,.68),(13.6,1.2,2.0,.40,.55))          # where, how far to its left and right, how much later, how far down: ONE LEADS, over the hero, a third of the lip
KEYS=np.concatenate([np.stack([SWELL,CURL,FALLS_]),HEAPS])
def stage(i,x):
    """how far it has fallen at each place: 0 a steep swell, 1 its lip thrown forward, 2 the lip on the ground, 3 to 5 lower and lower; furthest where it breaks"""
    q=i/(WAVES-1); nz=lambda f,sd,o=3: fbm(np.stack([x*f+sd,0*x,0*x],-1).astype(F),o); xx=x+1.5*nz(.45,3)+.5*nz(1.6,9); go=np.zeros_like(x); b=np.zeros_like(x)
    for c,wl,wr,late,far in BREAKS:
        d=np.abs(xx-c)/np.where(xx<c,wl,wr); m=np.exp(-d**2.1); b=np.maximum(b,m); go=np.maximum(go,m*np.interp(i/(WAVES-1)-late*.62,[.36,.62,1,1.40],[0,.45,1.15,1.35])*far)
    k=[1.34,2.45,3.95][i-WAVES] if i>=WAVES else np.interp(q,[0,.25,.62,1],[0,.5,.86,1.06]); lay=-.40*bow(x-.8)+.55*nz(.28,3); return np.clip(k+go*([1.,.85,.6][i-WAVES] if i>=WAVES else 1)+lay*min(1,.35+q),0,5),b*np.clip(go*2,0,1),np.clip(k+.4*lay,0,5)
def skin(i,nx=1000,nu=760,H0=6.6):
    q=i/(WAVES-1); x=np.linspace(-XW,XW,nx); e=bow(x-.8); line=lambda f,sd: fbm(np.stack([x*f+sd,0*x,0*x+min(q,1)*1.3],-1).astype(F),3); H=H0*np.interp(q,[0,.35,1],[.52,.98,1.0])*(1-.50*e)*(1+.12*line(.10,3)+.035*line(.6,8))*([.95,.90,.95][i-WAVES] if i>=WAVES else 1); c,b,c0=stage(i,x)
    def sec(c): k=np.minimum(c.astype(int),4); f=(c-k)[:,None,None]; f=f*f*(3-2*f); return smooth(KEYS[k]*(1-f)+KEYS[k+1]*f,nu)
    U_=np.linspace(0,12,nu); g=np.clip((U_-1.2)/3.4,0,1); g=(g*g*(3-2*g))[None,:,None]; S_=sec(c0)*(1-g)+sec(c)*g          # (its back goes on as one, wherever it breaks)
    lag=3.1*e+.7*line(.12,21); Hf=H0*.98*(1-.50*e) if i>=WAVES else H; U=np.linspace(0,12,nu); edge=np.exp(-((U-6.5)/.9)**2)[None]*np.clip(c-1.3,0,1)[:,None]*(.45*line(.9,41)+.30*line(2.6,43))[:,None]; y=lag[:,None]-S_[...,0]*(Hf[:,None]*.86)-edge*2.2; z=S_[...,1]*H[:,None]; return x,S_,np.stack([np.repeat(x[:,None],nu,1),y,z],-1),H,c,b
def wave(i):
    x,S_,X,H,c,b=skin(i); nx,nu=X.shape[:2]; q=i/(WAVES-1); U=np.linspace(0,12,nu)[None]*np.ones((nx,1)); xx=np.repeat(x[:,None],nu,1); Q=Things(); heap=np.clip((c[:,None]-1.75)/1.1,0,1); heap=heap*heap*(3-2*heap); w=np.clip((12-U)/5.4,0,1)
    s=np.concatenate([np.zeros((nx,1)),np.cumsum(np.linalg.norm(np.diff(X[...,1:],axis=1),axis=2),1)],1); tip=int(nu*6.45/12); crest=X[:,:tip,2].argmax(1); sc=s[np.arange(nx),crest][:,None]; st_=s[:,tip][:,None]; sf=s[:,int(nu*11.7/12)][:,None]
    along=xx*DOTS*.95+137*i; body=6*fbm(np.stack([xx*.22,U*.5,0*xx+q],-1).astype(F),2)*8; o=stroke((s-st_)*DOTS*.80+body+3000,along); lift=np.clip(.62+1.5*fbm(np.stack([xx*.15+7,0*xx+min(q,1)*.6,0*xx],-1).astype(F),3),.15,1.15)
    # its back: the swamp's own dusk, lifted; toward the crest the light begins to come through
    back=np.interp(U,[0,2.6,4.0,5.2,6.3],[-.90,-.80,-.60,-.12,.52]); back=np.where(U>3.4,-.66+(back+.66)*lift,back)+(.30+.10*np.clip((U-4.4)/2,0,1))*o
    # its hollow face: dark below, the light in the upper third
    glow_=lift*(1-.55*b[:,None]); face=np.interp(w,[0,.22,.42,.60,.80,1],[-.68,-.56,-.34,.10,.66,.52]); face=np.where(w>.30,-.50+(face+.50)*glow_,face)+(.34+.10*np.clip((w-.4)*3,0,1))*o
    # fallen: from the crest down over its front; the light in the upper third of it, dark under that to the edge
    dn=np.clip((s-sc)/np.maximum(st_-sc,.2),0,1); front=np.where(s<sc,back,np.interp(dn,[0,.10,.30,.46,.8,1],[-.05,.42,.34,-.34,-.74,-.86])); front=np.where((s>=sc)&(dn<.42),-.6+(front+.6)*lift,front)+np.where(s<sc,0,.32*o)
    # (the sheet where it breaks: a dark body, thick)
    sheet=np.interp((U-3.4)/3.05,[0,.25,.5,.85,1],[-.30,.10,-.40,-.80,-.70])+.32*o; bb=np.clip(b*np.clip((c-1.25)*1.6,0,1),0,1)[:,None]
    tone=np.where(U<6.4,front*heap+(1-heap)*(back*(1-bb)+np.where(U>3.4,sheet,back)*bb),face); fallen=heap>.5
    if i<=3:         # (its face as it comes is right as it was)
        run=fbm(np.stack([xx*3.4+.5*np.sin(U*.8+xx*.3),U*.32+q*3,0*xx],-1).astype(F),3); old=np.interp(w*(1+.42*np.clip(c,0,1)[:,None]),[0,.10,.32,.55,.74,.84,.90,1],[-.90,-.72,-.30,.08,.80,.82,.55,.40])+.55*run-(1-np.clip(c,0,1.2)[:,None]/1.2)*np.clip(w-.45,0,1)*.7-.12+.12*o; tone=np.where(U>=6.4,old,tone)
    # THE LINE OF LIGHT: one or two dots, broken, on the crest or the lip's edge; a fainter one where its foot runs
    th=.027+.014*(noise(np.stack([x*2.3,0*x+i,0*x],-1).astype(F))>.1)[:,None]; g1=gaps(x,3.+i*.13)[:,None]; at_=np.where(fallen,sc+.02,st_-.09); tone=np.where((np.abs(s-at_)<th)&g1,1.,tone); g2=gaps(x,23.+i*.21,.45)[:,None]; ft=np.where(fallen,st_-.10,sf); tone=np.where((np.abs(s-ft)<.021)&g2,.52,tone); g3=gaps(x,41.+i*.21,.5)[:,None]; tone=np.where((np.abs(s-st_)<.028)&(bb>.45)&g3&~fallen,.92,tone)
    keep=np.ones_like(U,bool); cut=.75*np.clip(.15+1.5*fbm(np.stack([x*1.1,0*x,0*x+5],-1).astype(F),3)+.7*noise(np.stack([x*4.1,0*x,0*x+2],-1).astype(F)),0,1)*bb[:,0]*(c<2.6); pts=np.abs(((x*.27+.10+.30*fbm(np.stack([x*.35,0*x,0*x+8],-1).astype(F),2))%1)*2-1); cut=cut*.6+(1.9*pts**1.5*(.6+.8*(noise(np.stack([x*.31,0*x+4,0*x],-1).astype(F))+.5)))*bb[:,0]*np.clip(c-1.0,0,1)*(c<2.6); keep=np.abs(s-st_)>cut[:,None]          # (each end torn into two or three points)
    rim=(np.abs(s-st_)<cut[:,None]+.075)&(cut[:,None]>.02); tone=np.where(rim,.80,tone)
    k,v,t,a=surf(X,'glass',False); a['tone']=tone.reshape(-1); kp=keep.reshape(-1)[t].all(1); Q.put([(k,v,t[kp],a)])
    # A HANDFUL OF DROPS thrown forward from where it breaks
    r=np.random.default_rng(40+i); D=[]
    for cx,w0_,w1_,_,_ in BREAKS:
        wd=.5*(w0_+w1_)
        j=int((cx+XW)/(2*XW)*(nx-1)); 
        if not 1.10<c[j]<4.2: continue
        for _ in range(7 if wd>4 else 2): b0=X[j,tip]+np.array([wd*r.uniform(-1,1),-.7-2.2*r.random(),-.2+1.2*r.random()*min(1,H[j]*.2)]); s0=r.uniform(.034,.060); w_=.35*np.sign(b0[0]-cx)+.2*r.normal(); l_=r.uniform(.30,.62); D.append(('glass',)+T.wood([b0,b0+np.array([-w_*l_,l_*.55,l_*.75])],[s0,s0*.30],1.,7,7,split=0.)[1:])          # (short strokes, slanting the way they fly)
    if D: o_=np.cumsum([0]+[len(d[1]) for d in D]); Q.put([('glass',np.vstack([d[1] for d in D]),np.vstack([d[2]+o_[k] for k,d in enumerate(D)]),dict(pt=np.full(o_[-1],.5),tone=np.full(o_[-1],.62)))])
    # WHAT IT CARRIES, half sunk in its face, higher and higher, and over
    for j,(x0,kd) in enumerate(((-9.4,'plank'),(-6.2,'wheel'),(-3.6,'spear'),(-1.0,'shield'),(2.1,'plank'),(4.4,'plank2'),(7.3,'shield'),(10.2,'spear'),(12.6,'plank')) if i<WAVES else ()):
        ii=int((x0+XW)/(2*XW)*(nx-1)); w0=np.clip(.10+.12*(j%4)+.62*q,0,.86); iu=int((12-w0*5.4)/12*(nu-1)); c0=X[ii,iu]; tu=X[ii,iu-13]-X[ii,iu+13]; tu/=np.linalg.norm(tu); ax=X[ii+4,iu]-X[ii-4,iu]; ax/=np.linalg.norm(ax); nn=np.cross(tu,ax); nn=nn if nn[1]<0 else -nn; M=np.stack([ax,tu,nn],1)@turn((0,0,1),.9*np.sin(j*2.3+q*2.))@turn((1,0,0),.5*np.sin(j*1.7+q*3)); 
        ps={'plank':lambda:[T.plank((-.75,0,0),(.75,.05,0),(0,0,1),.15,.05,j)],'plank2':lambda:[T.plank((-.6,0,0),(.7,.05,0),(0,0,1),.15,.05,j),T.plank((-.4,.30,.02),(.8,.28,0),(0,0,1),.13,.05,j+9)],'wheel':lambda:T.wheel((0,0,0),(0,0,1),.72,(3,)),'spear':lambda:[T.wood([(-1.3,0,0),(1.1,0,.03)],[.05],1.,4,8),('iron',)+T.wood([(1.1,0,.03),(1.2,0,.03),(1.5,0,.03)],[.06,.10,.005],.5,5,8,split=0.)[1:]],'shield':lambda:BE.shield()}[kd](); Q.put(turned(ps,M,c0+nn*.05,1.15))
    return Q
def waves(out):
    part,of=(int(sys.argv[3]),int(sys.argv[4])) if len(sys.argv)>4 else (0,1)
    for i in range(WAVES+FALLEN):
        n=f'wave{i}'
        if i%of!=part or have(out,n): continue
        Q=wave(i); save(out,n,Q,(-972,-470,972,236 if i<WAVES else 330),-.02); Q.away()
def roll(i):
    """what runs on over the stone and beside it: THE WATER'S OWN EDGE: a low dark glassy roll, lower and lower, a broken line of light one or two dots thick along its top"""
    q=i/(ROLLS-1); nx,na=1100,90; x=np.linspace(-XW,XW,nx); e=bow(x-.8); L=lambda f,sd: fbm(np.stack([x*f+sd,0*x+i*.35,0*x],-1).astype(F),3); h=(1.40-.65*q)*(1-.35*e)*np.clip(.80+1.1*L(.40,2)+.35*L(1.3,5),.30,1.5); lag=3.1*e+1.0*L(.2,9)+.5*L(.7,7)+.16*L(2.4,17); u=np.linspace(0,1,na)
    # (its section: up steep from its front edge, over, and long down behind it)
    ys=np.interp(u,[0,.06,.16,.30,.42,.60,1],[0,-.10,-.02,.30,.75,1.7,4.2]); zs=np.interp(u,[0,.06,.16,.30,.42,.60,1],[0,.22,.66,1.0,.86,.40,0]); zs=ni.gaussian_filter1d(zs,3,mode='nearest'); X=np.stack([np.repeat(x[:,None],na,1),lag[:,None]+ys[None]*h[:,None]*1.1,zs[None]*h[:,None]],-1); xx=X[...,0]
    s=np.concatenate([np.zeros((nx,1)),np.cumsum(np.linalg.norm(np.diff(X[...,1:],axis=1),axis=2),1)],1); top=X[...,2].argmax(1); st_=s[np.arange(nx),top][:,None]; o=stroke(s*DOTS*.8+90*i+20*fbm(np.stack([xx*.3,0*xx,0*xx+i],-1).astype(F),2),xx*DOTS*.95+211*i)
    tone=np.interp(u,[0,.08,.20,.28,.36,.6,1],[-.74,-.66,-.40,-.12,-.30,-.44,-.52])[None]+.34*o; th=.028+.014*(noise(np.stack([x*2.1,0*x+i,0*x],-1).astype(F))>.05)[:,None]; tone=np.where((np.abs(s-st_+.03)<th)&gaps(x,5.+i*.17,.55)[:,None],1.,tone); k,v,t,a=surf(X,'glass',False); a['tone']=tone.reshape(-1); away=np.clip((u[None]-.36-.05*fbm(np.stack([xx*.25,0*xx,0*xx+i],-1).astype(F),2))/.36,0,1); tone=np.where((away>0)&(tone<.9),np.maximum(tone,-.46+.10*away),tone); a['tone']=tone.reshape(-1); keep=(away<=0)|((o>.15+2.0*away)&(away<1))          # (behind the line it only gets thinner: long streaks lying flat along it, the paving seen between them)
    Q=Things(); Q.put([(k,v,t[keep.reshape(-1)[t].all(1)],a)]); return Q
def rolls(out):
    for i in range(ROLLS):
        if not have(out,f'roll{i}'): Q=roll(i); save(out,f'roll{i}',Q,(-972,-250,972,130),-.02); Q.away()
if __name__=='__main__':
    for g in [q for q in sys.argv[2:] if not q.isdigit()]: globals()[g+'s'](sys.argv[1])
    say('ALL DONE')
