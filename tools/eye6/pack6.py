# HIS PICTURES ON THEIR SHEETS: python pack6.py <raw> <godot/assets/eye_feast> [front] [eye] [limb]: pack.py's packer, number 6's groups (shots6.py)
import sys,json,os,numpy as np; import shots, shots6
shots.SHOTS=shots6.SHOTS; shots.GROUPS={**shots.GROUPS,**shots6.GROUPS}
import pack
from ink import *
LIMB=pack.LIMB+[12,13]; TABLES=[('head',HEAD),('stone',pack.STONE),('limb',LIMB)]
_cut=pack.cut
def cut(z,low):
    z=_cut(z,low); lb,n=ni.label(z['al'],np.ones((3,3))); z['al']=z['al']&(np.bincount(lb.ravel())[lb]>70); return z       # (no crumbs in the air)
pack.cut=cut
raw,out=sys.argv[1:3]; f=f'{out}/feast.json'; man=json.load(open(f)); T=np.concatenate([table(r) for _,r in TABLES]); open(f'{out}/inks.bin','wb').write(np.round(T.reshape(len(T),36,3)).clip(0,255).astype(np.uint8).tobytes()); man['inks']=dict(file='inks.bin',w=36,h=len(T)); man['depth']=[D0,D1]
for g in sys.argv[3:] or ('front','eye','limb'):
    if g=='eye': pack.eyes(man,out,raw)
    elif g=='limb': pack.limbs(man,out,raw)
    else: pack.painted(man,out,raw,g)
man['groups']['looms']['come']=shots6.COME
json.dump(man,open(f,'w'),separators=(',',':')); print(f'{sum(os.path.getsize(out+"/"+x) for x in os.listdir(out))/1048576:.2f} MB in all')
