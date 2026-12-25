# HIS PICTURES (number 6's shape, the approved paint), their raw passes: python bake6.py <out> <part> <of> [shot ...]; bake.py's camera and lights, rig6.py's body
from bake import *
from rig6 import Pose as P6
import shots6
class Him6:
    def __init__(s):
        D=pickle.load(open('rig6.pkl','rb')); s.D=D; s.h=[rested(add_mesh(f'h{i}',b['v'],b['t'],hide(),dict(flesh=b['flesh'],lip=b['lip'],pt=b['pt'],up=np.zeros(len(b['v'])))),b['rest']) for i,b in enumerate(D['half'])]; t=D['teeth']; s.t=rested(add_mesh('teeth',t['v'],t['t'],ivory(),dict(along=t['along'],old=t['old'])),t['v']); v,q=P6().drips(D['drip']); s.s=rested(add_mesh('slime',v,q,simple('sl',20.,2.,.5)),v); em=eyem(); s.b=[]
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
        moved(s.t,P.teeth(s.D['teeth'])); v,_=P.drips(s.D['drip']); moved(s.s,v)
        for o,i,v in s.b: moved(o,P.go(i,v))
    up0=None
if __name__=='__main__':
    out,part,of=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); os.makedirs(out,exist_ok=True); names=sys.argv[4:] or list(shots6.SHOTS); H=Him6(); P6.up=None
    # (the moss lies where it lies: asked once, half way open, and kept)
    H.pose(P6(open=30)); H.up0=[]
    for o in H.h: a=np.empty(len(o.data.vertices),np.float32); o.data.attributes['up'].data.foreach_get('value',a); H.up0.append(a)
    for i,n in enumerate(names):
        f=f'{out}/{n}.npz'
        if i%of!=part or os.path.exists(f): continue
        t=time.time(); S=shots6.SHOTS[n]; P=P6(**S['pose']); H.pose(P); low=S.get('low',-.25); box=bounds(H.all,low); a=shoot(box,P.eye); np.savez_compressed(f+'.tmp.npz',eye=np.array(P.eye if P.eye else (np.nan,)*3,float),box=np.array(box),low=low,**a); os.replace(f+'.tmp.npz',f); say(n,box,round(time.time()-t,1))
    say('ALL DONE')
