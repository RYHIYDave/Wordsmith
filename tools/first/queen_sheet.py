# PICTURES SIDE BY SIDE, one dot made many (nearest dot, no blur). usage:
#   python3 -I tools/first/queen_sheet.py <out.png> <times> <ground: pale|dark|red|grey|floor|r,g,b> <a.png> [b.png ...] [--cols=4] [--feet] [--flat] [--pad=6]
#   --feet: all stand on one line; --flat: every figure one flat black shape on a pale ground; --half: as the phone shows it (its own size, times 1)
import sys
from PIL import Image
G={'pale':(150,144,140),'dark':(38,34,52),'red':(104,40,44),'grey':(88,86,96),'floor':(74,68,92),'white':(236,234,230)}
args=[a for a in sys.argv[1:] if not a.startswith('--')]; opt={a[2:].split('=')[0]:(a.split('=')[1] if '=' in a else True) for a in sys.argv[1:] if a.startswith('--')}
out,times,ground=args[0],int(args[1]),args[2]; files=args[3:]
bg=G[ground] if ground in G else tuple(int(v) for v in ground.split(','))
pad=int(opt.get('pad',6)); cols=int(opt.get('cols',len(files)))
ims=[]
for f in files:
    im=Image.open(f).convert('RGBA'); a=im.getchannel('A').point(lambda v:255 if v>0 else 0); box=a.getbbox()
    if box: im=im.crop(box)
    if 'flat' in opt:
        s=im.getchannel('A').point(lambda v:255 if v>200 else 0); im=Image.new('RGBA',im.size,(16,12,28,0)); im.putalpha(s)
    ims.append(im)
rows=[ims[i:i+cols] for i in range(0,len(ims),cols)]
W=max(sum(i.width+pad*2 for i in r) for r in rows); H=sum(max(i.height for i in r)+pad*2 for r in rows)
page=Image.new('RGBA',(W,H),bg+(255,)); y=0
for r in rows:
    h=max(i.height for i in r); x=0
    for i in r:
        page.alpha_composite(i,(x+pad,y+pad+(h-i.height if 'feet' in opt or True else 0))); x+=i.width+pad*2
    y+=h+pad*2
page.convert('RGB').resize((W*times,H*times),Image.NEAREST).save(out); print(out,W*times,'x',H*times)
