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
KIND.update(raw=rawm,gum=lambda:simple('gu',4.,2.2,1.),hide=lambda:simple('hi',1.,1.6,1.2),bone=lambda:simple('bo',7.,2.,.8),white=lambda:simple('wh',12.,2.,.8),gold=lambda:simple('go',13.,2.,.7),mail=lambda:simple('ma',22.,9.,1.1))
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
    for q,(kd,rr) in enumerate((('gum',.52),('raw',.50),('hide',.55),('hide',.6))):
        a1=np.linspace(-.14,np.pi+.14,70); C=np.array([G(x_,1.02) for x_ in a1])*(1+.012*q,1+.02*q,1)-(0,0,.12+q*.62); C[:,2]+=.18*np.sin(a1*13+q*2)+.12*np.sin(a1*31+q); Q.put([roll(C,[rr],kd,q+3,18,.34)])
    save(out,'room',Q,None,(-860,-524,860,476)); Q.away()
AX=lambda: turn((1,0,0),.30)        # the gullet's mouth looks at us and down a little
def gullets(out):
    for i in range(5):
        if have(out,f'gullet{i}'): continue
        o=i/4; hole=(9+51*o)*L_; a,rh=np.meshgrid(np.linspace(0,2*np.pi,150),np.linspace(0,1,64),indexing='ij'); R=hole*np.clip(rh/.22,0,1)**.7+(82*L_)*np.clip((rh-.22)/.78,0,1); q=np.clip((rh-.22)/.78,0,1); dep=np.where(rh<.22,1.6*(1-rh/.22)**.7,0); lp=.30*np.abs(np.sin(q*np.pi*3.2+.35*np.sin(a*5)))**.7*(1-q*.5); pk=.16*np.cos(a*13+2*np.sin(a*3))*(1-q)*np.clip(rh/.22,0,1); p=np.stack([np.cos(a)*1.6,np.sin(a)*1.6,q*2],-1).astype(F); y=dep-lp-pk*.7-.25*fbm(p*1.4+i*0,3)+.5*q**2; X=np.stack([np.cos(a)*R,y,np.sin(a)*R*.86],-1)@AX().T; P=[surf(X,'raw')]; r=np.random.default_rng(4)
        for j in range(11): g=(j+.4*r.random())/11*2*np.pi; l=(24+20*r.random())*L_*1.25; d=np.array([-np.cos(g),-.28,-np.sin(g)]); b=np.array([np.cos(g)*(hole+.34),-.18,np.sin(g)*(hole+.34)*.86]); v,t,k=geo.tooth(dict(seed=j+3,d=d/np.linalg.norm(d),c=np.array([0,-.3,0]),len=l,r=.12,broken=j%5==2,p=b,old=.5)); P.append(('bone',v@AX().T,t,dict(pt=np.full(len(v),.5))))
        for j in range(5): b=np.array([(j-2)*.55,-.35,-(hole+.55)*.80]); P.append(('slime',)+wood([b,b+(0,0,-.5-.5*r.random())],[.05,.03,.03,.06,.01],1.,j,8,split=0.)[1:])
        Q=Things().put(P); save(out,f'gullet{i}',Q,None); Q.away()
def ends(out):
    LM=None
    for i in range(9):
        if have(out,f'peel{i}'): continue
        if LM is None: v0,t0,e0=EY.lids(1.15); LM=(v0,t0,e0,pointy(v0,t0)[0])
        v0,t0,e0,pt0=LM; o=[.10,.22,.34,.5,.72,.95,1.2,1.45,1.7][i]; M=EY.facing(0,.2); u,w=np.meshgrid(np.linspace(-np.pi,np.pi,140),np.linspace(-1.5,1.5,90),indexing='ij'); ph=np.sign(u)*(np.abs(u)*(1-.30*min(o,1))+o*.62*np.exp(-(w/1.1)**2)*(1-np.abs(u)/np.pi)); jag=.12*o*fbm(np.stack([w*2.4,np.sign(u)*3,u*0],-1).astype(F),3); cu=1+.42*np.clip(o-.3,0,2)*np.exp(-np.abs(u)/.5)*np.exp(-(w/1.2)**2); X=np.stack([np.sin(ph+jag)*np.cos(w)*1.62*cu,np.sin(w)*1.0*cu,np.cos(ph+jag)*np.cos(w)*1.02*cu],-1); sw=1+.10*i/8; Q=Things().put([surf(X[70:]@M.T*sw,'white'),surf(X[:70]@M.T*sw,'white')]); sk=meat(); s=rested(add_mesh('lids',(v0*sw)@M.T,t0,sk,dict(lid=np.ones(len(v0)),edge=e0,pt=pt0)),v0+(0,1.2,8.7)); Q.o.append(s); g=block(.86*(.6+.4*min(1,o)),5); Q.put([('gold',(g[1]*(1.1,.72,.75))@np.eye(3)@M.T,g[2],dict(pt=np.full(len(g[1]),.5)))])
        sv,st_=EY.stub(); q=rested(add_mesh('stub',sv,st_,sk,dict(lid=np.zeros(len(sv)),edge=np.zeros(len(sv)),pt=np.full(len(sv),.5))),sv+(3,0,0)); Q.o.append(q); (av,at_),(bv,bt)=EY.hung(lambda p:M@p,7); Q.put([('raw',av,at_,dict(pt=np.full(len(av),.5))),('slime',bv,bt,{})]); save(out,f'peel{i}',Q,M[:,2]*2.3+(0,0,-.35)); Q.away()
    for i in range(11):
        if have(out,f'jelly{i:02d}'): continue
        k=(i+.6)/11; r=np.random.default_rng(12); P=[]
        for j in range(46):
            a=j/46*2*np.pi+r.normal()*.12; vo,vz=r.uniform(3.,8.5),r.uniform(3.4,9.5); kd=('slime','slime','white','gold','raw')[int(r.integers(5))]; f=lambda t: np.array([np.cos(a)*vo*t,np.sin(a)*vo*t*.8,.9+vz*t-10.5*t*t]); C=np.array([f(max(0,k-e*.028)) for e in range(8)]); C=C[C[:,2]>-.2]; l=r.uniform(.10,.40)*(1.2-.7*k)
            if len(C)>1 and np.linalg.norm(C[0]-C[-1])>.02: P.append((kd,)+wood(C,[l,l*.9,l*.5,.02],.45,j,9,split=0.)[1:])
            for d in range(2): c=f(k*r.uniform(.8,1.15))+r.normal(size=3)*.3*k; b=block(r.uniform(.05,.17),int(r.integers(99))); P.append((kd,b[1]*(1,1,1.4)+c,b[2],{})) if c[2]>-.2 else None
        P=[(q[0],q[1],q[2],dict(pt=np.full(len(q[1]),.5))) for q in P]; Q=Things().put(P); save(out,f'jelly{i:02d}',Q,(0,-2.5,2.),None,-.2); Q.away()
W=dict(room=room,gullet=gullets,ends=ends)
if __name__=='__main__':
    for g in sys.argv[2:] or W: W[g](sys.argv[1])
    say('ALL DONE')
