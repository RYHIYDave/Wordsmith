# A PIECE OF A PICTURE, enlarged. usage: python3 -I tools/first/queen_zoom.py <in.png> <out.png> <x0,y0,x1,y1 as queen_look tells them: x from her floor point, up> <times> [ground] [--grid]
import sys
from PIL import Image, ImageDraw
AX,AY=140,195
f,out,box,k=sys.argv[1:5]; k=int(k); ground=sys.argv[5] if len(sys.argv)>5 and not sys.argv[5].startswith('--') else 'grey'
G={'pale':(150,144,140),'dark':(38,34,52),'red':(104,40,44),'grey':(88,86,96),'floor':(74,68,92)}
x0,u0,x1,u1=[int(v) for v in box.split(',')]
im=Image.open(f).convert('RGBA'); bg=Image.new('RGBA',im.size,G[ground]+(255,)); bg.alpha_composite(im)
c=bg.crop((AX+x0,AY-u1,AX+x1,AY-u0)).convert('RGB').resize(((x1-x0)*k,(u1-u0)*k),Image.NEAREST)
if '--grid' in sys.argv:
    d=ImageDraw.Draw(c)
    for x in range(x0,x1):
        if x%5==0: d.line([((x-x0)*k,0),((x-x0)*k,c.height)],fill=(255,0,0) if x%10==0 else (120,60,60)); 
        if x%10==0: d.text(((x-x0)*k+2,2),str(x),fill=(255,255,0))
    for u in range(u0,u1):
        if u%5==0: d.line([(0,(u1-u)*k),(c.width,(u1-u)*k)],fill=(255,0,0) if u%10==0 else (120,60,60))
        if u%10==0: d.text((2,(u1-u)*k+2),str(u),fill=(255,255,0))
c.save(out); print(out,c.size)
