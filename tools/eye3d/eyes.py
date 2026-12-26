# THE EYE ON HIS TONGUE, all the ways it looks: seven sides in three heights, shut by steps, its pupil a thread, on its side in the stone (src/art/eye_feast.ts
# EYES has the list). Its lids are the approved picture's; how far they stand open is told. Its own light lies on it. python eyes.py <out dir> <part> <of>
from bake import *; import geo2
YAW=[-.9,-.6,-.3,0,.3,.6,.9]; PITCH=[.12,-.28,-.75]; LIST=[(y,p,1.14,5,0) for p in PITCH for y in YAW]+[(0,-.28,l,5,0) for l in (.7,.4,.08)]+[(y,-.42,1.2,s,0) for s in (2.6,1.1) for y in YAW]+[(q*.7,.2,l,9,q) for q in (-.5,.5) for l in (1.15,.5)]
R0=np.array([2.05,1.12,1.18])
def slit(X,Y,L):
    """how far from the opening between the lids. `L` a number: both alike; (upper, lower): how high each stands in the middle, its own arc"""
    if isinstance(L,tuple): b=1-(X/1.50)**2; g=lambda k: np.sqrt(1+(2*k*X/2.25)**2); return np.maximum((Y-L[0]*b)/g(L[0]),(L[1]*b-Y)/g(L[1]))
    h=.64*L/.92; w=1.385; c=(w*w-h*h)/(2*h); r_=c+h; return np.maximum(np.hypot(X,Y/.92+c)-r_,np.hypot(X,Y/.92-c)-r_)
def lids(L,h=.042):
    """the lids round their slit, in the eye's own space: X across, Y up, Z the way it looks"""
    lo=np.array([-2.5,-1.7,-1.6],F); p=grid(lo,(2.5,1.8,1.7),h); X,Y,Z=p[...,0],p[...,1],p[...,2]; lens=ell(p,(0,0,0),R0); al=np.maximum(slit(X,Y,L),-Z+.15); b=np.abs(lens)<.6; pb=p[b]; Xb,Yb,Zb=pb.T; w=fbm(pb*1.5+(0,1.2,8.7),3); th=np.arctan2(Yb*1.6,Xb); rd=np.hypot(Xb/2.05,Yb/1.12); a2=al[b]; fr=Zb>-.35; own=isinstance(L,tuple); af=slit(Xb,Yb,1.22) if own else a2; bare=np.clip(.06-af,0,.20)/.20 if own else 0.          # (a lid that has come down: its folds stay at the brow, over the ball it is smooth)
    cr=ridge(np.stack([np.cos(th)*3.1,np.sin(th)*3.1,rd*.55],-1).astype(F),2); brow=np.exp(-((Yb-.86)/.26)**2)*np.clip(1-np.abs(Xb)/2,0,1); bag=np.exp(-((Yb+.88)/.22)**2)*np.clip(1-np.abs(Xb)/1.8,0,1); fold=sum(a_*np.exp(-((af-c_-.05*w)/s_)**2) for c_,s_,a_ in ((.16,.10,.17),(.44,.09,.10),(.70,.08,.07))); cut=sum(a_*np.exp(-((af-c_-.05*w)/.045)**2) for c_,a_ in ((.31,.10),(.58,.07))); vn=np.clip(ridge(np.stack([Xb*.75+w*.5,Yb*.75,Zb*.75],-1).astype(F)+13,1)-.80,0,1)*.55
    o=lens[b]-(fold*np.where(Yb>0,1.5,1.)-cut)*fr*(1-bare)-(.05*(cr-.45)*np.clip(rd*1.4-.35,0,1)+.16*w+vn)*(1-.85*bare)-.30*brow*fr-.24*bag*fr; near=np.clip(1-np.abs(a2)/.30,0,1)*(Zb>.1); o=smax(o-.10*near**2,-(a2+.02),.07); g=lens.copy(); g[b]=o; v,t=mesh(g,lo,h); al2=slit(v[:,0],v[:,1],L); return v,t,np.clip(1-np.abs(al2)/.22,0,1)*(v[:,2]>.2)
def stub(n=26):
    t=np.linspace(0,1,40); C=np.stack([.10*np.sin(t*3),.30*t+.1,-1.75*t],1); from things import wood; T_,N_,B_=frames(C); g=np.linspace(0,2*np.pi,n,endpoint=False); V=[]
    for i in range(40): q=C[i]+np.outer(np.cos(g),N_[i])*.5+np.outer(np.sin(g),B_[i])*.5; k=.52+.10*(1-t[i])+.06*np.cos(g*7+t[i]*3)+.05*np.cos(t[i]*17)+.10*fbm((q*2).astype(F),2); V.append(C[i]+(np.outer(np.cos(g),N_[i])+np.outer(np.sin(g),B_[i]))*k[:,None])
    return np.vstack(V),np.array([f for i in range(39) for j in range(n) for f in ((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n),(i*n+j,(i+1)*n+(j+1)%n,(i+1)*n+j))])
def hung(f,seed):
    """feelers and slime under it, from the lower lid, hanging down whichever way it looks"""
    r_=np.random.default_rng(seed); A=[];B=[]
    def tube(L,C,R,m=9):
        T_,N_,B_=frames(C); g=np.linspace(0,2*np.pi,m,endpoint=False); n=sum(len(x[0]) for x in L); L.append((np.vstack([C[i]+np.outer(np.cos(g)*R[i],N_[i])+np.outer(np.sin(g)*R[i],B_[i]) for i in range(len(C))]),[(n+i*m+j,n+i*m+(j+1)%m,n+(i+1)*m+(j+1)%m) for i in range(len(C)-1) for j in range(m)]+[(n+i*m+j,n+(i+1)*m+(j+1)%m,n+(i+1)*m+j) for i in range(len(C)-1) for j in range(m)]))
    for x in (-1.75,-1.42,-1.02,-.62,.70,1.08,1.45,1.78): x+=r_.normal()*.05; l_=r_.uniform(.55,1.25)*(1.15-.25*abs(x)); a=f(np.array([x,-.80+.20*x*x*.5,.35-.10*x*x])); sw=r_.normal(size=2)*.22; t=np.linspace(0,1,16)[:,None]; C=a+t*np.array([np.sign(x)*.10,-.10,-l_])+np.sin(t*np.pi*r_.uniform(1.1,1.7))*np.array([sw[0],sw[1],0]); tube(A,C,.115*(1-t[:,0]**1.5*.80)*(1+.10*np.cos(t[:,0]*40)))
    for k in range(9): x=r_.uniform(-1.5,1.5); l_=r_.uniform(.4,1.5); a=f(np.array([x,-.86+.09*x*x,.55-.12*x*x])); t=np.linspace(0,1,40); rad=r_.uniform(.02,.036); tube(B,a+np.outer(t,[0,0,-l_]),rad*(1.4-1.1*t)+rad*2.*np.exp(-((t-.95)/.05)**2),8)
    j=lambda L:(np.vstack([q[0] for q in L]),np.array([x for q in L for x in q[1]])); return j(A),j(B)
def way(y,p): return np.array([np.sin(y)*np.cos(p),-np.cos(y)*np.cos(p),np.sin(p)])
def facing(y,p,roll=0.):
    f=way(y,p); x=np.cross(f,[0,0,1.]); x/=np.linalg.norm(x); u=np.cross(x,f); c,s=np.cos(roll),np.sin(roll); return np.stack([x*c+u*s,-x*s+u*c,f],1)
if __name__=='__main__':
    out,part,of=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); LM={}; skinm=meat(); em=eyem(); fg=simple('fg',10.,2.5,.6); sl=simple('sl',20.,2.,.5); sv,st_=stub()
    for i,(y,p,L,s,ro) in enumerate(LIST):
        fn=f'{out}/eye{i:02d}.npz'
        if i%of!=part or os.path.exists(fn): continue
        t0=time.time()
        if L not in LM: v,t,e=lids(L); pt,_=pointy(v,t); LM[L]=(v,t,e,pt)
        v,t,e,pt=LM[L]; M=facing(y*.72,p*.62+.34,ro); G=facing(y,p*.9+.26,ro); O=[]; O.append(rested(add_mesh('lids',v@M.T,t,skinm,dict(lid=np.ones(len(v)),edge=e,pt=pt)),v+(0,1.2,8.7))); O.append(rested(add_mesh('stub',sv,st_,skinm,dict(lid=np.zeros(len(sv)),edge=np.zeros(len(sv)),pt=np.full(len(sv),.5))),sv+(3,0,0)))
        bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,radius=1); o=bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(em); q=co(o)*(1.62,1.0,1.02); rested(o,q,dict(smooth=np.ones(len(q)),slit=np.full(len(q),.125*s/5))); moved(o,(q+(0,0,.02))@(facing(y*.9,p*.66+.335,ro) if 1 else G).T); O.append(o)
        (av,at_),(bv,bt)=hung(lambda q:M@q,7+i//21); O.append(rested(add_mesh('fringe',av,at_,fg,dict(pt=np.full(len(av),.5))),av)); O.append(rested(add_mesh('drips',bv,bt,sl),bv)); E=M[:,2]*2.3+(0,0,-.35); box=bounds(O,-99); a=shoot(box,E); np.savez_compressed(fn+'.tmp.npz',eye=E,box=np.array(box),low=-99,**a); os.replace(fn+'.tmp.npz',fn)
        for o in O: d=o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(d)
        say('eye',i,round(time.time()-t0,1))
    say('ALL DONE')
