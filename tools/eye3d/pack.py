# painted and put on sheets for the game: python pack.py <raw dir> <godot/assets/eye_feast> [group ...]
# A PAINTED group (his body: its light comes from his eye, in the game): `sheets` of one byte a dot (ink.py's numbers), `lays` half as wide and high, three under each other: which
# way it looks, how far off, how open to his eye; `ink` the first of its rows in inks.bin, `n` how many inks. A picture: [sheet, x, y, w, h, its corner
# from its place, lift, sway]. A PLAIN group: 255 colours of its own and a byte a dot, as tools/bake_eye_feast.ts makes them.
import sys,os,json,numpy as np,zstandard,brotli; from ink import *; import ink, shots
STONE=[1,2,4,5,6,7,20,12,13,21,22,23,26,27]; LIMB=[16,1,17,18,19,9,5,2]; WATER=[28]; TABLES=[('head',HEAD),('stone',STONE),('limb',LIMB)]
SEAPX=24*C30*1.202
Z=zstandard.ZstdCompressor(level=19,compression_params=zstandard.ZstdCompressionParameters.from_level(19,window_log=23)); z_=lambda a: Z.compress(np.ascontiguousarray(a).tobytes())
br=lambda a: brotli.compress(np.ascontiguousarray(a).tobytes(),quality=11,lgwin=24)          # (a tenth smaller; `br` in the manifest)
def calm(l):
    """(which way it looks and how open it lies, without single dots of their own)"""
    q=l.copy(); q[0]=np.where(l[0]>0,ni.median_filter(l[0]//16,3)*16+ni.median_filter(l[0]%16,3),0); q[2]=ni.median_filter(l[2],3); q[1]=np.where(ni.minimum_filter(l[1],3)>0,ni.median_filter(l[1],3),l[1]); return q
def rowsof(S,n): return STONE if S.get('rows') or S.get('mast') or S.get('slab') or 'part' in S else HEAD
def cut(z,low): yy=np.arange(z['id'].shape[0])[:,None]; U=-(z['box'][1]+yy+.5)/DPU; z['al']=z['al']&(U*C30-.5*z['dep']>low); return z
def one(raw,n,S):
    z=cut(dict(np.load(f'{raw}/{n}.npz')),S.get('low',-.25)); r=rowsof(S,n)
    for k in (15,8): ink.MERGE.pop(k,0)
    if r is STONE: ink.MERGE.update({15:5,8:7})
    if 'melts' in S: goo(z,n)
    if 'part' in S: under(z)
    if 'tilt' in S:                 # (moss on the half that is under last; the other bare)
        H,W=z['id'].shape; g=ni.gaussian_filter(np.random.default_rng(9).normal(size=(H,W)),(7,5)); g/=g.std(); xx=np.arange(W)[None]+z['box'][0]; up=xx<-10+.0*g; i=z['id']; z['id']=np.where((i==2)&~up,1,np.where((i==1)&up&(g>.45),2,i))
    k,q=paint(z,r)
    yy=np.arange(k.shape[0])[:,None]; U=-(z['box'][1]+yy+.5)/DPU; y=.5*U+C30*np.where(z['al'],z['dep'],np.nan); part=S.get('part',-1.1 if S.get('split') else None)
    if part is None: L=[k,np.zeros_like(k)]
    else:
        fr=np.nan_to_num(y,nan=99)<part-(0 if 'part' in S else 0); near=ni.binary_dilation(fr)&~z['al']; back=ni.binary_dilation(z['al']&~fr)&~z['al']; L=[np.where((z['al']&~fr)|(back&~near),k,0),np.where(fr|near,k,0)]
    return [crop(a,half(q,a>0),z['box']) for a in L]
def under(z):
    """HIS JAWS COMING UP ROUND THE LAST OF THE STONE are seen from above, his crown toward us: the same hide as his front has, drawn as densely. Its light and dark come from its
    folds alone: deep creases run down from the crown and fan out over him, warts sit in clusters between them, moss and slime lie in the creases; his eyes under heavy lids"""
    i=z['id'].astype(int); H,W=i.shape; b=z['box']; yy,xx=np.mgrid[:H,:W].astype(float); skin=np.isin(i,(1,2,3)); body=np.isin(i,(1,2,3,4,12,13,14))
    def cloud(sy,sx,k): q=np.random.default_rng(k).normal(size=(1300,1700)); q=ni.gaussian_filter(q,(sy,sx),mode='wrap'); q/=q.std(); return q[(yy.astype(int)+int(b[1])+900)%1300,(xx.astype(int)+int(b[0])+850)%1700]
    # how far round him each dot lies, from the seam to his side: the creases are the lines of this
    seam=-b[0]; own=np.arange(H); half=np.array([[max(12,seam-np.nonzero(r)[0].min()),max(12,np.nonzero(r)[0].max()-seam)] if r.any() else [60,60] for r in body]); half=np.maximum.accumulate(half,0); half=ni.gaussian_filter1d(half.astype(float),9,axis=0,mode='nearest'); top=np.nonzero(body.any(1))[0].min(); lft=xx<seam; wd=np.where(lft,half[:,:1],half[:,1:]); u=np.clip((xx-seam)/wd,-.999,.999); th=np.arcsin(u); dn=(yy-top)
    h=np.zeros((H,W))
    for n_,amp,k,w_ in ((4.6,8.5,21,.80),(10.5,3.4,22,1.0),(23.,1.2,23,1.3)):          # (few deep ones, more shallow ones between, the grain between those)
        s_=np.abs(np.sin(th*n_+w_*(.8*cloud(46,34,k)+.45*cloud(15,13,k+10))+k)); there=np.clip(.85+.55*cloud(38,24,k+20),.15,1.4); h+=amp*there*(np.sqrt(s_+.004)-.7)
    lap=cloud(7,30,41)+.5*cloud(3.4,13,42); h+=1.5*np.clip(1-np.abs(lap)/.55,0,1)*np.clip(cloud(30,30,43)-.1,0,1)*-1.          # (some lie across: his skin is heavy and hangs)
    # warts, in clusters
    r=np.random.default_rng(5); C=cloud(17,13,51); hw=np.zeros((H,W)); tip=np.zeros((H,W),bool)
    for _ in range(4200):
        x0,y0=int(r.integers(W)),int(r.integers(H))
        if not skin[y0,x0] or C[y0,x0]<.75+.5*r.random(): continue
        R=r.choice([1.6,2.2,3.0,4.0],p=[.42,.32,.18,.08]); m=int(R+2); ys,xs=slice(max(0,y0-m),y0+m+1),slice(max(0,x0-m),x0+m+1); d2=((yy[ys,xs]-y0)/.86)**2+(xx[ys,xs]-x0)**2; bump=np.sqrt(np.clip(R*R-d2,0,None))*1.15; hw[ys,xs]=np.maximum(hw[ys,xs],bump); 
        if R>2: tip[max(0,int(y0-R*.45)),max(0,int(x0-R*.45))]=True
    h=h+hw; gy,gx=np.gradient(ni.gaussian_filter(h,.55)); N=np.nan_to_num(z['n'].astype(float)); N/=np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-6); X_=np.array([1.,0,0]); U_=np.array([0,.5,C30]); N2=N-1.15*gx[...,None]*X_+1.15*gy[...,None]*U_; N2/=np.linalg.norm(N2,axis=2,keepdims=True)
    lid0=ni.binary_dilation(np.isin(i,(12,13,14)),iterations=2); on=(skin&~lid0)[...,None]; a0,a1=(N@SUN),(N2@SUN); K=np.nan_to_num(z['key'].astype(float)); shade=np.clip(K/np.maximum(a0,.18),0,1.2); K2=np.clip(shade,.22,1)*np.clip(a1,0,1)*1.15; low=ni.gaussian_filter(h,4.5)-h          # (how deep in a crease)
    z['n']=np.where(on,N2,N); z['key']=np.where(on[...,0],.78*K2,K*.70); rag=cloud(5,3.4,7)+.5*cloud(14,9,8)+.55*np.clip(low,-1,2.5); drip=(cloud(16,1.1,61)+.45*np.clip(low,-1,2))>2.75
    j=np.where((i==2)|(i==3),1,i); j=np.where(on[...,0]&(rag>2.05),2,j); j=np.where(on[...,0]&drip,20,j); i=j; z['off']=np.where(on[...,0],np.clip(-.42*np.clip(low,-.8,2.4)+.10*z['off']+np.where(ni.binary_dilation(tip,structure=np.ones((1,2)))&(a1>.35),.9,0),-1,1),z['off'])
    # (his small eyes: the upper third of each is lid, and the lid's shade under it)
    e,n_=ni.label(np.isin(i,(12,13,14)))
    for k,sl in enumerate(ni.find_objects(e)):
        h_=sl[0].stop-sl[0].start
        if h_<4 or h_>60: continue
        m=e[sl]==k+1; y=np.arange(h_)[:,None]; w=m.shape[1]; arch=h_*(.44-.16*np.abs((np.arange(w)[None]+.5)/w*2-1)); lid=m&(y<arch); sh=m&(y>=arch)&(y<arch+max(2,h_*.20)); q=i[sl]; q[lid]=1; z['off'][sl]=np.where(lid,np.where(y>arch-2,-1.,.35),np.where(sh,z['off'][sl]-.9,z['off'][sl]-.22))
    z['id']=i
def goo(z,n):
    """the more he melts the more of his hide is slime and wet moss"""
    g=(int(n[1:])/15)**1.1; H,W=z['id'].shape; r=np.random.default_rng(5); a=ni.gaussian_filter(r.normal(size=(700,1100)),(9,3)); a/=a.std(); b=z['box']; a=np.roll(a,(300+0*b[1],550+0*b[0]),(0,1)); a=a[(np.arange(H)+b[1]+600)%700][:,(np.arange(W)+b[0]+500)%1100]; m=np.isin(z['id'],(1,3,4,5)); t=2.6-1.75*g; z['id']=np.where(m&(a>t),20,np.where(m&(a>t-.8),2,z['id']))
def crop(k,lay,box):
    ys,xs=np.nonzero(k)
    if not len(ys): return None
    x0,x1,y0,y1=xs.min()//2*2,xs.max()+1,ys.min()//2*2,ys.max()+1; k=k[y0:y1,x0:x1]; k=np.pad(k,((0,k.shape[0]%2),(0,k.shape[1]%2))); return dict(k=k,lay=lay[:,y0//2:y0//2+k.shape[0]//2,x0//2:x0//2+k.shape[1]//2],ox=int(box[0]+x0),oy=int(box[1]+y0))
def sheets(pics,S0=2400,Hm=1536):
    """(the tallest first, in rows)"""
    o=sorted(range(len(pics)),key=lambda i:-pics[i]['k'].shape[0]); S=[dict(w=0,h=0,rows=[],it=[])]
    for i in o:
        h,w=pics[i]['k'].shape; s=S[-1]; r=next((r for r in s['rows'] if r[0]+w<=S0 and h<=r[2]),None)
        if r is None:
            if s['h']+h>Hm and s['it']: s=dict(w=0,h=0,rows=[],it=[]); S.append(s)
            r=[0,s['h'],h]; s['rows'].append(r); s['h']+=h
        s['it'].append((i,r[0],r[1])); pics[i]['at']=[len(S)-1,int(r[0]),int(r[1]),int(w),int(h)]; r[0]+=w; s['w']=max(s['w'],r[0])
    return S
FRONT=['rise','shut','chew','split','gape','looms']          # (they have pictures in common: one file for them all, held once)
def painted(man,out,raw,g):
    gs=FRONT if g=='front' else [g]; names=list(dict.fromkeys(q[0] for g1 in gs for q in shots.GROUPS[g1][1])); P={n:one(raw,n,shots.SHOTS[n]) for n in names}; pics=[c for n in names for c in P[n] if c]; S=sheets(pics); parts=[]; at=0; sh=[]; ly=[]; held=0
    for s in S:
        k=np.zeros((s['h'],s['w']),np.uint8); l=np.zeros((3,s['h']//2,s['w']//2),np.uint8)
        for i,x,y in s['it']: a=pics[i]; h,w=a['k'].shape; k[y:y+h,x:x+w]=a['k']; l[:,y//2:y//2+h//2,x//2:x//2+w//2]=a['lay']
        for a,L in ((k,sh),(calm(l).reshape(-1,l.shape[2]),ly)): b=br(a); parts.append(b); L.append([at,len(b),a.shape[1],a.shape[0]]); at+=len(b); held+=a.nbytes
    open(f'{out}/{g}.bin','wb').write(b''.join(parts)); e=lambda c,l,s: [0,0,0,1,1,0,0,0,0] if c is None else c['at']+[c['ox'],int(round(c['oy']+SEAPX)),round(float(l),1),round(float(s),4)]; r=rowsof(shots.SHOTS[names[0]],names[0]); 
    for g1 in gs:
        fps,Q=shots.GROUPS[g1]; m=dict(file=f'{g}.bin',br=1,sheets=sh,lays=ly,pics=[e(P[n][0],l,s) for n,l,s in Q],fps=fps,ink=0 if r is HEAD else 14,n=len(r)*9)
        if any(P[n][1] for n,_,_ in Q): m['over']=[e(P[n][1],l,s) for n,l,s in Q]
        man['groups'][g1]=m
    print(f'  {g}: {len(names)} pictures, {held/1048576:.1f} MB held, {at/1048576:.2f} MB on disk',flush=True); return at
def plain(man,out,g,pics,fps=0,over=None):
    """pics: [(rgba, ox, oy)]"""
    n=len(pics); allp=pics+(over or []); C=np.unique(np.concatenate([(p[0][p[0][...,3]>0][:,:3].astype(int)@np.array([65536,256,1])) for p in allp])); rgb=np.stack([C>>16,(C>>8)&255,C&255],1).astype(float)
    if len(C)>255:
        from scipy.cluster.vq import kmeans2; r=np.random.default_rng(1); cen=rgb[r.choice(len(C),255,replace=False)]; cen,lab=kmeans2(rgb,cen,iter=12,minit='matrix'); pal=np.zeros((255,3)); 
        for i in range(255): pal[i]=rgb[lab==i].mean(0) if (lab==i).any() else 0
    else: pal,lab=rgb,np.arange(len(C))
    inks=np.zeros((256,4),np.uint8); inks[1:1+len(pal),:3]=np.round(pal); inks[1:1+len(pal),3]=255; q=[]
    for a,ox,oy in allp:
        k=np.zeros(a.shape[:2],np.uint8); m=a[...,3]>0; k[m]=1+lab[np.searchsorted(C,a[m][:,:3].astype(int)@np.array([65536,256,1]))]; ys,xs=np.nonzero(k)
        if g=='room': x0=y0=0        # (whole: its shader counts its dots from its corner)
        elif not len(ys): k=np.zeros((2,2),np.uint8); x0=y0=0
        else: x0,y0=xs.min(),ys.min(); k=k[y0:ys.max()+1,x0:xs.max()+1]
        q.append(dict(k=k,ox=int(ox+x0),oy=int(oy+y0)))
    S=sheets(q); parts=[inks.tobytes()]; at=1024; sh=[]
    for s in S:
        k=np.zeros((max(4,s['h']),max(4,s['w'])),np.uint8)
        for i,x,y in s['it']: h,w=q[i]['k'].shape; k[y:y+h,x:x+w]=q[i]['k']
        b=br(k); parts.append(b); sh.append([at,len(b),k.shape[1],k.shape[0]]); at+=len(b)
    open(f'{out}/{g}.bin','wb').write(b''.join(parts)); e=[c['at']+[c['ox'],c['oy']] for c in q]; man['groups'][g]=dict(file=f'{g}.bin',br=1,sheets=sh,pics=e[:n],fps=fps,**({'over':e[n:]} if over else {})); print(f'  {g}: {n} pictures, plain, {len(C)} colours, {at/1048576:.2f} MB',flush=True)
def lit_rgba(z,rows,lit=1.,E='own',bgpink=True):
    """a picture with its light laid on for good"""
    k,q=paint(z,rows); E=z['eye'] if isinstance(E,str) else E; E=E if E is not None and np.isfinite(E).all() else None; a=np.zeros((*k.shape,4),np.uint8); a[...,:3]=show(k,q,z['box'],E,table(rows),lit,rows=rows); a[...,3]=np.where(k>0,255,0); return a
EYES=[9,10,11,12,13,14,15,20,4,5,1]
def eyes(man,out,raw): ink.MERGE.pop(15,0); P=[dict(np.load(f'{raw}/eye{i:02d}.npz')) for i in range(42)]; plain(man,out,'eye',[(lit_rgba(z,EYES,.8),int(z['box'][0]),int(z['box'][1])) for z in P])
def limbs(man,out,raw):
    parts=[]; at=0; m={}
    for k in ('arm','tongue'):
        z=np.load(f'{raw}/limb_{k}.npz'); f=z['f'].astype(np.float32); f[:,:3]=np.round(f[:,:3]*1024)/1024; f[:,3:6]=np.round(f[:,3:6]*32)/32; r=[]
        for a_,n in z['runs']:          # (each point once, and the triangles in the order they are laid over each other)
            q=f[int(a_)//32:int(a_)//32+int(n)]; u,ix=np.unique(q,axis=0,return_inverse=True); b=u.astype(np.float32).tobytes(); c=ix.astype(np.int32).ravel().tobytes(); r.append([at,len(u),at+len(b),int(n)]); parts+=[b,c]; at+=len(b)+len(c)
        m[k]=dict(runs=r); t=z['tex']&np.array([255,240,224],np.uint8); m[k]['tex']=[at,t.shape[1],t.shape[0]]; parts.append(t.tobytes()); at+=t.nbytes
    raw_=b''.join(parts); open(f'{out}/limb.bin','wb').write(brotli.compress(raw_)); m['bytes']=len(raw_); m['chunks']=10; m['ink']=28; man['limbs']=m; man.pop('ramps',0)
if __name__=='__main__':
    raw,out=sys.argv[1:3]; want=sys.argv[3:]; f=f'{out}/feast.json'; man=json.load(open(f)); T=np.concatenate([table(r) for _,r in TABLES]); open(f'{out}/inks.bin','wb').write(np.round(T.transpose(0,1,2,3).reshape(len(T),36,3)).clip(0,255).astype(np.uint8).tobytes()); man['inks']=dict(file='inks.bin',w=36,h=len(T)); man['depth']=[D0,D1]
    for g in want or list(shots.GROUPS)+['eye','limb']:
        if g=='eye': eyes(man,out,raw)
        elif g=='limb': limbs(man,out,raw)
        else: painted(man,out,raw,g)
    json.dump(man,open(f,'w'),separators=(',',':')); print(f'{sum(os.path.getsize(out+"/"+x) for x in os.listdir(out))/1048576:.2f} MB in all')
