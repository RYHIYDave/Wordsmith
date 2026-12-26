import sys,os
from PIL import Image, ImageDraw
S='/tmp/censor/'
k,a,b,st,cols,w,out=sys.argv[1],*map(int,sys.argv[2:7]),sys.argv[7]
F=[n for n in range(a,b,st) if os.path.exists(S+k+'/f/f_%05d.jpg'%n)]; h=round(w*585/1266)
o=Image.new('RGB',(cols*(w+3),((len(F)+cols-1)//cols)*(h+3)),(90,20,20)); d=ImageDraw.Draw(o)
for i,n in enumerate(F):
    o.paste(Image.open(S+k+'/f/f_%05d.jpg'%n).resize((w,h),Image.LANCZOS),((i%cols)*(w+3),(i//cols)*(h+3))); d.text(((i%cols)*(w+3)+4,(i//cols)*(h+3)+2),'%d %.1f'%(n,n/30),fill=(255,220,120))
o.save(S+out,quality=88); print(o.size,len(F))
