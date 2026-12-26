# the stuffs he is made of: every dot of a shape says which stuff it is, which tone of it, and how far off (passes.py for the still picture, bake.py for the game)
import props
from nodes import *
REST=False       # True: the drawing on a shape is asked at the place where each point lay before he was posed (attributes rest, pt, up), so that it goes with him
def fin(N,idv,off):
    z=N.n('ShaderNodeCameraData').outputs['View Z Depth']; c=N.n('ShaderNodeCombineColor',i={0:N.m2('DIVIDE',idv,32.),1:N.m2('ADD',N.m2('MULTIPLY',off,.5),.5,clamp=True),2:N.m2('DIVIDE',z,100.)}).outputs[0]; return N.out(N.n('ShaderNodeEmission',i={'Color':c}))
def pick(N,mask,a_,b_): return N.m2('ADD',N.m2('MULTIPLY',mask,b_),N.m2('MULTIPLY',N.m2('SUBTRACT',1.,mask),a_))     # b where mask is 1
def st(N,v,t): return N.m2('GREATER_THAN',v,t)
def base(name): N=NT(name); return N,(N.n('ShaderNodeAttribute',attribute_name='rest').outputs['Vector'] if REST else N.obj())
def pt(N): return N.m2('MULTIPLY',N.m2('SUBTRACT',N.attr('pt'),.5),4.) if REST else N.m2('MULTIPLY',N.m2('SUBTRACT',N.n('ShaderNodeNewGeometry').outputs['Pointiness'],.5),4.)
def up(N): return N.attr('up') if REST else N.n('ShaderNodeSeparateXYZ',i={'Vector':N.n('ShaderNodeNewGeometry').outputs['Normal']}).outputs[2]
ce=lambda N,x:N.m2('SUBTRACT',x,.5)
def hide():
    N,P=base('h'); big=N.noise(N.scale(P,(1,1,.45)),.9,4); fine=N.noise(P,5,5,.65); fl=N.attr('flesh'); lip=N.attr('lip')
    moss=st(N,N.m2('MULTIPLY',N.noise(P,1.7,6,.7),N.ramp(up(N),(.1,0.),(.55,1.))),.575); spot=N.m2('LESS_THAN',N.voro(P,2.3),.17); i=pick(N,spot,pick(N,moss,1.,2.),3.)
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
    pup=M('LESS_THAN',M('ABSOLUTE',x),M('MULTIPLY',N.attr('slit') if REST else .125,M('SUBTRACT',1.0,M('POWER',M('DIVIDE',M('ABSOLUTE',y),.60),2.2)))); i=pick(N,ve,12.,15.); i=pick(N,isI,i,13.); i=pick(N,pup,i,14.)
    oi=M('ADD',M('SUBTRACT',.75,M('MULTIPLY',r,2.1)),M('MULTIPLY',ce(N,fib),1.5)); ow=M('ADD',M('MULTIPLY',M('SUBTRACT',1.05,r),.6),M('MULTIPLY',ce(N,N.noise(P,2.5,4)),.7)); return fin(N,i,pick(N,isI,ow,oi))
def armm():
    N,P=base('a'); be=N.attr('belly'); n1=N.noise(P,1.1,5,.6); fine=N.noise(P,5,5,.65); sp=N.m2('LESS_THAN',N.voro(P,1.9),.20); mo=st(N,N.m2('MULTIPLY',N.noise(P,1.5,6,.7),N.ramp(up(N),(.30,.25),(.75,1.))),.47); i=pick(N,sp,pick(N,mo,16.,2.),3.); i=pick(N,st(N,N.m2('ADD',be,N.m2('MULTIPLY',ce(N,fine),.35)),.50),i,17.); o=N.m2('ADD',N.m2('ADD',N.m2('MULTIPLY',ce(N,n1),1.1),N.m2('MULTIPLY',ce(N,fine),.9)),N.m2('MULTIPLY',pt(N),.9)); return fin(N,i,o)
def suck(): N,P=base('s'); cu=N.attr('cup'); f=N.noise(P,6,4); return fin(N,pick(N,st(N,cu,.5),18.,19.),N.m2('MULTIPLY',ce(N,f),.8))
def simple(name,idv,sc_=3.,amp=1.0,stretch=(1,1,1)): N,P=base(name); f=N.noise(N.scale(P,stretch),sc_,6,.65); return fin(N,idv,N.m2('MULTIPLY',ce(N,f),amp*2))
def stonem():
    N,P=base('st'); gr=N.attr('groove'); tn=N.attr('tone'); f=N.noise(P,3.0,6,.65); f2=N.noise(P,8,5); mo=st(N,N.m2('ADD',N.m2('MULTIPLY',N.noise(P,.5,5,.65),1.),N.m2('ADD',N.m2('MULTIPLY',gr,.16),N.m2('MULTIPLY',ce(N,f2),.18))),.60); o=N.m2('SUBTRACT',N.m2('ADD',N.m2('MULTIPLY',ce(N,tn),.75),N.m2('MULTIPLY',ce(N,f),1.1)),N.m2('MULTIPLY',st(N,gr,.45),.9)); return fin(N,pick(N,mo,26.,27.),o)
def skym():
    N,P=base('sk'); f=N.noise(N.scale(P,(.055,.13,1)),1.,6,.58,.35); y=N.n('ShaderNodeSeparateXYZ',i={'Vector':P}).outputs[1]; return fin(N,28.,N.m2('ADD',N.m2('MULTIPLY',ce(N,f),2.2),N.m2('MULTIPLY',y,.022)))
props.wood=lambda *k:simple('wo',21.,2.4,.9,(5,5,1.2)); props.rust=lambda:simple('ru',22.,5.); props.cloth=lambda *k:simple('cl',23.,2.6); props.reed=lambda:simple('re',25.,2.)
def leafm(): N,P=base('lf'); v=N.attr('vein'); f=N.noise(P,3.,5); return fin(N,24.,N.m2('ADD',N.m2('MULTIPLY',ce(N,f),1.1),N.m2('MULTIPLY',v,.35)))
props.leaf=leafm
