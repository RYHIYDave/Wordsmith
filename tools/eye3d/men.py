# THE DROWNED WHO WALK IN HIM: soldiers he swallowed: bones in rusted plate, a rotted coat hanging in strips, a kettle hat, weed for hair, two gold sparks. What they do
# (walk 8, wake 6, strike 6, fall 5, each from five sides; then the same with a spear) is counted as eye_belly_draw.gd DOES has it. python men.py <raw dir> <part> <of>
from belly import *
DO=[('walk',8),('wake',6),('strike',6),('fall',5)]; TURNS=[0,.8,1.57,2.36,3.14]; TAU=2*np.pi; S=1.10*L_
LIST=[(d,k,f,sp) for sp in (0,1) for d,n in DO for f in TURNS for k in range(n)]
def sm(a,b,v): u=np.clip((v-a)/(b-a),0,1); return u*u*(3-2*u)
def man(do,k,sp):
    rise=0;lean=.16;st_=0;aL=.55;aR=.5;fall=0
    if do=='walk': st_=k/8*TAU; lean=.2+.05*np.sin(st_*2); aL=.7+.2*np.sin(st_); aR=.6-.2*np.sin(st_)
    if do=='wake': u=sm(-.5,5,k); rise=-80*(1-u); lean=.75*(1-u)+.14; aL=1.7-u; aR=1.4-.8*u
    if do=='strike': st_=[0,.3,.6,1.5,1.5,.8][k]; lean=[0,-.2,-.32,.62,.7,.36][k]; aR=[1.1,2.1,2.6,.7,.35,.5][k]; aL=[.5,.2,.1,.9,1,.7][k]
    if do=='fall': fall=k/4; lean=.3+1.05*fall; rise=-24*fall*fall; aL=1.3; aR=.2
    def b(p):
        p=np.asarray(p,float); h=np.maximum(0,p[...,1]-34); a=lean*np.minimum(1,h/22); y=np.where(p[...,1]<=34,p[...,1],34+h*np.cos(a)-p[...,2]*np.sin(a)*.4)*(1-.42*fall); z=p[...,2]+h*np.sin(a); return np.stack([p[...,0]*S,-z*S,y*S+rise*L_],-1)
    P=[]; R0=lambda *r: np.array(r)*S; rod=lambda a,c,r,kd,sd,n=8: P.append((kd,)+wood(b(np.linspace(a,c,6)),R0(*np.atleast_1d(r)),1.,sd,n,split=0.)[1:]); f8=lambda v: dict(pt=np.full(len(v),.5))
    for e in (-1,1):
        q=st_+(np.pi if e>0 else 0); f=np.sin(q); up=max(0,np.cos(q))*(6 if do=='walk' else 0); kn=(e*8,18+up,f*9+4); ft=(e*8.5,3+up,f*16-1); rod((e*6,37,0),kn,(6.2,5.0,4.4),'weed',3+e); rod(kn,ft,(4.6,3.8,3.2),'bone' if e<0 else 'mail',5+e); rod((kn[0],kn[1]-2.4,kn[2]),(kn[0],kn[1]+2.6,kn[2]),(5.6,5.2),'mail',7+e); rod((ft[0],ft[1]-1,ft[2]-4),(ft[0],ft[1]-1.4,ft[2]+11),(3.6,4.2,2.2),'hide',8+e)
    g,v=np.meshgrid(np.linspace(0,TAU,41),np.linspace(0,1,20),indexing='ij'); lat=lambda r,y,sq=.78: b(np.stack([np.sin(g)*r,y,np.cos(g)*r*sq],-1)); wv=fbm(np.stack([np.cos(g)*1.7,np.sin(g)*1.7,v*0],-1).astype(F)+5,2); fo=np.cos(g*9+3*wv); X=lat(8.8+4.6*v+1.1*fo*v,41-(25+15*wv)*v); kd,vv,t,at=surf(X,'cloth'); hole=noise((np.stack([g*2.2,v*1.3,g*0],-1).reshape(-1,3)+3).astype(F)); keep=(np.minimum(hole[t].max(1),9)<.42)&~((np.cos(g*5+7*wv).reshape(-1)[t]>.72)&(v.reshape(-1)[t]>.45)).any(1); P.append((kd,vv,t[keep],at))
    X=lat(9.8+3.6*np.sin(v*2.2)+.5*np.cos(g),38+21*v); kd,vv,t,at=surf(X,'mail',True); c=np.stack([np.sin(g)*1.,v*1.8,np.cos(g)],-1).reshape(-1,3)[t].mean(1); rust=(np.hypot(c[:,0]-.35,c[:,1]-.75)>.36)|(c[:,2]<0); P.append((kd,vv,t[rust],at)); P.append(('raw',)+surf(lat(8.4+2.6*np.sin(v*2.2),38+20*v),'raw',True)[1:])
    for i in range(4): P.append(('bone',)+wood(b(np.stack([np.sin(np.linspace(-.5,1.3,8))*11.2,43.5+i*4+0*np.linspace(0,1,8),np.cos(np.linspace(-.5,1.3,8))*9.0],1)),R0(1.15),1.,i,6,split=0.)[1:])
    P.append(('hide',)+wood(b(np.stack([np.sin(np.linspace(0,TAU,17))*11.3,39.5+0*np.linspace(0,1,17),np.cos(np.linspace(0,TAU,17))*8.9],1)),R0(1.7),1.,4,7,split=0.)[1:])
    for e in (-1,1):
        A_=aL if e<0 else aR; sh=np.array([e*14,55,0.]); el=np.array([e*18,55-16*np.cos(A_),14*np.sin(A_)]); ha=np.array([e*15,55-28*np.cos(A_*1.25),28*np.sin(A_*1.1)+4]); rod(sh,el,(4.4,3.6),'mail',9+e); rod(el,ha,(2.6,1.9,2.2),'bone',11+e); q=(ha-el)/np.linalg.norm(ha-el); 
        for j in range(3): rod(ha+(j-1)*np.array([1.3,0,0]),ha+q*4.6+(j-1)*np.array([1.6,0,0])+(0,-1.2,1.2),(1.0,.7),'bone',20+j,6)
        G_,V_=np.meshgrid(np.linspace(0,TAU,22),np.linspace(0,1,9),indexing='ij'); pa=np.stack([e*14.5+np.sin(G_)*8.6*np.sin(V_*1.6),50.5+8.4*np.cos(V_*1.6),np.cos(G_)*8.*np.sin(V_*1.6)],-1); P.append(surf(b(pa),'mail',False))
        if e>0:
            u=np.array([0,np.cos(2.3-A_),np.sin(2.3-A_)+.3]); w=lambda d,x=0.: ha+u*d+np.array([x,0,0])
            if sp: rod(w(-26),w(40),(1.7,1.5),'wood',15,7); rod(w(38),w(60),(1.4,4.0,2.4,.2),'mail',16,6)
            else: rod(w(-7),w(5),(1.8,1.6),'wood',15,7); rod(w(5,-6.5),w(5,6.5),(1.5,1.5),'mail',17,6); k_,v_,t_,a_=wood(b(np.linspace(w(5),w(45),8)),R0(3.3,3.4,3.1,2.6,.4),.34,18,8,split=0.); P.append(('mail',v_,t_,a_))
    G_,V_=np.meshgrid(np.linspace(0,TAU,33),np.linspace(0,1,18),indexing='ij'); th=V_*np.pi; jaw=np.where(V_>.55,1-.30*((V_-.55)/.45),1.); sk=np.stack([np.sin(G_)*7.2*np.sin(th)*jaw,66+7.8*np.cos(th),np.cos(G_)*8.0*np.sin(th)*jaw+3],-1); P.append(surf(b(sk),'bone',False))
    for e in (-1,1): B=block(1.9*S,1); P.append(('dark',B[1]+b((e*3.0,66.4,10.0)),B[2],f8(B[1]))); B=block(1.15*S,2); P.append(('gold',B[1]+b((e*3.0,66.4,11.7)),B[2],f8(B[1])))
    for j in range(5): rod(((j-2)*1.4,61.2,9.6-.25*(j-2)**2),((j-2)*1.35,58.8,9.4-.25*(j-2)**2),(.75,.55),'bone',j,5)
    X=np.stack([np.sin(G_)*np.interp(V_,[0,.35,.55,.62,1.],[.2,6.8,8.2,8.8,12.6]),np.interp(V_,[0,.35,.55,.62,1.],[82.5,79.6,74.6,73.6,72.4])+.5*np.sin(G_*3)+np.cos(G_)*np.interp(V_,[0,.5,1],[0,.6,2.6]),np.cos(G_)*np.interp(V_,[0,.35,.55,.62,1.],[.2,6.8,8.2,8.8,12.0])+3],-1); P.append(surf(b(X),'mail',False))
    for j in range(8): a=1.75+j*.40; p0=b((np.sin(a)*8.4,68,np.cos(a)*8+2)); l=(16+14*h3(j,4,5))*S; P.append(('weed',)+wood(p0+np.linspace(0,1,6)[:,None]*np.array([np.sin(a)*.08,-np.cos(a)*.06,-l]),R0(1.5,1.7,1.1,.2),.6,j,6,split=0.)[1:])
    return P
KIND['mail']=lambda:simple('ma',22.,5.,.45); KIND['dark']=lambda:simple('da',14.,2.,0.)
if __name__=='__main__':
    out,part,of=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); t0=time.time(); n=0
    for i,(d,k,f,sp) in enumerate(LIST):
        fn=f'man{i:03d}'
        if i%of!=part or have(out,fn): continue
        P=turned(man(d,k,sp),turn((0,0,1),f)); Q=Things().put(P,[p[1] for p in man(d,k,sp)]); save(out,fn,Q,(0,-3.,4.),None,0. if d in('wake','fall') else -.05); Q.away(); n+=1
    say('ALL DONE',n,round(time.time()-t0))
