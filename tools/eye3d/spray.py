# WATER THROWN UP, drop by drop: thousands of them on their ways, thick where they leave the water together (there they are a sheet, dark below, lit along its torn
# edge), strings and single drops where they part. crown(...) -> an rgba picture and its corner from the place (water level at 0).
import numpy as np
from scipy import ndimage as ni
from ink import RAMPS, nine
DPU=52.888; g_=9.5
def crown(k,rx,ry,up,sd,n=60000,clump=26,life=1.0,W=640,H=520,ramp=29):
    r=np.random.default_rng(sd); a=r.uniform(0,2*np.pi,n); c=r.uniform(0,2*np.pi,clump); w=r.uniform(.35,1.,clump); amp=np.zeros(n); d=np.abs((a[:,None]-c+np.pi)%(2*np.pi)-np.pi); amp=(np.exp(-(d/(.10+.10*w))**2)*w).max(1); jet=r.random(n)**1.2; st=r.integers(0,900,n); a=a+.035*r.normal(size=900)[st]
    vz=up*(.30+1.0*amp*(1-.55*jet)+.10*r.normal(size=900)[st]+.02*r.normal(size=n)); vo=(.45+1.25*amp*(.35+.65*r.random(n)))*rx*1.05; t0=.34*r.random(n)**1.3; T=2*up*1.22/g_; t=k*T*life-t0; ok=t>0; a,vz,vo,t,amp=[q[ok] for q in (a,vz,vo,t,amp)]; a=a+.10*np.sin(a*7+sd)*t
    R=rx+vo*t; x=np.cos(a)*R; y=np.sin(a)*(R/rx)*ry; z=vz*t-.5*g_*t*t; vzz=vz-g_*t; ok=z>-.02; x,y,z,vzz,a,vo,amp=[q[ok] for q in (x,y,z,vzz,a,vo,amp)]; px=x*DPU+W/2; py=-(y*.5+z*.8660254)*DPU+H*.72; vx=np.cos(a)*vo*DPU; vy=-(np.sin(a)*vo*.5*ry/rx+vzz*.8660254)*DPU; D=np.zeros((H,W)); hi=np.zeros((H,W)); s=r.random(len(px))
    for q in np.linspace(0,.020,4): X=np.round(px-vx*q).astype(int); Y=np.round(py-vy*q).astype(int); m=(X>=0)&(X<W)&(Y>=0)&(Y<H); np.add.at(D,(Y[m],X[m]),1-q*22); np.add.at(hi,(Y[m],X[m]),(s[m]>.97)*(q<.01))
    big=ni.gaussian_filter(D,(1.1,.8)); sheet=ni.gaussian_filter(D,(3.2,2.2)); th=.42; body=(big>th*.62)&(sheet>.16+.30*k); drop=(D>0)&(~body)&(ni.gaussian_filter(D,.8)>.30); edge=body&~ni.binary_erosion(body); up_=body&~np.roll(body,1,0); gx=ni.gaussian_filter(D,(3,3)); lit=gx-np.roll(np.roll(gx,3,1),3,0); tn=1.6+1.5*np.clip(sheet,0,1.4)+3.2*np.clip(lit*1.8,-.6,1)+.9*(big>1.4)+1.2*edge+1.6*up_; tn=ni.gaussian_filter(tn,.5)+.9*(hi>0); tone=np.clip(tn,0,8).astype(int); tone=np.where(drop,np.clip(5+2*(hi>0)+(D>2),0,8).astype(int),tone); m=body|drop; o=np.zeros((H,W,4),np.uint8); o[...,:3]=nine(RAMPS[ramp])[tone]; o[...,3]=m*255; return o,-W//2,-int(H*.72)
