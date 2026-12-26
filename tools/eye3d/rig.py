# HE CAN MOVE: the head of the approved picture (geo.py) on a longer trunk, and the ways each point of it goes when he opens, leans, turns, rears and melts.
# Everything here is in units of the picture's scene: x across, y away from us, z up; the water lies at 0. LEN lengths of the fight's space are one unit.
import numpy as np, pickle, sys
from sdf import *
import geo, geo2
LEN=44.0; DOT=1.202; DPU=LEN*DOT          # dots to a unit in the game
REST=35.0; A=geo.A.astype(float)
sst=lambda a,b,v: (lambda u: u*u*(3-2*u))(np.clip((np.asarray(v,float)-a)/(b-a),0,1))
def pointy(v,t):
    """how sharp the shape is at each point (as Cycles' Pointiness: .5 flat, more on edges, less in hollows)"""
    t=np.asarray(t); n=np.zeros_like(v,float); a,b,c=v[t[:,0]],v[t[:,1]],v[t[:,2]]; fn=np.cross(b-a,c-a); fn/=np.maximum(np.linalg.norm(fn,axis=1,keepdims=True),1e-12)
    for k in range(3): np.add.at(n,t[:,k],fn)
    n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
    e=np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]); e=np.unique(np.sort(e,1),axis=0); d=v[e[:,1]]-v[e[:,0]]; d/=np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-9)
    s=np.zeros_like(n); k=np.zeros(len(v)); np.add.at(s,e[:,0],d); np.add.at(s,e[:,1],-d); np.add.at(k,e[:,0],1); np.add.at(k,e[:,1],1)
    q=np.arccos(np.clip((n*s).sum(1)/np.maximum(k,1),-1,1))/np.pi; r=q.copy(); c=np.ones(len(v)); np.add.at(r,e[:,0],q[e[:,1]]); np.add.at(r,e[:,1],q[e[:,0]]); np.add.at(c,e[:,0],1); np.add.at(c,e[:,1],1)
    return (r/c).astype(F),n[:,2].astype(F)
def build(h=.05):
    o={}; b=geo.body(h,low=-6.4); b['pt'],b['up']=pointy(b['v'],b['t']); o['body']=b; o['lids']=geo.LIDS
    V=[];Q=[];K=[];O=[];I=[];n=0
    for i,T in enumerate(geo.TEETH): v,t,k=geo.tooth(T); V.append(v);Q.append(t+n);K.append(k);O.append(np.full(len(v),T['old']));I.append(np.full(len(v),i));n+=len(v)
    o['teeth']=dict(v=np.vstack(V),t=np.vstack(Q),along=np.concatenate(K).astype(F),old=np.concatenate(O).astype(F),i=np.concatenate(I),p=np.array([T['p'] for T in geo.TEETH],float),d=np.array([T['d'] for T in geo.TEETH],float)); s=geo2.strands(); m=27*40*8
    o['slime']=dict(v=s['v'][:m],t=s['t'][(s['t']<m).all(1)]); return o
def rot(p,o,ax,a):
    """p turned about the axis ax through o by the angle a (one for each point)"""
    ax=np.asarray(ax,float); q=p-o; c,s=np.cos(a)[:,None],np.sin(a)[:,None]; return o+q*c+np.cross(np.broadcast_to(ax,q.shape),q)*s+ax*(q@ax)[:,None]*(1-c)
class Pose:
    """al: how far each half leans from upright, degrees (35 the approved picture's, 3 shut); swell: how round he is shut; lean (to the right, toward us) and yaw, radians;
    neck: 1 he has come up out of a hole (his trunk narrower below); melt 0 to 1; eye: where his eye is (units), None: under water or shut"""
    def __init__(s,al=(35,35),swell=0.,lean=(0,0),yaw=0.,neck=0.,melt=0.,eye=(0,-3.4,8.2),twist=0.,slime=1.,wide=1.,at=(0,0,0),lock=0): s.__dict__.update({k:v for k,v in locals().items() if k!='s'}); s.al=(al,al) if np.isscalar(al) else al
    def hinge(s,p,side=None):
        p=np.asarray(p,float); sg=np.where(p[:,0]<0,-1.,1.) if side is None else np.broadcast_to(np.asarray(side,float),(len(p),)); a=np.radians(REST); u=np.stack([sg*np.sin(a),0*sg,np.cos(a)+0*sg],1); q=p-A; h=(q*u).sum(1)
        nn=np.stack([sg*np.cos(a),0*sg,-np.sin(a)+0*sg],1); w=sst(-.5,1.8,h)*(sst(0,.55,np.abs(p[:,0]))*(1-sst(1.75,3.3,(q*nn).sum(1))*(1-sst(2.2,3.6,h))) if side is None else 1.); al=np.where(sg<0,s.al[0],s.al[1]); d=np.radians(al-REST)*w*sg; r=rot(p,A,[0,1,0],d)
        if s.swell: al2=np.radians(al); n=np.stack([sg*np.cos(al2),0*sg,-np.sin(al2)],1); k=np.maximum(((r-A)*n).sum(1),0); r=r+n*(k*s.swell*w)[:,None]; r[:,1]*=1+.18*s.swell*w
        return r
    def body(s,p):
        p=np.array(p,float); z=p[:,2].copy()
        if s.neck: k=1-s.neck*.36*sst(1.6,-1.2,z) if 0 else 1-s.neck*.36*(1-sst(-1.2,1.6,z)); p[:,0]*=k; p[:,1]*=k
        if s.wide!=1: p[:,0]*=s.wide
        if s.melt: p=s.wax(p)
        t=np.clip((z+(3.5 if s.neck else 0))/(6.5 if s.neck else 4.5),0,1); t=t*t*(3-2*t) if not s.neck else t**1.2; o=np.array([0,0,-3.0 if s.neck else -.2])
        if s.lean[0]: p=rot(p,o,[0,1,0],s.lean[0]*t)
        if s.lean[1]: p=rot(p,o,[1,0,0],s.lean[1]*t)
        if s.yaw or s.twist: p=rot(p,np.zeros(3),[0,0,1],s.yaw+s.twist*t)
        return p+np.asarray(s.at,float)
    def wax(s,p,m=None):
        """he runs down like wax: what is high sinks most, spreads as it comes to the water"""
        g=s.melt if m is None else m; w=.5+.5*np.sin(p[:,0]*1.9+1.3*np.sin(p[:,1]*1.3))*np.cos(p[:,1]*1.1+.6); z=np.maximum(p[:,2],0); d=np.clip(g*(.25+.85*w)+sst(.70,1.,g),0,1); p=p.copy(); p[:,2]=np.where(p[:,2]>0,z*(1-d)*(1-.35*g)-1.5*sst(.80,1.02,g),p[:,2]); o=1+.30*g*(1-z/9); p[:,0]*=o; p[:,1]*=1+.12*g; return p
    def go(s,p,side=None): return s.body(s.hinge(p,side))
    STICKS=[((-3.3,1.0,4.0),(-6.1,1.3,8.0)),((-2.9,1.6,4.4),(-4.5,2.0,9.0)),((-3.6,.4,2.7),(-6.9,.9,5.0)),((3.2,1.2,4.1),(5.4,1.5,8.6)),((3.5,.8,3.2),(7.0,1.2,6.3)),((2.6,1.7,4.8),(3.6,2.2,9.2)),((3.4,1.9,2.6),(6.3,2.4,7.6)),((-1.9,2.1,5.0),(-2.5,2.6,10.3))]      # (props.py stuck)
    def stiff(s,v,sd,part):
        """what sticks in him stays straight, however he bends: spear and point, ladder and rungs, pole and flag go with the place they stick in, and as he melts they tip over"""
        if not s.melt: return s.go(v,sd)
        m=s.melt; s.melt=0.; hard=s.go(v,sd); out=hard.copy()
        for i in range(part.max()+1):
            k=np.nonzero(part==i)[0]; c=v[k].mean(0); far=[]
            for a,b in s.STICKS: a,b=np.array(a),np.array(b); t=np.clip((c-a)@(b-a)/((b-a)@(b-a)),0,1.2); far.append(np.linalg.norm(c-a-(b-a)*t))
            n=7 if len(part)==1020 else int(np.argmin(far)); a=np.array(s.STICKS[n][0]); sg=np.sign(a[0]); o=s.go(a[None],sg)[0]; g=s.wax(o[None],m)[0]; q=rot(out[k]-o,np.zeros(3),[0,1,0],np.full(len(k),sg*m*1.1*(.65+.6*((n*.37)%1)))); out[k]=o+q+(g-o)
        s.melt=m; return out
    def teeth(s,T):
        """each goes with its place on the lip; shut, those before turn outward over the lip and none goes through the other half"""
        b=T['p'][T['i']]; d=T['d'][T['i']]; sg=np.where(b[:,0]<0,-1.,1.); al=np.where(sg<0,s.al[0],s.al[1]); k=1-sst(6,24,al); v=T['v'].astype(float)
        if k.max()>0:
            f=np.where(b[:,1]<.4,-1.,1.); q=v-b; a=np.radians(REST); u=np.stack([sg*np.sin(a),0*sg,np.cos(a)+0*sg],1); ang=-k*np.radians(36 if s.lock else 58)*f*sg; c,si=np.cos(ang)[:,None],np.sin(ang)[:,None]; q=q*c+np.cross(u,q)*si+u*(q*u).sum(1)[:,None]*(1-c); v=b+q*(1-.30*k)[:,None]+np.stack([sg*(.23 if s.lock else 0)*k,f*(.24 if s.lock else .16)*k,(.05 if s.lock else 0)*k],1)
            if s.lock:          # (seen from above: long ones and short ones, each side's between the other's: a trap, no zip)
                P=T['p']; n=len(P); way=np.arctan2(P[:,2]-5.,P[:,1]+.5); mv=np.zeros((n,3)); long=np.ones(n)
                for sd in (-1,1):
                    o_=np.nonzero((P[:,0]<0)==(sd<0))[0]; o_=o_[np.argsort(way[o_])]; nx=np.r_[o_[1:],o_[-1:]]; j=np.arange(len(o_)); mv[o_]=(P[nx]-P[o_])*(.55 if sd>0 else .22*np.sin(j*2.4)[:,None]); mv[o_,0]*=0; long[o_]=np.choose((j*5+(2 if sd>0 else 0))%7,[1.30,.85,1.15,1.0,1.40,.75,1.25])
                g=(1+(long[T['i']]-1)*k)[:,None]; v=b+(v-b)*g*np.array([1.,1.,1.])+mv[T['i']]*k[:,None]
        return s.go(v,sg)
    def strings(s,v):
        v=np.asarray(v,float).reshape(27,40,8,3); c=v.mean(2); out=np.zeros_like(v)
        for i in range(27):
            a,b=c[i,0],c[i,-1]; t=np.linspace(0,1,40)[:,None,None]
            if i<11: A1,B1=s.go(a[None],-1)[0],s.go(b[None],1)[0]; l0,l1=np.linalg.norm(b-a),np.linalg.norm(B1-A1); base=a*(1-t)+b*t; q=v[i]-base; q[...,2]*=np.clip(1.9-.9*l1/l0,.35,1.6); out[i]=A1*(1-t)+B1*t+q; 
            else: A1=s.go(a[None])[0]; out[i]=A1+(v[i]-a)
            if s.slime<1 and (i%7)/7.>=s.slime: out[i]=A1
        return out.reshape(-1,3)
if __name__=='__main__':
    h=float(sys.argv[1]) if len(sys.argv)>1 else .05; o=build(h); pickle.dump(o,open('rig.pkl','wb'),protocol=4); geo.say('rig',len(o['body']['v']),len(o['teeth']['v']))
