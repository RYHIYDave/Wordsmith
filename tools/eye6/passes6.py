# the shapes only, one dot one look, no soft light: what lies where (which stuff, which tone of it, how far), and three hard lights
import sys,pickle,time,argparse; sys.path.insert(0,'.')
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
ap=argparse.ArgumentParser(); ap.add_argument('--zoom',type=float,default=1.16); ap.add_argument('--cx',type=float,default=0); ap.add_argument('--cy',type=float,default=4.004); ap.add_argument('--water',default='new'); ap.add_argument('--noarms',type=int,default=0); ap.add_argument('--fast',type=int,default=0); a=ap.parse_args()
from nodes import *; from sdf import *; import props; from scipy.spatial import cKDTree; from mathutils import Matrix, Vector
sc=bpy.context.scene; D=pickle.load(open('head.pkl','rb')); R=pickle.load(open('rest.pkl','rb')); M_=None
from mats import *
b=D['body']; add_mesh('body',b['v'],b['t'],hide(),dict(flesh=b['flesh'],lip=b['lip'])); t=D['teeth']; add_mesh('teeth',t['v'],t['t'],ivory(),dict(along=t['along'],old=t['old'])); t=R['tongue']; add_mesh('tongue',t['v'],t['t'],meat(),dict(lid=t['lid'],edge=t['edge']))
em=eyem(); E_=R['eye']; f,u_,C=(Vector([float(q) for q in E_[k]]) for k in ('f','up','C'))
def ball(S,cols,c): bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,radius=1); o=bpy.context.object; bpy.ops.object.shade_smooth(); o.data.transform(Matrix.Diagonal((*S,1))); o.data.materials.append(em); M=Matrix.Identity(4); M.col[0][:3],M.col[1][:3],M.col[2][:3]=cols; M.translation=c; return o,M
o,M=ball((1.62,1.0,1.02),(u_.cross(f),u_,f),C+f*.02); o.matrix_world=M@Matrix.Scale(E_['S'],4)
for L in D['lids']+R['lids']: v3=lambda q:Vector(map(float,q)); o,M=ball((1,1,1),(v3(L['x']),v3(L['y']),v3(L['n'])),v3(L['c']-L['n']*.52*L['r'])); o.matrix_world=M@Matrix.Scale(1.06*L['r'],4)
am,sm=armm(),suck()
if a.noarms: R['arms_']=R['arms']; [A.__setitem__('v',A['v']+np.array([0,-40,0])) or U.__setitem__('v',U['v']+np.array([0,-40,0])) for A,U in R['arms']]; D['lids']=[]; R['lids']=[]
for i,(A,U) in enumerate(R['arms']): add_mesh(f'arm{i}',A['v'],A['t'],am,dict(belly=A['belly'])); add_mesh(f'suck{i}',U['v'],U['t'],sm,dict(cup=U['cup']))
s=R['fringe']; add_mesh('fringe',s['v'],s['t'],simple('fg',10.,2.5,.6)); s=R['slime']; add_mesh('slime',s['v'],s['t'],simple('sl',20.,2.,.5)); s=R['roots']; add_mesh('roots',s['v'],s['t'],simple('rt',16.,2.2,.7)); import props6; props6.standing(); props6.pillars(stonem(),simple('ru',30.,2.,.1))
pts=np.vstack([m['v'][np.abs(m['v'][:,2])<.05][:,:2] for m in [b]+[A for A,_ in ([] if a.noarms else R['arms'])]]); k=cKDTree(pts); X,Y=np.meshgrid(np.arange(-18,18,.07),np.arange(-10,28,.07),indexing='ij'); v=np.stack([X.ravel(),Y.ravel(),np.zeros(X.size)],1); d,_=k.query(v[:,:2],workers=4); before=set(sc.collection.all_objects); props.plants(lambda x,y:0 if (-8.4<x<8.4 and -5.2<y+4.1<5.2) else k.query([x,y+4.1])[0])
for o in set(sc.collection.all_objects)-before: o.location=(0,4.1,0)
P3=np.stack([v[:,0]*.45,v[:,1]*1.5,v[:,0]*0],1).astype(np.float32); e_=np.maximum(np.maximum(np.abs(v[:,0])-7.3,np.abs(v[:,1])-4.7),0); d2=np.minimum(d,np.where(e_>0,e_,9)); v[:,2]=(.05*np.sin(d*7.0)*np.exp(-d*.62)+.022*fbm(P3,3)) if a.water=='new' else (.006*fbm(P3*.5,2)+.010*np.sin(d*5.2)*np.exp(-d*.5))
nx,ny=X.shape; I=np.arange(nx*ny).reshape(nx,ny); q=np.stack([I[:-1,:-1],I[1:,:-1],I[1:,1:],I[:-1,1:]],-1).reshape(-1,4); N=NT('mir'); mir=N.out(N.n('ShaderNodeBsdfGlossy',i={'Color':(1,1,1,1),'Roughness':0.})); N,P=base('wa'); wat=fin(N,29.,N.m2('SUBTRACT',N.m2('MULTIPLY',N.attr('shore'),2.),1.)); WA=add_mesh('water',v,q,mir,dict(shore=np.clip((d2 if a.water=='new' else np.minimum(d,cKDTree(np.array(props6.FOOT)).query(v[:,:2],workers=4)[0]*2.0+.12))/8.,0,1)))
# the stone floor (a stand-in for the hall of floor 10)
x0,x1,y0,y1,zt=-7.15,7.15,-4.62,4.62,.536; X,Y=np.meshgrid(np.arange(x0,x1+.01,.028),np.arange(y0,y1+.01,.028),indexing='ij'); s=.96; U=(X+Y*1.0)/np.sqrt(2)/s; V=(X-Y*1.0)/np.sqrt(2)/s
P3=np.stack([X,Y,X*0],-1).astype(np.float32); U=U+.035*fbm(P3*1.7,3); V=V+.035*fbm(P3*1.7+9,3); iu,iv=np.floor(U).astype(int),np.floor(V).astype(int); h=lambda i,j,s_: (np.sin(i*127.1+j*311.7+s_*74.7)*43758.5453)%1
e=np.minimum(np.minimum(U-iu,1-(U-iu)),np.minimum(V-iv,1-(V-iv))); g=np.clip(1-e/.075,0,1); Z=zt-.11*g**1.6+(h(iu,iv,1)-.5)*.10+((U-iu-.5)*(h(iu,iv,2)-.5)+(V-iv-.5)*(h(iu,iv,3)-.5))*.10+.025*fbm(P3*3,4); cr=np.abs(noise(P3*np.array([.9,.9,1],np.float32)+40)); ck=np.clip(1-cr/.018,0,1)*(h(iu,iv,5)>.55); Z=Z-.05*ck; edge=np.minimum(np.minimum(X-x0,x1-X),np.minimum(Y-y0,y1-Y))+.05*fbm(P3*1.4+5,4); Z=np.where(edge<.07,zt-.02-1.4*np.clip((.07-edge)/.05,0,1),Z); g=np.where(edge<.07,0,g)
nx,ny=X.shape; I=np.arange(nx*ny).reshape(nx,ny); q=np.stack([I[:-1,:-1],I[1:,:-1],I[1:,1:],I[:-1,1:]],-1).reshape(-1,4); add_mesh('stone',np.stack([X,Y,Z],-1).reshape(-1,3),q,stonem(),dict(groove=np.maximum(g,ck).ravel(),tone=h(iu,iv,4).ravel()))
bpy.ops.mesh.primitive_plane_add(size=1,location=(0,64,30)); p=bpy.context.object; p.name='skyp'; p.data.transform(Matrix.Diagonal((150,110,1,1))); p.data.materials.append(skym()); p.visible_camera=False; p.visible_diffuse=False; p.visible_shadow=False
c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=27.97*a.zoom; o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); o.location=(a.cx,-51.96,30+a.cy/math.cos(math.radians(30))); o.rotation_euler=(math.radians(60),0,0); sc.camera=o; c.clip_end=300
r=sc.render; r.engine='CYCLES'; cy=sc.cycles; cy.use_denoising=False; cy.use_adaptive_sampling=False; cy.pixel_filter_type='BOX'; cy.filter_width=.01; cy.diffuse_bounces=0; cy.glossy_bounces=1; cy.max_bounces=1; r.resolution_x=1266; r.resolution_y=585; sc.view_settings.view_transform='Raw'; r.image_settings.file_format='OPEN_EXR'; r.image_settings.color_depth='32'; r.film_transparent=False; r.use_persistent_data=True
W=NT('w',True); sc.world=W.m; W.out(W.n('ShaderNodeBackground',i={'Color':(0,0,0,1),'Strength':0.}))
out={}
def go(name,spp=1):
    T=time.time(); cy.samples=spp; r.filepath=__file__.replace('passes6.py',f'p_{a.water}_{name}.exr'); bpy.ops.render.render(write_still=True); im=bpy.data.images.load(r.filepath); z=np.empty(1266*585*4,np.float32); im.pixels.foreach_get(z); out[name]=z.reshape(585,1266,4)[::-1,:,:3].copy(); print(name,round(time.time()-T,1),flush=True)
go('id'); WA.data.materials[0]=wat; go('wat'); WA.data.materials[0]=mir
def ov(kind):
    N,P=base('ov'+kind); bn=N.bump(N.m2('ADD',N.noise(P,5,5,.65),N.m2('MULTIPLY',N.voro(P,6,'SMOOTH_F1'),-.6)),.55,.09)
    if kind=='n': S=N.n('ShaderNodeSeparateXYZ',i={'Vector':bn}).outputs; return N.out(N.n('ShaderNodeEmission',i={'Color':N.n('ShaderNodeCombineColor',i={j:N.m2('ADD',N.m2('MULTIPLY',S[j],.5),.5) for j in range(3)}).outputs[0]}))
    if kind=='ao': return N.out(N.n('ShaderNodeEmission',i={'Color':N.n('ShaderNodeAmbientOcclusion',samples=1,i={'Distance':1.1}).outputs['AO']}))
    return N.out(N.n('ShaderNodeBsdfDiffuse',i={'Color':(1,1,1,1),'Normal':bn}))
skins={o.name:(o.data.materials[0] if o.type=='MESH' and o.data.materials else None) for o in sc.collection.all_objects}
def skin(m):
    for o in sc.collection.all_objects:
        if o.type=='MESH' and o.name not in ('water','skyp'): o.data.materials[0]=m
skin(ov('n')); N0,P0=base('sm'); S0_=N0.n('ShaderNodeSeparateXYZ',i={'Vector':N0.n('ShaderNodeNewGeometry').outputs['Normal']}).outputs; smo=N0.out(N0.n('ShaderNodeEmission',i={'Color':N0.n('ShaderNodeCombineColor',i={j:N0.m2('ADD',N0.m2('MULTIPLY',S0_[j],.5),.5) for j in range(3)}).outputs[0]}))
for o in sc.collection.all_objects:
    if o.name.startswith('Sphere'): o.data.materials[0]=smo
go('n'); skin(ov('ao')); go('ao',5 if a.fast else 8); skin(ov('d')); p.hide_render=True
def sun(v,e): l=bpy.data.lights.new('s','SUN'); l.energy=e; l.angle=0; o=bpy.data.objects.new('s',l); sc.collection.objects.link(o); o.rotation_euler=(-Vector(v)).to_track_quat('-Z','Y').to_euler(); return o
s=sun((-.62,-.42,.70),math.pi); go('key'); s.hide_render=True; s=sun((.80,.50,.36),math.pi); go('rim'); s.hide_render=True
# the only warm light in the fen is his own eye
Lp=C+f*2.2+Vector((0,0,-.30)); point(tuple(Lp),2600,'#ffffff',.25)
go('glow',3 if a.fast else 8); WA.data.materials[0]=ov('d'); go('wglow',3 if a.fast else 8); WA.data.materials[0]=mir; print('eye',tuple(round(v,2) for v in C),tuple(round(v,2) for v in f))
np.savez(f'passes_{a.water}.npz',**out)
