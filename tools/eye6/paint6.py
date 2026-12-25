# THE DROWNED EYE IN HIS OWN SWAMP: the inks of the approved floor 10 (src/art/fen_anew.ts), its two lights: cold violet dusk from the upper left, and the gold of his own eye
import numpy as np, sys
from PIL import Image
from scipy import ndimage as ni
KIND=sys.argv[1]; LVL=KIND=='lvl'; z=np.load('passes_nov.npz' if LVL else f'passes_{KIND}.npz'); H,W=585,1266; A=lambda *q: np.array(q,float)
PEAT=A([24,18,40],[34,26,53],[46,36,66],[60,48,79],[76,62,90],[95,79,102],[121,102,118],[155,134,140],[198,178,172]); MOSS=A([20,26,44],[26,38,55],[33,53,65],[43,69,73],[57,88,80],[77,109,90],[106,134,108],[144,161,140],[192,200,172])
WOOD=A([26,20,40],[39,30,54],[55,43,67],[74,59,80],[96,78,94],[122,101,110],[152,130,131],[186,165,158],[224,206,190]); STONE=A([25,23,46],[37,35,63],[51,50,80],[68,67,97],[88,87,114],[111,110,131],[141,139,151],[178,174,176],[220,213,206])
HIDE=A([29,18,40],[44,27,54],[62,39,67],[83,54,80],[106,73,93],[132,97,109],[161,127,131],[193,164,160],[226,206,196]); REED=A([27,25,41],[40,37,52],[56,51,62],[75,69,72],[97,90,83],[122,114,97],[152,143,117],[187,177,146],[222,212,182])
IRON=A([17,15,33],[25,23,46],[35,33,61],[48,46,77],[65,64,95],[89,89,117],[124,125,146],[170,171,181],[220,218,214]); PAD=A([18,28,45],[24,40,57],[32,54,68],[43,70,78],[58,88,88],[78,110,100],[106,136,117],[144,167,142],[190,203,176])
LAMP=A([84,42,48],[130,64,50],[176,92,52],[216,128,62],[242,166,84],[255,200,118],[255,224,158],[255,240,200],[255,250,232]); SEA=A([24,21,47],[29,26,55],[37,33,66],[46,42,78],[58,53,92],[72,67,107],[90,84,126],[114,107,148],[138,132,166])
GLOW=[A([24,34,50],[32,48,58],[44,64,66],[62,82,72],[84,102,78],[114,126,84],[150,152,96],[190,184,126],[226,214,166]),A([40,42,48],[62,60,52],[92,82,54],[126,106,58],[160,130,64],[194,156,74],[224,184,94],[243,210,128],[252,235,176]),A([70,50,44],[102,72,44],[140,98,48],[178,126,54],[212,154,62],[238,182,78],[252,208,104],[255,228,146],[255,244,200])]
LIT=[A([20,34,58],[22,41,63],[25,50,69],[29,58,74],[36,68,78],[48,80,82],[68,94,86],[98,112,92],[136,136,104]),A([25,46,64],[33,57,68],[46,70,71],[66,84,73],[94,99,74],[128,118,76],[168,142,82],[206,172,98],[236,206,138]),A([58,56,58],[84,72,58],[116,90,57],[152,113,58],[188,139,62],[220,167,72],[243,195,92],[253,220,130],[255,241,188])]
FLESH=A([29,14,38],[52,20,50],[82,30,58],[114,42,66],[146,60,74],[178,84,86],[206,118,106],[230,160,138],[248,208,184]); GUM=A([40,22,50],[66,34,62],[96,50,74],[128,70,86],[158,94,100],[188,122,118],[212,154,140],[234,190,170],[250,224,204]); LID=(HIDE*.15+FLESH*.85)
BONE=A([46,38,62],[74,62,80],[106,92,98],[140,124,112],[174,158,132],[204,190,158],[228,216,184],[244,236,210],[254,250,234]); ROOT=A([40,24,44],[66,42,56],[96,66,64],[126,92,74],[156,122,90],[184,152,112],[208,182,140],[228,208,170],[244,230,200]); MID=(BONE+ROOT)/2
RED=A([30,14,40],[50,22,52],[76,32,60],[104,44,66],[134,62,74],[164,86,84],[192,116,102],[218,154,130],[240,200,172]); WHITE=A([62,39,67],[106,73,93],[161,127,131],[204,180,164],[228,210,186],[242,230,206],[250,242,224],[254,250,238],[255,253,246]); SLIME=A([40,60,66],[58,88,80],[84,116,88],[118,146,98],[154,176,112],[188,202,134],[216,224,164],[238,240,200],[252,252,232])
SKIN=A([20,22,40],[27,33,53],[36,47,63],[49,63,71],[67,82,80],[92,104,92],[126,132,108],[168,166,138],[214,208,176])
RAMP={1:SKIN,2:A([18,28,42],[24,42,52],[32,60,60],[44,80,66],[70,98,68],[100,120,74],[136,148,86],[166,180,108],[214,214,154]),3:SKIN,16:PEAT,4:GUM,5:FLESH,6:ROOT,7:BONE,8:MID,9:LID,10:FLESH,11:GUM,12:WHITE,13:LAMP,14:A([10,6,20]),15:FLESH[1:5],17:(HIDE+GUM)/2,18:GUM,19:PEAT,20:SLIME,21:WOOD,22:IRON,23:RED,24:PAD,25:REED,26:STONE,27:MOSS,28:SEA,30:A([70,16,52],[104,20,66],[140,28,78],[176,38,92],[206,50,104],[232,68,118],[250,96,136],[255,130,158],[255,170,184])}
idr=z['id']; ID=np.rint(idr[...,0]*32).astype(int); OFF=(idr[...,1]-.5)*2; DEP=idr[...,2]*100; wat=np.rint(z['wat'][...,0]*32).astype(int)==29; shore=z['wat'][...,1]*8
sm=lambda a,s: ni.gaussian_filter(a,s); K=np.clip(z['key'].mean(2),0,1.4); G=sm(z['glow'].mean(2),.9); WG=sm(z['wglow'].mean(2),1.6)
if KIND in ('nov','lvl'):
    q0=np.rint(z['wat'][...,0]*32).astype(int)==29; q1=q0.astype(float); WG=np.where(q0,sm(z['wglow'].mean(2)*q1,(4.5,13))/np.maximum(sm(q1,(4.5,13)),1e-3),0)
AO=z['ao'].mean(2); AO=sm(np.where(AO<=0,1,AO),.9); N=z['n']*2-1; N/=np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-6)
yy,xx=np.mgrid[:H,:W]; s=27.97*1.16/1266; cam=np.array([0,-51.96,30+4.004/.8660]); R_,U_,V_=np.array([1,0,0.]),np.array([0,.5,.8660]),np.array([0,.8660,-.5]); P=cam+((xx-632.5)*s)[...,None]*R_-((yy-292)*s)[...,None]*U_+DEP[...,None]*V_; E=np.array([-.15+.03*2.2,7.25-.99*2.2,3.72+.12*2.2-.30])
lb,_=ni.label(ID==20,np.ones((3,3)))
for q,sl in enumerate(ni.find_objects(lb),1):
    mm=lb[sl]==q
    if mm.sum()<34 and sl[0].start>296: ID[sl][mm]=1; OFF[sl][mm]=0.
lg=lambda g,a,b: np.clip(np.log2(1+np.maximum(g,0)*a)/b,0,1); g=lg(G,9.0,6.3); gw=lg(WG,30.,4.6); g=np.where(np.isin(ID,(26,27)),np.clip((g-.60)*1.5+.24,0,.50),g); g=np.where(ID==9,g*.72,g); g=np.where(np.isin(ID,(1,2,3)),g*.80,g)
t=.07+.58*K*(.45+.55*AO)+.13*AO+.36*OFF*(.5+.5*np.clip(K+g,0,1)); t=np.where(np.isin(ID,(26,27))&(N[...,2]<.55)&(P[...,1]<-4.2),t*.50,t); t=np.where(np.isin(ID,(16,))|((ID==2)&(np.abs(xx-632)>170)),t+.13*np.clip(K-.45,0,1)-.03,t); hl=np.clip((N*np.array([-.62,-.42,.70])/1.026).sum(-1)*.6+.4,0,1); t=np.where(ID==9,-.03+.40*hl**1.8+.30*K*AO+.34*(AO-.55)+.30*OFF,t); t=np.where(np.isin(ID,(5,10)),t+.10*(hl-.4),t); t=np.where(ID==5,t*.78,t); t=np.where(np.isin(ID,(1,2,3)),t*.86+.10*np.clip(K-.35,0,1),t); t=np.where(np.isin(ID,(26,27)),t*.80,t); ts=t.copy()
for i in np.unique(ID):
    m=ID==i; w_=m.astype(float); sg={26:1.25,27:1.1,24:.9,21:.8,22:.8,23:.9,25:.6,8:.4,7:.4,6:.4,1:.9,16:.9,2:.85,17:.7,5:.8,9:.75,10:.75,4:.8,3:.85,18:.7,19:.7,11:.7}.get(int(i),0)
    if sg and m.sum()>30: ts[m]=(sm(t*w_,sg)/np.maximum(sm(w_,sg),1e-6))[m]
t=ts+(ts-sm(ts,2.2))*.55
Ns=sm(N,(.9,.9,0)); Ns/=np.maximum(np.linalg.norm(Ns,axis=2,keepdims=True),1e-6); Ns=np.where(np.isin(ID,(12,13,14))[...,None],N,Ns)
def spec(L): h=L-V_; h/=np.linalg.norm(h,axis=-1,keepdims=True); return np.clip((Ns*h).sum(-1),0,1)
S_=np.array([-.62,-.42,.70]); S_/=np.linalg.norm(S_); spd=spec(np.broadcast_to(S_,P.shape)); Le=E-P; Le/=np.linalg.norm(Le,axis=-1,keepdims=True); spe=spec(Le)
wet=np.isin(ID,(1,2,3,4,5,9,10,11,16,17,18,20,12,13,14,6,7,8))
out=np.zeros((H,W,3)); out[:]=SEA[0]
for i,r in RAMP.items():
    m=ID==i
    if not m.any(): continue
    n=len(r); tt=t[m].copy(); q=g[m]
    if i==28: tt=.34+.62*OFF[m]
    if i==13: tt=.52+.80*OFF[m]
    if i==12: tt=.42+.42*OFF[m]+.22*K[m]+.16*q
    if i in (6,7,8): tt=np.maximum(tt+.12,.22+.5*(tt))
    if i==20: tt=.30+.55*spd[m]**6+.2*q
    c=r[np.clip((tt*n).astype(int),0,n-1)]
    if i not in (28,13,14,12):          # the gold of his eye on whatever stands in it
        zone=np.select([q>.70,q>.48,q>.30,q>.16],[3,2,1,1],0); lift=np.select([q>.70,q>.48,q>.30,q>.16],[.36,.27,.17,.07],0.); kk=np.clip(((tt+lift)*9).astype(int),0,8)
        nine=r if n==9 else np.array([r[min(n-1,int(j*n/9))] for j in range(9)]); fl=i in (4,5,9,10,11,6,7,8,20); w=(0,.10,.18,.26) if i==9 else (0,.22,.34,.42) if fl else (0,.62,.70,.76)
        tab=np.stack([nine]+[nine*(1-w[j])+GLOW[j-1]*w[j] for j in (1,2,3)]); c=tab[zone,kk]
    out[m]=c
hiD=(spd**60*(K>.25)>np.where(np.isin(ID,(16,3,2)),.80,np.where(ID==5,.74,.58)))&wet&(g<.5); nb=wet&~np.isin(ID,(9,12,13,14)); hiE=(spe**80*g>.42)&nb; hiE2=(spe**26*g>.44)&nb&~hiE
out[hiD]=out[hiD]*.35+np.array([196,200,214])*.65; out[hiE2]=out[hiE2]*.45+np.array([255,214,130])*.55; out[hiE]=(255,246,214)
d=DEP; far=np.zeros((H,W),bool); same=np.ones((H,W),bool); chg=np.zeros((H,W),bool); ro=lambda a,dy,dx: np.roll(np.roll(a,dy,0),dx,1)
for dy,dx in ((0,1),(1,0),(0,-1),(-1,0)): q_=(d-ro(d,dy,dx)>.42); far|=q_; same&=~(q_&(ID!=ro(ID,dy,dx)))
for dy,dx in ((0,1),(1,0)): chg|=(ID!=ro(ID,dy,dx))&np.isin(ID,(4,5,1,9,10))&np.isin(ro(ID,dy,dx),(6,7,8))
# where one lap of him ends before the next: a step in depth that is no slope
for dy,dx in ((0,1),(1,0),(0,-1),(-1,0)):
    j=d-ro(d,dy,dx); j0=np.abs(ro(d,-dy,-dx)-d); j1=np.abs(ro(d,dy,dx)-ro(d,2*dy,2*dx)); st_=(j>.10)&(j>2.4*np.maximum(j0,j1)+.03)&np.isin(ID,(1,2,3,16,9,5,10))&np.isin(ro(ID,dy,dx),(1,2,3,16,9,5,10)); same&=~(st_&(ID!=ro(ID,dy,dx))); far|=st_&(ID!=9)
ink=(far&~wat&(ID!=28))|(chg&~wat); a_=np.where(same&far&~chg,.62,.28)[ink][:,None]; out[ink]=out[ink]*a_+np.array([14,8,28])*(1-a_)
NOV=KIND in ('nov','lvl')
if NOV and not LVL: SEA=A([7,12,18],[9,16,21],[12,21,25],[16,27,29],[21,34,34],[28,43,40],[38,55,49],[55,74,64],[82,102,88]); RAMP[2]=A([12,20,24],[16,28,28],[22,38,32],[31,51,37],[43,66,42],[60,84,49],[84,106,60],[118,134,80],[156,166,110])
# THE WATER: the dusk in it, whatever stands in it upside down and sunk, and his light: clear green at its rim, gold at its heart, torn at its edge
sh=np.rint((.35 if NOV else 1)*(2.4*np.sin(np.arange(H)*1.75)+1.7*np.sin(np.arange(H)*.61+1))).astype(int); xs=np.clip(xx+sh[:,None],0,W-1); ok=wat&wat[yy,xs]; o2=out[yy,xs]; out=np.where(ok[...,None],o2,out); ID=np.where(ok,ID[yy,xs],ID); OFF=np.where(ok,OFF[yy,xs],OFF)
b=wat&(ID!=28); lum=out@np.array([.3,.59,.11]); out[b]=out[b]*.46+(A([31,29,59],[37,35,67],[45,43,77],[56,54,89],[72,69,104],[93,89,122],[93,89,122],[93,89,122],[93,89,122]) if LVL else SEA)[np.clip((lum[b]/255*6).astype(int),0,8)]*.54
sky=wat&(ID==28)
if NOV:
    yn=ni.gaussian_filter(np.random.default_rng(5).normal(size=(H,W)),(7,40)); yn/=yn.std(); out[sky]=SEA[np.clip(((.22+.05*yn[sky]+.10*(1-yy[sky]/H))*9).astype(int),0,8)]
    if LVL:      # THE LEVEL'S OWN WATER (godot/scripts/solid_place.gd open_water, the tones of src/art/fen_anew.ts): the evening in broad still lengths, a bright thread here and there
        nz=lambda k,a_,b_: (lambda q:.5+q/q.std()*.17)(ni.gaussian_filter(np.random.default_rng(k).normal(size=(H,W)),(a_,b_))); vy=yy+9*np.sin(xx*.011); f_=nz(41,60,150); s_=.5*(nz(42,4.5,48)+nz(43,3.0,34)); s_=.5+(s_-.5)*1.45; s_=ni.map_coordinates(s_,[vy,xx],order=1,mode='reflect'); a_=f_*.55+s_*.8
        TN=A([40,37,70],[46,43,78],[60,56,94],[70,66,106]); out[sky]=TN[np.where((s_>.80)&(f_>.4),3,np.where(a_>.80,2,np.where(a_>.62,1,0)))][sky]
#
sky=wat&(ID==28);  band=(not NOV)&(np.sin(yy*.9+7*np.sin(xx*.011+yy*.05))>.72)&sky; o_=np.where(sky,OFF,0.); al0=ni.gaussian_filter(np.random.default_rng(8).normal(size=(H,W)),(1.6,9)); al0/=al0.std(); gg=gw+.20*o_+.10*al0
if NOV:
    a3=ni.gaussian_filter(np.random.default_rng(23).normal(size=(H,W)),(1.0,13)); a3/=a3.std(); a4=ni.gaussian_filter(np.random.default_rng(24).normal(size=(H,W)),(4,30)); a4/=a4.std(); wv=lambda k,a_,b_: (lambda q:q/q.std())(ni.gaussian_filter(np.random.default_rng(k).normal(size=(H,W)),(a_,b_))); wy=yy+3.2*wv(31,5,20)+1.5*np.sin(ni.gaussian_filter(shore,1)*5.2); wx=xx+0.; a3=ni.map_coordinates(a3,[wy,wx],order=1,mode='nearest'); a4=ni.map_coordinates(a4,[wy,wx],order=1,mode='nearest'); a3=a3*np.clip(.75+.45*wv(32,3,9),.1,1.5); gg=np.where(gw>.05,gw*.80+.085*a3+.07*a4-.04,0); al0=a3; o_=o_*.3+.16*a3*sky; L0=[LIT[0],LIT[1]]; LIT[0]=A([10,20,22],[13,26,26],[18,34,31],[25,44,36],[35,57,42],[50,73,50],[72,94,60],[102,116,74],[140,142,96]); LIT[1]=A([22,34,28],[32,46,32],[48,60,36],[70,78,40],[98,96,46],[132,118,54],[170,144,66],[206,174,86],[236,206,128])
    if LVL: LIT[0],LIT[1]=L0
#
gg=np.where(b,np.minimum(gg-.12,.62),gg)
for lo,row in ((.30,0),(.50,1),(.70,2)):
    m=wat&(gg>lo); k=np.clip((((.24,.36,.50)[row]+.60*o_[m]+np.where(b[m],.13*al0[m]-.10,0)+.55*(gg[m]-lo)/.5)*9).astype(int),0,8); c=LIT[row][k]; a=np.where(b[m],.46,.92)[:,None]; out[m]=out[m]*(1-a)+c*a
out[band]=out[band]*.80
rg=np.random.default_rng(3); al=ni.gaussian_filter(rg.normal(size=(H,W)),(5,24)); al/=al.std(); al2=ni.gaussian_filter(rg.normal(size=(H,W)),(1.2,4)); al2/=al2.std(); weed=sky&(gg<.30)&(al+.35*al2>(1.35 if NOV else 1.05)); wk=np.clip(((.26+.55*o_[weed]+.05*al2[weed])*9).astype(int),0,8); out[weed]=out[weed]*.25+RAMP[2][wk]*.75
if NOV:      # still water: broken pale rings round all that stands in it
    br=ni.gaussian_filter(np.random.default_rng(14).normal(size=(H,W)),(3,11)); br/=br.std(); b2=ni.gaussian_filter(np.random.default_rng(15).normal(size=(H,W)),(9,26)); b2/=b2.std(); ds=ni.gaussian_filter(shore,.6)+.05*b2; gy,gx=np.gradient(ds); wd=np.hypot(gx,gy)
    for r0,cut in ((.20,-.9),(.52,-.25),(.95,.05),(1.55,.30),(2.35,.65)):
        ln=wat&(np.abs(ds-r0)<np.maximum(wd*.55,.004))&(br>cut)&(wd<.2); lit=gg>.45; c=np.where(lit[...,None],np.array([255,214,120]),np.where((gg>.28)[...,None],np.array([150,150,92]),(np.array([138,132,166]) if LVL else np.array([128,150,142])))); a_=(.95-.12*r0)*np.where(br>cut+.5,1,.62); out[ln]=(out*(1-a_[...,None])+c*a_[...,None])[ln]
foam=wat&(shore<.034)&(not NOV); out[foam]=out[foam]*.35+np.where((gw[foam]>.4)[:,None],np.array([255,232,170]),np.array([112,106,146]))*.65
fig=(~wat)&~np.isin(ID,(26,27,24,25,28,0,21,22,23,30)); fg2=fig&(ID!=20); lf,_=ni.label(fg2,np.ones((3,3))); fg2&=np.bincount(lf.ravel())[lf]>90; ed=ni.binary_dilation(fg2,iterations=1)&~fig&~np.isin(ID,(24,25)); out[ed]=out[ed]*(1-120/255)+np.array([255,79,138])*120/255
import hero; HX,HY=636,452; h_=hero.fr(2219); hw,hh_=h_.size; sx,sy=HX-30,HY-hh_
sd=((xx-HX-5)/27.)**2+((yy-HY+5)/9.)**2; q_=np.isin(ID,(26,27)); out[(sd<1)&q_]*=.50; out[(sd>=1)&(sd<1.35)&q_]*=.74
cy_=np.exp(-(((xx-HX-26)/34.)**2+((yy-HY+14)/16.)**2)); cz=(np.floor(cy_*4)/4*.20)[...,None]; out=np.where(q_[...,None],out+np.array([20,150,165])*cz,out)
def scarf(p,w0,w1,cols):
    for k in range(60):
        u=k/59; x=p[0]-24*u; y=p[1]+3*np.sin(u*5+p[2])-3*u+7*u*u; w=w0+(w1-w0)*u
        for j in range(-int(w),int(w)+1): X_,Y_=int(x),int(y+j*.8); out[Y_,X_]=cols[2 if j<-w*.3 else 1 if j<w*.5 else 0]
im=Image.fromarray(np.clip(out,0,255).astype(np.uint8)); im=im.convert('RGBA'); im.alpha_composite(h_,(sx,sy)); im=im.convert('RGB'); im.save(f'painted_{KIND}.png'); np.savez_compressed(f'after_{KIND}.npz',ID=ID,wat=wat,fig=fig); print('g',np.percentile(g[fig],[5,50,95]).round(2),'gw',np.percentile(gw[wat],[5,50,95]).round(2))
