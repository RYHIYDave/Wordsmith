"""WHAT THE THREE QUEENS ARE DRAWN WITH, dot by dot, over the figure tools/queen_look.ts paints: flat planes of one tone, ribbons with bands of tone, twigs, feathers. Places are dots of the figure's own canvas
(250 x 230, she stands at 125, 185). What is drawn becomes rows of letters (one letter, one dot, one tone; `.` leaves what lies under it, `-` takes it away) and is laid into her code by `lay`.
   python3 tools/queen_draw/dragon.py       A: her skull from behind -> src/art/heroes6/queen_dragon.ts (the other three only when named: they were touched up in the code since)
   python3 tools/queen_draw/raven.py        B: plumes, cloak, wings -> queen_raven.ts
   python3 tools/queen_draw/carried.py      C: robe, hair, ribs, crown, hands -> queen_carried.ts
Run without a change they change nothing. Then look: npx tsx tools/queen_look.ts <dragon|raven|carried> <folder> front,side,rear,swing,back"""
import math, os, re
CODE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'art', 'heroes6')
S = []
def inside(px,py,poly):
    c=False; n=len(poly); j=n-1
    for i in range(n):
        xi,yi=poly[i]; xj,yj=poly[j]
        if (yi>py)!=(yj>py) and px<(xj-xi)*(py-yi)/(yj-yi)+xi: c=not c
        j=i
    return c
def raster(shapes,box):
    x0,y0,x1,y1=box; g=[['.']*(x1-x0) for _ in range(y1-y0)]
    for s in shapes:
        L,poly=s[0],s[1]
        if L=='rows':   # ('rows',(x,y),[...]) letters by hand
            (ox,oy),rows=s[1],s[2]
            for j,r in enumerate(rows):
                for i,ch in enumerate(r):
                    if ch!='.' and 0<=oy+j-y0<y1-y0 and 0<=ox+i-x0<x1-x0: g[oy+j-y0][ox+i-x0]=ch
            continue
        for y in range(y0,y1):
            for x in range(x0,x1):
                if inside(x+.5,y+.5,poly): g[y-y0][x-x0]=L
    return g
def spline(P,n=10):
    out=[]; L=len(P)-1; g=lambda i: P[i] if 0<=i<=L else ((2*P[0][0]-P[1][0],2*P[0][1]-P[1][1]) if i<0 else (2*P[L][0]-P[L-1][0],2*P[L][1]-P[L-1][1]))
    for i in range(L):
        a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
        for k in range(n):
            t=k/n; f=lambda j: .5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t); out.append((f(0),f(1)))
    return out+[P[L]]
def normals(M,light=(-.7,-.72)):
    N=[]; n=len(M)-1
    for i in range(n+1):
        p,q=M[max(0,i-1)],M[min(n,i+1)]; gx,gy=q[0]-p[0],q[1]-p[1]; g=math.hypot(gx,gy) or 1; N.append((gy/g,-gx/g))
    s=sum(a*light[0]+b*light[1] for a,b in N)
    return N if s>=0 else [(-a,-b) for a,b in N]
def lerpl(v,t):
    x=t*(len(v)-1); i=min(len(v)-2,int(x)); return v[i]+(v[i+1]-v[i])*(x-i)
def ribbon(P,W,bands,n=10,up=None):
    """along P, half as broad as W says; bands: (letter, from, to[, t0, t1]) across it: 1 is the side toward the light"""
    M=spline(P,n); N=normals(M) if up is None else normals(M,up); L=len(M)-1
    for b in bands:
        l,k0,k1=b[:3]; t0,t1=(b[3],b[4]) if len(b)>3 else (0,1); I=range(int(t0*L),int(math.ceil(t1*L))+1)
        S.append((l,[(M[i][0]+N[i][0]*lerpl(W,i/L)*k1,M[i][1]+N[i][1]*lerpl(W,i/L)*k1) for i in I]+[(M[i][0]+N[i][0]*lerpl(W,i/L)*k0,M[i][1]+N[i][1]*lerpl(W,i/L)*k0) for i in I][::-1]))
def strip(A,B,l,t0=0,t1=1,n=12):
    a,b=spline(A,n),spline(B,n); La,Lb=len(a)-1,len(b)-1
    S.append((l,a[int(t0*La):int(t1*La)+1]+b[int(t0*Lb):int(t1*Lb)+1][::-1]))
def twig(P,w,lit='W',shade='C',tip=.35):
    M=spline(P,8); L=len(M)-1; W=[w,w*.86,w*.7,tip]
    N=normals(M,(-1,-.25)); at=lambda i,k:(M[i][0]+N[i][0]*k*lerpl(W,i/L),M[i][1]+N[i][1]*k*lerpl(W,i/L))
    S.append((shade,[at(i,1) for i in range(L+1)]+[at(i,-1) for i in range(L+1)][::-1])); S.append((lit,[at(i,1) for i in range(L+1)]+[at(i,-.12) for i in range(L+1)][::-1]))
def flush():
    s=list(S); S.clear(); return s
def lay(file, record, view, box, on, g=None):
    """what was drawn (S, or the finished grid g) as rows into `record` of her code, for this side of her, trimmed; `on`: the dot her head (or what the rows hang on) falls on"""
    g = g or raster(flush(), box); rows = [''.join(r) for r in g]; x, y = on[0] - box[0], on[1] - box[1]
    while rows and not rows[0].strip('.'): rows.pop(0); y -= 1
    while rows and not rows[-1].strip('.'): rows.pop()
    left = min(len(r) - len(r.lstrip('.')) for r in rows if r.strip('.')); right = max(len(r.rstrip('.')) for r in rows); rows = [r[left:right] for r in rows]; x -= left
    path = os.path.join(CODE, file); s = open(path).read(); a = s.index(f'const {record}:'); b = s.index('\n};', a) + 1; blk = s[a:b]
    new = f"  {view}: {{ x: {x}, y: {y}, rows: [\n" + ''.join(f"    '{r}',\n" for r in rows)[:-2] + "] },\n"
    m = re.search(rf"  {view}: \{{ x: .*?\] \}},\n", blk, re.S); blk = blk[:m.start()] + new + blk[m.end():] if m else blk + new
    s = s[:a] + blk + s[b:]; open(path, 'w').write(s); print(record, view, f'{len(rows[0])} x {len(rows)}')
