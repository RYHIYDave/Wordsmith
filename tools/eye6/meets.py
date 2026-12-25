# WHERE HE MEETS THE WATER AND THE STONE, measured in every picture of a film (the owner, 25 December 2026: "I want you to really be careful of the water and the platform
# clipping with the body and tentacles"): python tools/eye6/meets.py <tells> [first s] [last s]; <tells> is written by the film itself (tools/eye6/film.sh ... --tells=<file>).
#  1 dots of him, of his arms and his tongue IN the stone: none.   2 dots of him over the water that the stone would hide (he would look sliced by its edge): none.
#  3 how much open water is seen between him and the stone, in the picture's own dots: never under 12.   4 the lowest of what hangs from his eye: over the water.
#  8 the three obelisks (they stand beside the two ends and before the near side): how near his arm or his tongue comes to one, lengths; under 0 it is in it. (The end of an arm that takes hold of one is wound round it.)
#  9 his arms never come out of his eye: how far his light in the water is from where the arm comes up, tiles, and how near the arm's own picture comes to the heart of it, dots.
#  5 what floats: never on the stone, never over him.   7 his eye never before his shut jaws (it lies between his far and his near ones, or is not there).   6 nothing of him past the edge of the picture (the bars of the entrance).
import sys,json,numpy as np,brotli,os
C30=.8660254; DOT=1.202; SEA=-24.; LEN=44.; ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../godot/assets/eye_feast')
man=json.load(open(f'{ROOT}/feast.json')); D0,D1=man['depth'] if isinstance(man['depth'][0],(int,float)) else (-9.,15.); _raw={}; _pics={}
def sheet(g,i,lay):
    k=(man['groups'][g]['file'],i,lay)
    if k not in _raw: at,n,w,h=man['groups'][g]['lays' if lay else 'sheets'][i][:4]; b=open(f"{ROOT}/{k[0]}",'rb').read()[at:at+n]; _raw[k]=np.frombuffer(brotli.decompress(b),np.uint8).reshape(h,w)
    return _raw[k]
def pic(src,first='',groups=('looms','gape','split','rise','shut','chew','spit','maw','lash','rakel','raker','swallow')):
    """its dots: across, how high over his own foot, how far toward us (lengths), where in the picture"""
    k=tuple(int(v) for v in src)
    if (first,k) in _pics: return _pics[first,k]
    for g in ((first,) if first in man['groups'] else ())+groups:
        G=man['groups'][g]
        for m in G['pics']+G.get('over',[]):
            if tuple(m[1:5])==k:
                i,x,y,w,h,ox,oy=m[:7]; ink=sheet(g,i,0)[y:y+h,x:x+w]; L=sheet(g,i,1); H=L.shape[0]//3; l=L[H+y//2:H+y//2+(h+1)//2,x//2:x//2+(w+1)//2].astype(float); l=np.repeat(np.repeat(l,2,0),2,1)[:h,:w]; m_=(ink>0)&(ink<255)&(l>0); ys,xs=np.nonzero(m_)
                U=-(oy+ys+.5-24.98)/DOT; X=(ox+xs+.5)/DOT; D=(D0+(l[ys,xs]-1)/160.*D1)*LEN; _pics[first,k]=(X,C30*U-.5*D,-(.5*U+C30*D),ox+xs,oy+ys); return _pics[first,k]
    return None
def water(L,x,z):
    c=L['clock']; f=np.floor(x/3.); up=.8*np.sin(f*.33+c*2.3)+.5*np.sin(f*.81-c*1.7+z*.05); hx,hz,hh,hr=L['hill']; hh/=C30*DOT
    if abs(hh)>.1: d=((x-hx)/(212*max(.05,hr)))**2+((z-hz)/(176*max(.05,hr)))**2; up=up+np.where(d<1,hh*(1-d)**2,0)
    return up
HOLES=[]       # (what he has bitten out of it, and the hole he stands in: tiles, as eye_painted.gdshader `out_of` has them)
LAID=[]        # (where among its setts the stone's middle lies: godot/scripts/act1/eye_stone.gd `laid`; none told: it is a box)
def sett(u,v):
    """whether the sett at a place is there (eye_stone.gd `lay`, the same rule)"""
    if not LAID: return np.ones(np.shape(u),bool)
    w=man['worn']; du,dv=(np.asarray(u)-8.5)*.70710678,(np.asarray(v)-5.5)*.70710678; i,j=np.floor((du+dv)/.62+LAID[0]),np.floor((dv-du)/.62+LAID[1]); x,y=(i+.5-LAID[0])*.62,(j+.5-LAID[1])*.62; U,V=8.5+(x-y)*.70710678,5.5+(x+y)*.70710678
    al=lambda a,s: np.interp(np.clip(s*2,0,len(a)-1.001),range(len(a)),a); on=np.maximum.reduce([al(w['far'],U)-V,V-11+al(w['near'],U),al(w['left'],V)-U,U-17+al(w['right'],V)])<0
    for a,b,r in w['kept']: on|=np.hypot(U-a,V-b)<r
    # (what he bit out of it goes by whole setts: eye_stone.gd `bitten`)
    for b in HOLES: qx,qy=(U-b[0])/b[2],(V-b[1])/b[3]; f=(np.arctan2(qy,qx)/6.2831853+.5)*11; on&=(np.hypot(qx,qy)-1-.13*(np.abs((f%1)*2-1)-.5))*min(b[2],b[3])>=.10
    return on
def whole(x,z):
    u,v=x/37.6470588+8.5,z/37.6470588+5.5; m=sett(u,v)
    for b in ([] if LAID else HOLES): qx,qy=(u-b[0])/b[2],(v-b[1])/b[3]; f=(np.arctan2(qy,qx)/6.2831853+.5)*11; m&=np.hypot(qx,qy)-1-.13*(np.abs((f%1)*2-1)-.5)>=0
    return m
stone=lambda x,z: (np.abs(x)<319)&(np.abs(z)<206)&whole(x,z)
def hidden(x,y,z):
    f=z-1.7320508*y; q=np.minimum(f,206); g=lambda zz: sett(x/37.6470588+8.5,zz/37.6470588+5.5)
    if LAID: q=np.where(g(q),q,np.where(g(z-.866*y),z-.866*y,z))
    return (y<-.5)&(np.abs(x)<=320)&(z<=207)&(f>=-207)&whole(x,q)
def pressed(P,C):
    """as the shader lays a limb on the stone: flat on its top; beside its wall drawn in toward its own middle (eye_feast_limb.gdshader)"""
    P=P.copy(); m=(P[:,1]<0)&stone(P[:,0],P[:,2]); up=m&(C[:,1]>0); P[up,1]=0; m&=~up
    for k in range(8): q=m&stone(P[:,0],P[:,2]); P[np.ix_(q,[0,2])]=C[np.ix_(q,[0,2])]+(P[np.ix_(q,[0,2])]-C[np.ix_(q,[0,2])])*(.7 if k<7 else 0)
    return P
def limb(J,D):
    J=np.array(J,float); D=np.array(D,float); P=[]; C=[]
    for i in range(32):
        for q in range(4):
            k=q/4.; c=J[i]*(1-k)+J[i+1]*k; w=J[i+1,:3]-J[i,:3]; w/=max(np.linalg.norm(w),1e-6); d=D[i]*(1-k)+D[i+1]*k; d=d-w*(d@w); d/=max(np.linalg.norm(d),1e-6); x=np.cross(w,d); g=np.arange(16)/16*2*np.pi; P.append(c[:3]+(np.outer(np.cos(g),d)+np.outer(np.sin(g),x))*c[3]); C.append(np.repeat(c[None,:3],16,0))
    P,C=np.vstack(P),np.vstack(C); return pressed(P,C)
A=float(sys.argv[2]) if len(sys.argv)>2 else 0; B=float(sys.argv[3]) if len(sys.argv)>3 else 99; W=dict(stone=0,sliced=0,limb=0,under=0); worst=[]; low=[]; gaps=[]; eyes=[]; fl=[]; tops=[]; sides=[]; tg=[]; over_=[]; posts=[]; hposts=[]; eyed=[]; eyep=[]; n=0; POSTS=[(-353.9,20.7),(353.9,20.7),(0.,240.9)]
for s in open(sys.argv[1]):
    L=json.loads(s)
    if not A<=L['t']<=B: continue
    HOLES[:]=L.get('cuts',[]); LAID[:]=L.get('laid',[]); n+=1; mx,my=L['mid']; z,ox,oy,VW,VH=L['cam']; sc=lambda x,y,zz: (mx+x*DOT,my+(zz*.5-y*C30)*DOT); him=None; allx=[];ally=[]
    for k in ('him','near'):
        q=L['pics'].get(k)
        if not q or 'place' not in q: continue
        p=pic(q['src'],L.get('him_g',''))
        if p is None: continue
        at=q['place']; up_=np.maximum(0,25.-p[4]); g_=np.clip(up_/260.,0,1); X=at[0]+p[0]+np.floor(q.get('sway',0)*up_*g_*g_*(3-2*g_)+.5)/DOT; over=at[1]+p[1]; Z=at[2]+p[2]; o=over-water(L,X,Z); m=o>0
        if not m.any(): continue
        X,Y,Z,o=X[m],over[m]+SEA,Z[m],o[m]; in_=(Y<-1.5)&(Y>-58)&stone(X,Z); un=in_&hidden(X,Y,Z) if L['k'] in ('jam','bite') or HOLES else in_&False; W['stone']+=int((in_&~un).sum()); W['under']+=int(un.sum()); worst.append((int(in_.sum()),L['t'],L['k'],k)); h=hidden(X,Y,Z)&(L['k'] not in ('jam','bite')); W['sliced']+=int(h.sum()); low.append((int(h.sum()),L['t'],k)); him=(np.concatenate([him[0],X]),np.concatenate([him[1],Y]),np.concatenate([him[2],Z])) if him else (X,Y,Z)
    if him:
        for i,(px,pz) in enumerate(POSTS):
            m9=him[1]<140
            if m9.any(): hw=np.where(him[1][m9]<8,18.,11.); dx,dz=np.abs(him[0][m9]-px)-hw,np.abs(him[2][m9]-pz)-hw; hposts.append((float(np.where((dx<0)&(dz<0),np.maximum(dx,dz),np.hypot(np.maximum(dx,0),np.maximum(dz,0))).min()),L['t'],i))
        X,Y,Z=him; sy=(Z*.5-Y*C30)*DOT; m=np.abs(X)<320; edge=-207*.5*DOT
        if m.any(): gaps.append(((edge-sy[m].max())*z,L['t']))
        tops.append((oy+(my+sy.min())*z,L['t'],'him'))
    for k,q in L['limbs'].items():
        P=limb(q['J'],q['D']); m=(P[:,1]<-1.5)&(P[:,1]>-58)&stone(P[:,0],P[:,2]); J=np.array(q['J'])
        # (what lies on the stone is pressed flat by the shader; what stands beside it must be clear of it)
        W['limb']+=int(m.sum()); v=P[:,1]>SEA; near=(np.abs(P[:,1]-SEA)<8)
        if v.any(): tops.append((oy+(my+((P[v,2]*.5-P[v,1]*C30)*DOT).min())*z,L['t'],k))
        if k=='arm' and 'root' in L and L.get('light'):
            lx,lz=(L['light'][0]-8.5)*640/17,(L['light'][1]-5.5)*640/17; eyed.append((float(np.hypot(L['light'][0]-L['root'][0],L['light'][1]-L['root'][1])),L['t'],k)); q_=P[P[:,1]>SEA]
            if len(q_): eyep.append((float(np.hypot((q_[:,0]-lx)*DOT,((q_[:,2]-lz)*.5-(q_[:,1]-SEA)*C30)*DOT).min()),L['t'],k))
        for i,(px,pz) in enumerate(POSTS):
            # (its foot 18 half wide, its shaft 11; 140 high)
            y=P[:,1]; hw=np.where(y<8,18.,11.); m8=(y<140)&(y>SEA); dx,dz=np.abs(P[:,0]-px)-hw,np.abs(P[:,2]-pz)-hw
            if m8.any(): e=np.where((dx<0)&(dz<0),np.maximum(dx,dz),np.hypot(np.maximum(dx,0),np.maximum(dz,0)))[m8]; posts.append((float(e.min()),L['t'],i))
        if near.any():
            # (before the far side: down the picture to the stone's top edge, which hides what lies close behind it; beside an end: across)
            N=P[near]; b=(np.abs(N[:,0])<320)&(N[:,2]<0); g=np.where(b,(-207*.5-(N[:,2]*.5-N[:,1]*C30)),np.hypot(np.maximum(np.abs(N[:,0])-320,0),np.maximum(np.abs(N[:,2])-207,0)))*DOT*z
            (tg if k=='tongue' else sides).append((float(g.min()),L['t'],k))
    q=L['pics'].get('great')
    if q and (L['pics'].get('near') or {'src':[0,0,1,1]})['src'][2]<2: over_.append(L['t'])
    if q: eyes.append((L['eye'][1]-(q['at'][1]+q['src'][3]+q['pos'][1]-my-(L['eye'][2]*.5-L['eye'][1]*C30)*DOT)/(C30*DOT)-SEA,L['t'])); tops.append((oy+(q['pos'][1]+q['at'][1])*z,L['t'],'eye'))
    for k,q in L['pics'].items():
        if not k.startswith('slides'): continue
        x0,y0=q['pos'][0]+q['at'][0]-mx,q['pos'][1]+q['at'][1]-my; x1,y1=x0+q['src'][2],y0+q['src'][3]; on=x1>-320*DOT and x0<320*DOT and y1>-207*.5*DOT and y0<(207*.5+58*C30)*DOT; hit=0
        if him: hx=him[0]*DOT; hy=(him[2]*.5-him[1]*C30)*DOT; hit=int(((hx>x0)&(hx<x1)&(hy>y0)&(hy<y1)).sum())
        fl.append((int(on),hit,L['t'],k))
mn=lambda a: 'none seen' if not a else '%.1f at %.2f s'%min((q[0],q[1]) for q in a)
print(f'{n} pictures'); print('1 dots in the stone: him %d (and %d where he stands in a hole he made, under the paving beside it, seen by nobody; worst %s), arms and tongue %d'%(W['stone'],W['under'],max(worst) if worst else '',W['limb'])); print('2 dots of him over the water that the stone would hide: %d'%W['sliced'], 'worst',max(low)[:2] if low else ''); print('3 open water between him and the stone, dots of the picture: him %s; an arm %s; his tongue %s'%(mn(gaps),mn(sides),mn(tg)))
print('4 the lowest of his eye over the water, lengths: %s'%mn(eyes)); print('5 what floats: %d times on the stone, %d times over him'%(sum(f[0] for f in fl),sum(f[1]>0 for f in fl)),sorted({(f[3],) for f in fl if f[0] or f[1]})); t=min(tops) if tops else None; print('6 the highest of him in the picture (0 its top): %s'%(t,)); print('7 his eye before his shut jaws: %d pictures %s'%(len(over_),['%.2f'%v for v in over_[:4]]))
print('8 his arm and the obelisks, lengths: %s'%' | '.join('%s %s'%(w,mn([q for q in posts if q[2]==i])) for i,w in enumerate(['left','right','near'])))
print('8 he himself and the obelisks, lengths: %s'%' | '.join('%s %s'%(w,mn([q for q in hposts if q[2]==i])) for i,w in enumerate(['left','right','near'])))
print('9 his light and the arm: tiles from where it comes up %s; dots from the heart of it to the arm %s'%(mn(eyed),mn(eyep)))
