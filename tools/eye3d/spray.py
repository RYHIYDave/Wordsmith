# WATER THROWN UP, drop by drop: thousands of them on their ways, thick where they leave the water together (there they are a sheet, dark below, lit along its torn
# edge), strings and single drops where they part. crown(...) -> an rgba picture and its corner from the place (water level at 0).
import numpy as np
from scipy import ndimage as ni
from ink import RAMPS, nine
DPU=52.888; g_=9.5
def crown(k,rx,ry,up,sd,n=60000,clump=26,life=1.0,W=760,H=560,ramp=29,ring=True,half=0,wide=1.):
    """water torn up: tongues of every size, each on its own way, thick at the foot, pinched along its length and torn into beads as it flies; dark air between
    them; what falls again breaks white on the water. Each is laid down dot by dot: lit on its upper left, dark on its right"""
    r=np.random.default_rng(sd); T=2*up*1.02/g_; t=k*T*life; I=np.zeros((H,W),int); Zb=np.full((H,W),-1e9); big=max(1.,rx/2.35)**.5*(.62 if rx<1.2 else 1.)
    def disc(px,py,rad,dep,tone):
        x0,x1,y0,y1=int(px-rad-1),int(px+rad+2),int(py-rad-1),int(py+rad+2)
        if x0<0 or y0<0 or x1>=W or y1>=H: return
        yy,xx=np.mgrid[y0:y1,x0:x1]; dx,dy=(xx+.5-px)/max(rad,.5),(yy+.5-py)/max(rad,.5); d=dx*dx+dy*dy; m=(d<=1)&(dep>=Zb[y0:y1,x0:x1]-.02); l=-.75*dx-.45*dy; v=tone+np.where(l>.42,2,np.where(l>-.05,1,np.where(l>-.55,0,-1))); I[y0:y1,x0:x1]=np.where(m,v,I[y0:y1,x0:x1]); Zb[y0:y1,x0:x1]=np.where(m,dep,Zb[y0:y1,x0:x1])
    J=[]; m0=int(clump*6.4); c0=r.uniform(0,2*np.pi,7)
    for j in range(m0): g=r.random()<.62; J.append((c0[r.integers(7)]+r.normal()*.22 if g else r.uniform(0,2*np.pi),r.uniform(.12,1.)**(1.0 if g else 2.0)))
    for a0,w in sorted(J,key=lambda q:-np.sin(q[0])):
        show=not half or (np.sin(a0)>0)==(half>0)
        q=int(40+110*w); s=np.linspace(0,1,q); ph=r.uniform(0,6.3); f=r.uniform(9,17); lean=r.normal()*.16; vz=up*(.16+.92*w)*(.20+.80*s**.9)*r.uniform(.85,1.05); vo=wide*rx*(.16+.95*r.random())*(.25+.75*s)*(.5+.6*w); tt=t-.22*(1-s)*(.4+w)-.10*r.random(); a=a0+lean*s*tt*2+.02*np.sin(s*7+ph); R=rx*(1+.05*np.sin(a0*3+sd))+vo*tt; z=vz*tt-.5*g_*tt*tt; rad=big*(1.4+5.2*w)*(1-s)**.7*(1+.26*np.sin(s*f*1.3+ph))+.55; age=np.clip(k*1.5-.25,0,1); pin=np.sin(s*f*(1.4+w)+ph*2); rad=rad*(1-.35*age)*np.where(age>.05,np.clip((pin+1.05-1.45*age*(.35+.65*s))/.7,.25,1)**.6,1); keep=show&(tt>0)&(z>-.05)&(pin>-1.05+1.45*age*(.35+.65*s)); x,y=np.cos(a)*R,np.sin(a)*R/rx*ry
        for i in np.nonzero(keep)[0]: disc(x[i]*DPU+W/2,-(y[i]*.5+z[i]*.8660254)*DPU+H*.72,rad[i],-y[i],3 if rad[i]>1.6 else 5)
        for _ in range(int(3+9*w)):          # (beads thrown ahead of it and beside it)
            b=r.random(); v=up*(.16+.92*w)*(.55+.62*b); tq=t-.04-.12*r.random(); zz=v*tq-.5*g_*tq*tq
            e=(r.normal(),r.random(),r.choice([.6,.6,1.1,1.6]))
            if show and tq>0 and zz>0: aa=a0+e[0]*.10+lean*tq; RR=rx+wide*rx*(.3+.9*e[1])*(.5+.6*w)*tq; disc(np.cos(aa)*RR*DPU+W/2,-(np.sin(aa)*RR/rx*ry*.5+zz*.8660254)*DPU+H*.72,e[2],9.,5)
    o=np.zeros((H,W,4),np.uint8)
    if ring:                                 # (at its foot: foam in torn bits, wider and thinner)
        q=int(170*rx*(1-.55*k)); a=r.uniform(0,2*np.pi,q); den=np.sin(a*3+sd)+np.sin(a*7+1.3*sd)*.7+r.normal(size=q)*.5; a=a[den>-.5+1.3*k]; R=1+.10*r.normal(size=len(a))+.05*np.sin(a*5+sd)+k*.50
        for i in range(len(a)): 
            px,py=int(np.cos(a[i])*rx*R[i]*DPU+W/2),int(-np.sin(a[i])*ry*R[i]*.5*DPU+H*.72); L=r.integers(2,9); c_=r.choice([5,6,7,8],p=[.3,.3,.25,.15])
            if half and (np.sin(a[i])>0)!=(half>0): continue
            if 2<px<W-12 and 2<py<H-3: I[py,px:px+L]=c_; I[py+1,px+1:px+max(1,L-2)]=3
    o[...,:3]=nine(RAMPS[ramp])[np.clip(I,1,8)]; o[...,3]=(I>0)*255; return o,-W//2,-int(H*.72)
