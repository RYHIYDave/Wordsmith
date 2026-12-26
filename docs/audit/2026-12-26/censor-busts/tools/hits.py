# hits.py <keep dir> <out prefix> [w cols]: every second picture round each moment a bust breaks (the check's own lines), grouped by blow
import re,sys
from PIL import Image, ImageDraw
k,out=sys.argv[1:3]; w=int(sys.argv[3]) if len(sys.argv)>3 else 620; cols=int(sys.argv[4]) if len(sys.argv)>4 else 4
L=[(float(m[1]),int(m[2]),m[3]) for m in re.finditer(r'CENSFIGHT\s+([\d.]+) s: picture (\d+): (.*)',open(k+'/log',errors='replace').read())]
G=[]
for t,n,s in L:
    if G and n-G[-1][-1][1]<=14: G[-1].append((t,n,s))
    else: G.append([(t,n,s)])
for i,g in enumerate(G): print(i,'%.1f s, pictures %d to %d:'%(g[0][0],g[0][1],g[-1][1]),'; '.join(s for _,_,s in g)[:330])
h=round(w*585/1266); rows=[]
for i,g in enumerate(G):
    a=g[0][1]-6; b=min(g[-1][1]+6,a+2*(2*cols-1)); rows.append((i,[a+2*j for j in range(0,(b-a)//2+1)][:2*cols]))
pages=[]; page=[]; used=0
for i,f in rows:
    r=(len(f)+cols-1)//cols
    if used+r>5: pages.append(page); page=[]; used=0
    page.append((i,f)); used+=r
if page: pages.append(page)
for p,page in enumerate(pages):
    R=sum((len(f)+cols-1)//cols for _,f in page); o=Image.new('RGB',(cols*(w+3),R*(h+3)),(120,30,30)); d=ImageDraw.Draw(o); y=0
    for i,f in page:
        for j,n in enumerate(f):
            try: im=Image.open('%s/f/f_%05d.jpg'%(k,n)).resize((w,h),Image.LANCZOS)
            except Exception: continue
            o.paste(im,((j%cols)*(w+3),(y+j//cols)*(h+3))); d.text(((j%cols)*(w+3)+4,(y+j//cols)*(h+3)+2),'%d: %d'%(i,n),fill=(255,220,120))
        y+=(len(f)+cols-1)//cols
    o.save('%s_%d.jpg'%(out,p),quality=87); print('%s_%d.jpg'%(out,p),o.size)
