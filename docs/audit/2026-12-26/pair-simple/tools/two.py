#!/usr/bin/env python3
# two.py <film.mp4> <captions.txt: one line a picture, "seconds words"> <out.jpg> [cols] [scale]: the film every two seconds, three words under each
import sys,subprocess,os,shutil,glob
from PIL import Image,ImageDraw,ImageFont
film,caps,out=sys.argv[1:4]; cols=int(sys.argv[4]) if len(sys.argv)>4 else 5; sc=float(sys.argv[5]) if len(sys.argv)>5 else 0.5
F=lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
INK,PAPER=(24,20,40),(238,232,220)
L=[l.rstrip('\n').split(' ',1) for l in open(caps) if l.strip()]
d=out+'_tmp'; shutil.rmtree(d,ignore_errors=True); os.makedirs(d)
T=[]
for i,(t,w) in enumerate(L):
    p=f'{d}/{i:03d}.png'
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-ss',t,'-i',film,'-frames:v','1','-vf',f'scale=iw*{sc}:-2:flags=lanczos',p],check=True)
    im=Image.open(p).convert('RGB'); o=Image.new('RGB',(im.width,im.height+30),PAPER); o.paste(im,(0,0)); q=ImageDraw.Draw(o)
    q.text((8,im.height+15),f'{float(t):.0f} s',font=F(15),fill=(120,100,110),anchor='lm'); q.text((im.width/2+14,im.height+15),w,font=F(19),fill=INK,anchor='mm'); T.append(o)
g=8; w,h=T[0].size; rows=(len(T)+cols-1)//cols
O=Image.new('RGB',(cols*w+(cols+1)*g,rows*h+(rows+1)*g),INK)
for i,t in enumerate(T): O.paste(t,(g+(i%cols)*(w+g),g+(i//cols)*(h+g)))
O.save(out,quality=84); print(out,O.size,os.path.getsize(out)//1024,'KB'); shutil.rmtree(d)
