# a page of the heads' sheet: python3 hs.py out.png K name name ... ("|" new line)
import sys, json
from PIL import Image
R='godot/assets/fx/'
im=Image.open(R+'censor_heads.png').convert('L'); d=json.load(open(R+'censor_busts.json'))['pics']; t=Image.open(R+'censor_busts_tones.png').convert('RGB')
K=int(sys.argv[2]); rows=[[]]
for a in sys.argv[3:]:
    if a=='|': rows.append([])
    else: rows[-1].append(a)
W=0;H=0;out=[]
for r in rows:
    x=4;h=0
    for n in r:
        q=d[n]; out.append((n,x,H,q)); x+=q[2]+5; h=max(h,q[3])
    W=max(W,x); H+=h+5
o=Image.new('RGB',(W,H+4),(116,118,128)); px=o.load(); g=im.load(); T=[t.getpixel((i,0)) for i in range(64)]
for n,x,y,q in out:
    for v in range(q[3]):
        for u in range(q[2]):
            k=g[q[0]+u,q[1]+v]
            if k: px[x+u,y+4+v]=T[k]
o.resize((o.width*K,o.height*K),Image.NEAREST).save(sys.argv[1]); print(o.size)
