# HIS PICTURES (number 6's shape, the approved paint), their raw passes: python bake6.py <out> <part> <of> [shot ...]; bake.py's camera and lights, rig6.py's body
from bake import *
from rig6 import Pose as P6
import shots6
def wide(i,b):
    """for each point of a half: how much of it is gum when he is shut; how much moss is left there"""
    from rig6 import LEN,tall,prof,bend,lip_u,lip_w,WW,sm; from sdf import cKDTree,fbm; s=1/LEN; hh=tall[i]; v_=np.linspace(-150,hh*.97,400); LP=np.stack([lip_u(1)-bend(v_,hh),v_,WW*prof(v_,hh)*lip_w(1)],1)*s; dl,_=cKDTree(LP).query(b['v'].astype(float),workers=4); n=fbm(b['rest'].astype(np.float32)*1.5+70,3); x=b['v'][:,1]/s/hh
    return np.clip(1-(dl-.50-.34*n)/.10,0,1),sm(.34,.78,x+.30*fbm(b['rest'].astype(np.float32)*.8+40,2))
def throat(a,box,P,wide=0):
    """what is seen between his teeth while he is shut: a curtain of dark throat close behind them, never the water in him or behind him"""
    if wide: return a          # (open, but not yet torn: under the arch of his jaws one sees the water that stands in his mouth)
    if P.hill<.80: return a
    from rig6 import prof,WW,TALL; from scipy import ndimage as ni; al=a['al']; H,W=al.shape; yy,xx=np.mgrid[:H,:W]; X=(box[0]+xx+.5)/DPU; U=-(box[1]+yy+.5)/DPU; h=TALL(1,P.hill); y=np.full((H,W),-2.4)
    for _ in range(12): D=(y-.5*U)/.8660254; Z=.8660254*U-.5*D; y=.5*y+.5*(-(WW*prof(np.clip(Z*44-24,-30,h*.97),h,P.hill)*.84-12)/44)
    D=(y-.5*U)/.8660254; Z=.8660254*U-.5*D; dep=np.where(al,a['dep'],99.); fore=al&(dep<D+.12); L=np.maximum.accumulate(fore,1); R=np.maximum.accumulate(fore[:,::-1],1)[:,::-1]; m=~fore&L&R&(np.abs(X)<1.3)&(Z>-.6)&(Z<.86*h/44)&((dep-D>1.1)|(Z<.5)); lb,n=ni.label(m); m&=np.bincount(lb.ravel(),minlength=n+1)[lb]>12
    r=np.random.default_rng(3); f=ni.gaussian_filter(r.normal(size=(H,W)),(16,1.7)); f/=f.std(); a['id'][m]=5; a['al'][m]=True; a['dep'][m]=D[m]; a['off'][m]=(-.62+.16*f)[m]; a['n'][m]=(0,-1,0); a['key'][m]=0; a['ao'][m]=.10; a['glow'][m]=0; return a
class Him6:
    def __init__(s):
        D=pickle.load(open('rig6.pkl','rb')); s.D=D; import rig6; rig6.LIDC[:]=[(L['i'],np.asarray(L['c'],float)*rig6.LEN,float(L['r'])*rig6.LEN) for L in D['lids']]; s.h=[rested(add_mesh(f'h{i}',b['v'],b['t'],hide(),dict(flesh=b['flesh'],lip=b['lip'],pt=b['pt'],up=np.zeros(len(b['v'])))),b['rest']) for i,b in enumerate(D['half'])]; t=D['teeth']; s.t=rested(add_mesh('teeth',t['v'],t['t'],ivory(),dict(along=t['along'],old=t['old'])),t['v']); v,q=P6().drips(D['drip']); s.s=rested(add_mesh('slime',v,q,simple('sl',20.,2.,.5)),v); em=eyem(); s.b=[]
        for L in D['lids']:
            bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32,radius=1); o=bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(em); v=co(o); rested(o,v,dict(smooth=np.ones(len(v)),slit=np.full(len(v),.125))); M=np.stack([np.asarray(L[k],float) for k in 'xyn'],1); s.b.append((o,L['i'],v@M.T*1.06*L['r']+(L['c']-L['n']*.52*L['r'])))
        s.all=s.h+[s.t,s.s]+[o for o,_,_ in s.b]
    def pose(s,P):
        for i,o in enumerate(s.h):
            v=P.go(i,s.D['half'][i]['v']); moved(o,v); t=s.D['half'][i]['t']; n=np.zeros_like(v); a,b,c=v[t[:,0]],v[t[:,1]],v[t[:,2]]; fn=np.cross(b-a,c-a)
            for k in range(3): np.add.at(n,t[:,k],fn)
            n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9); 
            if P.up is None or i not in P.up: pass
            o.data.attributes['up'].data.foreach_set('value',(n[:,2] if s.up0 is None else s.up0[i]).astype(np.float32))
        # (shut: broad gums along both his front lips, the moss on his crown alone, bare hide under it; open: as the approved picture has him)
        for i,o in enumerate(s.h):
            if len(s.w)<=i: s.w.append(wide(i,s.D['half'][i]))
            lw,ms=s.w[i]; o.data.attributes['lip'].data.foreach_set('value',np.maximum(s.D['half'][i]['lip'],lw*float(P.hill>.12)).astype(np.float32))
            if s.up0 is not None: o.data.attributes['up'].data.foreach_set('value',(s.up0[i]*(1-P.hill*(1-ms))).astype(np.float32))
            o.data.update()
        moved(s.t,P.teeth(s.D['teeth'])); v,_=P.drips(s.D['drip']); moved(s.s,v)
        for o,i,v in s.b: moved(o,P.go(i,v))
    up0=None; w=[]
if __name__=='__main__':
    out,part,of=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); os.makedirs(out,exist_ok=True); names=sys.argv[4:] or list(shots6.SHOTS); H=Him6(); P6.up=None
    # (the moss lies where it lies: asked once, half way open, and kept)
    H.pose(P6(open=30)); H.up0=[]
    for o in H.h: a=np.empty(len(o.data.vertices),np.float32); o.data.attributes['up'].data.foreach_get('value',a); H.up0.append(a)
    for i,n in enumerate(names):
        f=f'{out}/{n}.npz'
        if i%of!=part or os.path.exists(f): continue
        t=time.time(); S=shots6.SHOTS[n]; P=P6(**S['pose']); H.pose(P); low=S.get('low',-.25); box=bounds(H.all,low); a=throat(shoot(box,P.eye),box,P,S.get('dark',0)); np.savez_compressed(f+'.tmp.npz',eye=np.array(P.eye if P.eye else (np.nan,)*3,float),box=np.array(box),low=low,**a); os.replace(f+'.tmp.npz',f); say(n,box,round(time.time()-t,1))
    say('ALL DONE')
