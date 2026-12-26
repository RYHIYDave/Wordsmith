# from what lies on each dot to the table of inks: paint.py's hand (the approved picture), its gold left to the game, where his eye wanders.
# paint(raw) -> ink (one number a dot: which stuff and which tone, or a line of ink, or the enemy's pink edge) and, for every two by two dots, which way it
# looks, how far off it lies, how open it lies to his eye where the eye mostly is, how open to the sky. show(...) lays the gold on as the game's shader does.
import numpy as np, re, os
from scipy import ndimage as ni
_s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'paint.py')).read(); _e={}; exec("import numpy as np\n"+_s[_s.index('A=lambda'):_s.index("idr=z['id']")].replace("H,W=585,1266;",""),_e)
RAMPS,GLOW,LIT,SEA=_e['RAMP'],_e['GLOW'],_e['LIT'],_e['SEA']; RAMPS[29]=np.array([[33,30,62],[42,42,76],[54,60,90],[72,86,104],[98,118,120],[136,154,142],[182,194,166],[222,224,196],[250,246,226]],float); 
RAMPS[30]=np.array([[44,44,80],[60,66,100],[78,90,116],[100,116,130],[124,142,142],[150,166,156],[178,190,172],[208,214,192],[238,238,218]],float)          # foam in the dusk
RAMPS[32]=np.array([[52,20,16],[76,34,15],[107,54,15],[139,80,17],[171,110,25],[203,143,43],[227,171,79],[249,218,144],[255,244,206]],float)            # what is in his eye: amber one sees into, thick as honey
RAMPS[31]=np.array([[20,17,40],[30,27,62],[38,40,82],[36,58,86],[36,78,84],[50,104,88],[90,138,92],[146,174,104],[206,210,142]],float)            # water one sees into: violet, bottle green, the evening through its thin edge
RAMPS[2]=np.array([[18,28,42],[24,42,52],[32,60,60],[44,80,66],[70,98,68],[100,120,74],[136,148,86],[166,180,108],[214,214,154]],float); RAMPS[9]=_e['HIDE']*.15+_e['FLESH']*.85
DPU=52.888; C30=.8660254; SUN=np.array([-.62,-.42,.70]); SUN/=np.linalg.norm(SUN); V_=np.array([0,.8660254,-.5])
nine=lambda r: r if len(r)==9 else np.array([r[min(len(r)-1,int(j*len(r)/9))] for j in range(9)],float)
def table(rows):
    """the inks: 3 numbers of nine tones for each stuff in `rows`, then the same as a line of ink; each in four lights (none, green, gold near, gold nearest)"""
    fl=(4,5,9,10,11,6,7,8,20); out=[]
    for i in rows:
        r=nine(RAMPS[i]); w=(0,.22,.34,.42) if i in fl else (0,.62,.70,.76); out.append(np.stack([r]+[r if i in (12,13,14) else r*(1-w[j])+GLOW[j-1]*w[j] for j in (1,2,3)]))
    return np.array(out)          # stuff, light, tone, rgb
HEAD=[1,2,4,5,15,6,7,8,20,12,13,21,22,23]          # what the head is made of: 14 x 9 inks, and those lined: 1 to 126, 127 to 252; 253 his slit, 254 a cold wet light, 255 the pink edge
MERGE={3:1}
SMOOTHS={29:1.0,32:1.0,30:1.9,31:.32,26:1.25,27:1.1,24:.9,21:.8,22:.8,23:.9,25:.6,8:.4,7:.4,6:.4,1:.9,16:.9,2:.85,17:.7,5:.8,9:.75,10:.75,4:.8,3:.85,18:.7,19:.7,11:.7}
sm=lambda a,s: ni.gaussian_filter(a,s)
def paint(z,rows=HEAD,dpu=DPU,edge=True):
    ID=z['id'].astype(int).copy(); al=z['al']; ID[~al]=0; OFF=z['off'].astype(float).copy(); D=z['dep'].astype(float); H,W=ID.shape; f=lambda k: np.nan_to_num(z[k].astype(float)); K=np.clip(f('key'),0,1.4); AO=f('ao'); AO=np.where(al,AO,1); AO=sm(np.where(AO<=0,1,AO),.9); N=f('n'); N/=np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-6); N[~al]=-V_
    # his eye's light where the eye mostly is: what of it comes through
    yy,xx=np.mgrid[:H,:W]; b=z['box']; X=(b[0]+xx+.5)/dpu; U=-(b[1]+yy+.5)/dpu; P=X[...,None]*np.array([1,0,0.])+U[...,None]*np.array([0,.5,C30])+D[...,None]*V_; vis=AO.copy(); E=z['eye']
    if np.isfinite(E).all(): L=E-P; d2=(L**2).sum(2); gx=np.gradient(D); L/=np.sqrt(d2)[...,None]; full=65.86*np.clip((sm(N,(1.2,1.2,0))*L).sum(2),.12,1)/d2; vis=np.clip(sm(f('glow'),.9)/np.maximum(full,1e-4),0,1)
    t=.07+.58*K*(.45+.55*AO)+.13*AO+.36*OFF*(.5+.5*np.clip(K+.35*vis,0,1))
    hl=np.clip((N@SUN)*.6+.4,0,1); t=np.where(ID==5,t*.78+.10*(hl-.4),t); t=np.where(np.isin(ID,(1,2,3)),t*.86+.10*np.clip(K-.35,0,1),t); t=np.where(ID==9,-.03+.40*hl**1.8+.30*K*AO+.34*(AO-.55)+.30*OFF,t); ts=t.copy()
    for i in np.unique(ID):
        m=ID==i; w=m.astype(float); s=SMOOTHS.get(int(i),0)
        if i and s and m.sum()>30: ts[m]=(sm(t*w,s)/np.maximum(sm(w,s),1e-6))[m]
    t=ts+(ts-sm(ts,2.2))*.55; Ns=sm(N,(.9,.9,0)); Ns/=np.maximum(np.linalg.norm(Ns,axis=2,keepdims=True),1e-6); Ns=np.where(np.isin(ID,(12,13,14))[...,None],N,Ns)
    h=SUN-V_; h/=np.linalg.norm(h); spd=np.clip((Ns*h).sum(-1),0,1); out=np.zeros((H,W),np.int32); wet=~np.isin(ID,(0,21,22,23,26,27,29,30,31,32)); at={s:k for k,s in enumerate(rows)}; n=len(rows)*9; tone=np.zeros((H,W),int); row=np.zeros((H,W),int)
    for i in np.unique(ID):
        m=ID==i; j=MERGE.get(int(i),int(i))
        if not i or j not in at: continue
        tt=t[m].copy()
        if i==13: tt=.52+.80*OFF[m]
        if i==12: tt=.46+.42*OFF[m]+.22*K[m]
        if i in (6,7,8): tt=np.maximum(tt+.12,.22+.5*tt)
        if i==29: tt=tt*.8+.20
        if i==32: tt=(-.04+.50*np.clip(-(Ns@V_),0,1)**1.5*(.35+.65*AO)+.14*K+.55*np.clip(spd-.93,0,.07)/.07+.8*np.minimum(OFF+.55,0))[m]
        if i==31: tt=.5+.5*OFF[m]+.16*(K[m]-.45)*AO[m]
        if i==30: tt=.10+.60*K[m]*(.35+.65*AO[m])+.16*AO[m]+.14*OFF[m]
        if i==20: tt=.30+.55*spd[m]**6
        tone[m]=np.clip((tt*9).astype(int),0,8); row[m]=at[j]
    out[al]=(1+row*9+tone)[al]; hi=(spd**60*(K>.25)>.55)&wet&al&(vis<.75); d=np.where(al,D,99.); ro=lambda a,dy,dx: np.roll(np.roll(a,dy,0),dx,1); far=np.zeros((H,W),bool); same=np.ones((H,W),bool); chg=np.zeros((H,W),bool); step=.42
    for dy,dx in ((0,1),(1,0),(0,-1),(-1,0)): q=(d-ro(d,dy,dx)>step); far|=q; same&=~(q&(ID!=ro(ID,dy,dx)))
    for dy,dx in ((0,1),(1,0)): chg|=(ID!=ro(ID,dy,dx))&np.isin(ID,(4,5,1,9,10))&np.isin(ro(ID,dy,dx),(6,7,8))
    LAPS=(1,2,3,16,5,10)          # (where one lap of him ends before the next: a step in depth that is no slope)
    for dy,dx in ((0,1),(1,0),(0,-1),(-1,0)): j=d-ro(d,dy,dx); j0=np.abs(ro(d,-dy,-dx)-d); j1=np.abs(ro(d,dy,dx)-ro(d,2*dy,2*dx)); st_=(j>.10)&(j<9)&(j>2.4*np.maximum(j0,j1)+.05)&((N@(-V_))>.30)&np.isin(ID,LAPS)&np.isin(ro(ID,dy,dx),LAPS); far|=st_; same&=~(st_&(ID!=ro(ID,dy,dx)))
    skin=np.isin(ID,(4,5,9,10,11,16,17)); few=np.random.default_rng(4).random((H,W))>.86; wetq=hi&skin&few; out[hi&~skin]=2*n+2;     # (wet skin: a few single dots of its own lightest tone)
    soft=far&same&~chg&al; hard=(far|chg)&al&~soft; m=soft&(out<=n); out[m]=(1+row*9+np.maximum(tone-2,0))[m]; m=hard&(out<=n); out[m]=(1+n+row*9+tone)[m]; out[(ID==14)&al]=2*n+1
    if edge: ed=ni.binary_dilation(al)&~al; out[ed]=2*n+3
    out=tidy(out,n); q=wetq&(out>0)&(out<=n); out[q]=(1+row*9+8)[q]
    return out.astype(np.uint8 if n<=126 else np.int32),dict(n=Ns,d=np.where(al,D,np.nan),vis=np.where(al,vis,0),ao=np.where(al,AO,0),al=al)
NL,VL,DL,D0,D1=11,7,160,-9.,15.
def tidy(k,n):
    """no single dots of a tone of their own: what has no neighbour like itself takes the commonest one's"""
    o=k.astype(np.int32)
    for _ in range(2): nb=[np.roll(o,1,0),np.roll(o,-1,0),np.roll(o,1,1),np.roll(o,-1,1)]; m=(o>0)&(o<=n)&(sum(q==o for q in nb)==0); best=nb[0].copy(); cnt=np.zeros_like(o); 
    for q in nb: c=sum(q==w for w in nb)*((q>0)&(q<=n)); best=np.where(c>cnt,q,best); cnt=np.maximum(cnt,c)
    return np.where(m&(cnt>0),best,o).astype(k.dtype)
def half(q,only=None):
    """for every two by two dots, in three pictures one under the other: the way it looks as it is seen (across, up: 12 by 12), how far off, how open to his eye"""
    al0=q['al']; w0=al0.astype(float); so=lambda a,s: sm(np.nan_to_num(a)*w0,s)/np.maximum(sm(w0,s),1e-6); q=dict(q,n=np.stack([so(q['n'][...,k],1.6) for k in range(3)],-1),vis=so(q['vis'],2.1)); al0=al0 if only is None else al0&only
    H,W=al0.shape; H2,W2=(H+1)//2,(W+1)//2; pad=lambda a,v: np.pad(a,((0,H2*2-H),(0,W2*2-W))+((0,0),)*(a.ndim-2),constant_values=v); w=pad(al0,False).astype(float); bl=lambda a: a.reshape(H2,2,W2,2,*a.shape[2:]).sum((1,3)); s=np.maximum(bl(w),1e-9); g=lambda a: bl(np.nan_to_num(pad(a,0))*w)/s
    D=np.where(w>0,pad(np.nan_to_num(q['d'],nan=1e9),1e9),1e9).reshape(H2,2,W2,2).min((1,3)); nn=np.stack([g(q['n'][...,k]) for k in range(3)],-1); nn/=np.maximum(np.linalg.norm(nn,axis=2,keepdims=True),1e-6); f=lambda a,m: np.clip(np.round(np.nan_to_num(a)*m),0,m).astype(np.uint8); has=bl(w)>0; o=np.stack([f(nn[...,0]*.5+.5,NL)*16+f(nn@np.array([0,.5,C30])*.5+.5,NL),1+f(np.where(has,(D-D0)/D1,0),DL),f(g(q['vis']),VL)],0); o[:,~has]=0; return o
def show(ink,q,box,E,T,lit=1.,dpu=DPU,bg=(37,33,66),rows=HEAD,smooth=False):
    """as the game's shader lays the gold on (eye_painted.gdshader): to look at here"""
    H,W=ink.shape; yy,xx=np.mgrid[:H,:W]; n=len(rows)*9; h=half(q); up=lambda a: np.repeat(np.repeat(a,2,0),2,1)[:H,:W].astype(float); na=np.floor(up(h[0])/16)/NL*2-1; nb=up(h[0])%16/NL*2-1; nc=np.sqrt(np.clip(1-na**2-nb**2,0,1)); D=(up(h[1])-1)/DL*D1+D0; X=(box[0]+xx+.5)/dpu; U=-(box[1]+yy+.5)/dpu; k=ink.astype(int); base=np.where((k>0)&(k<=2*n),(k-1)%n,0); r=base//9; tone=base%9; zone=np.zeros((H,W),int); wet=np.zeros((H,W),bool)
    if E is not None:
        E=np.asarray(E,float); eU=E@np.array([0,.5,C30]); eD=E@V_; L=np.stack([E[0]-X,eU-U,-(eD-D)],-1); d2=(L**2).sum(2); L/=np.sqrt(d2)[...,None]; c=np.clip(na*L[...,0]+nb*L[...,1]+nc*L[...,2],0,1); G=65.86*c/d2*up(h[2])/VL*lit; g=np.clip(np.log2(1+9*G)/6.3,0,1); zone=np.select([g>.70,g>.48,g>.30,g>.16],[4,3,2,1],0); zone=ni.median_filter(zone,5) if smooth else zone; hv=L+np.array([0,0,1.]); hv/=np.linalg.norm(hv,axis=2,keepdims=True); s=np.clip(na*hv[...,0]+nb*hv[...,1]+nc*hv[...,2],0,1); wet=(s**60*g>.74)&~np.isin(np.array(rows)[r],(12,13,21,22,23,32))
    lift=np.array([0,1,1,2,3])[zone]; z3=np.array([0,1,1,2,3])[zone]; own=np.isin(np.array(rows)[r],(12,13,32)); kk=np.where(own,tone,np.minimum(tone+lift,8)); c=T[r,np.where(own,0,z3),kk]; c=np.where(wet[...,None],np.array([255,232,178]),c); ln=(k>n)&(k<=2*n); c=np.where(ln[...,None],c*.28+np.array([14,8,28])*.72,c); c=np.where((k==2*n+1)[...,None],np.array([10,6,20]),c); c=np.where((k==2*n+2)[...,None],np.where((zone>2)[...,None],np.array([255,240,200]),np.array([170,170,190])),c); bgc=np.array(bg,float); c=np.where((k==2*n+3)[...,None],bgc*(1-.47)+np.array([255,79,138])*.47,c); return np.where((k==0)[...,None],bgc,c).clip(0,255).astype(np.uint8)
if __name__=='__main__':
    import sys; from PIL import Image
    T=table(HEAD); ims=[]
    for f in sys.argv[2:]:
        z=dict(np.load(f)); ink,q=paint(z); ims.append(Image.fromarray(show(ink,q,z['box'],z['eye'] if np.isfinite(z['eye']).all() else None,T)))
    W=max(i.width for i in ims); n=min(3,len(ims)); hh=max(i.height for i in ims); o=Image.new('RGB',(W*n,hh*((len(ims)+n-1)//n)))
    for i,m in enumerate(ims): o.paste(m,(i%n*W,i//n*hh))
    o.save(sys.argv[1])
