# TWO BAKED FILES OF A PLACE HELD AGAINST EACH OTHER, dot for dot, however their sheets are laid: python3 tools/solid_same.py <a.solid> <b.solid>
import sys,struct,gzip,json,io,numpy as np
from PIL import Image
def op(f):
    b=open(f,'rb').read(); n,m=struct.unpack('<II',b[4:12]); return json.loads(gzip.decompress(b[12:12+n])),b,12+n
def img(F,at): return np.array(Image.open(io.BytesIO(F[1][F[2]+at[0]:F[2]+at[0]+at[1]])).convert('RGB'))[:,:,0]
A,B=op(sys.argv[1]),op(sys.argv[2]); a,b=A[0],B[0]; tot=0
def rep(n,d,N):
    global tot; tot+=d; print(f'  {n}: {d} of {N} dots differ')
def pics(F,h): 
    s=img(F,h['sheet']['at']); return s
def canvas(F,s,P):
    # every dot with its depth, nearest last
    o={}
    for p in P:
        q=s[p[1]:p[1]+p[3],p[0]:p[0]+p[2]]; y,x=np.nonzero(q); d=p[6]
        k=((y+p[5]+20000).astype(np.int64)*65536+(x+p[4]+30000)); 
        o.setdefault((d,p[7] if len(p)>7 else 0),[]).append(np.stack([k,q[y,x].astype(np.int64)],1))
    return {k:(lambda z:z[np.unique(z[:,0],return_index=True)[1]])(np.concatenate(v)) for k,v in o.items()}
def cc(x,y):
    d=n=0
    for k in set(x)|set(y):
        p=x.get(k,np.zeros((0,2),np.int64)); q=y.get(k,np.zeros((0,2),np.int64)); n+=max(len(p),len(q))
        ab=np.concatenate([p,q]); u,c=np.unique(ab,axis=0,return_counts=True); z=u[c==1][:,0]; d+=len(np.unique(z))
    return d,n
if 'blocks' in a:
    X={(q[0],q[1]):q for q in a['blocks']};Y={(q[0],q[1]):q for q in b['blocks']}; d=n=hh=0
    for k in set(X)|set(Y):
        p=img(A,X[k][2:]) if k in X else None; q=img(B,Y[k][2:]) if k in Y else None
        if p is None: p=np.zeros_like(q)
        if q is None: q=np.zeros_like(p)
        e=p!=q; d+=int(e[:512].sum()); hh+=int(e[512:].sum()); n+=int((p[:512]>0).sum())
    rep(f'ground ({len(X)} and {len(Y)} blocks)',d,n)
    if hh: rep('its heights',hh,0)
    sa,sb=img(A,a['sheet']['at']),img(B,b['sheet']['at'])
    rep('what stands (%d and %d pieces, sheets %s %s)'%(len(a['pieces']),len(b['pieces']),sa.shape,sb.shape),*cc(canvas(A,sa,a['pieces']),canvas(B,sb,b['pieces'])))
    M=lambda h:{(m['kind'],m['i']):m for m in h['movers']}; ma,mb=M(a),M(b)
    if set(ma)!=set(mb): print('  MOVERS differ',set(ma)^set(mb))
    D=N=0
    for k in set(ma)&set(mb):
        for u,v in zip(ma[k]['steps'],mb[k]['steps']):
            strip=lambda c:{0:np.concatenate(list(c.values()))} if c else {}
            f=lambda c:{0:(lambda z:z[np.unique(z[:,0],return_index=True)[1]])(strip(c)[0])} if c else {}
            d,n=cc(f(canvas(A,sa,u['pics'])),f(canvas(B,sb,v['pics']))); D+=d;N+=n
        if len(ma[k]['steps'])!=len(mb[k]['steps']): print('  steps differ',k)
    rep(f'what moves ({len(ma)})',D,N)
    e=img(A,a['floor']['at'])!=img(B,b['floor']['at']); rep('how the floor is lit',int(e.sum()),e.size)
    for k in ('lamps','more'):
        if a[k]!=b[k]: print('  ',k,'differ: ',len(a[k]),'and',len(b[k]))
elif 'frames' in a:
    sa,sb=img(A,a['sheet']['at']),img(B,b['sheet']['at']); d=n=0
    for p,q in zip(a['frames'],b['frames']):
        u,v=sa[p[1]:p[1]+p[3],p[0]:p[0]+p[2]],sb[q[1]:q[1]+q[3],q[0]:q[0]+q[2]]; n+=u.size; d+=u.size if u.shape!=v.shape or p[2:]!=q[2:] else int((u!=v).sum())
    rep(f'its {len(a["frames"])} pictures',d,n); e=img(A,a['shade']['at'])!=img(B,b['shade']['at']); rep('its shadow',int(e.sum()),e.size)
else:
    for k in sorted(set(a)|set(b)):
        if k not in a or k not in b: print('  only in one:',k);continue
        if isinstance(a[k],dict) and 'at' in a[k]:
            e=img(A,a[k]['at'])!=img(B,b[k]['at']); rep(k,int(e.sum()),e.size)
        elif k=='wheel':
            e=sum(int((img(A,x)!=img(B,y)).sum()) for x,y in zip(a[k]['steps'],b[k]['steps'])); rep(k,e,0)
        elif a[k]!=b[k]: print('  ',k,'is told otherwise')
print(sys.argv[1].split('/')[-1],'SAME DOT FOR DOT' if tot==0 else f'{tot} dots differ')
