# the shapes only, one dot one look, no soft light: what lies where (which stuff, which tone of it, how far), and three hard lights
import sys,pickle,time,argparse; sys.path.insert(0,'.')
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
ap=argparse.ArgumentParser(); ap.add_argument('--zoom',type=float,default=1.16); ap.add_argument('--cx',type=float,default=0); ap.add_argument('--cy',type=float,default=1.95); a=ap.parse_args()
from nodes import *; from sdf import *; import props; from scipy.spatial import cKDTree; from mathutils import Matrix, Vector
sc=bpy.context.scene; D=pickle.load(open('head.pkl','rb')); R=pickle.load(open('rest.pkl','rb')); M_=None
def fin(N,idv,off):
    z=N.n('ShaderNodeCameraData').outputs['View Z Depth']; c=N.n('ShaderNodeCombineColor',i={0:N.m2('DIVIDE',idv,32.),1:N.m2('ADD',N.m2('MULTIPLY',off,.5),.5,clamp=True),2:N.m2('DIVIDE',z,100.)}).outputs[0]; return N.out(N.n('ShaderNodeEmission',i={'Color':c}))
def pick(N,mask,a_,b_): return N.m2('ADD',N.m2('MULTIPLY',mask,b_),N.m2('MULTIPLY',N.m2('SUBTRACT',1.,mask),a_))     # b where mask is 1
def st(N,v,t): return N.m2('GREATER_THAN',v,t)
def base(name): N=NT(name); return N,N.obj()
def pt(N): return N.m2('MULTIPLY',N.m2('SUBTRACT',N.n('ShaderNodeNewGeometry').outputs['Pointiness'],.5),4.)
def up(N): return N.n('ShaderNodeSeparateXYZ',i={'Vector':N.n('ShaderNodeNewGeometry').outputs['Normal']}).outputs[2]
ce=lambda N,x:N.m2('SUBTRACT',x,.5)
def hide():
    N,P=base('h'); big=N.noise(N.scale(P,(1,1,.45)),.9,4); fine=N.noise(P,5,5,.65); fl=N.attr('flesh'); lip=N.attr('lip')
    moss=st(N,N.m2('MULTIPLY',N.noise(P,1.7,6,.7),N.ramp(up(N),(.1,0.),(.55,1.))),.52); spot=N.m2('LESS_THAN',N.voro(P,2.3),.17); i=pick(N,spot,pick(N,moss,1.,2.),3.)
    vein=N.m2('LESS_THAN',N.voro(N.scale(P,(1.1,1.1,.8)),1.9,'DISTANCE_TO_EDGE'),.028); i=pick(N,st(N,fl,.5),i,5.); i=pick(N,st(N,lip,.62),i,4.)
    o=N.m2('ADD',N.m2('ADD',N.m2('MULTIPLY',ce(N,big),1.1),N.m2('MULTIPLY',ce(N,fine),.55)),N.m2('MULTIPLY',pt(N),1.0)); o=N.m2('SUBTRACT',o,N.m2('MULTIPLY',N.m2('MULTIPLY',vein,fl),.45)); return fin(N,i,o)
def ivory():
    N,P=base('i'); al=N.attr('along'); old=N.attr('old'); lo_=N.noise(N.scale(P,(5,5,1.6)),1.7,4,.6); sk=N.noise(N.scale(P,(5,5,1.6)),2.4,5,.62); f=N.m2('ADD',al,N.m2('MULTIPLY',ce(N,lo_),.62)); f=N.m2('SUBTRACT',f,N.m2('MULTIPLY',ce(N,old),.16))
    cr=N.m2('MULTIPLY',N.m2('LESS_THAN',N.voro(N.scale(P,(1.6,1.6,.62)),2.0,'DISTANCE_TO_EDGE'),.052),st(N,old,.50)); pit=N.m2('MULTIPLY',st(N,N.noise(P,5,4),.68),st(N,old,.3))
    i=pick(N,N.m2('LESS_THAN',f,.40),7.,8.); i=pick(N,N.m2('LESS_THAN',f,.20),i,6.); o=N.m2('ADD',N.m2('MULTIPLY',ce(N,sk),.75),N.m2('MULTIPLY',ce(N,al),.60)); o=N.m2('SUBTRACT',o,N.m2('ADD',N.m2('MULTIPLY',cr,1.0),N.m2('MULTIPLY',pit,.45))); return fin(N,i,o)
def meat():
    N,P=base('m'); lid=N.attr('lid'); ed=N.attr('edge'); n1=N.noise(P,1.6,5,.62); fine=N.noise(P,5.5,5,.62); v=N.m2('LESS_THAN',N.voro(N.scale(P,(1,1,.7)),2.3,'DISTANCE_TO_EDGE'),.026)
    i=pick(N,st(N,lid,.5),9.,10.); i=pick(N,st(N,ed,.45),i,11.); o=N.m2('ADD',N.m2('ADD',N.m2('MULTIPLY',ce(N,n1),1.0),N.m2('MULTIPLY',ce(N,fine),.9)),N.m2('MULTIPLY',pt(N),.9)); return fin(N,i,N.m2('SUBTRACT',o,N.m2('MULTIPLY',v,.45)))
def eyem():
    N,P=base('e'); S=N.n('ShaderNodeSeparateXYZ',i={'Vector':P}).outputs; x,y=S[0],S[1]; M=N.m2; r=M('SQRT',M('ADD',M('MULTIPLY',x,x),M('MULTIPLY',y,y))); an=M('ARCTAN2',y,x)
    fv=N.n('ShaderNodeCombineXYZ',i={0:M('MULTIPLY',M('COSINE',an),3.4),1:M('MULTIPLY',M('SINE',an),3.4),2:M('MULTIPLY',r,.7)}).outputs[0]; fib=N.noise(fv,4.5,5,.72); isI=M('LESS_THAN',r,.63)
    vv=N.n('ShaderNodeVectorMath',operation='ADD',i={0:P,1:N.n('ShaderNodeVectorMath',operation='SCALE',i={0:N.noise(P,2.4,4,.6,col=True),'Scale':.55}).outputs[0]}).outputs[0]; ve=M('MULTIPLY',M('LESS_THAN',N.voro(N.scale(vv,(1.5,2.4,1)),1.6,'DISTANCE_TO_EDGE'),.030),M('GREATER_THAN',r,.74))
    pup=M('LESS_THAN',M('ABSOLUTE',x),M('MULTIPLY',.125,M('SUBTRACT',1.0,M('POWER',M('DIVIDE',M('ABSOLUTE',y),.60),2.2)))); i=pick(N,ve,12.,15.); i=pick(N,isI,i,13.); i=pick(N,pup,i,14.)
    oi=M('ADD',M('SUBTRACT',.75,M('MULTIPLY',r,2.1)),M('MULTIPLY',ce(N,fib),1.5)); ow=M('ADD',M('MULTIPLY',M('SUBTRACT',1.05,r),.6),M('MULTIPLY',ce(N,N.noise(P,2.5,4)),.7)); return fin(N,i,pick(N,isI,ow,oi))
def armm():
    N,P=base('a'); be=N.attr('belly'); n1=N.noise(P,1.1,5,.6); fine=N.noise(P,5,5,.65); sp=N.m2('LESS_THAN',N.voro(P,1.9),.20); i=pick(N,sp,16.,3.); i=pick(N,st(N,N.m2('ADD',be,N.m2('MULTIPLY',ce(N,fine),.35)),.50),i,17.); o=N.m2('ADD',N.m2('ADD',N.m2('MULTIPLY',ce(N,n1),1.1),N.m2('MULTIPLY',ce(N,fine),.9)),N.m2('MULTIPLY',pt(N),.9)); return fin(N,i,o)
def suck(): N,P=base('s'); cu=N.attr('cup'); f=N.noise(P,6,4); return fin(N,pick(N,st(N,cu,.5),18.,19.),N.m2('MULTIPLY',ce(N,f),.8))
def simple(name,idv,sc_=3.,amp=1.0,stretch=(1,1,1)): N,P=base(name); f=N.noise(N.scale(P,stretch),sc_,6,.65); return fin(N,idv,N.m2('MULTIPLY',ce(N,f),amp*2))
def stonem():
    N,P=base('st'); gr=N.attr('groove'); tn=N.attr('tone'); f=N.noise(P,3.0,6,.65); f2=N.noise(P,8,5); mo=st(N,N.m2('ADD',N.m2('MULTIPLY',N.noise(P,.5,5,.65),1.),N.m2('ADD',N.m2('MULTIPLY',gr,.16),N.m2('MULTIPLY',ce(N,f2),.18))),.60); o=N.m2('SUBTRACT',N.m2('ADD',N.m2('MULTIPLY',ce(N,tn),.75),N.m2('MULTIPLY',ce(N,f),1.1)),N.m2('MULTIPLY',st(N,gr,.45),.9)); return fin(N,pick(N,mo,26.,27.),o)
def skym():
    N,P=base('sk'); f=N.noise(N.scale(P,(.055,.13,1)),1.,6,.58,.35); y=N.n('ShaderNodeSeparateXYZ',i={'Vector':P}).outputs[1]; return fin(N,28.,N.m2('ADD',N.m2('MULTIPLY',ce(N,f),2.2),N.m2('MULTIPLY',y,.022)))
props.wood=lambda *k:simple('wo',21.,2.4,.9,(5,5,1.2)); props.rust=lambda:simple('ru',22.,5.); props.cloth=lambda *k:simple('cl',23.,2.6); props.reed=lambda:simple('re',25.,2.)
def leafm(): N,P=base('lf'); v=N.attr('vein'); f=N.noise(P,3.,5); return fin(N,24.,N.m2('ADD',N.m2('MULTIPLY',ce(N,f),1.1),N.m2('MULTIPLY',v,.35)))
props.leaf=leafm
b=D['body']; add_mesh('body',b['v'],b['t'],hide(),dict(flesh=b['flesh'],lip=b['lip'])); t=D['teeth']; add_mesh('teeth',t['v'],t['t'],ivory(),dict(along=t['along'],old=t['old'])); t=R['tongue']; add_mesh('tongue',t['v'],t['t'],meat(),dict(lid=t['lid'],edge=t['edge']))
em=eyem(); E_=R['eye']; f,u_,C=(Vector([float(q) for q in E_[k]]) for k in ('f','up','C'))
def ball(S,cols,c): bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,radius=1); o=bpy.context.object; bpy.ops.object.shade_smooth(); o.data.transform(Matrix.Diagonal((*S,1))); o.data.materials.append(em); M=Matrix.Identity(4); M.col[0][:3],M.col[1][:3],M.col[2][:3]=cols; M.translation=c; return o,M
o,M=ball((1.62,1.0,1.02),(Vector((1,0,0)),u_,f),C+f*.02); o.matrix_world=M
for L in D['lids']: v3=lambda q:Vector(map(float,q)); o,M=ball((1,1,1),(v3(L['x']),v3(L['y']),v3(L['n'])),v3(L['c']-L['n']*.52*L['r'])); o.matrix_world=M@Matrix.Scale(1.06*L['r'],4)
am,sm=armm(),suck()
for i,(A,U) in enumerate(R['arms']): add_mesh(f'arm{i}',A['v'],A['t'],am,dict(belly=A['belly'])); add_mesh(f'suck{i}',U['v'],U['t'],sm,dict(cup=U['cup']))
s=R['fringe']; add_mesh('fringe',s['v'],s['t'],simple('fg',10.,2.5,.6)); s=R['slime']; add_mesh('slime',s['v'],s['t'],simple('sl',20.,2.,.5)); props.stuck()
pts=np.vstack([m['v'][np.abs(m['v'][:,2])<.05][:,:2] for m in [b]+[A for A,_ in R['arms']]]); k=cKDTree(pts); X,Y=np.meshgrid(np.arange(-18,18,.07),np.arange(-15,24,.07),indexing='ij'); v=np.stack([X.ravel(),Y.ravel(),np.zeros(X.size)],1); d,_=k.query(v[:,:2],workers=4); props.plants(lambda x,y:0 if (-7.9<x<7.9 and -13.7<y<-3.8) else k.query([x,y])[0])
P3=np.stack([v[:,0]*.45,v[:,1]*1.5,v[:,0]*0],1).astype(np.float32); v[:,2]=.05*np.sin(d*7.0)*np.exp(-d*.62)+.022*fbm(P3,3)
nx,ny=X.shape; I=np.arange(nx*ny).reshape(nx,ny); q=np.stack([I[:-1,:-1],I[1:,:-1],I[1:,1:],I[:-1,1:]],-1).reshape(-1,4); N=NT('mir'); mir=N.out(N.n('ShaderNodeBsdfGlossy',i={'Color':(1,1,1,1),'Roughness':0.})); N,P=base('wa'); wat=fin(N,29.,N.m2('SUBTRACT',N.m2('MULTIPLY',N.attr('shore'),2.),1.)); WA=add_mesh('water',v,q,mir,dict(shore=np.clip(d/1.,0,1)))
# the stone floor (a stand-in for the hall of floor 10)
x0,x1,y0,y1,zt=-7.4,7.4,-13.2,-4.3,.62; X,Y=np.meshgrid(np.arange(x0,x1+.01,.028),np.arange(y0,y1+.01,.028),indexing='ij'); s=.96; U=(X+Y*1.0)/np.sqrt(2)/s; V=(X-Y*1.0)/np.sqrt(2)/s
P3=np.stack([X,Y,X*0],-1).astype(np.float32); U=U+.035*fbm(P3*1.7,3); V=V+.035*fbm(P3*1.7+9,3); iu,iv=np.floor(U).astype(int),np.floor(V).astype(int); h=lambda i,j,s_: (np.sin(i*127.1+j*311.7+s_*74.7)*43758.5453)%1
e=np.minimum(np.minimum(U-iu,1-(U-iu)),np.minimum(V-iv,1-(V-iv))); g=np.clip(1-e/.075,0,1); Z=zt-.11*g**1.6+(h(iu,iv,1)-.5)*.10+((U-iu-.5)*(h(iu,iv,2)-.5)+(V-iv-.5)*(h(iu,iv,3)-.5))*.10+.025*fbm(P3*3,4); cr=np.abs(noise(P3*np.array([.9,.9,1],np.float32)+40)); ck=np.clip(1-cr/.018,0,1)*(h(iu,iv,5)>.55); Z=Z-.05*ck; edge=np.minimum(np.minimum(X-x0,x1-X),np.minimum(Y-y0,y1-Y))+.10*fbm(P3*1.4+5,4); Z=np.where(edge<.10,Z-1.4*np.clip((.10-edge)/.10,0,1),Z)
nx,ny=X.shape; I=np.arange(nx*ny).reshape(nx,ny); q=np.stack([I[:-1,:-1],I[1:,:-1],I[1:,1:],I[:-1,1:]],-1).reshape(-1,4); add_mesh('stone',np.stack([X,Y,Z],-1).reshape(-1,3),q,stonem(),dict(groove=np.maximum(g,ck).ravel(),tone=h(iu,iv,4).ravel()))
bpy.ops.mesh.primitive_plane_add(size=1,location=(0,60,30)); p=bpy.context.object; p.name='skyp'; p.data.transform(Matrix.Diagonal((150,110,1,1))); p.data.materials.append(skym()); p.visible_camera=False; p.visible_diffuse=False; p.visible_shadow=False
c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=27.97*a.zoom; o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); o.location=(a.cx,-51.96,30+a.cy/math.cos(math.radians(30))); o.rotation_euler=(math.radians(60),0,0); sc.camera=o; c.clip_end=300
r=sc.render; r.engine='CYCLES'; cy=sc.cycles; cy.use_denoising=False; cy.use_adaptive_sampling=False; cy.pixel_filter_type='BOX'; cy.filter_width=.01; cy.diffuse_bounces=0; cy.glossy_bounces=1; cy.max_bounces=1; r.resolution_x=1266; r.resolution_y=585; sc.view_settings.view_transform='Raw'; r.image_settings.file_format='OPEN_EXR'; r.image_settings.color_depth='32'; r.film_transparent=False; r.use_persistent_data=True
W=NT('w',True); sc.world=W.m; W.out(W.n('ShaderNodeBackground',i={'Color':(0,0,0,1),'Strength':0.}))
out={}
def go(name,spp=1):
    T=time.time(); cy.samples=spp; r.filepath=__file__.replace('passes.py',f'p_{name}.exr'); bpy.ops.render.render(write_still=True); im=bpy.data.images.load(r.filepath); z=np.empty(1266*585*4,np.float32); im.pixels.foreach_get(z); out[name]=z.reshape(585,1266,4)[::-1,:,:3].copy(); print(name,round(time.time()-T,1),flush=True)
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
go('n'); skin(ov('ao')); go('ao',14); skin(ov('d')); p.hide_render=True
def sun(v,e): l=bpy.data.lights.new('s','SUN'); l.energy=e; l.angle=0; o=bpy.data.objects.new('s',l); sc.collection.objects.link(o); o.rotation_euler=(-Vector(v)).to_track_quat('-Z','Y').to_euler(); return o
s=sun((-.62,-.42,.70),math.pi); go('key'); s.hide_render=True; s=sun((.80,.50,.36),math.pi); go('rim'); s.hide_render=True
# the only warm light in the fen is his own eye
Lp=C+f*2.3+Vector((0,0,-.35)); point(tuple(Lp),2600,'#ffffff',.25)
go('glow',14); WA.data.materials[0]=ov('d'); go('wglow',14); WA.data.materials[0]=mir; print('eye',tuple(round(v,2) for v in C),tuple(round(v,2) for v in f))
np.savez('passes.npz',**out)
