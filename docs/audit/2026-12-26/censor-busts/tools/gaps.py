import json,sys,glob
MOVE={'cens:stroke'}
for f in sum([sorted(glob.glob(a)) for a in sys.argv[1:]],[]):
    for l in open(f,errors='replace'):
        if l.startswith('RKLOG '):
            h=l.split(' ',3)[1]; L=json.loads(l.split(' ',3)[3])
            G=[q for q in L if q[1] not in MOVE]
            out=[]
            for a,b in zip(G,G[1:]):
                e=a[5] if len(a)>5 and isinstance(a[5],(int,float)) else a[0]
                if b[0]-e>4.5: out.append('%.1f s after %s (%.1f-%.1f) till %s: %s'%(b[0]-e,a[1][5:],a[0],e,b[1][5:],' '.join('%s@%.1f'%(q[1][5:],q[0]) for q in L if e<=q[0]<b[0])))
            print(h,'first great at %.1f;'%G[0][0],'; '.join(out) or 'none over 4.5 s')
