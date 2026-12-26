# THE CANTOR'S THROWN SAND AND HIS SINGERS' STONES, painted (tools/bake_cantor_sand.py lays them on one sheet for the game). Sand is SHEETS: each leaves the ground on an arc of its own, its tip
# frays into grains, it tears along its flight and falls back in streaks; a few heavy clods go with it. No puffs. Numbers in dots (45.25 to a tile along the picture, half of that into it).
import numpy as np
from PIL import Image
SAND=[(74,44,60),(110,68,80),(142,92,88),(178,124,100),(212,158,116),(238,196,146),(254,230,186)]
T=45.25
def rng(s): return np.random.RandomState(s)
def smooth(x): x=np.clip(x,0,1); return x*x*(3-2*x)
def noise1(x,seed,per=None):
    r=rng(seed).rand(4096); i=np.floor(x).astype(int); f=x-i; f=f*f*(3-2*f)
    a=i%(per or 4096); b=(i+1)%(per or 4096)
    return r[a]*(1-f)+r[b]*f
def noise2(x,y,seed):
    r=rng(seed).rand(256,256); i=np.floor(x).astype(int); j=np.floor(y).astype(int); f=x-i; g=y-j; f=f*f*(3-2*f); g=g*g*(3-2*g)
    q=lambda a,b: r[a%256,b%256]
    return (q(i,j)*(1-f)+q(i+1,j)*f)*(1-g)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*g
class Pic:
    def __init__(s,w,h,ax,ay): s.w,s.h,s.ax,s.ay=w,h,ax,ay; s.tone=np.full((h,w),-1,int); s.z=np.full((h,w),-1e9)
    def put(s,x,y,z,tone):
        xi=np.floor(x+s.ax).astype(int); yi=np.floor(y+s.ay).astype(int); ok=(xi>=0)&(yi>=0)&(xi<s.w)&(yi<s.h)
        xi,yi,z,tone=xi[ok],yi[ok],z[ok],tone[ok]
        o=np.argsort(z,kind='stable'); xi,yi,z,tone=xi[o],yi[o],z[o],tone[o]
        better=z>s.z[yi,xi]; s.tone[yi[better],xi[better]]=tone[better]; s.z[yi[better],xi[better]]=z[better]
    def tidy(s,least=3):
        # (no lone dots of the sheets: a scrap smaller than `least` goes)
        seen=np.zeros((s.h,s.w),bool); on=s.tone>=0
        for y0,x0 in zip(*np.nonzero(on)):
            if seen[y0,x0]: continue
            q=[(y0,x0)]; seen[y0,x0]=True; i=0
            while i<len(q):
                y,x=q[i]; i+=1
                for a,b in ((y-1,x),(y+1,x),(y,x-1),(y,x+1)):
                    if 0<=a<s.h and 0<=b<s.w and on[a,b] and not seen[a,b]: seen[a,b]=True; q.append((a,b))
            if len(q)<least:
                for y,x in q: s.tone[y,x]=-1
        # (and a dot of a tone all of whose neighbours are of another takes theirs)
        t=s.tone.copy()
        for y in range(1,s.h-1):
            for x in range(1,s.w-1):
                if t[y,x]<0: continue
                q=[t[y-1,x],t[y+1,x],t[y,x-1],t[y,x+1]]
                if t[y,x] not in q:
                    v=[a for a in q if a>=0]
                    if len(v)>=3: s.tone[y,x]=sorted(v)[len(v)//2]
    def rgba(s):
        o=np.zeros((s.h,s.w,4),np.uint8)
        for i,c in enumerate(SAND): o[s.tone==i]=(*c,255)
        return o
def sheet(P,t,phi,wide,r0,vr,vz,g,seed,half=None,tear=1.0,life=0.7,low=1.6):
    """One sheet: thrown from the ground at `r0` tiles out, the way `phi` (0: right in the picture, a quarter: toward us), `wide` radians to either side; its tip goes `vr` tiles
    and `vz` dots a second; `half`: +1 only what is before the middle, -1 only what is behind it."""
    nu=300; nv=int(80+wide*(r0+vr*t)*T*4)
    u,v=np.meshgrid(np.linspace(0,1,nu),np.linspace(-1,1,nv))
    # (its tip is no line: tongues, one longer, one shorter)
    tongue=np.clip(0.52+0.42*noise1((v+3)*1.7+seed*7.3,seed+1)+0.34*(noise1((v+3)*5.0,seed+2)-0.5)+0.26*(noise1((v+3)*13.0,seed+12)-0.5),0.2,1.1)
    uu=u*tongue
    a=phi+v*wide*(1-0.22*u**2)+0.12*(noise1(u*1.6+seed,seed+3)-0.5)
    # (its tip left first and fastest; the foot of it is hardly off the ground)
    vzu=vz*(0.06+0.94*uu**0.75)
    r=r0+vr*(0.10+0.90*uu**1.25)*t
    z=vzu*t-0.5*g*t*t*(0.35+0.65*uu)
    on=z>-0.5
    # it tears: first at its tip, then in streaks all the way down, along its own flight
    k=t/life
    st=noise1((a-phi+5)*r0*T/2.6+seed*3.1,seed+5)
    st2=noise1((a-phi+5)*r0*T/1.1+seed*1.7,seed+9)
    bl=noise2((a-phi+5)*r0*T/4.0+seed*5,uu*7.0+seed,seed+6)
    gone=np.clip(1.15*k**2.2+0.42*k*uu*uu-0.10,0,1.3)*tear
    on&=(0.50*st+0.22*st2+0.28*bl)>gone*0.80
    on&=(1-np.abs(v))>0.10*noise1(uu*9+seed,seed+8)
    # (its tip frays into grains; and as it comes down the strips break into short strokes)
    fine=noise2((a-phi+5)*(r0+vr*t*0.6)*T/2.2+seed*3,u*vz*t*0.5/7.0+seed*2-t*3,seed+14)
    on&=fine>0.78*np.clip((u-0.80)/0.20,0,1)**1.3
    cut=noise2((a-phi+5)*r0*T/1.6+seed*9,uu*5.0+t*9.0,seed+15)
    on&=cut>1.05*np.clip((k-0.52)/0.42,0,1)
    x=np.cos(a)*r*T; y=np.sin(a)*r*T*0.5-z*0.9; dep=np.sin(a)*r*T*0.5
    if half: on&=(np.sin(a)*half>=0)
    # its light: from up on the left. Before the middle one sees its outside, behind it the inside of it
    out=np.cos(a)*-0.80+np.sin(a)*-0.42
    outside=np.sin(a)>0
    lit=np.where(outside,out,-out*0.9)
    tone=3.5+1.35*lit+1.25*uu+(st>0.62)*0.8-(st<0.27)*0.8-1.0*np.clip(1-uu*3.2,0,1)
    tone=np.where((u>0.88)&(tone>2.0),tone+1.0,tone)
    P.put(x[on],y[on],dep[on]+z[on]*0.01,np.clip(np.floor(np.maximum(tone[on],low)),0,6).astype(int))
def grains(P,t,n,r0,vr,vz,g,seed,half=None,size=2):
    q=rng(seed)
    for i in range(n):
        a=q.rand()*2*np.pi; s=q.rand()**0.5; v1=vr*(0.5+0.9*s); v2=vz*(0.5+0.75*q.rand()); z=v2*t-0.5*g*t*t; big=q.rand()<0.35
        if z<0 or (half and np.sin(a)*half<0): continue
        r=r0+v1*t; x=np.cos(a)*r*T; y=np.sin(a)*r*T*0.5-z*0.9; w=size if big else 1
        # (as they fall they are short strokes)
        fall=max(0,-(v2-g*t))/90.0; h=int(w+min(4,fall*2.0))
        for dx in range(w):
            for dy in range(h): P.put(np.array([x+dx]),np.array([y-dy]),np.array([1e3]),np.array([6 if big else 5]))
def clods(P,t,n,r0,vr,vz,g,seed,half=None):
    q=rng(seed)
    for i in range(n):
        a=(i+q.rand())/n*2*np.pi; v1=vr*(0.6+0.7*q.rand()); v2=vz*(0.6+0.6*q.rand()); z=v2*t-0.5*g*t*t; R=1.6+2.2*q.rand(); sp=q.rand()*6+t*9*(1 if q.rand()<0.5 else -1)
        if z<0 or (half and np.sin(a)*half<0): continue
        r=r0+v1*t; x0=np.cos(a)*r*T; y0=np.sin(a)*r*T*0.5-z*0.9
        pts=[(R*(0.75+0.5*q.rand())*np.cos(k*np.pi*2/6+sp),R*0.85*(0.75+0.5*q.rand())*np.sin(k*np.pi*2/6+sp)) for k in range(6)]
        for yy in range(-5,6):
            for xx in range(-5,6):
                inside=True
                for k in range(6):
                    (ax,ay),(bx,by)=pts[k],pts[(k+1)%6]
                    if (bx-ax)*(yy-ay)-(by-ay)*(xx-ax)<-0.4: inside=False
                if inside: P.put(np.array([x0+xx]),np.array([y0+yy]),np.array([2e3]),np.array([5 if (xx+yy)<-1 else (3 if (xx+yy)<2 else 1)]))
def crown(t,seed=1,half=None,k=1.0,w=380,h=230,ax=190,ay=160,n=9):
    P=Pic(w,h,ax,ay); q=rng(seed)
    for i in range(n):
        phi=(i+0.6*(q.rand()-0.5))/n*2*np.pi
        big=q.rand(); front=np.sin(phi)>0.2
        vz=(430+190*big)*k*(0.56 if front else 1.0); vr=(2.5+1.7*q.rand())*k
        sheet(P,t,phi,0.33+0.14*q.rand(),0.62*k,vr,vz,1500,seed*100+i,half,tear=0.9+0.3*q.rand())
    P.tidy(5)
    clods(P,t,9,0.6*k,3.4*k,380*k,1500,seed+70,half)
    grains(P,t,60,0.6*k,3.8*k,520*k,1500,seed+50,half)
    return P
def fan(t,phi,seed=1,k=1.0,w=220,h=170,ax=110,ay=125,n=3,span=0.75):
    """Thrown one way: three sheets side by side."""
    P=Pic(w,h,ax,ay); q=rng(seed)
    for i in range(n):
        p=phi+((i+0.5)/n-0.5)*2*span*(0.8+0.3*q.rand())
        vz=(330+200*q.rand())*k; vr=(2.8+1.9*q.rand())*k
        sheet(P,t,p,0.36+0.16*q.rand(),0.26*k,vr,vz,1500,seed*100+i,None,tear=0.9+0.3*q.rand(),life=0.6)
    P.tidy(5)
    clods(P,t,3,0.2*k,2.4*k,300*k,1500,seed+70)
    return P

# ---- THE STONES HIS SINGERS STAND ON: broken out of the canyon's wall, its layers still in them, a flat top to stand on; as high as a man's breast, so that one can stand behind it ----
ROCK=[(44,24,62),(74,34,74),(112,46,74),(144,62,72),(178,94,74),(200,132,98),(226,172,128),(246,206,160)]
def rock(seed,wide=0.86,high=34,W=110,H=96,ax=55,ay=72):
    """`wide`: half as broad as it is, tiles."""
    q=rng(seed); n=8; an=np.sort((np.arange(n)+0.75*(q.rand(n)-0.5))/n*2*np.pi); rr=wide*(0.84+0.3*q.rand(n))
    top=[(np.cos(a)*r*T*0.90,np.sin(a)*r*T*0.5*0.90) for a,r in zip(an,rr)]; low=[(np.cos(a)*r*T*1.06+2,np.sin(a)*r*T*0.5*1.06) for a,r in zip(an,rr)]
    lift=[high+5*(q.rand()-0.5) for _ in range(n)]
    out=np.full((H,W),-1,int); dep=np.full((H,W),-1e9)
    def put(x,y,d,tn):
        xi,yi=np.floor(x+ax).astype(int),np.floor(y+ay).astype(int); ok=(xi>=0)&(yi>=0)&(xi<W)&(yi<H); xi,yi,d,tn=xi[ok],yi[ok],d[ok],tn[ok]
        o=np.argsort(d,kind='stable'); xi,yi,d,tn=xi[o],yi[o],d[o],tn[o]; b=d>dep[yi,xi]; out[yi[b],xi[b]]=tn[b]; dep[yi[b],xi[b]]=d[b]
    for i in range(n):
        j=(i+1)%n; m=((an[i]+(an[j]+(2*np.pi if j==0 else 0)))/2)
        s,z=np.meshgrid(np.linspace(0,1,130),np.linspace(0,1,130)); hh=lift[i]*(1-s)+lift[j]*s
        bx=low[i][0]*(1-s)+low[j][0]*s; by=low[i][1]*(1-s)+low[j][1]*s; tx=top[i][0]*(1-s)+top[j][0]*s; ty=top[i][1]*(1-s)+top[j][1]*s
        Z=z*hh
        # (its layers: some stand out, some are eaten back; they run on from face to face)
        u=(m+(s-0.5)*0.8)*3+seed; band=Z/6.2+0.55*noise1(u*0.9,seed+3)+seed*0.37; lay=np.floor(band); f=band-lay; h=rng(seed+4).rand(64)[lay.astype(int)%64]
        inn=(h-0.5)*3.4+0.8*(noise1(u*3.1+lay*5.3,seed+5)-0.5)
        x=bx*(1-z)+tx*z+np.cos(m)*inn; y=by*(1-z)+ty*z+np.sin(m)*inn*0.5
        side=-np.cos(m)*0.85-np.sin(m)*0.25
        tone=2.7+1.7*side+(h-0.5)*1.5-(f<0.16)*1.1+(f>0.86)*0.9*(side>-0.3)+0.5*z
        # (cracks go down through the layers; a corner knocked off)
        c=np.abs(s-0.5-0.16*(noise1(Z/9.0+i*3,seed+6)-0.5)-(q.rand()-0.5)*0.5)<0.018
        tone=np.where(c&(noise1(np.full_like(s,i)+Z/14.0,seed+7)>0.35),tone-1.5,tone)
        chip=(1-z)*hh<7*np.clip(noise1(u*2.3,seed+8)-0.52,0,1)*4
        put(np.where(chip,x*0.94,x),y-Z,(by*(1-z)+ty*z)+Z*0.01,np.clip(np.floor(np.where(chip,tone+1.6,tone)),0,6).astype(int))
    # its top: broken along its edge, two or three low steps in it, dust lying on it
    a,r=np.meshgrid(np.linspace(0,2*np.pi,500),np.linspace(0,1,130)); ii=np.searchsorted(an,a%(2*np.pi))%n; pi=(ii-1)%n; a0=an[pi]; a1=an[ii]; w=((a-a0)%(2*np.pi))/np.maximum(1e-6,(a1-a0)%(2*np.pi))
    ex=np.array([t[0] for t in top]); ey=np.array([t[1] for t in top]); lf=np.array(lift); X=(ex[pi]*(1-w)+ex[ii]*w)*r; Y=(ey[pi]*(1-w)+ey[ii]*w)*r; Zt=(lf[pi]*(1-w)+lf[ii]*w)*r+high*(1-r)
    st=noise2(X/26.0+seed*3,Y/9.0+seed,seed+9); crk=np.abs(noise2(X/19.0+seed,Y/10.0+3*seed,seed+10)-0.5)<0.02; tone=5.0+(st>0.66)*1.0-(crk&(r<0.9))*2.0+(r>0.93)*1.0*((np.cos(a)*-0.8+np.sin(a)*-0.5)>-0.35)
    put(X,Y-Zt,Y+Zt*0.012+0.5,np.clip(tone,0,7).astype(int))
    o=np.zeros((H,W,4),np.uint8)
    for i,cc in enumerate(ROCK): o[out==i]=(*cc,255)
    return o,ax,ay
def chunk(seed,R,W=30,H=30):
    """A clod or a splinter of rock that flies."""
    q=rng(seed); pts=[(R*(0.7+0.55*q.rand())*np.cos(k*np.pi*2/7),R*0.8*(0.7+0.55*q.rand())*np.sin(k*np.pi*2/7)) for k in range(7)]; o=np.zeros((H,W,4),np.uint8)
    for y in range(H):
        for x in range(W):
            X,Y=x-W/2+0.5,y-H/2+0.5
            if all((pts[(k+1)%7][0]-pts[k][0])*(Y-pts[k][1])-(pts[(k+1)%7][1]-pts[k][1])*(X-pts[k][0])>=-0.5 for k in range(7)):
                l=-(X*0.7+Y*0.9)/R+0.35*(q.rand()-0.5); o[y,x]=(*(SAND[5] if l>0.45 else SAND[3] if l>-0.2 else SAND[1]),255)
    return o,W//2,H//2

# ---- WHAT IS LEFT OF HIM, lying on the sand: lengths of his bone pipes, broken off, and scraps of his robe, in the colours he wore (src/art/cantor_anew.ts RAMPS) ----
BONE=[(42,32,68),(77,62,96),(127,108,120),(176,154,138),(216,198,162),(242,230,196),(255,251,234)]
ROBE=[(19,10,46),(33,17,63),(55,29,97),(83,47,134),(122,74,168),(168,120,196),(220,186,220)]
LINING=[(20,4,30),(38,8,46),(68,12,62),(106,20,74),(146,34,90),(184,68,112),(224,136,152)]
UNDER=(66,38,60,150)
def lying(P,pal):
    """Its picture, and its own shade close under it, down and to the right."""
    P.tidy(4); on=P.tone>=0; o=np.zeros((P.h,P.w,4),np.uint8); sh=np.zeros_like(on)
    for dx,dy in ((1,1),(2,1),(2,2),(3,2)): sh[dy:,dx:]|=on[:P.h-dy,:P.w-dx]
    o[sh&~on]=UNDER
    for i,c in enumerate(pal): o[P.tone==i]=(*c,255)
    return o,P.ax,P.ay
# (which way each great length lies, as it fell away from him, radians: 0 to the right in the picture, a quarter toward us; act1/cantor_fight_fx.gd remains lays it that way from him)
LENGTHS=(-0.42,0.62,2.62,-2.45,1.95,-1.2)
def pipe(i,W=108,H=80):
    """A length of one of his pipes: round, its mouth cut into it near the foot; the one end its open bore, the other broken off in teeth, a crack running down from there. (0 to 5 splinters that fly, 6 to 11
    the great lengths that are left of him)"""
    g,l,r,mouth=((-0.5,33,4.6,1),(0.45,22,4.0,0),(2.75,38,4.2,1),(-0.95,17,4.8,0),(3.5,27,3.7,1),(1.15,15,4.3,0),(LENGTHS[0],76,5.4,1),(LENGTHS[1],58,5.0,1),(LENGTHS[2],66,5.2,1),(LENGTHS[3],46,4.8,0),(LENGTHS[4],38,5.0,0),(LENGTHS[5],54,4.6,1))[i]; q=rng(40+i); P=Pic(W,H,W//2,H//2+4); d=np.array([np.cos(g),np.sin(g)]); e=np.array([-np.sin(g),np.cos(g)])
    def put(s0,x,z,tone):   # (so far along it, so far across it, so high)
        X=(s0-l/2)*d[0]+x*e[0]; Y=(s0-l/2)*d[1]+x*e[1]; P.put((X).ravel(),(Y*0.5-z*0.88).ravel(),(Y*0.5+z*0.9).ravel(),np.clip(np.floor(tone),0,6).astype(int).ravel())
    a,s0=np.meshgrid(np.linspace(0,2*np.pi,160),np.linspace(0,1,260)); k=5; tooth=q.rand(16)*0.75+0.25; b=a/(2*np.pi)*k; ti=np.floor(b).astype(int)%16
    end=l-(9.0*tooth[ti])*np.abs((b%1)-0.5)*2; S=s0*l; n0=np.cos(a); n1=np.sin(a); lit=n0*(e[0]*-0.62+e[1]*-0.34)+n1*0.72
    tone=3.35+2.6*lit+0.5*(noise1(S/7.0+i*3,50+i)-0.5)
    crack=np.abs(a-(1.25+0.35*(noise1(S/5.0,60+i)-0.5)))<0.16; tone=np.where(crack&(S>l*0.45),tone-2.2,tone)
    if mouth:
        lip=(np.abs(a-1.7)<0.62); tone=np.where(lip&(S>6.5)&(S<10.5),0.0,tone); tone=np.where(lip&(S>=10.5)&(S<12),6.0,tone)
    on=S<end; put(np.where(on,S,0),r*n0,np.where(on,r+r*n1,-99),np.where(on,tone,0))
    # (its bore at the foot, and what one sees into it where it is broken)
    ro,a2=np.meshgrid(np.linspace(0,1,40),np.linspace(0,2*np.pi,120))
    for at,out in ((0.0,-1),(l-8.0,1)):
        if d[1]*out<-0.05: continue
        put(np.full_like(ro,at)+out*0.4,ro*r*np.cos(a2),r+ro*r*np.sin(a2),np.where(ro>0.7,5.6 if out<0 else 1.6,0.6))
    return lying(P,BONE)
def scrap(i,W=96,H=64):
    """A torn piece of his robe as it fell: flat, long, in a few sharp folds along it, one end ragged; where it is turned over one sees the lining."""
    g,l,wide,tails=((0.25,1.45,0.46,3),(-0.55,1.05,0.40,2),(2.6,1.30,0.42,3),(1.0,0.80,0.36,2),(-0.15,1.70,0.50,4))[i]; P=Pic(W,H,W//2,H//2); q=rng(90+i)
    u,v=np.meshgrid(np.linspace(0,1,420),np.linspace(-1,1,300)); half=wide*(0.72+0.42*noise1(u*2.3,91+i))*(1-0.25*u)
    # (torn from its end in, along the weave, into tails, each as long as it likes)
    c=(v+1)/2*tails; ti=np.clip(np.floor(c).astype(int),0,tails-1); f=np.abs(c-ti-0.5)*2; far=0.62+0.38*q.rand(8)[ti]; open_=np.clip((u-0.42)/0.58,0,1)
    on=(u<far-0.10*noise1(c*4.0,95+i))&(f<1.02-0.55*open_-0.18*open_*noise1(u*19+ti*7,96+i))&(np.abs(v)<1-0.12*noise1(u*13,97+i)); on&=u>0.05*noise1(v*5+9,98+i)
    bend=0.30*(noise1(u*1.6+i,92+i)-0.5)*l; X=(u-0.5)*l; Y=v*half+bend; x=X*np.cos(g)-Y*np.sin(g); y=X*np.sin(g)+Y*np.cos(g)
    # (its folds: sharp ridges along it, that lie down toward the tails)
    ph=v*1.55+0.75*noise1(u*2.2,93+i)+i*0.37; z=4.6*(1-np.abs((ph%1)*2-1))**1.25*(1-0.45*u)*np.clip((1-np.abs(v))*4,0,1)
    zv=np.gradient(z,axis=0)/np.maximum(1e-6,np.gradient(v,axis=0)*half*T); zu=np.gradient(z,axis=1)/np.maximum(1e-6,np.gradient(u,axis=1)*l*T)
    nx=-(zu*np.cos(g)-zv*np.sin(g)); ny=-(zu*np.sin(g)+zv*np.cos(g)); m=np.sqrt(nx*nx+ny*ny+1); lit=(nx*-0.62+ny*-0.34+0.72)/m
    tone=np.clip(np.floor(1.0+4.4*lit+0.6*(noise1(c*9+u*2,99+i)>0.68)),1,5); tone=np.where((np.abs(v)>0.93)|(f>0.93-0.55*open_),np.maximum(1,tone-1),tone)
    turned=(u<0.24+0.10*noise1(v*3+5,94+i))&(v>-0.35); tone=np.where(turned,7+np.clip(np.floor(1.5+3.9*lit),1,5),tone)
    P.put((x*T)[on],(y*T*0.5-z*0.85)[on],(y*T*0.5+z*0.9)[on],tone.astype(int)[on]); return lying(P,ROBE+LINING)

# ---- AT THE RIM OF HIS YARD: the ribs of something very large, half buried where the sand ends, in the shade of the rock ----
RIB=[(46,30,66),(72,50,88),(100,75,108),(130,103,126),(160,133,144),(190,163,160),(216,191,172)]
HEAP=[(50,32,62),(82,52,82),(94,60,88)]
RIBS=(((-45.0,0.86,1),(-15.0,1.04,1),(16.0,1.0,0.52),(45.0,0.80,1)),((-26.0,0.80,0.6),(0.0,0.92,1),(27.0,0.70,1)))   # (each: where along the row, dots; how large; how much of it is left)
def ribs(i,W=170,H=156):
    """One side of the cage, in a row along the foot of the rock (up and to the right in the picture; the game turns it over for the other wall), each rib curved back over the rock."""
    half,high=42.0,78.0; q=rng(130+i*5); P=Pic(W,H,W//2,H-42); phi=-np.pi/4; d=np.array([np.cos(phi),np.sin(phi)]); e=np.array([-np.sin(phi),np.cos(phi)])
    for j,(s0,big,left) in enumerate(RIBS[i]):
        far=(1.50-0.08*q.rand())*left; u,a=np.meshgrid(np.linspace(-0.12,1,460),np.linspace(0,2*np.pi,90)); th=u*far; L=half*big; Z=high*big; r=5.2*(1-0.80*np.clip(th/1.5,0,1)**1.7)+0.35
        # (up, out, and over; the whole row leans a little the way it fell)
        Y0=L*(np.cos(th)-1+0.34*np.sin(2*th)); z0=Z*np.sin(th); X0=s0*np.sqrt(2)+0.12*z0+(q.rand()-0.5)*10*np.clip(u,0,1)
        tY=np.gradient(Y0,axis=1); tz=np.gradient(z0,axis=1); m=np.sqrt(tY**2+tz**2)+1e-6; nY,nz=-tz/m,tY/m   # across it, in its own plane
        cx,cn=np.cos(a),np.sin(a); X=X0+cx*r*1.1; Y=Y0+cn*r*0.85*nY; z=z0+cn*r*0.85*nz
        wx=X*d[0]+Y*e[0]; wy=X*d[1]+Y*e[1]; n0=cx*d[0]+cn*nY*e[0]; n1=cx*d[1]+cn*nY*e[1]; n2=cn*nz
        tone=2.6+2.8*(-0.66*n0-0.30*n1+0.62*n2)+0.6*np.clip(u,0,1)-2.0*np.clip(0.20-u,0,1)*3-0.9*(noise1(np.broadcast_to(a*1.3+j*7,u.shape)+u*0.8,150+j)>0.80)*(n0>-0.2)
        on=(z>0)&(u<1-(0.09*noise1(a*2.2,160+j) if left<1 else 0)); P.put(wx[on],(wy*0.5-z*0.88)[on],(wy*0.5+z*0.9)[on],np.clip(np.floor(tone),0,6).astype(int)[on])
        # (the sand heaped at its foot)
        ro,a2=np.meshgrid(np.linspace(0,1,40),np.linspace(0,2*np.pi,200)); w=(11+3*q.rand())*(1+0.16*np.cos(a2*3+j)); hz=4.5*(1-ro**2); X=X0[0,0]+ro*w*1.4*np.cos(a2); Y=2+ro*w*0.8*np.sin(a2)
        P.put((X*d[0]+Y*e[0]).ravel(),((X*d[1]+Y*e[1])*0.5-hz*0.88).ravel(),((X*d[1]+Y*e[1])*0.5+hz*0.9-3.0).ravel(),(8+((np.cos(a2)*-0.7+np.sin(a2)*-0.3>0.1)&(ro>0.3))*1).astype(int).ravel())
    P.tidy(4); o=np.zeros((P.h,P.w,4),np.uint8)
    for k,c in enumerate(RIB+HEAP): o[P.tone==k]=(*c,255)
    return o,P.ax,P.ay
