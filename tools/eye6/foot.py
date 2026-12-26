# HOW FAR BEFORE HIS MIDDLE he stands in the water, by how far he is open (for NEARS in godot/scripts/boss_cines/eye_anew.gd): python foot.py, beside raw/
import numpy as np,sys
from ink import DPU,C30
L=44.
for n in ['o050','o060','o080','o110','o150','o200','o260','o330','o410','o490','o560','o620','o660','o670','o650','o600','o580']:
    z=dict(np.load(f'raw/{n}.npz')); al=z['al']; D=np.nan_to_num(z['dep'].astype(float)); H,W=al.shape; b=z['box']
    yy,xx=np.mgrid[:H,:W]; X=(b[0]+xx+.5)/DPU*L; U=-(b[1]+yy+.5-0.)/DPU*L
    # as the shader: U measured from corner with 24.98 offset -> corner in man = box + ?
    DD=D*L; over=C30*U-.5*DD; zz=-(.5*U+C30*DD)
    m=al&(over>-1)&(over<4); m2=al&(over>-1)
    # nearest (max zz) at the waterline
    print(n,'box',b.tolist(),'water: x %.0f..%.0f'%(X[m].min(),X[m].max()),'front z %.0f'%zz[m].max(),'at x',round(float(X[m][zz[m].argmax()])),'| above water nearest %.0f'%zz[m2].max(), 'top %.0f'%over[al].max(), 'width %.0f %.0f'%(X[m2].min(),X[m2].max()), 'lowest over %.0f'%over[al].min())
