# WHAT BELONGS TO HIM, on its sheets (belongs.py, belly.py, men.py made it): python pack2.py <raw dir> <godot/assets/eye_feast> [group ...]
from pack import *
ROW=[28,29,20,2,26,27,5,4,7,21,22,23,16,17,18,19,1,12,13,6,9,10,11,14,15,24,30,31,32]; SHY=int(round(SEAPX)); NAMES=dict(hulk=[f'hulk{i}{k}' for i in range(4) for k in (0,1)],wreck=[f'wreck{i:02d}' for i in range(21)],rim=[f'rim{b}{n}' for b in range(5) for n in (0,1)],roll=[f'roll{w}{f:02d}' for w in range(3) for f in range(12)])
def load(raw,n,low=None): z=dict(np.load(f'{raw}/{n}.npz')); return cut(z,float(z['low']) if low is None else low)
def own(man,out,raw,g,names,fps=0):
    """painted, their light left to the game"""
    pics=[]
    for n in names:
        ink.MERGE.update({15:5,8:7}); z=load(raw,n); k,q=paint(z,STONE,edge=g!='rim' and g!='hulk'); pics.append(crop(k,half(q),z['box']))
    S=sheets(pics); parts=[]; at=0; sh=[]; ly=[]
    for s in S:
        k=np.zeros((s['h'],s['w']),np.uint8); l=np.zeros((3,s['h']//2,s['w']//2),np.uint8)
        for i,x,y in s['it']: a=pics[i]; h,w=a['k'].shape; k[y:y+h,x:x+w]=a['k']; l[:,y//2:y//2+h//2,x//2:x//2+w//2]=a['lay']
        for a,L in ((k,sh),(calm(l).reshape(-1,l.shape[2]),ly)): b=br(a); parts.append(b); L.append([at,len(b),a.shape[1],a.shape[0]]); at+=len(b)
    open(f'{out}/{g}.bin','wb').write(b''.join(parts)); man['groups'][g]=dict(file=f'{g}.bin',br=1,sheets=sh,lays=ly,pics=[c['at']+[c['ox'],c['oy']+SHY,0,0] for c in pics],fps=fps,ink=14,n=126); print(f'  {g}: {len(pics)} painted, {at/1048576:.2f} MB',flush=True)
def shaded(z):
    """HIS ARMS IN THE DRY BED are round in the shade too: what light there is comes from the open sky, from the upper left; and one row of suckers on the great arm, no third under two"""
    i=z['id']; b=z['box']; yy,xx=np.mgrid[:i.shape[0],:i.shape[1]]; X,Y=xx+b[0],yy+b[1]; m=(X>280)&(X<410)&(Y>-235)&(Y<-150)&np.isin(i,(18,19)); i[m]=17; z['off']=np.where(m,-.2,z['off']); z['ao']=np.where(m,np.maximum(z['ao'],.7),z['ao'])
    n=np.nan_to_num(z['n'].astype(float)); n/=np.maximum(np.linalg.norm(n,axis=2,keepdims=True),1e-6); f=np.array([-.55,-.45,.70]); f/=np.linalg.norm(f); arm=np.isin(i,(16,17,18,19))&(z['ao']>0)&(z['off']>-2); arm&=(n[...,2]<.97)|(i!=19); dark=np.clip(1-np.nan_to_num(z['key'].astype(float))/.30,0,1); g=np.random.default_rng(6).normal(size=i.shape)
    z['key']=np.where(arm,np.nan_to_num(z['key'])+dark*(.50*np.clip(n@f,0,1)**1.2),z['key']); z['off']=np.where(arm,np.clip(z['off']+dark*(.55*(n@f)-.25+.16*g),-1,1),z['off']); return z
def flat(man,out,raw,g,names,fps=0,lit=.8,shift=SHY,edge=True,own_light=True,after=None):
    P=[]
    for n in names:
        ink.MERGE.pop(15,0); ink.MERGE.pop(8,0); z=load(raw,n); z=shaded(z) if g=='bed' else z; k,q=paint(z,ROW,edge=edge); E=z['eye'] if own_light and np.isfinite(z['eye']).all() else None; a=np.zeros((*k.shape,4),np.uint8); a[...,:3]=show(k,q,z['box'],E,table(ROW),lit,rows=ROW,smooth=g=='bed'); a[...,3]=np.where(k>0,255,0); a=after(a,z['box']) if after else a; P.append((a,int(z['box'][0]),int(z['box'][1])+shift))
    plain(man,out,g,P,fps); return P
def deep(a,box):
    """the further out, the darker, in steps whose borders run with his folds: at the picture's edges it is nearly black"""
    H,W=a.shape[:2]; yy,xx=np.mgrid[:H,:W]; r=np.random.default_rng(3); n=ni.gaussian_filter(r.normal(size=(H,W)),(16,34)); n/=n.std(); lum=ni.gaussian_filter(a[...,:3].sum(2)/765.,3); e=np.hypot((xx+box[0])/760.,(yy+box[1]+18)/(np.where(yy+box[1]<-18,560.,400.)))+.030*n-.10*(lum-.2); k=np.select([e<.93,e<1.02,e<1.12,e<1.23,e<1.36],[1.,.78,.58,.42,.29],.19); c=a[...,:3].astype(float); g=np.array([20,9,26.]); a[...,:3]=np.clip(c*k[...,None]+g*(1-k[...,None])*.55,0,255).astype(np.uint8); return a
def room(man,out,raw):
    """his stomach, with what lies in it (belly.py `lain`): 0 with all four pieces of the platform, 1 with three: where the fourth is not his floor is bare. Beside each of its dots how high it lies and what it is"""
    import belly as BY
    yy,xx=np.mgrid[:1160,:1880]; BK=(640/17)/22.627417; M=man['belly']; b=open(f'{out}/belly.bin','rb').read(); a,n=M['land']['at']; land=b[a:a+n]; L=np.frombuffer(zstandard.ZstdDecompressor().decompress(land,max_output_size=190*134),np.uint8).reshape(134,190)*.25-20
    full,bare=load(raw,'lain'),load(raw,'room'); cx,cz,_=BY.LIES[3]; off=np.min([np.hypot((xx+.5-940)/2-cx,(yy+.5-600)+1.732*h_-cz) for h_ in range(0,33,4)],0)<99; keep={k:(np.where(off if v.ndim==2 else off[...,None],bare[k],v) if getattr(v,'shape',())[:2]==(1160,1880) else v) for k,v in full.items()}
    P=[]; D=[]; jj,ii=np.mgrid[:134,:190]
    for z,lies in ((full,BY.LIES),(keep,BY.LIES[:3])):
        ink.MERGE.pop(15,0); ink.MERGE.pop(8,0); k,q=paint(z,ROW,edge=False); c=np.zeros((*k.shape,4),np.uint8); c[...,:3]=show(k,q,z['box'],None,table(ROW),1.,rows=ROW); c[...,3]=np.where(k>0,255,0); P.append((deep(c,z['box']),-940,-600))
        L2=L.copy()          # (his floor as the rules have it with these in it: eye_belly.gd `laid`)
        for x_,z_,_ in lies: r=np.hypot(ii*4.-380-x_,jj*4.-268-z_); u=np.clip(1-(r-BY.WIDE)/BY.RAMP,0,1); L2=np.where(r<BY.WIDE,BY.HIGH,np.maximum(L2,L2+(np.maximum(L2,20.)-L2)*u*u*(3-2*u)))
        U=-(yy+.5-600)/1.202; dep=z['dep'].astype(float)*44; Y=(C30*U-.5*dep)/BK; Zt=-(.5*U+C30*dep)/BK; X=(xx+.5-940)/1.202/BK; g=ni.map_coordinates(L2,[(Zt+268)/4,(X+380)/4],order=1,mode='nearest'); near=np.min([np.hypot(X-x_,Zt-z_) for x_,z_,_ in lies],0)<BY.WIDE+BY.RAMP; e=np.hypot(X/372,Zt/262); al=z['al']
        d=np.zeros((1160,1880,2),np.uint8); d[...,0]=np.where(Y<44,np.clip(np.round((Y+20)*3),0,191),np.clip(np.round(192+(Y-44)/3.4),0,255)); d[...,1]=np.where((np.abs(Y-g)<np.where(near,24,9))&(e<1),1,np.where((e>1.005)&(Zt>0),255,np.where(np.isin(z['id'],(4,5,15,1,20)),2,3))); d[...,1][near&(Y<44)&(np.min([np.hypot(X-x_,Zt-z_) for x_,z_,_ in lies],0)<BY.WIDE+14)&ni.binary_opening(np.isin(z['id'],(2,26,27)),iterations=1)]=0; d[~al]=0; d[...,0]=ni.median_filter(d[...,0],5); D.append(br(d))          # (0: the stone in him, that no fold of his bends)
    plain(man,out,'room',P,0); open(f'{out}/belly.bin','wb').write(D[0]+D[1]+land); M['data']=[0,len(D[0])]; M['data3']=[len(D[0]),len(D[1])]; M['br']=1; M['room']=dict(w=1880,h=1160,ax=940,ay=600); M['land']['at']=[len(D[0])+len(D[1]),n]; print('  belly data',len(D[0]),len(D[1]))
def halves(z,part):
    """what stands behind the middle of it (1), or before it (-1)"""
    yy=np.arange(z['id'].shape[0])[:,None]; U=-(z['box'][1]+yy+.5)/DPU; y=.5*U+C30*z['dep'].astype(float); return dict(z,al=z['al']&((y>0) if part>0 else (y<=0)))
def water(man,out,raw,g,names,fps,split=False):
    P=[]; O=[]
    for n in names:
        z0=load(raw,n)
        for part,L in ((1,P),(-1,O)) if split else ((0,P),):
            z=halves(z0,part) if part else z0; k,q=paint(z,ROW,edge=False); a=np.zeros((*k.shape,4),np.uint8); a[...,:3]=show(k,q,z['box'],None,table(ROW),1.,rows=ROW); a[...,3]=np.where(k>0,255,0); L.append((a,int(z['box'][0]),int(z['box'][1])+SHY))
    plain(man,out,g,P,fps,O if split else None)
    if g=='surge':          # (where each running front ends below, column by column, from its picture's top: the dry bed begins there, dot for dot)
        import base64; F_=np.zeros((5,1944),np.uint8)
        for i in range(5):
            a=P[12+i][0][...,3]>0; ys=np.nonzero(a.any(1))[0].min(); xs=np.nonzero(a.any(0))[0].min(); low=np.where(a.any(0),a.shape[0]-np.argmax(a[::-1],0)-ys,0); n=min(1944,len(low)-xs); F_[i,:n]=low[xs:xs+n]; m=F_[i]>0; F_[i]=np.interp(np.arange(1944),np.nonzero(m)[0],F_[i][m])
        man['groups'][g]['foot']=base64.b64encode(F_.tobytes()).decode()
DO={'hulk':lambda m,o,r: own(m,o,r,'hulk',NAMES['hulk']),'wreck':lambda m,o,r: own(m,o,r,'wreck',NAMES['wreck'],12),'rim':lambda m,o,r: own(m,o,r,'rim',NAMES['rim']),'roll':lambda m,o,r: own(m,o,r,'roll',NAMES['roll']),'bits':lambda m,o,r: flat(m,o,r,'bits',[f'bits{i}' for i in range(6)],edge=False),'fly':lambda m,o,r: flat(m,o,r,'fly',[f'fly{i:02d}' for i in range(24)],edge=False),'drift':lambda m,o,r: flat(m,o,r,'drift',[f'drift{i:02d}' for i in range(14)],edge=False),'piece':lambda m,o,r: flat(m,o,r,'piece',[f'piece{i}' for i in range(5)],edge=False),
    'surge':lambda m,o,r: water(m,o,r,'surge',[f'wave{k}' for k in range(12)]+[f'roll{k}' for k in range(5)],15),'bed':lambda m,o,r: flat(m,o,r,'bed',['bed'],0,.75,edge=False),'room':room,'gullet':lambda m,o,r: flat(m,o,r,'gullet',[f'gullet{i}' for i in range(5)],shift=0),'peel':lambda m,o,r: flat(m,o,r,'peel',[f'peel{i:02d}' for i in range(15)],0,.5,shift=0),'drowned':lambda m,o,r: flat(m,o,r,'drowned',[f'man{i:03d}' for i in range(250)],shift=0,lit=.09)}
if __name__=='__main__':
    raw,out=sys.argv[1:3]; f=f'{out}/feast.json'; man=json.load(open(f)); man['depth']=[D0,D1]
    for g in sys.argv[3:] or DO: DO[g](man,out,raw)
    json.dump(man,open(f,'w'),separators=(',',':')); print(f'{sum(os.path.getsize(out+"/"+x) for x in os.listdir(out))/1048576:.2f} MB in all')
