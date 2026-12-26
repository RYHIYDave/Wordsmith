# shapes as distance fields in numpy, and their skin as a mesh
import numpy as np
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
F=np.float32
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def ell(p,c,r):
    q=(p-np.array(c,F))/np.array(r,F); k0=np.linalg.norm(q,axis=-1); k1=np.linalg.norm(q/np.array(r,F),axis=-1)
    return k0*(k0-1)/np.maximum(k1,1e-6)
_P=np.random.default_rng(11).permutation(512).astype(np.int32); _P=np.concatenate([_P,_P])
_G=np.random.default_rng(5).normal(size=(512,3)).astype(F); _G/=np.linalg.norm(_G,axis=1,keepdims=True)
def noise(p):
    i=np.floor(p).astype(np.int32); f=(p-i).astype(F); i&=255; u=f*f*f*(f*(f*6-15)+10); r=0
    for dx in (0,1):
        for dy in (0,1):
            for dz in (0,1):
                h=_P[(_P[(_P[(i[...,0]+dx)&511]+i[...,1]+dy)&511]+i[...,2]+dz)&511]
                g=_G[h]; d=g[...,0]*(f[...,0]-dx)+g[...,1]*(f[...,1]-dy)+g[...,2]*(f[...,2]-dz)
                w=(u[...,0] if dx else 1-u[...,0])*(u[...,1] if dy else 1-u[...,1])*(u[...,2] if dz else 1-u[...,2])
                r=r+w*d
    return r*1.6
def fbm(p,o=4,l=2.1,g=.5):
    a=1;s=0;n=0
    for _ in range(o): s=s+a*noise(p); n+=a; a*=g; p=p*l+3.7
    return s/n
def ridge(p,o=3,l=2.1,g=.5):
    a=1;s=0;n=0
    for _ in range(o): s=s+a*(1-np.abs(noise(p))*2); n+=a; a*=g; p=p*l+3.7
    return s/n
def spline(pts,n=200):
    P=np.array(pts,float); P=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); out=[]; m=len(P)-3
    for t in np.linspace(0,m,n,endpoint=False).tolist()+[m-1e-6]:
        k=int(t); f=t-k; a,b,c,d=P[k:k+4]
        out.append(.5*((2*b)+(-a+c)*f+(2*a-5*b+4*c-d)*f*f+(-a+3*b-3*c+d)*f**3))
    return np.array(out)
def frames(C):
    T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); N=np.zeros_like(T); n=np.cross(T[0],[0,1,0]); 
    if np.linalg.norm(n)<1e-3: n=np.array([1.,0,0])
    for i,t in enumerate(T):
        n=n-t*np.dot(n,t); n/=np.linalg.norm(n); N[i]=n
    return T,N,np.cross(T,N)
class Tube:
    """distance to a bent limb: path, radius along it"""
    def __init__(s,pts,rad,n=260):
        s.C=spline(pts,n); s.R=np.interp(np.linspace(0,1,len(s.C)),np.linspace(0,1,len(rad)),rad); s.T,s.N,s.B=frames(s.C); s.k=cKDTree(s.C)
        s.L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(s.C,axis=0),axis=1))])
    def at(s,p):
        sh=p.shape[:-1]; d,i=s.k.query(p.reshape(-1,3),workers=4); q=p.reshape(-1,3)-s.C[i]
        a=np.arctan2((q*s.B[i]).sum(1),(q*s.N[i]).sum(1))
        return (d-s.R[i]).reshape(sh).astype(F),s.L[i].reshape(sh).astype(F),a.reshape(sh).astype(F),s.R[i].reshape(sh).astype(F)
def grid(lo,hi,h):
    ax=[np.arange(a,b+h,h,dtype=F) for a,b in zip(lo,hi)]; return np.stack(np.meshgrid(*ax,indexing='ij'),-1)
def mesh(f,lo,h):
    v,t,n,_=marching_cubes(f,0.0,spacing=(h,h,h)); return v+np.array(lo),t[:,::-1]
