# HIS PICTURES ON THEIR SHEETS: python pack6.py <raw> <godot/assets/eye_feast> [front] [eye] [limb]: pack.py's packer, number 6's groups (shots6.py)
import sys,json,os,numpy as np; import shots, shots6
shots.SHOTS=shots6.SHOTS; shots.GROUPS={**shots.GROUPS,**shots6.GROUPS}
import pack, ink
from scipy import ndimage as ni
from ink import *
LIMB=pack.LIMB+[12,13]; TABLES=[('head',HEAD),('stone',pack.STONE),('limb',LIMB)]
_cut=pack.cut
def cut(z,low):
    z=_cut(z,low); lb,n=ni.label(z['al'],np.ones((3,3))); z['al']=z['al']&(np.bincount(lb.ravel())[lb]>70); return z       # (no crumbs in the air)
pack.cut=cut
_one=pack.one
def one(raw,n,S):
    if 'held' not in S: return _one(raw,n,S)
    # (the wreck in his jaws: painted with him, and of that picture only what differs from him without it)
    z=cut(dict(np.load(f'{raw}/{n}.npz')),-.25); b=cut(dict(np.load(f'{raw}/{S["held"]}.npz')),-.25)
    for k in (15,8): ink.MERGE.pop(k,0)
    assert (z['box']==b['box']).all(), n
    f=lambda a,k: np.nan_to_num(a[k].astype(float)); core=(z['al']!=b['al'])|(z['id']!=b['id'])&z['al']|(np.abs(f(z,'dep')-f(b,'dep'))>.04)&z['al']; core=ni.binary_opening(core,iterations=1); near=ni.binary_dilation(core,iterations=26); shade=ni.binary_closing(near&((np.abs(f(z,'ao')-f(b,'ao'))>.14)|(np.abs(f(z,'key')-f(b,'key'))>.3)),iterations=2); keep=ni.binary_dilation(core,iterations=2)|shade
    k,q=paint(z); k=np.where(keep,k,0); return [pack.crop(k,pack.half(q,k>0),z['box']),None]
pack.one=one
raw,out=sys.argv[1:3]; f=f'{out}/feast.json'; man=json.load(open(f)); T=np.concatenate([table(r) for _,r in TABLES]); open(f'{out}/inks.bin','wb').write(np.round(T.reshape(len(T),36,3)).clip(0,255).astype(np.uint8).tobytes()); man['inks']=dict(file='inks.bin',w=36,h=len(T)); man['depth']=[D0,D1]
for g in sys.argv[3:] or ('front','eye','limb'):
    if g=='eyedeep':          # (the eye still under the water: dark, in its colour, torn along the water's own lengths, nothing hanging from it)
        ink.MERGE.pop(15,0); P=[]
        for i in (7,8,9,10,11,12,13,21,22,23,27,34):
            z=dict(np.load(f'{raw}/deep{i:02d}.npz')); a=pack.lit_rgba(z,pack.EYES,.55); H,W=a.shape[:2]; r=np.random.default_rng(3); yy,xx=np.mgrid[:H,:W]; X=xx+z['box'][0]; Y=yy+z['box'][1]
            sh=np.rint(1.1*np.sin(Y*.085+.4)).astype(int); b=a[yy,np.clip(xx+sh,0,W-1)]; k=np.isin(z['id'][yy,np.clip(xx+sh,0,W-1)],(12,13,14)); w_=ni.gaussian_filter(r.normal(size=(260,420)),(1.1,15)); w_/=w_.std(); w_=w_[(Y+130)%260,(X+210)%420]; big=ni.gaussian_filter(r.normal(size=(260,420)),(5,28)); big/=big.std(); big=big[(Y+130)%260,(X+210)%420]
            c=b[...,:3].astype(float); wat=np.array([30,38,62.]); fw=np.where(k,.16,.50)[...,None]; c=c*(1-fw)+wat*fw; ln=(w_>1.25); c=np.where(ln[...,None],c*.55+np.array([66,70,96])*.45,c); al=(b[...,3]>0)&~((~k)&(np.hypot(X/104.,Y/50.)+.10*big+.07*w_>1.02)); al&=~((w_<-1.75)&~k); q=np.zeros((H,W,4),np.uint8); q[...,:3]=(c//6*6).clip(0,255); q[...,3]=al*255; P.append((q,int(z['box'][0]),int(z['box'][1])))
        pack.plain(man,out,'eyedeep',P)
    elif g=='eye': pack.eyes(man,out,raw)
    elif g=='limb': pack.limbs(man,out,raw)
    else: pack.painted(man,out,raw,g)
man['groups']['looms']['come']=shots6.COME
json.dump(man,open(f,'w'),separators=(',',':')); print(f'{sum(os.path.getsize(out+"/"+x) for x in os.listdir(out))/1048576:.2f} MB in all')
