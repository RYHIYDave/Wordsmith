# from what lies on each dot to the table of inks: paint.py's hand (the approved picture), its gold left to the game, where his eye wanders.
# paint(raw) -> ink (one number a dot: which stuff and which tone, or a line of ink, or the enemy's pink edge) and, for every two by two dots, which way it
# looks, how far off it lies, how open it lies to his eye where the eye mostly is, how open to the sky. show(...) lays the gold on as the game's shader does.
import numpy as np, re, os
from scipy import ndimage as ni
_s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'paint.py')).read(); _e={}; exec("import numpy as np\n"+_s[_s.index('A=lambda'):_s.index("idr=z['id']")].replace("H,W=585,1266;",""),_e)
RAMPS,GLOW,LIT,SEA=_e['RAMP'],_e['GLOW'],_e['LIT'],_e['SEA']; RAMPS[29]=np.array([[33,30,62],[42,42,76],[54,60,90],[72,86,104],[98,118,120],[136,154,142],[182,194,166],[222,224,196],[250,246,226]],float); DPU=52.888; C30=.8660254; SUN=np.array([-.62,-.42,.70]); SUN/=np.linalg.norm(SUN); V_=np.array([0,.8660254,-.5])
nine=lambda r: r if len(r)==9 else np.array([r[min(len(r)-1,int(j*len(r)/9))] for j in range(9)],float)
def table(rows):
    """the inks: 3 numbers of nine tones for each stuff in `rows`, then the same as a line of ink; each in four lights (none, green, gold near, gold nearest)"""
    fl=(4,5,9,10,11,6,7,8,20); out=[]
    for i in rows:
        r=nine(RAMPS[i]); w=(0,.22,.34,.42) if i in fl else (0,.62,.70,.76); out.append(np.stack([r]+[r if i in (12,13,14) else r*(1-w[j])+GLOW[j-1]*w[j] for j in (1,2,3)]))
    return np.array(out)          # stuff, light, tone, rgb
HEAD=[1,2,4,5,15,6,7,8,20,12,13,21,22,23]          # what the head is made of: 14 x 9 inks, and those lined: 1 to 126, 127 to 252; 253 his slit, 254 a cold wet light, 255 the pink edge
MERGE={3:1}
SMOOTHS={26:1.25,27:1.1,24:.9,21:.8,22:.8,23:.9,25:.6,8:.4,7:.4,6:.4,1:.9,16:.9,2:.85,17:.7,5:.8,9:.75,10:.75,4:.8,3:.85,18:.7,19:.7,11:.7}
sm=lambda a,s: ni.gaussian_filter(a,s)
def paint(z,rows=HEAD,dpu=DPU,edge=True):
    ID=z['id'].astype(int).copy(); al=z['al']; ID[~al]=0; OFF=z['off'].astype(float).copy(); D=z['dep'].astype(float); H,W=ID.shape; f=lambda k: np.nan_to_num(z[k].astype(float)); K=np.clip(f('key'),0,1.4); AO=f('ao'); AO=np.where(al,AO,1); AO=sm(np.where(AO<=0,1,AO),.9); N=f('n'); N/=np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-6); N[~al]=-V_
    # his eye's light where the eye mostly is: what of it comes through
    yy,xx=np.mgrid[:H,:W]; b=z['box']; X=(b[0]+xx+.5)/dpu; U=-(b[1]+yy+.5)/dpu; P=X[...,None]*np.array([1,0,0.])+U[...,None]*np.array([0,.5,C30])+D[...,None]*V_; vis=AO.copy(); E=z['eye']
    if np.isfinite(E).all(): L=E-P; d2=(L**2).sum(2); gx=np.gradient(D); L/=np.sqrt(d2)[...,None]; full=65.86*np.clip((sm(N,(1.2,1.2,0))*L).sum(2),.12,1)/d2; vis=np.clip(sm(f('glow'),.9)/np.maximum(full,1e-4),0,1)
    t=.07+.58*K*(.45+.55*AO)+.13*AO+.36*OFF*(.5+.5*np.clip(K+.35*vis,0,1)); ts=t.copy()
    for i in np.unique(ID):
        m=ID==i; w=m.astype(float); s=SMOOTHS.get(int(i),0)
        if i and s and m.sum()>30: ts[m]=(sm(t*w,s)/np.maximum(sm(w,s),1e-6))[m]
    t=ts+(ts-sm(ts,2.2))*.55; Ns=sm(N,(.9,.9,0)); Ns/=np.maximum(np.linalg.norm(Ns,axis=2,keepdims=True),1e-6); Ns=np.where(np.isin(ID,(12,13,14))[...,None],N,Ns)
    h=SUN-V_; h/=np.linalg.norm(h); spd=np.clip((Ns*h).sum(-1),0,1); out=np.zeros((H,W),np.uint8); wet=~np.isin(ID,(0,21,22,23,26,27)); at={s:k for k,s in enumerate(rows)}; n=len(rows)*9; tone=np.zeros((H,W),int); row=np.zeros((H,W),int)
    for i in np.unique(ID):
        m=ID==i; j=MERGE.get(int(i),int(i))
        if not i or j not in at: continue
        tt=t[m].copy()
        if i==13: tt=.52+.80*OFF[m]
        if i==12: tt=.46+.42*OFF[m]+.22*K[m]
        if i in (6,7,8): tt=tt+.05
        if i==29: tt=tt*.8+.20
        if i==20: tt=.30+.55*spd[m]**6
        tone[m]=np.clip((tt*9).astype(int),0,8); row[m]=at[j]
    out[al]=(1+row*9+tone)[al]; hi=(spd**60*(K>.25)>.55)&wet&al&(vis<.75); d=np.where(al,D,99.); ro=lambda a,dy,dx: np.roll(np.roll(a,dy,0),dx,1); far=np.zeros((H,W),bool); same=np.ones((H,W),bool); chg=np.zeros((H,W),bool); step=.42
    for dy,dx in ((0,1),(1,0),(0,-1),(-1,0)): q=(d-ro(d,dy,dx)>step); far|=q; same&=~(q&(ID!=ro(ID,dy,dx)))
    for dy,dx in ((0,1),(1,0)): chg|=(ID!=ro(ID,dy,dx))&np.isin(ID,(4,5,1,9,10))&np.isin(ro(ID,dy,dx),(6,7,8))
    out[hi]=254; soft=far&same&~chg&al; hard=(far|chg)&al&~soft; m=soft&(out<=n); out[m]=(1+row*9+np.maximum(tone-2,0))[m]; m=hard&(out<=n); out[m]=(1+n+row*9+tone)[m]; out[(ID==14)&al]=253
    if edge: ed=ni.binary_dilation(al)&~al; out[ed]=255
    return out,dict(n=Ns,d=np.where(al,D,np.nan),vis=np.where(al,vis,0),ao=np.where(al,AO,0),al=al)
def half(q):
    """for every two by two dots: the normal as it is seen (across, up: 16 by 16), how far off (a byte), openness to his eye and to the sky (four bits each)"""
    H,W=q['al'].shape; H2,W2=(H+1)//2,(W+1)//2; pad=lambda a,v: np.pad(a,((0,H2*2-H),(0,W2*2-W))+((0,0),)*(a.ndim-2),constant_values=v); al=pad(q['al'],False); w=al.astype(float); bl=lambda a: a.reshape(H2,2,W2,2,*a.shape[2:]).sum((1,3)); s=np.maximum(bl(w),1e-9); g=lambda a: bl(np.nan_to_num(pad(a,0))*w)/s
    D=pad(np.nan_to_num(q['d'],nan=1e9),1e9).reshape(H2,2,W2,2).min((1,3)); D=np.where(bl(w)>0,D,np.nan); nn=np.stack([g(q['n'][...,k]) for k in range(3)],-1); nn/=np.maximum(np.linalg.norm(nn,axis=2,keepdims=True),1e-6); a=nn[...,0]; b=nn@np.array([0,.5,C30]); return dict(a=a,b=b,d=D,vis=g(q['vis']),ao=g(q['ao']),has=bl(w)>0)
def show(ink,q,box,E,T,lit=1.,dpu=DPU,bg=(37,33,66),rows=HEAD):
    """as the game's shader lays the gold on (eye_painted.gdshader): to look at here"""
    H,W=ink.shape; yy,xx=np.mgrid[:H,:W]; n=len(rows)*9; h=half(q); up=lambda a: np.repeat(np.repeat(a,2,0),2,1)[:H,:W]; na=np.round((up(h['a'])*.5+.5)*15)/15*2-1; nb=np.round((up(h['b'])*.5+.5)*15)/15*2-1; nc=np.sqrt(np.clip(1-na**2-nb**2,0,1)); D=np.nan_to_num(up(h['d'])); X=(box[0]+xx+.5)/dpu; U=-(box[1]+yy+.5)/dpu; k=ink.astype(int); base=np.where((k>0)&(k<=2*n),(k-1)%n,0); r=base//9; tone=base%9; zone=np.zeros((H,W),int); wet=np.zeros((H,W),bool)
    if E is not None:
        E=np.asarray(E,float); eU=E@np.array([0,.5,C30]); eD=E@V_; L=np.stack([E[0]-X,eU-U,-(eD-D)],-1); d2=(L**2).sum(2); L/=np.sqrt(d2)[...,None]; c=np.clip(na*L[...,0]+nb*L[...,1]+nc*L[...,2],0,1); G=65.86*c/d2*np.round(up(h['vis'])*15)/15*lit; g=np.clip(np.log2(1+9*G)/6.3,0,1); zone=np.select([g>.70,g>.48,g>.30,g>.16],[4,3,2,1],0); hv=L+np.array([0,0,1.]); hv/=np.linalg.norm(hv,axis=2,keepdims=True); s=np.clip(na*hv[...,0]+nb*hv[...,1]+nc*hv[...,2],0,1); wet=(s**60*g>.45)&~np.isin(np.array(rows)[r],(12,13,21,22,23))
    lift=np.array([0,1,1,2,3])[zone]; z3=np.array([0,1,1,2,3])[zone]; own=np.isin(np.array(rows)[r],(12,13)); kk=np.where(own,tone,np.minimum(tone+lift,8)); c=T[r,np.where(own,0,z3),kk]; c=np.where(wet[...,None],np.array([255,232,178]),c); ln=(k>n)&(k<=2*n); c=np.where(ln[...,None],c*.28+np.array([14,8,28])*.72,c); c=np.where((k==253)[...,None],np.array([10,6,20]),c); c=np.where((k==254)[...,None],np.where((zone>2)[...,None],np.array([255,240,200]),np.array([170,170,190])),c); bgc=np.array(bg,float); c=np.where((k==255)[...,None],bgc*(1-.47)+np.array([255,79,138])*.47,c); return np.where((k==0)[...,None],bgc,c).clip(0,255).astype(np.uint8)
if __name__=='__main__':
    import sys; from PIL import Image
    T=table(HEAD); ims=[]
    for f in sys.argv[2:]:
        z=dict(np.load(f)); ink,q=paint(z); ims.append(Image.fromarray(show(ink,q,z['box'],z['eye'] if np.isfinite(z['eye']).all() else None,T)))
    W=max(i.width for i in ims); n=min(3,len(ims)); hh=max(i.height for i in ims); o=Image.new('RGB',(W*n,hh*((len(ims)+n-1)//n)))
    for i,m in enumerate(ims): o.paste(m,(i%n*W,i//n*hh))
    o.save(sys.argv[1])
