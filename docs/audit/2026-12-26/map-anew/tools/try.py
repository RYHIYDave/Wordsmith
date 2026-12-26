import sys, numpy as np
from PIL import Image
import level as L, a_world as A, b_stone as B, c_ring as C
o=np.zeros((250,900,3))+[92,120,58]
A.corner(o,20,20)
B.corner(o,350,110)
C.ring(o,540,100,lights=[(B.bearing(L.HERO,L.BOSS),.35,C.FIRE),(B.bearing(L.HERO,L.CHEST),.0,C.SUN)])
C.ring(o,720,100,lights=[(B.bearing(L.HERO,L.BOSS),1.,C.FIRE),(2.2,.6,C.HOME)])
Image.fromarray(np.clip(o,0,255).astype(np.uint8)).resize((1800,500),0).save(L.TMP+'/corners.png')
