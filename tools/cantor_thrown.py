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

# ---- WHAT IS LEFT OF HIM, lying on the sand: lengths of his bone pipes, broken off, and scraps of his robe, in the colours he wore (src/art/cantor_anew.ts PALE: none near black) ----
BONE=[(76,58,68),(90,70,76),(110,86,92),(165,142,128),(214,195,160),(236,221,186),(251,243,220)]
ROBE=[(45,29,84),(52,34,96),(65,42,112),(87,54,144),(122,74,168),(168,120,196),(220,186,220)]
LINING=[(74,20,70),(82,22,72),(90,24,74),(116,26,80),(146,34,90),(184,68,112),(224,136,152)]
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
    the great lengths that are left of him; 12, 13 the two halves of a singer's, two tones darker: it is dead)"""
    g,l,r,mouth=((-0.5,33,4.6,1),(0.45,22,4.0,0),(2.75,38,4.2,1),(-0.95,17,4.8,0),(3.5,27,3.7,1),(1.15,15,4.3,0),(LENGTHS[0],76,5.4,1),(LENGTHS[1],58,5.0,1),(LENGTHS[2],66,5.2,1),(LENGTHS[3],46,4.8,0),(LENGTHS[4],38,5.0,0),(LENGTHS[5],54,4.6,1),(0.30,42,3.2,1),(2.62,31,3.2,0))[i]; q=rng(40+i); P=Pic(W,H,W//2,H//2+4); d=np.array([np.cos(g),np.sin(g)]); e=np.array([-np.sin(g),np.cos(g)])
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
    return lying(P,BONE if i<12 else OLD)
# (three pieces of it, and no more: the skirt, fallen open; a broad strip off his back; the cape of his shoulders, sunk in a heap. Each: how long, over how wide an angle to either side, which way
#  it lies, how many folds, how high it is heaped where it was gathered, how far its folds wander, how flat its hem)
CLOTHS=((62,0.98,1.02,6,15,0.10,1.0),(84,0.33,2.86,3,8,0.16,1.0),(40,2.45,1.30,9,19,0.05,0.86))
def cloth(i,air=0,W=200,H=150):
    """A piece of his robe, heavy, crumpled, in crisp folds that run from where it was gathered to its hem; a corner of the first is turned over: one sees the lining. `air`: 1, 2 as it flies."""
    R,half,g,K,heap,wander,flat=CLOTHS[i]; P=Pic(W,H,W//2,H//2+8); sq=0.52*flat
    if air: half=min(half*(0.70,0.90)[air-1],1.5); g+=((-0.55,0.45),(0.5,-0.4),(-0.3,0.4))[i][air-1]; sq=(0.86,0.70)[air-1]; R*=(0.92,0.96)[air-1]
    nu,nv=420,1400; u,v=np.meshgrid(np.linspace(0.0,1,nu),np.linspace(-1,1,nv)); full=half>2.0
    # (the folds: none as wide as the next; they wander on their way, and each breaks once across)
    e=np.cumsum(0.6+0.8*rng(320+i).rand(K+1)); e=np.concatenate([[0],e])/e[-1]; c=(v+1)/2; way=c+wander*np.sin(u*4.6+i*2.1+air*1.3+c*2.0)*np.sin(np.pi*c)+0.5*wander*np.sin(u*9.0+c*5+i)*np.sin(np.pi*c); way=np.clip(way,0,0.99999)
    k=np.clip(np.searchsorted(e,way.ravel(),side='right').reshape(c.shape)-1,0,K); f=(way-e[k])/(e[k+1]-e[k]); R1=lambda s: rng(330+i*9+s).rand(K+1)[k]
    peak=0.34+0.32*R1(0); tent=np.where(f<peak,f/peak,(1-f)/(1-peak)); hi=0.7+0.6*R1(1); broad=(e[k+1]-e[k])*half*2*R
    br=0.45+0.30*R1(2); cross=np.clip(1-np.abs(u-br-0.10*(f-0.5))/0.13,0,1)*(0.35+0.65*R1(3))
    far=R*(0.93+0.07*tent+0.05*(noise1(c*2.2+i,304+i)-0.5)-0.10*(rng(305+i).rand(K+1)[k]>0.82))
    Z=heap*(1-u)**1.35+np.minimum(9.5,0.34*broad)*np.minimum(1,u*2.6)*tent*hi*(1-0.30*u)+4.2*cross*(0.35+0.65*tent)
    a=g+v*half; rho=u*far; X=np.cos(a)*rho; Y=np.sin(a)*rho
    if not full: X-=np.cos(g)*R*0.5; Y-=np.sin(g)*R*0.5
    if i==1:
        # (the strip: as broad at the one end as at the other, laid in a bow, a big soft fold thrown across its middle)
        s0=(u-0.5)*R*(1.0-0.06*np.abs(v))+3.5*(noise1(c*4.0+3,309)-0.5)*np.where(u<0.5,-1,1); wide=(17.0+4.0*np.sin(u*3.0+0.5))*(0.80 if air==1 else 1.0); lat=v*wide+(8.0+5*air)*np.sin(u*3.3+0.5+air); X=np.cos(g)*s0-np.sin(g)*lat; Y=np.sin(g)*s0+np.cos(g)*lat
        Z=3.0+6.5*tent*hi*(0.45+0.55*np.sin(np.pi*np.clip(u*1.1,0,1)))+8.5*np.clip(1-np.abs(u-0.46-0.16*v)/0.20,0,1)+3.0*cross
    def light(X,Y,Z):
        Xu,Yu,Zu=(np.gradient(w,axis=1) for w in (X,Y,Z)); Xv,Yv,Zv=(np.gradient(w,axis=0) for w in (X,Y,Z)); nx,ny,nz=Yu*Zv-Zu*Yv,Zu*Xv-Xu*Zv,Xu*Yv-Yu*Xv; s=np.sign(nz)+(nz==0); m=np.sqrt(nx*nx+ny*ny+nz*nz)+1e-9; return (nx*-0.62+ny*-0.20+nz*0.76)*s/m
    lit=light(X,Y,Z); q=np.quantile(lit[(u>0.05)],[0.10,0.30,0.58,0.86])
    # (few tones, hard edges: the side of a fold toward the light, its back, the crease between two)
    tone=1+(lit>q[0]).astype(int)+(lit>q[1])+(lit>q[2])+(lit>q[3]); tone=np.where((tent<0.13)&(u>0.20)&(lit<q[2]),1,tone); tone=np.where((tent<0.07)&(u>0.30),0,tone); tone=np.where((u>0.965)&(tent>0.15),np.minimum(5,tone+1),tone)
    P.put(X.ravel(),(Y*sq-Z*0.88).ravel(),(Y*sq+Z*0.35).ravel(),tone.ravel())
    if i==0:
        # (the corner turned over: a flap that lies back on the cloth; its fold a bright edge, its own shade beside it)
        s,w=np.meshgrid(np.linspace(0,1,260),np.linspace(0,1,260)); w=w*(1-s); at=lambda b,r: np.array([np.cos(g+half*b)*R*r-np.cos(g)*R*0.5,np.sin(g+half*b)*R*r-np.sin(g)*R*0.5]); B=at(0.44,0.97); D=at(0.99,0.60); C0=at(0.97,0.98); m=(B+D)/2; T=m+(m-C0)*1.15
        X=B[0]*(1-s-w)+D[0]*s+T[0]*w; Y=B[1]*(1-s-w)+D[1]*s+T[1]*w; fold=np.clip(w/np.maximum(1e-6,1-s),0,1); z=10.0+3.5*np.sin(np.pi*np.minimum(1,fold*1.15))
        rib=((s*2.6+w*1.1)%1); tt=np.where(rib<0.45,4,np.where(rib<0.80,3,2)); tt=np.where((w<0.055),6,tt); tt=np.where((1-s-w<0.05)|((w>0.05)&(s<0.03)),2,tt)
        P.put((X+2).ravel(),(Y*sq-z*0.88+4).ravel(),np.full(X.size,800.0),np.zeros(X.size,int)); P.put(X.ravel(),(Y*sq-z*0.88).ravel(),np.full(X.size,900.0),(tt+7).ravel())
    P.tidy(6); P.tidy(6)
    if air:
        o=np.zeros((P.h,P.w,4),np.uint8)
        for n,col in enumerate(ROBE+LINING): o[P.tone==n]=(*col,255)
        return o,P.ax,P.ay
    return lying(P,ROBE+LINING)

# ---- AT THE RIM OF HIS YARD: old pipes of his, long dead, half buried where the sand ends, each leaning its own way: bone gone grey, in the shade of the rock ----
OLD=[(58,44,70),(70,54,80),(94,75,102),(132,110,122),(172,147,142),(206,182,162),(234,216,188)]
HEAP=[(66,42,72),(97,65,95),(118,82,107),(137,98,116)]
# (each: how far it leans, radians; which way: 0 to the right in the picture, a quarter toward us; how long above the sand; how thick (half); broken off)
OLDS=((0.30,2.75,112,8.8,0),(0.46,0.30,78,7.6,0),(0.16,-0.4,44,9.4,1),(0.70,2.55,64,6.8,0))
def old(i,W=190,H=190):
    lean,phi,L,r,broken=OLDS[i]; q=rng(210+i*7); P=Pic(W,H,W//2,H-44); d=np.array([np.sin(lean)*np.cos(phi),np.sin(lean)*np.sin(phi),np.cos(lean)])
    e=np.cross(d,[0,0,1.0]); e/=np.linalg.norm(e); g=np.cross(e,d)                      # (two ways across it: e lies level)
    def heap(X,Y):   # (how high the sand lies there: blown up against its foot, higher on the left)
        ro=np.sqrt(((X+2)/(r*3.0))**2+((Y-1)/(r*2.1))**2); return (6.0+r*0.5)*np.clip(1-ro**1.6,0,1)*(1-0.03*np.clip(X,-9,9))
    def put(s,x,y,tone,on=None,near=0.0):
        X,Y,Z=(s*d[k]+x*e[k]+y*g[k] for k in range(3)); ok=(Z>heap(X,Y)*0.92)&(on if on is not None else True); P.put(X[ok],(Y*0.5-Z*0.88)[ok],(Y*0.5+Z*0.02+near)[ok],np.clip(np.floor(tone),0,6).astype(int)[ok] if np.ndim(tone) else np.full(ok.sum(),int(tone)))
    a,s=np.meshgrid(np.linspace(0,2*np.pi,260),np.linspace(-16,L,int(L*3.2)+40)); ca,sa=np.cos(a),np.sin(a); n=[ca*e[k]+sa*g[k] for k in range(3)]
    lit=-0.86*n[0]+0.16*n[1]+0.34*n[2]; toward=n[1]*0.88+n[2]*0.5   # (over 0: one sees it)
    tone=3.75+2.35*lit+0.7*(noise1(s/9.0+i*3,211+i)-0.5)+0.5*(noise2(s/16.0,(a+1)*1.6,212+i)-0.5)-1.0*np.clip(1-(s-4)/14.0,0,1)
    # (cracks run down it from the top; the wind has eaten flakes out of it)
    for c0 in (q.rand(3)*2*np.pi): tone=np.where((np.abs((a-c0-0.5*(noise1(s/11.0+c0*5,213+i)-0.5)+np.pi)%(2*np.pi)-np.pi)<0.10)&(s>L*(0.45+0.3*q.rand())),tone-1.8,tone)
    flake=noise2(s/7.0+i*5,a*2.4+3,214+i)>0.80; tone=np.where(flake,tone-0.9,tone)
    # (its mouth, a hand over the sand, turned toward us: dark, a lit lip over it, two ears beside it)
    mid=np.arctan2(g[1]*0.88+g[2]*0.5,e[1]*0.88+e[2]*0.5)+(-0.35,0.25,0.1,0.2)[i]; w=np.abs((a-mid+np.pi)%(2*np.pi)-np.pi); m0=(21,17,17,16)[i]; m1=m0+(7,6,6,5)[i]
    # (over it the pipe is cut flat, to a point)
    cut=(w<0.62*np.clip(1-(s-m1)/17.0,0,1)**0.6)&(s>=m1)&(s<m1+17); tone=np.where(cut,np.maximum(tone,4.6)+(s<m1+1.8)*1.2,tone); tone=np.where((w<0.62)&(s>m0)&(s<m1),0,tone); tone=np.where((w<0.62)&(s<=m0)&(s>m0-1.4),5.2,tone)
    # (two bands round it, where a cord held it to the next)
    for b0 in ((0.60,) if not broken else ()): tone=np.where((s>L*b0)&(s<L*b0+3.4),np.maximum(0,tone-1.9),tone); tone=np.where((s>=L*b0+3.4)&(s<L*b0+4.4),tone+0.9,tone)
    k=6; tooth=0.25+0.75*q.rand(16); b=((a/(2*np.pi))*k)%k; ti=np.floor(b).astype(int); end=L-((20.0*tooth[ti]*np.abs((b%1)-0.5)*2+5*noise1(a*3,215+i)) if broken else 9.0*np.clip(noise1(a*1.4+i,216+i)-0.62,0,1)*2.6)
    on=s<end; put(s,ca*r,sa*r,tone,on); put(s,ca*r*0.76,sa*r*0.76,np.where(toward<0,0.6+(s>end-5)*0.9,0),on&(toward<0)&(s>L-34),-0.6)
    if not broken:
        ro,a2=np.meshgrid(np.linspace(0,1,60),np.linspace(0,2*np.pi,260)); lip=L-9.0*np.clip(noise1(a2*1.4+i,216+i)-0.62,0,1)*2.6; put(lip-0.4,np.cos(a2)*ro*r,np.sin(a2)*ro*r,np.where(ro>0.72,5.2+(np.cos(a2)*e[0]+np.sin(a2)*g[0]<0)*0.9,np.where(np.cos(a2)*e[1]+np.sin(a2)*g[1]<-0.2,1.2,0.0)),None,0.5)
    else:
        # (what broke off it lies beside it, sunk in)
        a3,s3=np.meshgrid(np.linspace(0,2*np.pi,200),np.linspace(0,40,150)); f=np.array([np.cos(0.42),np.sin(0.42)]); c=np.array([-np.sin(0.42),np.cos(0.42)]); rr=r*0.92; X=20+s3*f[0]+np.cos(a3)*rr*c[0]; Y=14+s3*f[1]+np.cos(a3)*rr*c[1]; Z=np.sin(a3)*rr+rr*0.25-s3*0.06; tt=2.85+2.6*(-0.66*np.cos(a3)*c[0]-0.30*np.cos(a3)*c[1]+0.62*np.sin(a3))+0.6*(noise1(s3/7.0,219)-0.5)
        ok=(Z>0)&(s3<40-7*np.abs(((a3/(2*np.pi)*5)%1)-0.5)*2)&(s3>5*np.abs(((a3/(2*np.pi)*4)%1)-0.5)*2); P.put(X[ok],(Y*0.5-Z*0.88)[ok],(Y*0.5+Z*0.02)[ok],np.clip(np.floor(tt),0,6).astype(int)[ok])
        for x0,y0,ww in ((38,22,30),):
            ro,a2=np.meshgrid(np.linspace(0,1,50),np.linspace(0,2*np.pi,260)); hz=3.4*(1-ro**2); X=x0+ro*ww*np.cos(a2)*(1+0.12*np.cos(a2*3)); Y=y0+8+ro*9*np.sin(a2); P.put(X.ravel(),(Y*0.5-hz*0.88).ravel(),(Y*0.5+hz*0.02).ravel(),(8+((np.cos(a2)*-0.7+np.sin(a2)*-0.4>0.05)&(ro>0.35))*1+(ro>0.97)*0).astype(int).ravel())
    # (that sand: its side toward the light a tone lighter, the other a tone darker, no edge where it runs out)
    ro,a2=np.meshgrid(np.linspace(0,1,90),np.linspace(0,2*np.pi,420)); X=ro*r*3.0*np.cos(a2)-2; Y=ro*r*2.1*np.sin(a2)+1; hz=heap(X,Y); side=np.cos(a2)*-0.80+np.sin(a2)*-0.40+0.5*(noise1(a2*2.0+i,217+i)-0.5)
    keep=ro<0.80+0.20*noise1(a2*2.6+i*3,218+i); P.put(X[keep],(Y*0.5-hz*0.88)[keep],(Y*0.5+hz*0.02-0.2)[keep],np.where(side>0.34,np.where((ro<0.66)&(ro>0.2),10,9),np.where((side<-0.15)&(ro>0.52+0.25*noise1(a2*3.1,219+i)),7,8)).astype(int)[keep])
    P.tidy(4); o=np.zeros((P.h,P.w,4),np.uint8)
    for k,c in enumerate(OLD+HEAP): o[P.tone==k]=(*c,255)
    return o,P.ax,P.ay

# ---- WHERE A WAVE WENT OVER A SINGER WHO LAY THERE: a long low heap of it, smooth; out of it stands the end of his pipe ----
def grave(i,W=120,H=70):
    """0 in the light, 1 in the shade of the canyon's wall (the tones of act1/cantor_floor.gd)."""
    P=Pic(W,H,W//2,H-26); x,y=np.meshgrid(np.linspace(-1,1,420),np.linspace(-1,1,300)); half,deep=41.0,12.5
    # (it runs out in low tongues to both sides, higher where his shoulders are)
    w=0.80+0.30*(noise1((np.arctan2(y,x)+4)*1.7,410)-0.5)+0.16*(noise1((np.arctan2(y,x)+4)*4.3,412)-0.5); body=np.clip(1-(np.abs(x+0.02)/(w+0.12))**1.7-(np.abs(y+0.10*np.sin(x*3.0))/w)**2.0,0,1); z=9.0*body**0.80*(1+0.30*np.sin(x*4.4+0.5))*(1-0.25*np.clip(x,0,1)); X=x*half; Y=y*deep*2
    zx=np.gradient(z,axis=1)/np.gradient(X,axis=1); zy=np.gradient(z,axis=0)/np.gradient(Y,axis=0); m=np.sqrt(zx*zx+zy*zy+1); lit=(zx*0.72+zy*0.30+0.62)/m
    on=z>0.35; tone=np.where(lit>0.80,3,np.where(lit>0.56,2,np.where(lit>0.34,1,0))); tone=np.where((z<1.6)&(lit>0.5),2,tone); P.put(X[on],(Y*0.5-z*0.88)[on],(Y*0.5+z*0.02)[on],tone[on])
    # (the pipe's end, aslant, its bore open; the sand lies against it)
    d=np.array([0.62,-0.10,0.78]); d/=np.linalg.norm(d); e=np.cross(d,[0,0,1.0]); e/=np.linalg.norm(e); g=np.cross(e,d); a,s=np.meshgrid(np.linspace(0,2*np.pi,140),np.linspace(-4,23,160)); n=[np.cos(a)*e[k]+np.sin(a)*g[k] for k in range(3)]; rr=3.4; o=np.array([13.0,2.0,4.5])
    pt=[o[k]+s*d[k]+rr*n[k] for k in range(3)]; tt=np.clip(np.floor(3.9+2.2*(-0.86*n[0]+0.16*n[1]+0.34*n[2])-1.2*np.clip(1-(s-2)/7.0,0,1)),0,6); end=23-3.5*np.clip(noise1(a*1.5,411)-0.5,0,1)*2; k=(s<end)&(pt[2]>3.4)
    P.put(pt[0][k],(pt[1]*0.5-pt[2]*0.88)[k],(pt[1]*0.5+pt[2]*0.02+1.5)[k],(tt+4)[k].astype(int))
    ro,a2=np.meshgrid(np.linspace(0,1,40),np.linspace(0,2*np.pi,160)); c=[o[j]+22.4*d[j]+ro*rr*(np.cos(a2)*e[j]+np.sin(a2)*g[j]) for j in range(3)]; P.put(c[0].ravel(),(c[1]*0.5-c[2]*0.88).ravel(),(c[1]*0.5+c[2]*0.02+2.5).ravel(),np.where(ro>0.66,4+6,4+0).ravel().astype(int))
    P.tidy(5); LAND=([(136,90,96),(160,110,101),(182,129,107),(206,154,119)],[(84,55,85),(100,68,97),(114,79,105),(132,95,115)])[i]; o2=np.zeros((P.h,P.w,4),np.uint8); on=P.tone>=0
    sh=np.zeros_like(on); sh[2:,3:]=on[:-2,:-3]; o2[sh&~on]=(60,30,62,96)
    for k2,c2 in enumerate(LAND+OLD): o2[P.tone==k2]=(*c2,255)
    return o2,P.ax,P.ay
