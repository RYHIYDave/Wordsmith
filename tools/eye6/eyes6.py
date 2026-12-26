# THE EYE ON HIS TONGUE as the owner said yes to it, all the ways it looks (eyes.py's list, its feelers and slime): the lids drawn out to a point, heavy above. python eyes6.py <out> <part> <of> [numbers]
from eyes import *
import eyes
ES=.80
def shape(X,Y,Z): 
    ax=np.abs(X); return smin(ell(np.stack([X,Y-.10*(1-(X/2)**2),Z],-1),(0,0,0),(2.20,1.03,1.20)),ell(np.stack([ax-1.75,Y+.02,Z+.10],-1),(0,0,0),(.98,.30,.55)),.35)
def slit6(X,Y,L):
    """how far from the opening: 1.14 as in the picture; less, the upper lid comes down"""
    k=np.clip(L/1.14,0.,1.2); up=.60*k-(.34*(1-k)); lo=.62*(.72+.28*k); w=1.32; arc=lambda h: (w*w+h*h)/(2*max(abs(h),1e-3)); ru=arc(up); rl=arc(lo); hi=np.hypot(X,Y/.94+(ru-abs(up)))-ru if up>0.02 else Y/.94-up*(1-(X/w)**2); return np.maximum(hi,np.hypot(X,Y/.94-(rl-lo))-rl)
def lids(L,h=.04):
    lo=np.array([-3.1,-1.7,-1.6],F); p=grid(lo,(3.1,1.8,1.7),h); X,Y,Z=p[...,0],p[...,1],p[...,2]; lens=shape(X,Y,Z); al=np.maximum(slit6(X,Y,L),-Z+.15); b=np.abs(lens)<.6; pb=p[b]; Xb,Yb,Zb=pb.T; q=pb+(0,8.7,4.9); w=fbm(q*1.5,3); th=np.arctan2(Yb*1.6,Xb); rd=np.hypot(Xb/2.05,Yb/1.12); a2=al[b]; af=np.maximum(slit6(Xb,Yb,1.14),-Zb+.15); fr=Zb>-.35; bare=np.clip(.06-af,0,.20)/.20
    cr=ridge(np.stack([np.cos(th)*3.1,np.sin(th)*3.1,rd*.55],-1).astype(F),2); brow=np.exp(-((Yb-.84)/.30)**2)*np.clip(1-np.abs(Xb)/2.1,0,1); bag=np.exp(-((Yb+.80)/.20)**2)*np.clip(1-np.abs(Xb)/1.8,0,1); fold=sum(a_*np.exp(-((af-c_-.05*w)/s_)**2) for c_,s_,a_ in ((.15,.10,.18),(.42,.10,.13),(.70,.09,.10))); cut=sum(a_*np.exp(-((af-c_-.05*w)/.045)**2) for c_,a_ in ((.29,.12),(.57,.10))); rag=np.clip(noise(q*np.array([2.4,2.4,1.0],F)+3)-.05,0,1)*.21*np.clip(rd*1.5-.75,0,1)
    o=lens[b]-(fold*np.where(Yb>0,1.5,1.)-cut)*fr*(1-bare)-.08*(cr-.45)*np.clip(rd*1.4-.35,0,1)*(1-.8*bare)-(.10*w+rag)*(1-.7*bare)-.30*brow*fr-.18*bag*fr; near=np.clip(1-np.abs(a2)/.30,0,1)*(Zb>.1); o=o-.10*near**2-.12*near*(Yb>0); o=smax(o,-(a2+.02),.07); g=lens.copy(); g[b]=o; v,t=mesh(g,lo,h); al2=np.maximum(slit6(v[:,0],v[:,1],L),-v[:,2]+.15); return v,t,np.clip(1-np.abs(al2)/.17,0,1)*(v[:,2]>.2)
def hung(f,seed):
    r_=np.random.default_rng(seed); A=[];B=[]
    def tube(Lq,C,R,m=9):
        T_,N_,B_=frames(C); g=np.linspace(0,2*np.pi,m,endpoint=False); n=sum(len(x[0]) for x in Lq); Lq.append((np.vstack([C[i]+np.outer(np.cos(g)*R[i],N_[i])+np.outer(np.sin(g)*R[i],B_[i]) for i in range(len(C))]),[(n+i*m+j,n+i*m+(j+1)%m,n+(i+1)*m+(j+1)%m) for i in range(len(C)-1) for j in range(m)]+[(n+i*m+j,n+(i+1)*m+(j+1)%m,n+(i+1)*m+j) for i in range(len(C)-1) for j in range(m)]))
    for x,l_ in ((-1.5,.95),(1.25,.80)): a=f(np.array([x,-.66,.35])); sw=r_.normal(size=2)*.16; t=np.linspace(0,1,16)[:,None]; C=a+t*np.array([0,0,-l_])+np.sin(t*np.pi*1.4)*np.array([sw[0],sw[1],0]); tube(A,C,.105*(1-t[:,0]*.9))
    for x,l_ in ((-1.42,.95),(1.02,1.8),(1.36,.7),(-.3,.45)): a=f(np.array([x,-.80+.10*x*x,.55-.12*x*x])); t=np.linspace(0,1,40); tube(B,a+np.outer(t,[0,0,-l_]),.032*(1.4-1.1*t)+.06*np.exp(-((t-.95)/.05)**2),8)
    j=lambda Lq:(np.vstack([q[0] for q in Lq]),np.array([x for q in Lq for x in q[1]])); return j(A),j(B)
if __name__=='__main__':
    out,part,of=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); deep='deep' in sys.argv; only=[int(x) for x in sys.argv[4:] if x!='deep']; LM={}; skinm=meat(); em=eyem(); fg=simple('fg',10.,2.5,.6); sl=simple('sl',20.,2.,.5); sv,st_=stub(); sv=sv*.95
    for i,(y,p,L,s,ro) in enumerate(LIST):
        fn=f'{out}/{"deep" if deep else "eye"}{i:02d}.npz'
        if i%of!=part or os.path.exists(fn) or (only and i not in only): continue
        t0=time.time()
        if L not in LM: v,t,e=lids(L); pt,_=pointy(v,t); LM[L]=(v,t,e,pt)
        v,t,e,pt=LM[L]; M=facing(y*.72,p*.62+.34,ro)*ES; G=facing(y,p*.9+.26,ro); O=[]; O.append(rested(add_mesh('lids',v@M.T,t,skinm,dict(lid=np.ones(len(v)),edge=e,pt=pt)),v+(0,8.7,4.9))); O.append(rested(add_mesh('stub',sv*ES,st_,skinm,dict(lid=np.zeros(len(sv)),edge=np.zeros(len(sv)),pt=np.full(len(sv),.5))),sv+(3,0,0)))
        bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,radius=1); o=bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(em); q=co(o)*(1.62,1.0,1.02); rested(o,q,dict(smooth=np.ones(len(q)),slit=np.full(len(q),.125*s/5))); moved(o,(q+(0,0,.02))@(facing(y*.9,p*.66+.335,ro)*ES).T); O.append(o)
        (av,at_),(bv,bt)=hung(lambda q:M@q,7+i//21); (bpy.data.objects.remove(O.pop(1)) if deep else None); (av,bv)=(av*0,bv*0) if deep else (av,bv); O.append(rested(add_mesh('fringe',av,at_,fg,dict(pt=np.full(len(av),.5))),av)); O.append(rested(add_mesh('drips',bv,bt,sl),bv)); E=M[:,2]/ES*2.2+(0,0,-.3); box=bounds(O,-99); a=shoot(box,E); np.savez_compressed(fn+'.tmp.npz',eye=E,box=np.array(box),low=-99,**a); os.replace(fn+'.tmp.npz',fn)
        for o in O: d=o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(d)
        say('eye',i,round(time.time()-t0,1))
    say('ALL DONE')
