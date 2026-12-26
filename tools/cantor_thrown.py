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
