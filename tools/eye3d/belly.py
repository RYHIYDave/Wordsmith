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
def room(out):
    if have(out,'room'): return
    Q=Things(); x,z=np.meshgrid(np.linspace(-392,392,560),np.linspace(-276,276,430),indexing='ij'); h=ground(x,z); p=np.stack([x*.022,z*.030,x*0],-1).astype(F); e=np.hypot(x/372,z/262); a=np.arctan2(z/262,x/372); w=fbm(p*1.0+4,3); fold=np.abs(np.sin((e*13+1.6*w+.5*np.sin(a*5))*np.pi))**.6; lap=ridge(np.stack([np.cos(a)*e*4.2,np.sin(a)*e*4.2,e*0],-1).astype(F)+w[...,None]*.5,3); H_=h+4.2*(fold-.6)+4.5*(lap-.5)+2.0*fbm(p*5,3); X=np.stack([x*B_,-z*B_,H_*B_],-1); k,v,t,at=surf(X,'raw',True); ee=e.reshape(-1); t=t[(ee[t]<1.045).all(1)]; Q.put([(k,v,t,at)])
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
    save(out,'room',Q,None,(-940,-600,940,560)); Q.away()
AX=lambda: turn((1,0,0),.30)        # the gullet's mouth looks at us and down a little
def gullets(out):
    for i in range(5):
        if have(out,f'gullet{i}'): continue
        o=i/4; hole=(9+51*o)*L_; a,rh=np.meshgrid(np.linspace(0,2*np.pi,150),np.linspace(0,1,64),indexing='ij'); R=hole*np.clip(rh/.22,0,1)**.7+(82*L_)*np.clip((rh-.22)/.78,0,1); q=np.clip((rh-.22)/.78,0,1); dep=np.where(rh<.22,1.6*(1-rh/.22)**.7,0); lp=.30*np.abs(np.sin(q*np.pi*3.2+.35*np.sin(a*5)))**.7*(1-q*.5); pk=.16*np.cos(a*13+2*np.sin(a*3))*(1-q)*np.clip(rh/.22,0,1); p=np.stack([np.cos(a)*1.6,np.sin(a)*1.6,q*2],-1).astype(F); y=dep-lp-pk*.7-.25*fbm(p*1.4+i*0,3)+.5*q**2; X=np.stack([np.cos(a)*R,y,np.sin(a)*R*.86],-1)@AX().T; P=[surf(X,'raw')]; r=np.random.default_rng(4)
        for j in range(11): g=(j+.4*r.random())/11*2*np.pi; l=(24+20*r.random())*L_*1.25; d=np.array([-np.cos(g),-.28,-np.sin(g)]); b=np.array([np.cos(g)*(hole+.34),-.18,np.sin(g)*(hole+.34)*.86]); v,t,k=geo.tooth(dict(seed=j+3,d=d/np.linalg.norm(d),c=np.array([0,-.3,0]),len=l,r=.12,broken=j%5==2,p=b,old=.5)); P.append(('bone',v@AX().T,t,dict(pt=np.full(len(v),.5))))
        for j in range(5): b=np.array([(j-2)*.55,-.35,-(hole+.55)*.80]); P.append(('slime',)+wood([b,b+(0,0,-.5-.5*r.random())],[.05,.03,.03,.06,.01],1.,j,8,split=0.)[1:])
        Q=Things().put(P); save(out,f'gullet{i}',Q,None); Q.away()
PEELS=12
def ends(out):
    """HIS EYE TEARS: one wound. 0 to 2 the slit gapes and tears on down through the white; 3 to 6 what is in it runs out (act1/eye_feast_gush.gdshader pours it); from 5 on
    it is a bag with nothing in it: it falls to a third of its height, its lids slack and open on black, a rag of the white hanging out over what it lies on; 11 what is left"""
    LM={}
    for i in range(PEELS):
        if have(out,f'peel{i:02d}'): continue
        gape=[.12,.17,.22,.34,.48,.58,.60,.54,.42,.30,.22,.18][i]; down=[.10,.45,1.,1.,1.,1.,1.,1.,1.,1.,1.,1.][i]; sag=[0,0,.04,.10,.20,.34,.50,.66,.80,.92,1.,1.][i]; bag=[0,0,0,0,.06,.20,.42,.64,.82,.94,1.,1.][i]; L=[1.22,1.25,1.25,1.22,1.20,1.16,1.12,1.08,1.04,1.02,1.0,1.0][i]
        if L not in LM: v0,t0,e0=EY.lids(L); LM[L]=(v0,t0,e0,pointy(v0,t0)[0])
        v0,t0,e0,pt0=LM[L]; M=EY.facing(0,.2); Q=Things(); sk=meat(); em=eyem(); R3=np.array([1.62,1.0,1.02]); r=np.random.default_rng(6)
        def fall(P):          # (nothing holds it up: it lies down on itself, sways in the middle, creases, and hangs over what it lies on at one side)
            P=P.copy(); x,y,z=P[...,0].copy(),P[...,1].copy(),P[...,2].copy(); w=fbm(np.stack([x*1.5,z*1.5,0*x+2],-1).astype(F),3); cr=ridge(np.stack([x*1.9+.8*w,z*.9,0*x],-1).astype(F),2); up=np.clip(y+.3,0,1.6)
            low=np.clip(-y/.5,0,1)*np.clip((z-.1)/.5,0,1); P[...,1]=y*(1-.74*bag)-.62*bag-bag*np.clip(up,0,1)*(.42*np.exp(-((x-.35)/.62)**2)-.26*w)+.20*bag*(cr-.45)*np.clip(up,.3,1)-bag*.42*np.clip(x-.80,0,2)**1.2-.16*bag*np.clip(-x-.9,0,2)**1.2-.42*bag*low*(1-.25*np.abs(x)); P[...,2]=z*(1+.10*bag)+bag*.34*np.clip(-y,0,1.2)*np.clip(z+.4,0,1.5); P[...,0]=x*(1+.10*bag)+.10*bag*w; return P
        def sack(P):          # (the ball without what held it round)
            P=P.copy(); x,y,z=P[...,0],P[...,1],P[...,2]; w=fbm((np.stack([x*1.7,y*2.6,0*x],-1)).astype(F),3); P[...,2]=z*(1-.62*sag)+.30*sag*w*2; P[...,1]=y*(1-.34*sag)-.42*sag*(1-.3*x*x)+.10*sag*w; P[...,0]=x*(1+.05*sag); return P
        for sd in (-1,1) if bag<.6 else ():          # (its skin, two halves of one: the wound runs down between them, crooked)
            U,V=np.meshgrid(np.linspace(0,1,90)**1.4,np.linspace(-.995,.995,150),indexing='ij'); ang=U*np.pi*.62; S0=np.stack([sd*np.sin(ang)*np.sqrt(1-V**2),V,np.cos(ang)*np.sqrt(1-V**2)],-1); rest=S0*R3; y=rest[...,1]; top=np.clip((.62-y)/.16,0,1); low=np.clip((y+.10+ .95*down)/.22,0,1); wide=gape*np.sqrt(np.clip(top,0,1))*np.clip(low,0,1)**.7*(1+.32*np.sin(y*7.+1.)*down)*(1+.35*down*np.exp(-((y+.45)/.35)**2)); crook=.10*down*np.sin(y*5.2+.6)
            P=rest.copy(); f=np.exp(-np.abs(rest[...,0])/.62); P[...,0]+=sd*wide*f+crook*f; P[...,2]+=.10*wide*np.exp(-np.abs(rest[...,0])/.12); P[...,2]=np.where(np.abs(P[...,0])<1.6,P[...,2],P[...,2]); k=np.arange(90*150).reshape(90,150); T_=np.array([q for a in range(89) for b_ in range(149) for q in ((k[a,b_],k[a+1,b_+1],k[a+1,b_]),(k[a,b_],k[a,b_+1],k[a+1,b_+1]))]); P=fall(sack(P)); Q.o.append(rested(add_mesh('half',P.reshape(-1,3)@M.T,T_,em,dict(slit=np.full(90*150,.10*(1-down)))),rest.reshape(-1,3)))
            lip=np.array([P[1,j]+(0,0,.012) for j in range(6,146,3) if wide[0,j]>.05]); 
            if len(lip)>4: Q.put([('raw',)+wood(lip@M.T,[.03,.05,.055,.05,.03],1.,3,7,split=0.)[1:]])
        A,B_=np.meshgrid(np.linspace(0,2*np.pi,90),np.linspace(0,np.pi*.60,50),indexing='ij'); S1=np.stack([np.sin(B_)*np.cos(A),np.sin(B_)*np.sin(A),np.cos(B_)],-1); lum=fbm((S1*2.2+3).astype(F),4); In=fall(sack(S1*R3*((.70+.10*lum)*(1 if bag<.6 else 1.12))[...,None])); Q.put([surf(In@M.T,'dark')])
        if bag>.3: gx,gy=np.meshgrid(np.linspace(-1.75,1.75,80),np.linspace(-1.,1.,60),indexing='ij'); gz=.86*np.sqrt(np.clip(1-(gx/2.05)**2-(gy/1.15)**2,0,1)); Q.put([surf(fall(np.stack([gx,gy,gz],-1)*(1,.86,1))@M.T,'dark')])          # (within it there is nothing: black)
        if bag>.3:             # (a rag of the white, out over the lower lid and down)
            # (half of what looked at one: the gold of it with a piece of the slit, torn through)
            t_,x_=np.meshgrid(np.linspace(0,1,130),np.linspace(-1,1,90),indexing='ij'); y0=-.62*bag-.05; ln=.45+1.35*bag; wd=.86-.10*t_+.05*np.sin(t_*7+1); X0=-.42+x_*wd-.22*t_+.08*np.sin(t_*5); yy=y0+.10*np.sin(np.clip(t_*5,0,1)*np.pi)-ln*np.clip(t_-.18,0,1)-.06*np.abs(x_)-.10*np.cos(x_*2.2)*t_; zz=.62+.88*np.clip(t_/.24,0,1)**.8+.085*np.sin(x_*4.5+t_*3)+.04*np.sin(x_*10+t_*7)-.18*np.clip(t_-.4,0,1); R_=np.stack([X0,yy,zz],-1); rx=.27+x_*.66; ry=.82-1.55*t_; rest=np.stack([rx,ry,np.sqrt(np.clip(1.04-(rx/1.62)**2-ry**2,.01,2))],-1).reshape(-1,3)
            kk=np.arange(130*90).reshape(130,90); aa,bb=kk[:-1,:-1].ravel(),kk[1:,:-1].ravel(); tt=np.concatenate([np.stack([aa,bb,bb+1],-1),np.stack([aa,bb+1,aa+1],-1)]); tear=fbm(np.stack([x_*2.6,t_*2.6,0*x_+4],-1).astype(F),3); lo=t_<.90+.42*tear-.10*np.abs(x_); si=(x_>-.80+.42*fbm(np.stack([t_*4,0*t_,0*t_+9],-1).astype(F),3))&(x_<.86+.40*fbm(np.stack([t_*4,0*t_,0*t_+3],-1).astype(F),3)); keep=(lo&si).reshape(-1)[tt].all(1); Q.o.append(rested(add_mesh('rag',R_.reshape(-1,3)@M.T,tt[keep],em,dict(slit=np.full(130*90,.15))),rest))
            Q.put([('raw',)+wood(np.array([[X0[a_,c_],yy[a_,c_],zz[a_,c_]+.01] for a_ in range(20,112,6)])@M.T,[.02,.035,.03,.02],1.,c_,6,split=0.)[1:] for c_ in (12,80)])
        if bag>.5:             # (its lashes, that hung round it, sunk over the dark)
            h_=.64*L/.92; w_=1.385; c_=(w_*w_-h_*h_)/(2*h_); la=[]
            for q_,x0 in enumerate((-1.1,-.86,-.66,-.30,.02,.38,.60,.95,1.18)): yt=.92*(np.sqrt((c_+h_)**2-x0*x0)-c_)+.05; zt=1.18*np.sqrt(max(.02,1-(x0/2.05)**2-(yt/1.12)**2)); b0=fall(np.array([[x0,yt,zt+.10]]))[0]; l_=.20+.26*((q_*7)%5)/5; g_=np.linspace(0,1,8)[:,None]; la.append(('raw',)+wood((b0+g_*np.array([.26*np.sin(q_*2.+.5),-l_,.22])+np.sin(g_*np.pi)*np.array([.10*np.cos(q_*3.),.05,.12]))@M.T,[.040,.032,.020,.008],1.,q_,7,split=0.)[1:])
            Q.put(la)
        s=rested(add_mesh('lids',fall(v0*(1,1-.05*sag,1-.10*sag))@M.T,t0,sk,dict(lid=np.ones(len(v0)),edge=e0,pt=pt0)),v0+(0,1.2,8.7)); Q.o.append(s); sv,st_=EY.stub(); sv=sv-np.array([0,0,.0])+np.clip(-sv[:,2:3]/1.75,0,1)*0+(np.array([.25,-1.05,-.3])*bag)*(1-np.clip(-sv[:,2:3]/1.75,0,1)); q=rested(add_mesh('stub',sv,st_,sk,dict(lid=np.zeros(len(sv)),edge=np.zeros(len(sv)),pt=np.full(len(sv),.5))),sv+(3,0,0)); Q.o.append(q); (av,at_),(bv,bt)=EY.hung(lambda p:M@fall(np.asarray(p,float).reshape(1,3))[0],7); Q.put([('raw',av,at_,dict(pt=np.full(len(av),.5)))]) if bag<.5 else None; save(out,f'peel{i:02d}',Q,(M[:,2]*2.6+(0,0,-.35))*np.array([1,1,1.]) if i<8 else None); Q.away()
W=dict(room=room,gullet=gullets,ends=ends)
if __name__=='__main__':
    for g in sys.argv[2:] or W: W[g](sys.argv[1])
    say('ALL DONE')
