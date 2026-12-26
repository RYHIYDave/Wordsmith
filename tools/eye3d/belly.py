# HIS STOMACH, by the hand that made him: a hall of raw flesh, a wrecked ship's frames for ribs, what would not dissolve against its walls; the gullet high in the back;
# the drowned who walk in it; his eye as it tears and bursts. Its floor lies exactly as high as the rules have it (belly.bin's land).
from bake import *; import things as T, json, zstandard, geo, eyes as EY
from things import turn, turned, wood, plank, weed, cloth, wheel, ring, block, h3
LANDF='/home/user/Wordsmith/godot/assets/eye_feast/'; L_=1/LEN; BK=(640/17)/22.627417; B_=BK*L_
def save(out,name,Q,eye=None,box=None,low=-99.,spp=4):
    f=f'{out}/{name}.npz'; t=time.time(); box=box or bounds(Q.o,low); box=box if box[2]-box[0]<4000 and box[2]>box[0] else (-2,-2,2,2); a=shoot(box,eye,spp=spp); np.savez_compressed(f+'.tmp.npz',eye=np.array(eye if eye is not None else (np.nan,)*3,float),box=np.array(box),low=low,**a); os.replace(f+'.tmp.npz',f); say(name,box,round(time.time()-t,1))
def have(out,n): return os.path.exists(f'{out}/{n}.npz')
def rawm():
    N,P=base('raw'); wp=N.n('ShaderNodeVectorMath',operation='ADD',i={0:P,1:N.n('ShaderNodeVectorMath',operation='SCALE',i={0:N.noise(P,.9,4,.6,col=True),'Scale':1.3}).outputs[0]}).outputs[0]; v=N.m2('MULTIPLY',N.m2('LESS_THAN',N.voro(N.scale(wp,(.8,.8,.45)),.62,'DISTANCE_TO_EDGE'),.026),st(N,N.noise(P,.45,3),.50)); n1=N.noise(P,.9,5,.62); fine=N.noise(P,4.5,5,.62); i=pick(N,v,5.,15.); i=pick(N,st(N,N.m2('ADD',N.attr('pt'),N.m2('MULTIPLY',ce(N,n1),.10)),.575),i,4.); return fin(N,i,N.m2('ADD',N.m2('ADD',N.m2('MULTIPLY',ce(N,n1),1.2),N.m2('MULTIPLY',ce(N,fine),.8)),N.m2('MULTIPLY',pt(N),1.0)))
KIND.update(dark=lambda:simple('dk',14.,2.,0.),amber=lambda:simple('am',32.,1.0,.5),hollow=lambda:simple('ho',5.,2.,.4),raw=rawm,gum=lambda:simple('gu',4.,2.2,1.),hide=lambda:simple('hi',1.,1.6,1.2),bone=lambda:simple('bo',7.,2.,.8),white=lambda:simple('wh',12.,2.,.8),gold=lambda:simple('go',13.,2.,.7),mail=lambda:simple('ma',22.,9.,1.1))
def surf(X,kind,flip=False,**k):
    a,b=X.shape[:2]; i=np.arange(a*b).reshape(a,b); q=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4); t=np.vstack([q[:,[0,1,2]],q[:,[0,2,3]]]); t=t[:,::-1] if flip else t; v=X.reshape(-1,3); p_,u=pointy(v,t); return kind,v,t,dict(pt=p_,up=u,**k)
def roll(C,R,kind,sd=0,n=18,rough=.22):
    k,v,t,a=wood(C,R,1.,sd,n,split=0.); c=v; v=v+pointy_out(v,t)*(rough*np.max(R)*fbm((v*1.4/np.max(R)*.35+sd).astype(F),3))[:,None]*2; return kind,v,t,dict(pt=pointy(v,t)[0])
def pointy_out(v,t):
    n=np.zeros_like(v,float); f=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    for k in range(3): np.add.at(n,t[:,k],f)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
def land():
    M=json.load(open(LANDF+'feast.json'))['belly']; b=open(LANDF+'belly.bin','rb').read(); a,n=M['land']['at']; z=np.frombuffer(zstandard.ZstdDecompressor().decompress(b[a:a+n],max_output_size=190*134),np.uint8).reshape(134,190)*.25-20.; return z
def ground(x,z,Z=[None]):
    """how high his floor lies, in the rules' measure"""
    if Z[0] is None: Z[0]=land()
    from scipy import ndimage as ni; x,z=np.asarray(x,float),np.asarray(z,float); return ni.map_coordinates(Z[0],[(np.atleast_1d(z)+268)/4,(np.atleast_1d(x)+380)/4],order=3,mode='nearest').reshape(np.shape(x))
RX,RY,RZ,CY=372*B_,262*B_,262*B_,16*B_
def wall(a,t,g=1.): a,t=np.asarray(a,float),np.asarray(t,float); c,s=np.cos(t*1.5),np.sin(t*1.5); return np.stack([np.cos(a)*RX*c*g,-np.sin(a)*RZ*c*g,CY*.4+RY*s*g*.98],-1)
def G(a,e): x,z=np.cos(a)*372*e,np.sin(a)*262*e; return np.array([x*B_,-z*B_,float(ground(x,z))*B_])
# THE PIECES OF HIS PLATFORM THAT LIE IN IT (eye_feast_draw.gd LIES; the first the island he took last): each a part of the paving torn off along its own setts, one side sunk, thick
# broken courses under it; HIS FLESH HAS CLOSED ROUND IT: it swells up to it from all round, in folds, and creeps over the sunk side.
LIES=[(-52,70,3),(-186,-44,11),(176,-58,5),(196,88,8)]; HIGH,WIDE,RAMP=29.,55.,34.
def edge_(i,a): sd=LIES[i][2]; a=np.asarray(a,float); q=np.stack([np.cos(a)*1.15+sd,np.sin(a)*1.15,0*a],-1).astype(F); return WIDE*(.93+.30*fbm(q,2)+.05*np.sin(a*3+sd))
def swell(x,z):
    """how high his flesh stands round them (his own measure), and how much of it that is"""
    H_=np.full(np.shape(x),-99.); K=np.zeros(np.shape(x))
    for i,(cx,cz,sd) in enumerate(LIES):
        dx,dz=x-cx,z-cz; d=np.hypot(dx,dz); a=np.arctan2(dz,dx); far=d-edge_(i,a); q=np.stack([dx*.035+sd,dz*.05,0*dx],-1).astype(F); w=fbm(q,3); k=np.clip(1-(far-3+9*w)/RAMP,0,1); k=k*k*(3-2*k); over=np.clip(np.cos(a-(2.2+sd*1.7)),0,1)**2.2          # (the side it has sunk on: there he goes over it)
        fold=3.4*np.abs(np.sin((far*.075+1.1*w+.25*np.sin(a*5+sd))*np.pi))**.6*k-1.2; crease=-4.5*np.exp(-((far-1.5)/2.6)**2)*(1-over); lap=over*np.clip(1-np.abs(far+7+8*w)/13,0,1)**.5*11.5
        h_=20.5*k+fold+crease; h_=np.where(far<3,np.where(far<-22,-9.,17.+lap),h_); m=k>K; H_=np.where(m,h_,H_); K=np.where(m,k,K)
    return H_,K
def slab(i):
    cx,cz,sd=LIES[i]; s=T.SETT; r=np.random.default_rng(sd); tx,ty=r.normal(size=2)*.022; R=WIDE*1.32*B_; top=HIGH*B_; C=np.array([cx*B_,-cz*B_,0.])
    def kept(iu,iv): u,v=(iu+.5)*s,(iv+.5)*s; x,y=(u+v)/np.sqrt(2),(u-v)/np.sqrt(2); return (np.hypot(x,y)/B_<edge_(i,np.arctan2(-y,x))-4.5)&~((np.hypot(x,y)/B_>WIDE*.62)&(h3(iu,iv,sd+31)<.10))
    def cell(p): U=(p[...,0]+p[...,1])/np.sqrt(2)/s; V=(p[...,0]-p[...,1])/np.sqrt(2)/s; return U,V,np.floor(U),np.floor(V)
    def f(p):
        U,V,iu,iv=cell(p); z=p[...,2]; w=fbm(p*2.6+sd,3); best=np.full(U.shape,9.)
        for a in (-1,0,1):
            for b in (-1,0,1):
                ju,jv=iu+a,iv+b; k=kept(ju,jv); q0,q1,q2=h3(ju,jv,sd+1),h3(ju,jv,sd+2),h3(ju,jv,sd+3); du,dv=(U-ju-.5)*s,(V-jv-.5)*s; ex,ey=(ju+.5)*s,(jv+.5)*s; lift=(q0-.62)*.13+tx*(ex+ey)+ty*(ex-ey)+(q1-.5)*.16*du+(q2-.5)*.16*dv; h_=.5*s-.018
                d=np.maximum(np.maximum(np.abs(du),np.abs(dv))-h_+.05*np.clip(np.abs(du)+np.abs(dv)-1.72*h_,0,1)*6+.035*w,np.maximum(z-top-lift,top-.36-z)); best=np.minimum(best,np.where(k,d,9.))
        # (the courses under them: longer blocks, each in or out a little, and broken off)
        row=np.floor((top-.34-z)/.36); a=np.arctan2(-p[...,1],p[...,0]); rr=np.hypot(p[...,0],p[...,1])/B_; o=np.floor(a*7+row*.5); in_=5+3.5*row+6*h3(o,row,sd+7); joint=np.minimum(np.abs((a*7+row*.5)%1-.5)*-2+1,np.abs(((top-.34-z)/.36)%1-.5)*-2+1); low=np.maximum((rr-edge_(i,a)+in_)*B_+.05*np.clip(1-joint/.16,0,1)+.09*w,np.maximum(z-top+.30,top-1.75-z))
        return np.minimum(best,low).astype(F)
    def sh(v):
        U,V,iu,iv=cell(v); e=np.minimum(np.minimum(U-iu,1-U+iu),np.minimum(V-iv,1-V+iv)); up=v[:,2]>top-.20; a=np.arctan2(-v[:,1],v[:,0]); row=np.floor((top-.34-v[:,2])/.36); return np.where(up,np.clip(1-e/.09,0,1),0.).astype(F),np.where(up,h3(iu,iv,4),h3(np.floor(a*7+row*.5),row,2)*.6).astype(F)
    k,v,t,at=T.stone(f,(-R,-R,top-1.8),(R,R,top+.35),.045,sh); P=[(k,v+C,t,at)]
    # (what broke off it, sunk round it)
    for j in range(7):
        a=r.uniform(0,2*np.pi); d=edge_(i,a)+r.uniform(3,17); x,z=cx+np.cos(a)*d,cz+np.sin(a)*d; g=float(max(ground(x,z),swell(np.array([x]),np.array([z]))[0][0])); P+=turned([T.block(r.uniform(.10,.26),sd*9+j)],turn((r.normal(),r.normal(),.5),r.uniform(0,3)),(x*B_,-z*B_,g*B_+.02))
    return P
def room(out,lain=False):
    name='lain' if lain else 'room'
    if have(out,name): return
    Q=Things(); x,z=np.meshgrid(np.linspace(-392,392,560),np.linspace(-276,276,430),indexing='ij'); h=ground(x,z); p=np.stack([x*.022,z*.030,x*0],-1).astype(F); e=np.hypot(x/372,z/262); a=np.arctan2(z/262,x/372); w=fbm(p*1.0+4,3); fold=np.abs(np.sin((e*13+1.6*w+.5*np.sin(a*5))*np.pi))**.6; lap=ridge(np.stack([np.cos(a)*e*4.2,np.sin(a)*e*4.2,e*0],-1).astype(F)+w[...,None]*.5,3); H_=h+4.2*(fold-.6)+4.5*(lap-.5)+2.0*fbm(p*5,3)
    if lain: h_,k_=swell(x,z); H_=np.where(k_>0,np.maximum(H_*(1-.75*k_)+0,np.where(h_>-50,h_,-99)),H_); [Q.put(slab(i)) for i in range(4)]
    X=np.stack([x*B_,-z*B_,H_*B_],-1); k,v,t,at=surf(X,'raw',True); ee=e.reshape(-1); t=t[(ee[t]<1.045).all(1)]; Q.put([(k,v,t,at)])
    a,t=np.meshgrid(np.linspace(.16,-np.pi-.16,760),np.linspace(0,.69,250),indexing='ij'); W=wall(a,t); n=-W/np.linalg.norm(W,axis=2,keepdims=True); q=np.stack([np.cos(a)*5.2,np.sin(a)*5.2,t*1.5],-1).astype(F); w=fbm(q*.8+7,3); f1=ridge(q+w[...,None]*.8,2); f2=ridge(q*2.3+w[...,None]+9,2); hang=np.clip(noise((q*np.array([2.2,2.2,5.5],F)+3))-.30,0,1); W=W+n*(1.5*(f1-.45)+.42*(f2-.4)+1.3*hang+.30*w)[...,None]; Q.put([surf(W,'raw',False)]); back=Q.o[-1]; back.visible_shadow=False
    for i,a0 in enumerate((-.05,-.36,-.66,-.95,-1.22,-1.92,-2.19,-2.48,-2.78,-3.09)):
        tt=np.linspace(0,.70,15); C=wall(a0+.05*np.sin(tt*4+i),tt,.885); 
        for j in range(4): u0,u1=j*3.5,min(14,j*3.5+4.1); s=np.linspace(u0,u1,7); c=np.stack([np.interp(s,np.arange(15),C[:,k]) for k in range(3)],1); r0=lambda u: .64-.36*u/14; Q.put([wood(c+np.array([.05*(j%2),0,0]),[r0(u0)*1.02,r0(u1)*.95],1.,i*7+j,14,split=.6)]); Q.put([('iron',)+wood(c[5:7]*.985+c[4:6]*.015,[r0(u1)*1.10],1.,i+j,16)[1:]])
        Q.put([roll(C[:9]+(n0:=-C[:9]/np.linalg.norm(C[:9],axis=1,keepdims=True))*-.55,[1.05,.75,.35],'raw',i,20,.35)])
    R_=[-.05,-.36,-.66,-.95,-1.22,-1.92,-2.19,-2.48,-2.78,-3.09]
    for i in range(9):
        for t0 in (.17,.36,.55):
            if h3(i,t0*9,71)>.70: continue
            a0,a1=R_[i],R_[i+1]; tq=t0-(.09 if h3(i,t0*9,73)>.75 else 0); Q.put([wood([wall(a0,t0,.93),wall((a0+a1)/2,(t0+tq)/2,.95),wall(a1,tq,.93)],[.20,.17],1.,i*5+int(t0*20))])
    r=np.random.default_rng(81)
    for i in range(40):
        a0=-.1-2.95*r.random(); p0=wall(a0,.40+.28*r.random(),.88); l=1.1+3.*r.random(); 
        if i%3: Q.put([('slime' if i%3==1 else 'raw',)+wood(p0+np.linspace(0,1,9)[:,None]*np.array([r.normal()*.3,-.2,-l]),[.09,.035,.03,.028,.03,.05,.11,.02] if i%3==1 else [.16,.12,.07,.02],1.,i,8,split=0.)[1:]])
        else: Q.put([weed(p0,l*.8,i,.09)])
    import belongs as BE
    for P,a0,e,s,yaw,lie in ((BE.mast_up(),-2.72,.80,.78,.2,.28),(T.wagon(),-3.0,.86,1.1,.5,.1),(BE.boat(),-.52,.86,.95,-.9,-.5),(T.ram(),-2.2,.84,1.0,.3,-1.0),(wheel((0,0,1.),(.3,1,.2),1.1,(3,)),-2.02,.88,1.,.2,.1),(T.mast(),-.86,.86,.95,1.3,-1.1)): Q.put(turned(P,turn((0,0,1),yaw)@turn((0,1,0),lie),G(a0,e)+(0,0,.4),s),[p_[1] for p_ in P])
    for i in range(9): a0=(-1.0,-1.1,-1.2,-1.95,-2.0,-.25,-.32,-2.5,-2.58)[i]; b=G(a0,.86); Q.put([wood([b,b+np.array([(r.random()-.5)*1.6,.5,3.6+r.random()*1.6])],[.065],1.,i),])
    # THERE IS NO OUTSIDE: his flesh goes on to every edge of the picture, fold behind fold; before us one low dark fold, he shut round whoever is in him
    X_,U_=np.meshgrid(np.linspace(-19.5,19.5,900),np.linspace(-12.5,13.5,620),indexing='ij'); e=np.hypot(X_/RX,(U_-1.2)/(RZ*.92)); aa=np.arctan2(U_-1.2,X_); w=fbm(np.stack([np.cos(aa)*2.1,np.sin(aa)*2.1,e*.9],-1).astype(F)+3,3); fo=np.abs(np.sin((e*3.1+.75*w+.10*np.sin(aa*3+1))*np.pi))**.62; lm=fbm(np.stack([X_*.33,U_*.33,0*X_+5],-1).astype(F),3); D_=17.+7.*np.clip(e-1,0,2)-3.6*fo-1.5*lm-.5*ridge(np.stack([X_*.9,U_*.9,0*X_],-1).astype(F),2)
    Vc=np.array([0,.8660254,-.5]); Uc=np.array([0,.5,.8660254]); Xw=X_[...,None]*np.array([1.,0,0])+U_[...,None]*Uc+D_[...,None]*Vc; Q.put([surf(Xw,'raw',False)]); Q.o[-1].visible_shadow=False
    for q,(g1,rr,dz) in enumerate(((1.075,1.05,-.25),(1.27,1.35,-1.7))):
        a1=np.linspace(-.30,np.pi+.30,90); C=np.array([G(x_,min(1.0,1.0)) for x_ in a1])*np.array([g1,g1*1.02,1.]); C[:,2]+=dz+.35*np.sin(a1*7+q)+.16*np.sin(a1*17+2*q); Q.put([roll(C,[rr*.8,rr,rr*1.1,rr,rr*.8],'raw',q+3,30,.30)])
    save(out,name,Q,None,(-940,-600,940,560)); Q.away()
AX=lambda: turn((1,0,0),.30)        # the gullet's mouth looks at us and down a little
def gullets(out):
    for i in range(5):
        if have(out,f'gullet{i}'): continue
        o=i/4; hole=(9+51*o)*L_; a,rh=np.meshgrid(np.linspace(0,2*np.pi,150),np.linspace(0,1,64),indexing='ij'); R=hole*np.clip(rh/.22,0,1)**.7+(82*L_)*np.clip((rh-.22)/.78,0,1); q=np.clip((rh-.22)/.78,0,1); dep=np.where(rh<.22,1.6*(1-rh/.22)**.7,0); lp=.30*np.abs(np.sin(q*np.pi*3.2+.35*np.sin(a*5)))**.7*(1-q*.5); pk=.16*np.cos(a*13+2*np.sin(a*3))*(1-q)*np.clip(rh/.22,0,1); p=np.stack([np.cos(a)*1.6,np.sin(a)*1.6,q*2],-1).astype(F); y=dep-lp-pk*.7-.25*fbm(p*1.4+i*0,3)+.5*q**2; X=np.stack([np.cos(a)*R,y,np.sin(a)*R*.86],-1)@AX().T; P=[surf(X,'raw')]; r=np.random.default_rng(4)
        for j in range(11): g=(j+.4*r.random())/11*2*np.pi; l=(24+20*r.random())*L_*1.25; d=np.array([-np.cos(g),-.28,-np.sin(g)]); b=np.array([np.cos(g)*(hole+.34),-.18,np.sin(g)*(hole+.34)*.86]); v,t,k=geo.tooth(dict(seed=j+3,d=d/np.linalg.norm(d),c=np.array([0,-.3,0]),len=l,r=.12,broken=j%5==2,p=b,old=.5)); P.append(('bone',v@AX().T,t,dict(pt=np.full(len(v),.5))))
        for j in range(5): b=np.array([(j-2)*.55,-.35,-(hole+.55)*.80]); P.append(('slime',)+wood([b,b+(0,0,-.5-.5*r.random())],[.05,.03,.03,.06,.01],1.,j,8,split=0.)[1:])
        Q=Things().put(P); save(out,f'gullet{i}',Q,None); Q.away()
PEELS=15
def wellm(): N,P=base('we'); return fin(N,32.,N.m2('ADD',N.m2('MULTIPLY',ce(N,N.noise(P,2.2,4)),.35),-1.0))
KIND['well']=wellm
def ends(out):
    """HIS EYE TEARS. 0 to 3 the slit tears open outward into the fibres of the iris, dark within, till THE IRIS IS GONE: a round hole, a few fibres of its gold round it, the white
    left and right of it. 4, 5 what is in it comes up out of its depth, one swelling drop at the lower edge (act1/eye_feast_gush.gdshader pours it). 6 to 11 the upper lid
    alone sinks to half over the round hole. 12 to 14 are for the dead tongue: half, nearly, SHUT: the upper lid smooth over the ball, its folds at the brow, the line low and
    bowed down, the lower lid a narrow rim, and threads of slime hang from the line. Never two lids alike: that is a clam"""
    from scipy.spatial import cKDTree; from scipy import ndimage as ni
    UP=[.60,.62,.62,.62,.62,.62,.58,.50,.41,.31,.20,.10,.10,-.22,-.55]; LOW=-.62
    for i in range(PEELS):
        if have(out,f'peel{i:02d}'): continue
        shut=i==14; L=(UP[i],LOW if not shut else -.57); v0,t0,e0=EY.lids(L); pt0=pointy(v0,t0)[0]; M=EY.facing(0,.2); Q=Things(); sk=meat(); em=eyem(); R3=np.array([1.62,1.0,1.02]); slack=[0,0,0,.05,.1,.15,.3,.45,.6,.7,.8,.9,.9,1.,1.][i]
        def fall(P): P=P.copy(); x=P[...,0]; P[...,1]=P[...,1]-slack*.07*np.abs(x)**1.4*np.clip((P[...,1]+.3)/.8,0,1); return P          # (its outer ends sink a little)
        # the white, whole, and in its middle the hole
        g_=np.linspace(0,2*np.pi,720,endpoint=False); c2=np.stack([np.cos(g_)*3,np.sin(g_)*3,0*g_+4],-1).astype(F); far=lambda a0: np.abs((g_-a0+np.pi)%(2*np.pi)-np.pi); tuft=np.zeros_like(g_); rip=np.zeros_like(g_); r=np.random.default_rng(3)
        for a0,wd,ln in ((.35,.07,.20),(.95,.05,.13),(1.75,.09,.24),(2.35,.05,.15),(2.95,.08,.19),(3.75,.06,.12),(5.55,.07,.16),(6.05,.05,.11)): tuft=np.maximum(tuft,ln*np.clip(1-far(a0)/wd,0,1)**1.3)
        q_=min(1,i/3)
        for a0 in (.15,.55,1.0,2.2,2.65,3.05,3.45,3.95,4.35,5.1,5.6,6.0): rip=np.maximum(rip,(.10+.16*r.random())*np.clip(1-far(a0)/(.05+.05*r.random()),0,1))          # (it rips along its own fibres)
        a_,b_=[.10,.19,.33,.50][min(i,3)],[.56,.56,.55,.53][min(i,3)]; oval=1/np.sqrt((np.cos(g_)/a_)**2+(np.sin(g_)/b_)**2); rh=np.maximum(oval+rip*np.sin(np.pi*min(1,(i+.7)/3.6))+.09*fbm(c2,3)*q_-tuft*q_*(oval/.5),.06); rh=np.minimum(rh,.60)
        nr=90; u=np.linspace(0,1,nr); rr=rh[:,None]+(1.60-rh[:,None])*u[None]**1.5; gg=np.repeat(g_[:,None],nr,1); X_=np.cos(gg)*rr; Y_=np.sin(gg)*rr; el=np.minimum((X_/R3[0])**2+(Y_/R3[1])**2,.998); over=np.maximum(np.sqrt((X_/R3[0])**2+(Y_/R3[1])**2)/.999,1); X_,Y_=X_/over,Y_/over; Z_=R3[2]*np.sqrt(1-el); rest=np.stack([X_,Y_,Z_],-1); P=rest.copy(); near=np.exp(-(rr-rh[:,None])/.09); P[...,2]+=near*(-.12-.08*np.sin(gg*5+1)+.9*tuft[:,None]*q_*np.sin(gg*9))
        k=np.arange(720*nr).reshape(720,nr); k2=np.roll(k,-1,0); q=np.stack([k[:,:-1],k[:,1:],k2[:,1:],k2[:,:-1]],-1).reshape(-1,4); T_=np.vstack([q[:,[0,1,2]],q[:,[0,2,3]]]); 
        if not shut: Q.o.append(rested(add_mesh('white',P.reshape(-1,3)@M.T,T_,em,dict(slit=np.zeros(720*nr))),rest.reshape(-1,3)))
        A,B_=np.meshgrid(np.linspace(0,2*np.pi,120),np.linspace(0,1,50),indexing='ij'); r_=.80*B_; deep=.80*np.sqrt(np.clip(1-B_**2.2,0,1)); In=np.stack([np.cos(A)*r_,np.sin(A)*r_,.84*np.sqrt(np.clip(1-(r_/1.25)**2,0,1))-deep],-1); shut or Q.put([surf(In@M.T,'well')])
        def drop(c,s): a,b=np.meshgrid(np.linspace(0,2*np.pi,60),np.linspace(0,np.pi,40),indexing='ij'); return surf((np.stack([np.cos(a)*np.sin(b)*s[0],np.cos(b)*s[1],np.sin(a)*np.sin(b)*s[2]],-1)+np.array(c))@M.T,'amber')
        if i==4: Q.put([drop((.02,-.44,.80),(.17,.13,.16))])
        if i==5: Q.put([drop((.02,-.37,.86),(.30,.23,.24))])
        if 6<=i<14: l_=[.45,.60,.75,.9,1.0,1.05,1.08,1.08][i-6]; ro_=[.20,.15,.115,.09,.07,.055,.05,.045][i-6]; y0=np.array([.03,-.47,.96]); y1=np.array([.04,-.78,1.16]); Q.put([drop((.02,-.42,.80),(ro_*1.6,ro_*1.0,.16)),('amber',)+wood(np.array([(.02,-.40,.80),y0,(y0+y1)/2+(0,.03,.08),y1,y1+(.02,-.4*l_,.02),y1+(.0,-.8*l_,.03),y1+(.03,-l_,.03)])@M.T,[ro_*1.3,ro_*1.15,ro_,ro_*.8,ro_*.55,ro_*.5,ro_*.9,ro_*.4],1.,3,10,split=0.)[1:]])
        P=fall(v0); sl_=EY.slit(v0[:,0],v0[:,1],L); wall_=(np.abs(v0[:,0])<.95)&((sl_<-.06)|(v0[:,2]<.55)&(sl_<.02))&(not shut); tk=t0[~wall_[t0].any(1)]          # (what the lids have behind the ball)
        Q.o.append(rested(add_mesh('lids',P@M.T,tk,sk,dict(lid=np.ones(len(v0)),edge=np.clip(1-np.abs(sl_-.04)/.13,0,1)*(v0[:,2]>.2)*(v0[:,1]<-.56*(1-(v0[:,0]/1.5)**2)) if shut else e0,pt=pt0+(.16*np.exp(-((v0[:,0]+.30)/.62)**2-((v0[:,1]-.02)/.24)**2)*(v0[:,2]>.4) if shut else 0))),v0+(0,1.2,8.7)))
        if shut:          # (the line; from it hang the threads that hung along the open eye's lower rim; one of honey, out of the corner)
            x=np.linspace(-1.42,1.42,60); f_=P[P[:,2]>0]; K=cKDTree(f_[:,:2]); yl=fall(np.stack([x,-.56*(1-(x/1.5)**2),0*x+1],1))[:,1]; zl=np.array([f_[j,2].max() for j in K.query_ball_point(np.stack([x,yl],1),.07)]); ln_=np.stack([x,yl,ni.gaussian_filter1d(zl,2)+.014],1); Q.put([('dark',)+wood(ln_@M.T,[.010,.022,.028,.028,.022,.010],1.,3,7,split=0.)[1:]]); g=np.linspace(0,1,14)[:,None]
            for j_,l_ in ((6,.34),(12,.62),(19,.44),(26,.86),(33,.52),(39,.74),(46,.40),(52,.56)): Q.put([('slime',)+wood((ln_[j_]+(0,0,.02)+g*np.array([.02*(j_-30)/30,-l_,.16])+np.sin(g*2.2)*np.array([.03*np.sin(j_),0,.12]))@M.T,[.040,.030,.024,.022,.022,.026,.055,.028],1.,j_,8,split=0.)[1:]])
            c_=ln_[57]; Q.put([('amber',)+wood((c_+(0,-.01,.03)+g*np.array([.05,-.80,.12])+np.sin(g*2.6)*np.array([.04,0,.10]))@M.T,[.050,.045,.034,.028,.026,.032,.070,.035],1.,3,9,split=0.)[1:]])
        if i<11: sv,st_=EY.stub(); st_=st_[(sv[st_][:,:,2]<-.45).all(1)]; Q.o.append(rested(add_mesh('stub',sv,st_,sk,dict(lid=np.zeros(len(sv)),edge=np.zeros(len(sv)),pt=np.full(len(sv),.5))),sv+(3,0,0)))
        if not shut: (av,at_),(bv,bt)=EY.hung(lambda p:M@fall(np.asarray(p,float).reshape(1,3))[0],7); Q.put([('raw',av,at_,dict(pt=np.full(len(av),.5)))]+([('slime',bv,bt,dict(pt=np.full(len(bv),.5)))] if i>=11 else []))
        save(out,f'peel{i:02d}',Q,None if shut else M[:,2]*2.6+(0,0,-.35)); Q.away()
W=dict(room=room,lain=lambda out:room(out,True),gullet=gullets,ends=ends)
if __name__=='__main__':
    for g in sys.argv[2:] or W: W[g](sys.argv[1])
    say('ALL DONE')
