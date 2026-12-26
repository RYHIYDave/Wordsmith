# WHAT BELONGS TO HIM, by the same hand: python belongs.py <raw dir> [group ...]: the great wrecks round his stone, what he spits, the broken rim of a bite, the
# the swamp drunk dry with all of him in it, his stomach and its gullet, his eye as it tears and bursts. Kept as raw passes; pack2.py lays them on sheets.
from bake import *; import things as T, geo2, zstandard, json
from things import turn, turned, wood, plank, weed, cloth, wheel, ring, block, chunk, h3
LANDF=os.environ.get('EYE_LAND','/home/user/Wordsmith/godot/assets/eye_feast/belly.bin')
L_=1/LEN; BK=(640/17)/22.627417
def save(out,name,Q,eye=None,low=-99.,box=None,spp=4,extra=(),at=(0,0,0)):
    f=f'{out}/{name}.npz'; t=time.time(); box=box or bounds(list(Q.o)+list(extra),low,at=at); a=shoot(box,eye,at=at,spp=spp); np.savez_compressed(f+'.tmp.npz',eye=np.array(eye if eye is not None else (np.nan,)*3,float),box=np.array(box),low=low,**a); os.replace(f+'.tmp.npz',f); say(name,box,round(time.time()-t,1))
def have(out,n): return os.path.exists(f'{out}/{n}.npz')
def tower():
    """a siege tower fallen over: its foot with two great wheels to the left, its fighting top to the right and higher, its planked side toward us"""
    o=[]; W=1.25; L=8.4; q=.34; X=np.array([np.cos(q),0,np.sin(q)]); Y=np.array([-np.sin(q),-.22,np.cos(q)]); Y/=np.linalg.norm(Y); Z=np.cross(X,Y); Z=Z if Z[1]<0 else -Z; O=np.array([-4.0,0,-.15]); g=lambda x,y,z: O+X*x+Y*y+Z*z
    for y in (-W,W):
        for z in (-W,W): o.append(wood([g(-.25,y,z),g(L*.5,y*.93,z*.93),g(L+(.7 if y>0 else 0)-(.4 if z<0 else 0),y*.86,z*.86)],[.20,.17],sd=int(y*3+z*7+20)))
    for f in range(5):
        x=.2+f*2.0; w=W*(1-.035*f)
        for a,b in (((-w,w),(w,w)),((w,w),(w,-w)),((-w,-w),(w,-w)),((-w,w),(-w,-w))): o.append(wood([g(x,*a),g(x,*b)],[.15],sd=f*5+int(a[0]*3)+40))
    r=np.random.default_rng(4)
    for f in range(4):
        for e in range(7):
            if (f,e) in ((1,3),(2,4),(2,5),(3,0),(3,1),(1,6)): continue
            x=.28+f*2.0; y=-W*.93+(e+.5)*2*W*.93/7; o.append(plank(g(x,y,W+.04),g(x+1.9-(.5*r.random() if r.random()>.6 else 0),y*.97+r.normal()*.03,W*.97+.04),Z,.155,.05,f*9+e))
        for e in range(5): y=-W*.9+(e+.5)*2*W*.9/5; o.append(plank(g(.28+f*2.0,W+.06,y),g(2.1+f*2.0-.3*r.random(),W*.97+.06,y),Y,.21,.05,f*9+e+70))
    o.append(plank(g(3.4,.2,W+.12),g(4.6,-1.6,W+.6),Z,.16,.05,99))
    for z in (-1.75,1.75): o+=wheel(g(.25,-1.35,z),Z,1.05,(2,) if z>0 else ())
    for e in range(4): o.append(wood([g(L-.2,W*.86,-W*.8+e*.62),g(L+.95-.3*(e%2),W*.95,-W*.8+e*.62)],[.13,.10],sd=e+120))
    o.append(cloth(g(L-.3,-.3,W*.98),g(L-2.4,-.1,W*.98),1.6,9)); o+=[weed(g(.6+i*1.0,-W*.95,W*1.02),.5+.3*(i%3),i+31,.07) for i in range(8)]; return o
def boat():
    """the ribs of a boat, her keel in the mud, planks on one side still"""
    o=[wood([(-4.6,0,1.9),(-3.9,0,.35),(-2,0,-.5),(1.5,0,-.6),(3.8,0,0),(4.5,0,1.3)],[.17,.22,.24,.22,.15],sd=2)]
    for i in range(11):
        x=-3.5+i*.68; b=1.55*(1-(abs(x-.1)/4.7)**2.2); h=1.75+.35*np.sin(i*2.1)
        for s in (-1,1):
            k=1. if (i+s)%4 else .55; o.append(wood([(x,0,-.45),(x,s*b*.72,-.25),(x+.05,s*b*1.05,.45),(x+.08,s*b*1.02,h*.55*k+.3),(x+.12,s*b*.93,h*k)],[.12,.12,.10,.07],sd=i*3+s+60))
    for e in range(5):
        for a,c in ((-3.3,-.6),(-.5,1.6),(1.7,3.3)):
            if (e==4 and a<0) or (e==3 and a>1): continue
            z=-.1+e*.33; f=lambda x: -1.55*(1-(abs(x-.1)/4.7)**2.2)*(1.09-.02*e); o.append(wood([(x,f(x)-.06,z) for x in np.linspace(a,c-.1*e,7)],[.155],.32,sd=e*7+int(a*2)+90))
    o+=[weed((-3+i*.9,-1.62*(1-(abs(-3+i*.9-.1)/4.7)**2.2),1.0),.5+.25*(i%3),i+50,.06) for i in range(8)]; return o
def mast_up():
    o=[wood([(-.7,0,-3.4),(-.35,0,0),(.05,0,3.4),(.5,0,6.6)],[.34,.32,.28,.2],sd=6,n=14)]+[wood([(-2.9,-.1,3.6),(-.4,-.12,4.3),(3.2,0,5.1)],[.17,.18,.13],sd=8),cloth((-2.6,-.24,3.72),(.2,-.24,4.42),2.6,4),cloth((.4,-.22,4.5),(2.0,-.16,4.86),1.7,6)]
    for i in range(3): o.append(wood([(.5,.0,6.5),(.62+i*.1,-.05,6.95+.25*i)],[.12,.03],sd=i+11))
    for a,b in (((.45,0,5.3),(-3.6,-1.2,-.3)),((.5,0,6),(3.9,-.6,-.4))): o.append(wood([a,np.array(a)*.5+np.array(b)*.5+(0,0,-.3),b],[.035],sd=3,n=6))
    for z in (1.1,2.9): o.append(('iron',)+wood([(-.22+z*.12,0,z),(-.20+z*.12,0,z+.28)],[.37],sd=int(z),n=16)[1:])
    o+=[weed((-.3,-.30,1.0+.3*i),.6,i+70,.06) for i in range(3)]; return o
def bed_line(): return -168*L_+24*L_
def hulks(out):
    S=[.92,1.05,.92,.86]; low=bed_line()
    for i,(n,P) in enumerate((('tower',tower()),('wagon',turned(T.wagon(),turn((1,0,0),-.30)@turn((0,1,0),-.22),(0,0,.35),1.5)),('boat',turned(boat(),turn((0,0,1),-.12)@turn((0,1,0),.06),(0,0,.1))),('mast',mast_up()))):
        P=turned(P,np.eye(3),(0,0,0),S[i]); Q=Things().put(P)
        for k,lo in ((0,-.12),(1,low-.6)):
            if not have(out,f'hulk{i}{k}'): save(out,f'hulk{i}{k}',Q,None,lo)
        Q.away()
def wrecks(out):
    R=lambda x,y,z: turn((0,0,1),z)@turn((0,1,0),y)@turn((1,0,0),x); 
    for f in range(7):
        for i,k in enumerate(('wagon','ram','mast')):
            n=f'wreck{f*3+i:02d}'
            if have(out,n): continue
            P=getattr(T,k)(); M=[R(.12,-.10,.2),R(0,-.02,-.24),R(0,0,.2)][i] if f==0 else turn((.12,1,.2),(f-1)/6*2*np.pi)@R(.35,0,.3); o=(0,0,([.72,.30,.24][i] if f==0 else 0)+24*L_); Q=Things().put(turned(P,M,o),[p[1] for p in P]); save(out,n,Q,(0,-3.,5.)); Q.away()
def drop(r,l,sd,kind='water'):
    """a drop as it flies: a round head, a thin tail bent behind it"""
    q=np.random.default_rng(sd); b=q.normal()*.10; t=np.linspace(0,1,9); k,v,tr,at=wood(np.stack([b*t*t,0*t,l*t],1),r*np.array([.55,1.,.95,.72,.5,.34,.22,.14,.05]),1.,sd,9,split=0.); return kind,v,tr,dict(pt=np.full(len(v),.5))
def rag(kind,l,w,sd):
    """a torn leaf of something, curled"""
    q=np.random.default_rng(sd); U,V=np.meshgrid(np.linspace(-1,1,15),np.linspace(0,1,15),indexing='ij'); ed=np.sqrt(np.clip(np.sin(np.pi*np.clip(V,.02,.98)),0,1))*(1+.45*fbm(np.stack([V*4+sd,np.sign(U)*3,0*U],-1).astype(F),3)); X=np.stack([U*w*ed,.12*l*np.sin(V*5+sd)+.5*w*U*U,(V-.5)*l],-1); k=np.arange(225).reshape(15,15); T_=[f for i in range(14) for j in range(14) for f in ((k[i,j],k[i+1,j],k[i+1,j+1]),(k[i,j],k[i+1,j+1],k[i,j+1]))]; return kind,X.reshape(-1,3),np.array(T_),dict(pt=np.full(225,.5))
def lily(R,sd):
    """a leaf of the swamp's lilies: its notch, its rim turned up"""
    q=np.random.default_rng(sd); a,r=np.meshgrid(np.linspace(.16,2*np.pi-.16,60),np.linspace(0,1,12),indexing='ij'); e=1+.05*np.sin(a*7+sd); X=np.stack([np.cos(a)*r*R*e,np.sin(a)*r*R*e,.10*R*r**6+.03*R*np.sin(a*5+sd)*r],-1); k=np.arange(720).reshape(60,12); T_=[f for i in range(59) for j in range(11) for f in ((k[i,j],k[i+1,j],k[i+1,j+1]),(k[i,j],k[i+1,j+1],k[i,j+1]))]; return 'leaf',X.reshape(-1,3),np.array(T_),dict(vein=(np.abs(np.sin(a*4.5))<.10).astype(F).ravel(),r=r.ravel().astype(F))
def shield():
    g=np.linspace(0,2*np.pi,26,endpoint=False); v=np.vstack([(0,0,.10),np.stack([np.cos(g)*.25,np.sin(g)*.25,0*g+.06],1),np.stack([np.cos(g)*.5,np.sin(g)*.5,0*g],1)]); t=[(0,1+a,1+(a+1)%26) for a in range(26)]+[f for a in range(26) for f in ((1+a,27+a,27+(a+1)%26),(1+a,27+(a+1)%26,1+(a+1)%26))]; return [('wood',v,np.array(t),{}),ring((0,0,0),(0,0,1),.5,.045,'iron'),('iron',)+wood([(0,0,.04),(0,0,.19)],[.13,.07],1.,3,10,split=0.)[1:]]
def drift(out):
    """what floats in his swamp, that he drinks and the wave throws back: lilies 0 to 3, planks 4 to 6, a chest 7, 8, a soldier's shield 9, 10, reeds 11, 12, a spear 13"""
    KIND['leaf']=mats.leafm
    for i in range(14):
        n=f'drift{i:02d}'
        if have(out,n): continue
        if i<4: P=turned([lily([.50,.38,.46,.34][i],i)],turn((1,.3*(i-1),0),[.06,.10,.55,.8][i])@turn((0,0,1),i*1.9))
        elif i<7: P=turned([plank((-.75+.1*i,0,0),(.55,0,0),(0,0,1),.13,.05,i)]+([plank((-.5,.22,.02),(.62,.20,0),(0,0,1),.12,.05,i+9)] if i==5 else []),turn((0,0,1),[.3,-.5,.9][i-4])@turn((0,1,0),[.0,.25,-.4][i-4]))
        elif i<9: P=[wood([(-.42,0,0),(-.2,0,0),(0,0,0),(.2,0,0),(.42,0,0)],[.24,.31,.33,.31,.24],1.,i,16,split=0.)]+[('iron',)+wood([(x-.035,0,0),(x+.035,0,0)],[.335 if abs(x)<.2 else .31],1.,i,16)[1:] for x in (-.26,.26)]; P=turned(P,turn((0,0,1),.5+i)@turn((0,1,0),.9*(i-7)))
        elif i<11:
            g=np.linspace(0,2*np.pi,26,endpoint=False); v=np.vstack([(0,0,.10),np.stack([np.cos(g)*.25,np.sin(g)*.25,0*g+.06],1),np.stack([np.cos(g)*.5,np.sin(g)*.5,0*g],1)]); t=[(0,1+a,1+(a+1)%26) for a in range(26)]+[f for a in range(26) for f in ((1+a,27+a,27+(a+1)%26),(1+a,27+(a+1)%26,1+(a+1)%26))]; P=turned([('wood',v,np.array(t),{}),ring((0,0,0),(0,0,1),.5,.045,'iron'),('iron',)+wood([(0,0,.04),(0,0,.19)],[.13,.07],1.,3,10,split=0.)[1:]],turn((1,0,0),[.35,1.2][i-9])@turn((0,1,0),.4))
        elif i<13: P=[(('weed',)+wood([(-.9,j*.05-.1,0),(-.2,j*.06-.1+.05*np.sin(j),.05),(.5,j*.09-.18,.08-.02*j),(.95+.1*(j%3),j*.13-.25,.02)],[.035,.03,.022,.006],.6,j+i,6,split=0.)[1:]) for j in range(5)]; P=turned(P,turn((0,0,1),.5*(i-11)-.2))
        else: P=[wood([(-1.1,0,0),(.9,0,.03)],[.035],1.,4,8),('iron',)+wood([(.88,0,.03),(1.0,0,.03),(1.25,0,.03)],[.05,.085,.005],.5,5,8,split=0.)[1:]]
        P=turned(P,np.eye(3),(0,0,24*L_)); Q=Things().put(P); save(out,n,Q); Q.away()
def small(out):
    r=np.random.default_rng(6)
    for i in range(6):
        if have(out,f'bits{i}'): continue
        if i<3: P=[wood([(x,y,.10),(x+np.cos(a)*.7,y+np.sin(a)*.7,.12)],[.11,.08],.6,sd=i*9+e,n=8) for e in range(7) for x,y,a in [(r.uniform(-1.4,1.4),r.uniform(-.9,.9),r.uniform(0,3.1))]]
        else: P=[q for e in range(6) for q in turned([block(r.uniform(.12,.30),i*7+e)],turn((0,0,1),r.uniform(0,3)),(r.uniform(-1.3,1.3),r.uniform(-.8,.8),.12))]
        P=turned(P,np.eye(3),(0,0,24*L_)); Q=Things().put(P); save(out,f'bits{i}',Q); Q.away()
    B=[block(.27,3)]; 
    for i in range(24):
        n=f'fly{i:02d}'
        if have(out,n): continue
        if i<8: P=turned(B,turn((.4,1,.3),i/8*2*np.pi))
        elif i<12: P=[drop(.05+.022*(i%4),.34-.05*(i%3),i)]                                  # water
        elif i<16: P=[rag('weed',.42,.13,i)]+[weed((.05,0,.1),.22,i)]                       # moss and weed, torn
        elif i<20: P=[rag('flesh',.40,.17,i)]                                               # of his own mouth
        else: P=[drop(.07+.02*(i%4),.40-.05*(i%3),i,'slime')]                               # slime, his light in it
        if 8<=i<20 or i>=20: P=turned(P,turn((0,1,0),(i%4)*1.1-.8)@turn((1,0,0),.5*(i%3)))
        P=turned(P,np.eye(3),(0,0,24*L_)); Q=Things().put(P); save(out,n,Q,(0,-2.,1.5) if i>=20 else None); Q.away()
    for i in range(5):
        if have(out,f'piece{i}'): continue
        Q=Things().put(turned([chunk(2.10 if i<3 else 1.92,.62,20+i,.12)],turn((0,1,0),.05*(i%3-1)),(0,0,24*L_))); save(out,f'piece{i}',Q); Q.away()
BITES=[(2.6,1.5,3.5,3.3),(8.5,1.1,3.3,3.4),(14.4,1.5,3.5,3.3),(2.2,9.9,3.5,2.9),(14.8,9.9,3.5,2.9)]
def rims(out):
    U_=(640/17)*L_; s=T.SETT
    for b,(bu,bv,ru,rv) in enumerate(BITES):
        for near in (0,1):
            n=f'rim{b}{near}'
            if have(out,n): continue
            def oo(p): x,y=p[...,0]/U_/ru,-p[...,1]/U_/rv; a=np.arctan2(y,x); f=(a/2/np.pi+.5)*11; return np.hypot(x,y)-1-.13*(np.abs((f-np.floor(f))*2-1)-.5),y,x
            def cell(p): X=p[...,0]+(bu-8.5)*U_; Y=p[...,1]-(bv-5.5)*U_; U=(X+Y)/np.sqrt(2)/s; V=(X-Y)/np.sqrt(2)/s; iu,iv=np.floor(U),np.floor(V); return X,Y,iu,iv,np.minimum(np.minimum(U-iu,1-U+iu),np.minimum(V-iv,1-V+iv)),U,V
            def f(p):
                X,Y,iu,iv,e,U,V=cell(p); o,y,x=oo(p); z=p[...,2]; R=ru*U_*.93; tip=h3(iu,iv,b+3); keep=.055+.12*h3(iu,iv,b+9)
                d=-(o*R-.10*(tip-.5)-.07*fbm(p*2.2,3)-np.clip(-z,0,2)*.10*(1 if near else -.12)-.12*((np.floor(-z/.30+.4*h3(iu,iv,1))%2)-.5)*(z<-.14)); out_=(o-keep*np.where(z>-.16,1,.8))*R; top=(tip-.62)*.16-.08*np.clip(1-e/.09,0,1)**1.4+.03*fbm(p*3,3)-np.clip(.10-o,0,.1)*np.where(tip>.5,1.2,.2)
                q=np.maximum(np.maximum(d,out_),z-top); q=np.maximum(q,-(z+(.075 if near else 1.30))); q=np.maximum(q,-y if near else y); return np.maximum(q,np.maximum(np.abs(X)-8.5*U_,np.maximum(Y-5.5*U_,-5.5*U_-Y)))
            def sh(v): X,Y,iu,iv,e,U,V=cell(v); return np.where(v[:,2]>-.12,np.clip(1-e/.09,0,1),np.clip(1-np.abs((-v[:,2]/.30)%1-.5)*-2-1.86,0,.14)*7).astype(F),np.where(v[:,2]>-.12,h3(iu,iv,4),h3(np.floor(-v[:,2]/.30),np.floor(U*.7+V*.7),2)*.6).astype(F)
            mx,my=ru*U_*1.35,rv*U_*1.35; P=[T.stone(f,(-mx,-my,-1.4),(mx,my,.2),.05,sh)]; Q=Things().put(turned(P,np.eye(3),(0,0,24*L_)),[P[0][1]]); save(out,n,Q); Q.away()
KIND['water']=lambda:simple('wt',29.,3.,1.2); KIND['silt']=lambda:simple('si',19.,.8,1.15,(1,1.6,1)); KIND['pool']=lambda:simple('po',28.,.5,.7,(.35,1.6,1)); KIND['gum']=lambda:simple('gu',4.,2.2,1.); KIND['hide']=lambda:simple('hi',1.,1.6,1.2); KIND['bone']=lambda:simple('bo',7.,2.,.8)
def silt(out):
    """THE SWAMP DRUNK DRY: ribbed wet mud in banks, long mirrors left between them, the pillars under the stone; and all of him, wound round it"""
    if have(out,'bed'): return
    D=-168*L_+24*L_; X,Y=np.meshgrid(np.arange(-19.5,19.6,.085),np.arange(-14,37,.085),indexing='ij'); p=np.stack([X*.13,Y*.30,X*0],-1).astype(F); bank=1.1*fbm(p+3,3)+.34*fbm(p*(3.1,3.4,1),3); rp=.045*np.sin(Y*6.4+4*fbm(p*2.2,2)+X*.4)*(bank>-.05); Zz=D-.15+bank+rp+.05*fbm(p*14,3); k=np.arange(X.size).reshape(X.shape); q=np.stack([k[:-1,:-1],k[1:,:-1],k[1:,1:],k[:-1,1:]],-1).reshape(-1,4); q=np.vstack([q[:,[0,1,2]],q[:,[0,2,3]]]); v=np.stack([X,Y,Zz],-1).reshape(-1,3); pt,up_=pointy(v,q); Q=Things().put([('silt',v,q,dict(pt=pt))]); w=v[[0,-1,X.shape[1]-1,-X.shape[1]]]; pl=np.array([[-20,-15,D-.33],[20,-15,D-.33],[20,34,D-.33],[-20,34,D-.33]],float); Q.put([('pool',pl,np.array([(0,1,2),(0,2,3)]),{})]); o=Q.o[-1]
    for i,(x,z) in enumerate(((-262,150),(-96,176),(92,176),(264,150),(-292,-90),(292,-90))):
        def f(p): a=np.arctan2(p[...,1],p[...,0]); c=np.floor((p[...,2]+9)/.55); j=np.abs(((p[...,2]+9)/.55)%1-.5)*2; return np.hypot(p[...,0],p[...,1])-(.78+.05*(h3(c,i,2)-.5)-.07*np.clip((j-.85)/.15,0,1)+.05*fbm(np.stack([np.cos(a)*2,np.sin(a)*2,p[...,2]*1.5+i],-1).astype(F),3))
        P=T.stone(lambda p: np.maximum(f(p),np.abs(p[...,2]+1.7)-1.7),(-1,-1,-3.5),(1,1,.15),.06,lambda v:(np.zeros(len(v),F),h3(np.floor((v[:,2]+9)/.55),i,2).astype(F))); Q.put(turned([P],np.eye(3),(x*L_,-z*L_,.0)),[P[1]])
    am,sm_=armm(),suck()
    def limb(pts,rad,h=.075):
        A,U=geo2.arm([(x*L_,-z*L_,D+y*L_) for x,z,y in pts],[r_*L_ for r_ in rad],1,h=h); 
        for s,m,ex in ((A,am,dict(belly=A['belly'])),(U,sm_,dict(cup=U['cup']))): pt=pointy(s['v'],s['t'])[0] if m is am else np.full(len(s['v']),.5); ob=add_mesh('l',s['v'],s['t'],m,ex); rested(ob,s['v'],dict(pt=pt)); Q.o.append(ob)
        say('limb',len(A['v']))
    limb([(250,-560,20),(430,-520,64),(620,-320,60),(680,20,56),(540,330,50),(120,452,46),(-340,430,44),(-640,190,40),(-700,-130,40),(-640,-400,42),(-860,-600,40),(-1250,-640,30)],[128,120,112,106,100,96,90,82,74,64,50,34],.10)
    limb([(-150,-470,50),(-420,-700,30),(-640,-640,26),(-800,-760,24),(-960,-700,24),(-1010,-590,20),(-930,-540,18)],[62,58,48,38,26,14,4]); limb([(230,-560,50),(480,-800,30),(720,-760,28),(860,-900,24),(1010,-860,22),(990,-750,18),(900,-740,16)],[60,56,48,38,26,14,4])
    limb([(-140,-400,40),(-330,-400,30),(-440,-290,26),(-400,-170,22),(-470,-90,20),(-540,-130,16),(-510,-190,14)],[46,43,36,28,19,10,3]); limb([(170,-420,40),(330,-380,30),(450,-250,26),(400,-120,22),(450,-20,20),(530,-40,16),(520,-110,14)],[46,43,36,28,19,10,3]); limb([(1300,-240,30),(1020,-110,34),(880,180,34),(720,480,30),(300,660,26),(-260,690,22),(-760,600,18),(-900,500,16),(-800,440,14)],[70,72,70,64,54,42,28,14,4],.085)
    for i,(x,z,s,a) in enumerate(((-560,560,1.4,.3),(780,-330,1.3,-.5),(-1000,120,1.2,.9),(860,640,1.3,-.2))): P=[T.wagon,T.ram,T.mast,boat][i](); Q.put(turned(P,turn((0,0,1),a)@turn((0,1,0),.12),(x*L_,-z*L_,D+.35),s*(.6 if i==3 else 1)),[p[1] for p in P])
    H=Him(); H.pose(Pose(al=35,eye=(0,-3.4,8.4),at=(0,376*L_,0))); save(out,'bed',Q,(0,376*L_-3.4,8.4),-99.,(-1000,-785,1000,445),6,H.all); Q.away()
if __name__=='__main__':
    out=sys.argv[1]; W=dict(drift=drift,hulk=hulks,wreck=wrecks,small=small,rim=rims,bed=silt)
    try:
        import belly; W.update(belly.W)
    except ImportError: pass
    for g in sys.argv[2:] or W: W[g](out)
    say('ALL DONE')
