#!/usr/bin/env python3
# every.py <film.mp4> <out prefix> <step s> <cols> <rows> <scale> [from till]: a picture every so often, in pages, its second over it
import sys,subprocess,os,glob,shutil
from PIL import Image,ImageDraw,ImageFont
f,out,step,cols,rows,sc=sys.argv[1],sys.argv[2],float(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),float(sys.argv[6])
a=float(sys.argv[7]) if len(sys.argv)>7 else 0; b=float(sys.argv[8]) if len(sys.argv)>8 else 1e9
d=out+'_tmp'; shutil.rmtree(d,ignore_errors=True); os.makedirs(d)
arg=['ffmpeg','-nostdin','-v','error','-ss',str(a)]+(['-t',str(b-a)] if b<1e8 else [])+['-i',f,'-vf',f'fps=1/{step}:round=up,scale=iw*{sc}:-2:flags=lanczos','-q:v','3',d+'/%05d.png']
subprocess.run(arg,check=True)
F=sorted(glob.glob(d+'/*.png')); n=cols*rows
for p in range(0,len(F),n):
    T=[Image.open(x).convert('RGB') for x in F[p:p+n]]; w,h=T[0].size
    O=Image.new('RGB',(w*cols,h*((len(T)+cols-1)//cols)))
    for i,t in enumerate(T):
        ImageDraw.Draw(t).text((5,3),'%.1f'%(a+(p+i)*step),fill=(255,255,255),stroke_width=2,stroke_fill=(0,0,0))
        O.paste(t,((i%cols)*w,(i//cols)*h))
    O.save('%s_%d.png'%(out,p//n+1)); print('%s_%d.png'%(out,p//n+1),O.size)
shutil.rmtree(d)
