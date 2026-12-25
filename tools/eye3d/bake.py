# the passes of his poses, for the game: python bake.py <out dir> <shots.py's list, or names of shots> ; one process, about four seconds a pose.
# A shot: name, Pose, the box of dots round his place (x0, y0, x1, y1), what else stands in it. Its raw passes are kept as <name>.npz; ink.py paints them.
import sys,os,time,math,pickle; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
import mats; mats.REST=True
from mats import *; from sdf import *; from rig import *; import props
from mathutils import Matrix, Vector
sc=bpy.context.scene; vl=sc.view_layers[0]
def say(*a): print(*a,flush=True)
def bumped(N,P): return N.bump(N.m2('ADD',N.noise(P,5,5,.65),N.m2('MULTIPLY',N.voro(P,6,'SMOOTH_F1'),-.6)),.55,.09)
r=sc.render; r.engine='CYCLES'; cy=sc.cycles; cy.use_denoising=False; cy.use_adaptive_sampling=False; cy.pixel_filter_type='BOX'; cy.filter_width=.01; cy.diffuse_bounces=0; cy.glossy_bounces=0; cy.max_bounces=0; cy.sample_clamp_direct=0
sc.view_settings.view_transform='Raw'; r.film_transparent=True; r.use_persistent_data=False; r.image_settings.file_format='OPEN_EXR'; r.image_settings.color_depth='32'
W=NT('w',True); sc.world=W.m; W.out(W.n('ShaderNodeBackground',i={'Color':(0,0,0,1),'Strength':0.}))
def normal(N):
    P=N.n('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; k=N.attr('smooth'); x=N.n('ShaderNodeMix',data_type='VECTOR'); N.set(x,0,k); N.set(x,4,bumped(N,P)); N.set(x,5,N.n('ShaderNodeNewGeometry').outputs['Normal']); return x.outputs[1]
N=NT('normals'); S_=N.n('ShaderNodeSeparateXYZ',i={'Vector':normal(N)}).outputs; NORMALS=N.out(N.n('ShaderNodeEmission',i={'Color':N.n('ShaderNodeCombineColor',i={j:N.m2('ADD',N.m2('MULTIPLY',S_[j],.5),.5) for j in range(3)}).outputs[0]}))
# (the sun and its shadows, hard; then in one render blue his eye's light and its shadows, green how open to the sky: soft, of the bare shape)
N=NT('hard'); HARD=N.out(N.n('ShaderNodeBsdfDiffuse',i={'Color':(1,1,1,1),'Normal':normal(N)}))
N=NT('soft'); SOFT=N.out(N.n('ShaderNodeAddShader',i={0:N.n('ShaderNodeBsdfDiffuse',i={'Color':(0,0,1,1)}).outputs[0],1:N.n('ShaderNodeEmission',i={'Color':N.n('ShaderNodeCombineColor',i={0:0.,1:N.n('ShaderNodeAmbientOcclusion',samples=1,i={'Distance':1.1}).outputs['AO'],2:0.}).outputs[0]}).outputs[0]}))
l=bpy.data.lights.new('s','SUN'); l.energy=math.pi; l.angle=0; SUN=bpy.data.objects.new('s',l); sc.collection.objects.link(SUN); SUN.rotation_euler=(-Vector((-.62,-.42,.70))).to_track_quat('-Z','Y').to_euler()
EYE=point((0,-3.4,8.4),2600,'#0000ff',.25)
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; CAM=bpy.data.objects.new('c',cam); sc.collection.objects.link(CAM); CAM.rotation_euler=(math.radians(60),0,0); sc.camera=CAM; cam.clip_end=300
def rested(o,v,extra={}):
    me=o.data; me.attributes.new('rest','FLOAT_VECTOR','POINT').data.foreach_set('vector',np.asarray(v,np.float32).ravel())
    for a,b in extra.items(): me.attributes.new(a,'FLOAT','POINT').data.foreach_set('value',np.asarray(b,np.float32))
    return o
def moved(o,v): o.data.vertices.foreach_set('co',np.asarray(v,np.float32).ravel()); o.data.update()
def co(o): v=np.empty(len(o.data.vertices)*3,np.float32); o.data.vertices.foreach_get('co',v); return v.reshape(-1,3).astype(float)
CROSS=(21,22,23,55,56,57)      # (the teeth at the very back of his throat are stumps: whole, they stood across each other and read, the tongue away, as a grey star)
class Him:
    """the whole of the head, once; pose() puts every point where it belongs"""
    def __init__(s,rig='rig.pkl'):
        D=pickle.load(open(rig,'rb')); s.D=D; b=D['body']; deep=(b['v'][b['t']][:,:,2]>-3.4).any(1); us,iv=np.unique(b['t'][deep],return_inverse=True); D['body']=b={k:(iv.reshape(-1,3) if k=='t' else b[k][us]) for k in b};     # (what never comes out of the water is left away)
        s.b=rested(add_mesh('body',b['v'],b['t'],hide(),dict(flesh=b['flesh'],lip=b['lip'],pt=b['pt'],up=b['up'])),b['v']); t=D['teeth']; m=np.isin(t['i'],CROSS); t['v']=np.where(m[:,None],t['p'][t['i']]+(t['v']-t['p'][t['i']])*.36,t['v']).astype(t['v'].dtype); s.t=rested(add_mesh('teeth',t['v'],t['t'],ivory(),dict(along=t['along'],old=t['old'])),t['v']); q=D['slime']; s.s=rested(add_mesh('slime',q['v'],q['t'],simple('sl',20.,2.,.5)),q['v'])
        em=eyem(); s.balls=[]
        for L in D['lids']:
            bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32,radius=1); o=bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(em); v=co(o); rested(o,v,dict(smooth=np.ones(len(v)),slit=np.full(len(v),.125))); M=np.stack([np.asarray(L[k],float) for k in 'xyn'],1); s.balls.append((o,v@M.T*1.06*L['r']+(L['c']-L['n']*.52*L['r'])))
        had=set(bpy.data.objects); props.stuck(); s.st=[]
        for o in set(bpy.data.objects)-had:
            v=co(o); 
            if o.name in ('wood','iron'):      # (the wheel that floats before the stone belongs to the water)
                keep=v[:,1]>-3.5; idx=np.full(len(v),-1); idx[keep]=np.arange(keep.sum()); T=np.array([p.vertices[:] for p in o.data.polygons]); T=idx[T]; T=T[(T>=0).all(1)]; m=o.data.materials[0]; n=o.name; bpy.data.objects.remove(o); v=v[keep]; o=add_mesh(n+'_',v,T,m)
            rested(o,v); s.st.append((o,v,s.side(v)))
        s.pt={}; s.all=[s.b,s.t,s.s]+[o for o,_ in s.balls]+[o for o,_,_ in s.st]
    def side(s,v): return np.where(v[:,0]<0,-1.,1.)
    def parts(s,o):
        """which stick each point belongs to"""
        if o.name not in s.pt:
            from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components; n=len(o.data.vertices); e=np.array([x.vertices[:] for x in o.data.edges]); s.pt[o.name]=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)))[1] if 'flag' not in o.name else np.zeros(n,int)
        return s.pt[o.name]
    def pose(s,P):
        D=s.D; moved(s.b,P.go(D['body']['v'])); moved(s.t,P.teeth(D['teeth'])); moved(s.s,P.strings(D['slime']['v']))
        for o,v in s.balls: moved(o,P.go(v))
        for o,v,sd in s.st: moved(o,P.stiff(v,sd,s.parts(o)))
def frame(box,at=(0,0,0)):
    """the camera over a box of dots round the place `at`; a dot's middle lies half a dot in"""
    x0,y0,x1,y1=box; w,h=x1-x0,y1-y0; r.resolution_x=w; r.resolution_y=h; cam.ortho_scale=max(w,h)/DPU; cx,cy_=(x0+x1)/2/DPU,-(y0+y1)/2/DPU; R,U,V=np.array([1,0,0.]),np.array([0,.5,.8660254]),np.array([0,.8660254,-.5]); CAM.location=np.array(at,float)+R*cx+U*cy_-V*60; return w,h
TMP=os.environ.get('EYE_TMP','/tmp')
def one(w,h,mat,spp):
    vl.material_override=mat; cy.samples=spp; r.filepath=f'{TMP}/b{os.getpid()}.exr'; bpy.ops.render.render(write_still=True); im=bpy.data.images.load(r.filepath); z=np.empty(w*h*4,np.float32); im.pixels.foreach_get(z); bpy.data.images.remove(im); return z.reshape(h,w,4)[::-1]
def shoot(box,eye=None,at=(0,0,0),spp=4):
    w,h=frame(box,at); SUN.hide_render=EYE.hide_render=True; a=one(w,h,None,1); n=one(w,h,NORMALS,1); SUN.hide_render=False; k=one(w,h,HARD,1); SUN.hide_render=True; EYE.hide_render=eye is None
    if eye is not None: EYE.location=eye
    b=one(w,h,SOFT,spp); return dict(id=np.rint(a[...,0]*32).astype(np.uint8),off=((a[...,1]-.5)*2).astype(np.float16),dep=a[...,2]*100-60,al=a[...,3]>.5,n=(n[...,:3]*2-1).astype(np.float16),key=k[...,0].astype(np.float16),ao=b[...,1].astype(np.float16),glow=b[...,2].astype(np.float16))
KIND=dict(wood=lambda:simple('wo',21.,2.4,.9,(5,5,1.2)),iron=lambda:simple('ru',22.,5.),cloth=lambda:simple('cl',23.,2.6),stone=stonem,weed=lambda:simple('we',2.,3.),flesh=lambda:simple('fl',5.,2.2,1.1),slime=lambda:simple('sl',20.,2.,.5))
_kinds={}
class Things:
    """what else stands in a picture: made of things.py's shapes, put away again after it"""
    def __init__(s): s.o=[]
    def put(s,parts,rest=None):
        for i,(k,v,t,a) in enumerate(parts):
            if k not in _kinds: _kinds[k]=KIND[k]()
            s.o.append(rested(add_mesh(k,v,t,_kinds[k],smooth=k not in ('wood','iron')),v if rest is None else rest[i],a))
        return s
    def away(s):
        for o in s.o: m=o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(m)
        s.o=[]
UP2=np.array([0,.5,.8660254]); 
def bounds(objs,low=-.25,margin=4,at=(0,0,0)):
    lo,hi=np.full(2,1e9),np.full(2,-1e9)
    for o in objs:
        v=co(o)@np.array(o.matrix_world)[:3,:3].T-np.asarray(at,float); v=v[v[:,2]>low]
        if len(v): q=np.stack([v[:,0],-(v@UP2)],1)*DPU; lo=np.minimum(lo,q.min(0)); hi=np.maximum(hi,q.max(0))
    if hi[0]<lo[0]: return (-2,-2,2,2)         # (nothing of it is out of the ground)
    return tuple(int(x) for x in np.r_[np.floor(lo)-margin,np.ceil(hi)+margin])
def in_jaws(P,Q,S):
    """the stone he has bitten off, or the mast that jams him, where his jaws hold it"""
    import things as T
    def at(up,x=0,y=-.35): c=P.body(np.array([[x,y,1.2+up]])); d=P.body(np.array([[x+.1,y,1.2+up],[x,y+.1,1.2+up],[x,y,1.3+up]])); M=((d-c)/.1); M/=np.linalg.norm(M,axis=1,keepdims=True); return c[0],M.T
    k=S.get('bit')
    if k is not None and 3<=k<13:
        up=[0,0,0,3.7,4.3,4.7,4.8,4.8,4.7,4.6,4.4,4.2,4.0][k]; c,M=at(up,0,-1.7 if k<6 else -2.75); s=(10+3*(k-6))/LEN; tilt=T.turn((1,0,0),.42*min(1,(k-2)/3))
        if k<6: ps=[T.chunk()]; Q.put(T.turned(ps,M@tilt,c),[p[1] for p in ps])
        else:
            for r,x,z,a,sd in ((1.45,-.72-s,-(k-6)*.09,.34,5),(1.20,.86+s*.6,.42-(k-6)*.11,-.50,7)): ps=[T.chunk(r,.85,sd,.5)]; Q.put(T.turned(ps,M@tilt@T.turn((0,1,0),a),c+M@np.array([x,0,z])),[p[1] for p in ps])
    m=S.get('slab')
    if m==1: c,M=at(3.45,-.05,-1.35); ps=[T.chunk(2.15,.80,3,0.)]; Q.put(T.turned(ps,M@T.turn((0,1,0),.16)@T.turn((1,0,0),1.08),c),[p[1] for p in ps])
    elif m:
        for r_,sg,sd in ((1.25,-1,5),(1.05,1,7)): c,M=at(3.1-(m-2)*.8,sg*(.75+.35*(m-2)),-1.3); ps=[T.chunk(r_,.7,sd,.4)]; Q.put(T.turned(ps,M@T.turn((0,1,0),sg*(.5+.4*(m-2)))@T.turn((1,0,0),1.2),c),[p[1] for p in ps])
    m=S.get('mast')
    if m==1: c,M=at(3.75,0,-1.5); ps=T.mast(); Q.put(T.turned(ps,M@T.turn((0,1,0),.07)@T.turn((0,0,1),.10),c),[p[1] for p in ps])
    elif m:
        for sg in (-1,1): c,M=at(3.6-(m-2)*.9,sg*(1.7+.35*(m-2)),-1.4); ps=[T.wood([(0,0,0),(sg*1.0,0,.25),(sg*1.9,0,.2)],[.2,.19,.16],sd=4+sg,n=12)]; Q.put(T.turned(ps,M@T.turn((0,1,0),sg*.5*(m-2)),c),[p[1] for p in ps])
def draw_him(H,name,S,out):
    f=f'{out}/{name}.npz'
    if os.path.exists(f): return
    t=time.time(); P=Pose(**S['pose']); H.pose(P); Q=Things(); in_jaws(P,Q,S); low=S.get('low',-.25); box=bounds(H.all+Q.o,low); a=shoot(box,P.eye); np.savez_compressed(f+'.tmp.npz',eye=np.array(P.eye if P.eye else (np.nan,)*3,float),box=np.array(box),low=low,**a); os.replace(f+'.tmp.npz',f); Q.away(); say(name,box,round(time.time()-t,1))
if __name__=='__main__':
    import shots; out,part,of=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); os.makedirs(out,exist_ok=True); names=sys.argv[4:] or list(shots.SHOTS); H=Him()
    for i,n in enumerate(names):
        if i%of==part: draw_him(H,n,shots.SHOTS[n],out)
    say('ALL DONE')
