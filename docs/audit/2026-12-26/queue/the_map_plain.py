"""A PLAIN MAP: what a small shader can draw out of two masks (a texel a tile): floor seen, its walls' line, open ends fading, three marks."""
import os, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
import level as L
T=os.environ['WS_TMP']; O=sys.argv[1]
d,t=L.layout(); seen=np.load(T+'/seen.npy')
op=nd.gaussian_filter((t==1).astype(float),.9); be=nd.gaussian_filter((seen&(t==1)).astype(float)+(seen&(t!=1)).astype(float)*.0,.9)
ok=nd.gaussian_filter(seen.astype(float),1.1)
FILL=np.array([64,72,140.]); NEAR=np.array([96,108,196.]); LINE=np.array([206,212,255.]); INK=np.array([10,10,30.])
CYAN,PINK,GOLD=np.array([90,250,240.]),np.array([255,62,138.]),np.array([255,206,92.])
def view(w,h,k,mid,cx,cy):
    """(for every dot: which place on the floor it is)"""
    Y,X=np.mgrid[0:h,0:w]; a=(X-cx+.5)*k/32.; b=(Y-cy+.5)*k/16.
    return mid[0]+(a+b)/2, mid[1]+(b-a)/2
def at(p,k,mid,cx,cy):
    x,y=p[0]-mid[0],p[1]-mid[1]; return cx+(x-y)*32/k, cy+(x+y)*16/k
def draw(pic,x0,y0,w,h,k,mid,cx,cy,big):
    """pic: the screen at two of its dots to one (633 x 292), floats"""
    u,v=view(w,h,k,mid,cx,cy); g=lambda m: nd.map_coordinates(m,[v-.5,u-.5],order=1,cval=0)
    o,s=g(op),g(ok); fl=(o>.5)&(s>.5); near=np.hypot(u-L.HERO[0],v-L.HERO[1])
    a=pic[y0:y0+h,x0:x0+w]
    # a thin dark breath round it, so that it reads over a light floor
    sh=nd.binary_dilation(fl,iterations=1)&~fl; a[sh]=a[sh]*.4+INK*.6
    fade=(o>.5)&~fl&(s>.12)
    for lo,al in((.36,.62),(.24,.40),(.12,.20)):
        m=fade&(s>lo)&(s<=lo+.14); a[m]=a[m]*(1-al)+FILL*al
    c=np.where((near<9.5)[...,None],NEAR,FILL); al=.60 if big else .86; e=np.ones((h,w))
    if not big:
        Y,X=np.mgrid[0:h,0:w]; b=np.minimum(np.minimum(X,w-1-X),np.minimum(Y,h-1-Y)); e=np.select([b<2,b<4,b<6],[.25,.5,.8],1.)
    f=(al*e)[...,None]; z=a*(1-f)+c*f; a[fl]=z[fl]
    wall=fl&(nd.minimum_filter(o,footprint=[[0,1,0],[1,1,1],[0,1,0]])<=.5); g2=e[...,None]; z=a*(1-g2)+LINE*g2; a[wall]=z[wall]
    return a
def stamp(a,rows,x,y,col,dark=True):
    m=np.array([[ch=='#' for ch in r] for r in rows]); e=np.array([[ch=='o' for ch in r] for r in rows]); H,W=m.shape; x,y=int(round(x-W/2)),int(round(y-H/2))
    P=np.zeros(a.shape[:2],bool); Q=P.copy()
    for j in range(H):
        for i in range(W):
            if 0<=y+j<a.shape[0] and 0<=x+i<a.shape[1]: P[y+j,x+i]|=m[j,i]; Q[y+j,x+i]|=e[j,i]
    if dark:
        r=nd.binary_dilation(P|Q,structure=np.ones((3,3)))&~(P|Q); a[r]=INK
    a[P]=col; a[Q]=INK
SKULL=["..#####..",".#######.","#########","#oo###oo#","#oo###oo#","####o####",".#######.","..#o#o#..","..#o#o#.."]
SKULL2=["...#######...","..#########..",".###########.","#############","##ooo###ooo##","##ooo###ooo##","##ooo###ooo##","######o######",".####ooo####.","..#########..","...#o#o#o#...","...#o#o#o#..."]
CHEST=[".#######.","#########","#########","ooooooooo","####o####","#########"]
CHEST2=[".###########.","#############","#############","#############","ooooo###ooooo","#####o#o#####","######o######","#############","#############"]
def poly(a,pts,x,y,q,col,s=1.):
    c,z=np.cos(np.radians(q)),np.sin(np.radians(q)); P=[(x+s*(px*c-py*z),y+s*(px*z+py*c)) for px,py in pts]
    Y,X=np.mgrid[0:a.shape[0],0:a.shape[1]]; X=X+.5; Y=Y+.5; m=np.zeros(X.shape,bool)
    for (x1,y1),(x2,y2) in zip(P,P[1:]+P[:1]):
        if y1!=y2: m^=((y1>Y)!=(y2>Y))&(X<(x2-x1)*(Y-y1)/(y2-y1)+x1)
    a[nd.binary_dilation(m,structure=np.ones((3,3)))&~m]=INK; a[m]=col
ARROW=[(0,-7),(5,5.4),(0,2.6),(-5,5.4)]
BEAK=[(0,-9.5),(3.6,-5.2),(-3.6,-5.2)]
def edge(p,k,mid,cx,cy,w,h,pad=6):
    x,y=at(p,k,mid,cx,cy); dx,dy=x-cx,y-cy; f=min(1,(w/2-pad)/max(abs(dx),1e-6),(h/2-pad)/max(abs(dy),1e-6)); return cx+dx*f,cy+dy*f,f<1,np.arctan2(dy,dx)
def go(shot,name,big=False,facing=118):
    p=np.array(Image.open(f'{T}/{shot}.png').convert('RGB')).astype(float)
    low=np.array(Image.open(f'{T}/{shot}.png').convert('RGB').resize((633,292),Image.BOX)).astype(float); keep=low.copy(); DARK=.62
    if not big:
        w,h,k=112,78,25.; x0,y0=633-56-w,5; cx,cy=w/2,h/2+2; mid=L.HERO; a=draw(low,x0,y0,w,h,k,mid,cx,cy,False)
        for q,ic,col in((L.CHEST,CHEST,GOLD),(L.BOSS,SKULL,PINK)):
            x,y,out,an=edge(q,k,mid,cx,cy,w,h,9)
            stamp(a,ic,x,y,col)
        x,y=at(L.HERO,k,mid,cx,cy); poly(a,ARROW,x,y,facing,CYAN)
    else:
        low=low*DARK; w,h=633,292; k=10.; mid=L.HERO; cx,cy=371,146; a=draw(low,0,0,w,h,k,mid,cx,cy,True)
        for q,ic,col in((L.CHEST,CHEST2,GOLD),(L.BOSS,SKULL2,PINK)): x,y,out,an=edge(q,k,mid,cx,cy,w,h,12); x,y=at(q,k,mid,cx,cy); stamp(a,ic,x,y,col)
        x,y=at(L.HERO,k,mid,cx,cy); poly(a,ARROW,x,y,facing,CYAN,1.35)
    up=lambda z: np.repeat(np.repeat(z,2,0),2,1)
    if big: p=p*DARK; keep=keep*DARK
    chg=np.abs(low-keep).max(2)>.01
    M=up(chg)[:p.shape[0],:p.shape[1]]; p[M]=up(low)[:p.shape[0],:p.shape[1]][M]
    Image.fromarray(np.clip(p,0,255).astype(np.uint8)).save(f'{O}/{name}.png')
go('shot','p_play'); go('shot','p_open',True)
