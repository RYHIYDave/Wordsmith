# The line-up: the heroes painted anew and the Gladiator on one ground, at six times and at one, and as flat outlines.   python3 ... <folder of pictures> <out dir>
import sys
from PIL import Image, ImageDraw
d,o=sys.argv[1:3]
A=[('w/new_00.png',142),('new_mstand_front_0.png',132),('r/anew_rstand_0_front.png',132),('t/new_00.png',132),('b/new_00.png',164),('g.png',134),('d/new_00.png',270)]
P=[]
for f,_ in A:
    i=Image.open(f'{d}/{f}').convert('RGBA');a=i.split()[3].point(lambda a:255 if a>200 else 0);b=a.getbbox();i=i.crop(b);P.append(i)
W=sum(p.width for p in P)+8*(len(P)+1);H=max(p.height for p in P[:-1])+16
def row(bg,flat=None):
    im=Image.new('RGBA',(W,max(p.height for p in P)+12),bg);x=8
    for p in P:
        y=im.height-6-p.height
        if flat: im.paste(Image.new('RGBA',p.size,flat),(x,y),p.split()[3].point(lambda a:255 if a>200 else 0))
        else: im.alpha_composite(p,(x,y))
        x+=p.width+8
    return im
a=row((46,40,66,255));b=row((196,176,140,255))
k=5
big=Image.new('RGBA',(W*k,a.height*k+a.height*1+10),(20,18,30,255))
big.paste(a.resize((W*k,a.height*k),0),(0,0));big.paste(a,(0,a.height*k+5));big.paste(b,(W+20,a.height*k+5))
big.convert('RGB').save(o+'/line_up.png')
f=row((60,56,84,255),(240,232,214,255));f.resize((W*k,f.height*k),0).convert('RGB').save(o+'/outline.png')
