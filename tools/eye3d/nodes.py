import bpy, numpy as np, math
class NT:
    """a short way to write shader nodes"""
    def __init__(s,name,world=False):
        if world: m=bpy.data.worlds.new(name)
        else: m=bpy.data.materials.new(name)
        m.use_nodes=True; s.m=m; s.t=m.node_tree; s.t.nodes.clear()
    def n(s,ty,**k):
        x=s.t.nodes.new(ty); inp=k.pop('i',{})
        for a,b in k.items(): setattr(x,a,b)
        for a,b in inp.items(): s.set(x,a,b)
        return x
    def set(s,x,a,b):
        sk=x.inputs[a]
        if isinstance(b,bpy.types.NodeSocket): s.t.links.new(b,sk)
        elif isinstance(b,bpy.types.Node): s.t.links.new(b.outputs[0],sk)
        else:
            try: sk.default_value=b
            except Exception: sk.default_value=(*b,1) if len(b)==3 else b
    def attr(s,name): return s.n('ShaderNodeAttribute',attribute_name=name).outputs['Fac']
    def attrc(s,name): return s.n('ShaderNodeAttribute',attribute_name=name).outputs['Color']
    def obj(s): return s.n('ShaderNodeTexCoord').outputs['Object']
    def scale(s,v,k,off=(0,0,0)): return s.n('ShaderNodeMapping',i={'Vector':v,'Scale':k if hasattr(k,'__len__') else (k,)*3,'Location':off}).outputs[0]
    def noise(s,v,sc,det=5,rough=.55,dist=0,col=False): 
        x=s.n('ShaderNodeTexNoise',i={'Vector':v,'Scale':sc,'Detail':det,'Roughness':rough,'Distortion':dist}); return x.outputs[1 if col else 0]
    def voro(s,v,sc,feat='F1',out='Distance',rnd=1): return s.n('ShaderNodeTexVoronoi',feature=feat,i={'Vector':v,'Scale':sc,'Randomness':rnd}).outputs[out]
    def ramp(s,f,*st):
        x=s.n('ShaderNodeValToRGB'); s.t.links.new(f,x.inputs[0]); e=x.color_ramp.elements
        while len(e)<len(st): e.new(.5)
        for el,(p,c) in zip(e,st):
            el.position=p; el.color=(*hexc(c),1) if isinstance(c,str) else ((c,c,c,1) if not hasattr(c,'__len__') else (*c,1))
        return x.outputs[0]
    def m2(s,op,a,b=0.5,c=0.5,clamp=False):
        x=s.n('ShaderNodeMath',operation=op,use_clamp=clamp)
        for k,v in enumerate((a,b,c)): s.set(x,k,v)
        return x.outputs[0]
    def mix(s,f,a,b,mode='MIX'):
        x=s.n('ShaderNodeMix',data_type='RGBA',blend_type=mode); s.set(x,0,f); s.set(x,6,hexc(a) if isinstance(a,str) else a); s.set(x,7,hexc(b) if isinstance(b,str) else b); return x.outputs[2]
    def bump(s,h,st,d=.05,n=None):
        x=s.n('ShaderNodeBump',i={'Height':h,'Strength':st,'Distance':d}); 
        if n: s.set(x,'Normal',n)
        return x.outputs[0]
    def out(s,sh,disp=None):
        ty='ShaderNodeOutputWorld' if isinstance(s.m,bpy.types.World) else 'ShaderNodeOutputMaterial'
        o=s.n(ty,i={'Surface':sh}); return s.m
    def bsdf(s,**k):
        x=s.n('ShaderNodeBsdfPrincipled')
        for a,b in k.items(): s.set(x,a.replace('_',' '),b)
        return x
def hexc(h):
    h=h.lstrip('#'); v=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in v)
def add_mesh(name,v,t,mat,attrs={},smooth=True,col=None):
    me=bpy.data.meshes.new(name); v=np.asarray(v,np.float32); t=np.asarray(t,np.int32)
    me.vertices.add(len(v)); me.vertices.foreach_set('co',v.ravel()); k=t.shape[1]; me.loops.add(t.size); me.loops.foreach_set('vertex_index',t.ravel()); me.polygons.add(len(t))
    me.polygons.foreach_set('loop_start',np.arange(0,t.size,k,dtype=np.int32)); me.polygons.foreach_set('loop_total',np.full(len(t),k,np.int32)); me.update(calc_edges=True)
    for a,b in attrs.items(): me.attributes.new(a,'FLOAT','POINT').data.foreach_set('value',np.asarray(b,np.float32))
    me.polygons.foreach_set('use_smooth',np.full(len(t),smooth)); me.materials.append(mat); o=bpy.data.objects.new(name,me); (col or bpy.context.scene.collection).objects.link(o); return o
def area(loc,to,size,e,c,name='a'):
    from mathutils import Vector
    l=bpy.data.lights.new(name,'AREA'); l.size=size; l.energy=e; l.color=hexc(c); o=bpy.data.objects.new(name,l); bpy.context.scene.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def point(loc,e,c,r=.3,name='p'):
    l=bpy.data.lights.new(name,'POINT'); l.energy=e; l.color=hexc(c); l.shadow_soft_size=r; o=bpy.data.objects.new(name,l); bpy.context.scene.collection.objects.link(o); o.location=loc; return o
