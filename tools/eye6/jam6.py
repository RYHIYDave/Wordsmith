# WHAT THE RAKE BROUGHT, BETWEEN HIS TEETH (sequence 8, the owner on 25 December: "The wagon looks really bad in the rake"): the wreck itself, broken in the middle, stands across his mouth, each end
# on the teeth of one of his halves, and is rendered WITH him: what of him lies before it hides it, his teeth go into it, its shade lies on him. python jam6.py <out> <part> <of> [name ...]
# names: h<rl or rr><14 15 16><wagon ram mast>
from bake6 import *
import things as T
from things import turn, turned
KINDS=('wagon','ram','mast')
def snapped(parts,deg,at=.1,axis=(0,1,0),down=0.):
    """broken in two at x = `at`: both ends come up"""
    out=[]; a=np.radians(deg)
    for q in parts:
        v=np.asarray(q[1],float).copy(); s=np.where(v[:,0]>at,1.,-1.); w=np.clip(np.abs(v[:,0]-at)/.16,0,1); g=a*w*s; x,z=v[:,0]-at,v[:,2]; v[:,0]=at+x*np.cos(g)-z*np.sin(g); v[:,2]=x*np.sin(g)+z*np.cos(g)-down; out.append((q[0],v,q[2],q[3]))
    return out
def torn(n,sd,at,l=(.55,1.15)):
    """boards broken out where it gave: they stand every way, split ends"""
    r=np.random.default_rng(sd); P=[]
    for j in range(n): d=r.normal(size=3)*(1.,.9,.8); d/=np.linalg.norm(d); a=np.array(at)+r.normal(size=3)*(.10,.42,.12); up=np.cross(d,r.normal(size=3)); P.append(T.plank(a,a+d*r.uniform(*l),up/np.linalg.norm(up),r.uniform(.07,.115),.045,sd*7+j))
    return P
def held(kind,left):
    """in the scene: from his far lip to his near one"""
    e=1 if left else -1
    if kind=='wagon': P=snapped(T.wagon(),25,.12)+torn(9,5,(.12,0,-.15)); M=turn((1,0,0),.98 if left else .62)@turn((0,1,0),.10)
    elif kind=='ram': P=snapped(T.ram(),9)+torn(5,8,(.1,0,.05),(.3,.7)); M=turn((1,0,0),.3)@turn((0,1,0),.18)
    else: P=snapped(T.mast(),30,.2)+torn(6,3,(.2,0,.05),(.4,.9)); M=turn((1,0,0),.75 if left else .5)@turn((0,1,0),.14)
    far=np.array([2.75,.30,3.90]) if left else np.array([-2.65,.35,3.90]); near=np.array([-1.05,-2.62,2.90]) if left else np.array([.90,-2.72,2.90]); d=far-near if left else near-far; d/=np.linalg.norm(d); y=np.cross((0,0,1.),d); y/=np.linalg.norm(y); B=np.stack([d,y,np.cross(d,y)],1); k={'wagon':1.24,'ram':.98,'mast':.95}[kind]
    c=(far+near)/2+np.array([-.42 if left else 0,-.08 if left else 0,.26 if left else .05]); return [(q[0],np.asarray(q[1])*1.,q[2],q[3]) for q in turned(P,B@M,c,k)]
ROLLS=12
def rolls(out,part,of):
    """and as the arm rolls it before itself: over and over about its own length, that lies mostly toward us; its lowest place on the stone"""
    L_=1/44.
    for i in range(ROLLS*3):
        kind=KINDS[i//ROLLS]; f=i%ROLLS; n=f'roll{i//ROLLS}{f:02d}'
        if i%of!=part or os.path.exists(f'{out}/{n}.npz'): continue
        P=dict(wagon=lambda:snapped(T.wagon(),7,.12)+torn(3,5,(.12,0,.1)),ram=T.ram,mast=lambda:snapped(T.mast(),8,.2))[kind](); M=turn((0,0,1),{'wagon':1.02,'ram':1.12,'mast':1.12}[kind])@turn((1,0,0),f/ROLLS*2*np.pi)@turn((0,1,0),{'wagon':.05,'ram':.03,'mast':.04}[kind]); P=turned(P,M); lo=min(p[1][:,2].min() for p in P if p[0] not in ('weed','cloth')); P=turned(P,np.eye(3),(0,0,24*L_-lo)); Q=Things().put(P); t=time.time(); import belongs as BE; BE.save(out,n,Q,(0,-3.,5.)); Q.away()
if __name__=='__main__':
    out,part,of=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
    if sys.argv[4:]==['rolls']: rolls(out,part,of); say('ALL DONE'); sys.exit()
    names=sys.argv[4:] or [f'h{s}{k}{w}' for s in ('rr','rl') for k in (14,15,16) for w in KINDS]; H=Him6(); P6.up=None; H.pose(P6(open=30)); H.up0=[]
    for o in H.h: a=np.empty(len(o.data.vertices),np.float32); o.data.attributes['up'].data.foreach_get('value',a); H.up0.append(a)
    for i,n in enumerate(names):
        f=f'{out}/{n}.npz'
        if i%of!=part or os.path.exists(f): continue
        t=time.time(); b=n[1:5]; w=n[5:]; S=shots6.SHOTS[b]; P=P6(**S['pose']); H.pose(P); low=S.get('low',-.25); box=bounds(H.all,low); parts=held(w,b[1]=='l'); Q=Things().put(parts); a=throat(shoot(box,P.eye),box,P,S.get('dark',0)); np.savez_compressed(f+'.tmp.npz',eye=np.array(P.eye if P.eye else (np.nan,)*3,float),box=np.array(box),low=low,**a); os.replace(f+'.tmp.npz',f); Q.away(); say(n,box,round(time.time()-t,1))
    say('ALL DONE')
