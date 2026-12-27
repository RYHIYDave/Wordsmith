# FACES BY HAND: rows of letters laid over a picture, several tries side by side, large and as they are.
# usage: python3 -I tools/first/queen_face.py <picture.png> <tries.txt> <out.png> [times=14] [box=-16,70,12,96]
# tries.txt: blocks "name x up" (the place of the first letter: x from her floor point, up) then rows; inks at the head: "ink <letter> #rrggbb"
import sys
from PIL import Image
AX,AY=140,195
pic,tries,out=sys.argv[1:4]; opt=dict(a.split('=') for a in sys.argv[4:]); k=int(opt.get('times',14)); x0,u0,x1,u1=[int(v) for v in opt.get('box','-16,70,12,96').split(',')]
ink={}; blocks=[]; cur=None
for line in open(tries).read().split('\n'):
    if line.startswith('ink '): _,c,h=line.split(); ink[c]=tuple(int(h[i:i+2],16) for i in (1,3,5))
    elif line.startswith('#') or not line.strip(): cur=None if not line.strip() else cur
    elif line[0].isalpha() and len(line.split())==3 and line.split()[1].lstrip('-').isdigit(): n,x,u=line.split(); cur=[n,int(x),int(u),[]]; blocks.append(cur)
    elif cur is not None: cur[3].append(line.rstrip())
base=Image.open(pic).convert('RGBA'); g=(74,68,92)
ims=[]
for n,x,u,rows in [['none',0,0,[]]]+blocks:
    im=base.copy()
    for j,r in enumerate(rows):
        for i,c in enumerate(r):
            if c in '. ': continue
            X,Y=AX+x+i,AY-u+j
            im.putpixel((X,Y),(0,0,0,0) if c=='-' else ink[c]+(255,))
    bg=Image.new('RGBA',im.size,g+(255,)); bg.alpha_composite(im); ims.append(bg.crop((AX+x0,AY-u1,AX+x1,AY-u0)).convert('RGB'))
w,h=ims[0].size; W=(w*k+8)*len(ims); page=Image.new('RGB',(W,h*k+h*3+16),g)
for i,im in enumerate(ims): page.paste(im.resize((w*k,h*k),Image.NEAREST),(i*(w*k+8),0)); page.paste(im.resize((w*3,h*3),Image.NEAREST),(i*(w*k+8),h*k+8)); page.paste(im,(i*(w*k+8)+w*3+12,h*k+8))
page.save(out); print(out,page.size)
