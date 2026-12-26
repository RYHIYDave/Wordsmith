# cropsheet.py <dir> <pattern> <x> <y> <w> <h> <scale> <cols> <out> [names filter ...]
import sys,glob,os
from PIL import Image, ImageDraw
S='/tmp/censor'
d,pat,x,y,w,h,k,cols,out=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:7]),float(sys.argv[7]),int(sys.argv[8]),sys.argv[9]
F=sorted(glob.glob(f'{S}/{d}/{pat}'))
if len(sys.argv)>10: F=[f for f in F if any(a in os.path.basename(f) for a in sys.argv[10:])]
W,H=int(w*k),int(h*k); r=(len(F)+cols-1)//cols
o=Image.new('RGB',(cols*(W+4),r*(H+4)),(90,20,20)); dr=ImageDraw.Draw(o)
for i,f in enumerate(F):
    im=Image.open(f).convert('RGB').crop((x,y,x+w,y+h)).resize((W,H),Image.NEAREST if k==int(k) else Image.LANCZOS)
    o.paste(im,((i%cols)*(W+4),(i//cols)*(H+4))); dr.text(((i%cols)*(W+4)+5,(i//cols)*(H+4)+3),os.path.basename(f)[:-4],fill=(255,220,120))
o.save(f'{S}/{out}',quality=92); print(o.size,len(F))
