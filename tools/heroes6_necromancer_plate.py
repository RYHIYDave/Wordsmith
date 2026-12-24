# The empty hall under her pages: docs/audit/2026-12-23/prison/floor4_hall.png of art/floor4-anew (as <scratch>/bg/floor4_hall.png), its hero and its heap painted out: python3 tools/heroes6_necromancer_plate.py <scratch>
from PIL import Image, ImageDraw
import numpy as np
import sys; S=sys.argv[1]
o=np.asarray(Image.open(f'{S}/bg/floor4_hall.png').convert('RGB')).copy(); a=o.copy()
def mask(poly):
    m=Image.new('L',(1266,584)); ImageDraw.Draw(m).polygon(poly,fill=255); m=np.asarray(m)>0
    # (a torn edge: no straight seam)
    from numpy.random import default_rng
    r=default_rng(4).random((584//6+1,1266//6+1)); d=(r*8).astype(int).repeat(6,0).repeat(6,1)[:584,:1266]
    yy,xx=np.mgrid[:584,:1266]; return m[np.clip(yy+d-4,0,583),np.clip(xx+(d*3)%9-4,0,1265)]
m=mask([(346,268),(350,180),(352,150),(392,120),(470,120),(478,158),(530,196),(540,250),(500,284),(420,284)])
fl=o.copy(); yy=581-np.arange(584); ok=(yy>=0)&(yy<584); fl[ok]=o[yy[ok]]; a[m]=fl[m]
m=mask([(332,144),(400,144),(400,176),(332,176)]); sh=np.roll(o,(32,64),(0,1)); a[m]=fl[m]
c=a.copy()
m=mask([(602,202),(664,202),(664,226),(602,226)]); sh=np.roll(c,(-32,-0),(0,1)); a[m]=np.roll(c,(32,-64+64-32),(0,1))[m]
c=a.copy()
m=mask([(598,250),(640,240),(690,262),(742,310),(738,336),(620,334),(596,318)]); sh=np.roll(c,(96,64),(0,1)); a[m]=sh[m]
Image.fromarray(a).save(f'{S}/plate.png')
# (the films' hall: without the bag's button and the line under it, the floor below turned over them)
a[92:162, 0:170] = o[581 - np.arange(92, 162)][:, 0:170]
Image.fromarray(a).save(f'{S}/plate_clean.png')
