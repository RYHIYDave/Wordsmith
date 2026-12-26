# THE MIST WOLF'S CLEARING, EMPTY, for its drawn fight: the old drifts of mist painted on its ground taken out of the pictures check_wolf_anew.gd `--what=hall` took:  python3 tools/mist_wolf_fight_hall.py <dir>  (<dir>/hall/hall_*.png to <dir>/plates/*.png)
import numpy as np,sys
from PIL import Image,ImageDraw,ImageFilter
S=sys.argv[1]; __import__('os').makedirs(S+'/plates',exist_ok=True)
OFF={'mid':(0,0),'north':(0,115)}
POLY=[(170,300),(260,240),(370,208),(520,196),(780,196),(860,216),(1010,240),(1010,300),(925,330),(860,380),(790,372),(760,460),(790,480),(640,500),(480,490),(440,470),(390,400),(330,440),(300,345),(230,340)]
KEEP=[(455,242,486,308),(512,240,562,282),(326,238,364,276),(484,330,522,358),(514,316,556,342)]
for n in ['mid','north']:
    im=Image.open(f'{S}/hall/hall_{n}.png').convert('RGB'); a=np.asarray(im).astype(int); ox,oy=OFF[n]
    # what of the frame is clearing: near its olive
    m=Image.new('L',im.size,0); d=ImageDraw.Draw(m); d.polygon([(x+ox,y+oy) for x,y in POLY],fill=255)
    for b in KEEP: d.rectangle([b[0]+ox,b[1]+oy,b[2]+ox,b[3]+oy],fill=0)
    m=np.asarray(m)>0; l=a.mean(-1)
    bad=m&((a[...,2]>a[...,1]-14)&(l>84))
    kp=np.zeros_like(m)
    for b in KEEP: kp[b[1]+oy:b[3]+oy,b[0]+ox:b[2]+ox]=1
    ms=kp&(l>138)&(a[...,2]>=a[...,1]-2)&(a[...,2]>a[...,0]-6)
    bad|=ms; m=m|(np.asarray(Image.fromarray((ms*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)))>0)&kp&(l>112)
    if n!='north': bad|=m&(np.hypot((np.mgrid[0:a.shape[0],0:a.shape[1]][1]-633)/26,(np.mgrid[0:a.shape[0],0:a.shape[1]][0]-(316))/14)<1)
    b2=np.asarray(Image.fromarray((bad*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)))>0
    b2&=m
    o=a.copy(); src=m&~b2&(a[...,1]>a[...,2]+16)&(l>70); left=b2.copy(); H,W=left.shape
    # smooth tone where it is, from good dots around; detail from elsewhere
    def box(v,r):
        v=np.pad(v.astype(np.float64),((r+1,r),(r+1,r))+((0,0),)*(v.ndim-2)); c=v.cumsum(0).cumsum(1); return c[2*r+1:,2*r+1:]-c[:-2*r-1,2*r+1:]-c[2*r+1:,:-2*r-1]+c[:-2*r-1,:-2*r-1]
    w=box(src*1.0,22)+1e-6; tone=box(a*src[...,None],22)/w[...,None]
    det=a-tone
    for dx,dy in [(0,-46),(120,-60),(-120,-50),(60,-90),(-60,-100),(200,-70),(0,60),(180,20),(-180,20),(90,-30),(-90,-30),(260,-90),(-260,-60),(20,-20),(-24,16),(300,-40),(8,9),(-7,-9)]:
        yy,xx=np.nonzero(left); sy,sx=yy+dy,xx+dx; ok=(sy>=0)&(sy<H)&(sx>=0)&(sx<W); yy,xx,sy,sx=yy[ok],xx[ok],sy[ok],sx[ok]; g=src[sy,sx]&(w[yy,xx]>20); yy,xx,sy,sx=yy[g],xx[g],sy[g],sx[g]
        o[yy,xx]=tone[yy,xx]+det[sy,sx]; left[yy,xx]=False
    print(n,b2.sum(),left.sum())
    Image.fromarray(np.clip(o,0,255).astype(np.uint8)).save(f'{S}/plates/{n}.png')
