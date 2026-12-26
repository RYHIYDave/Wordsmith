import json,sys,glob,collections
near={'warrior','brawler'}
A=collections.defaultdict(lambda: collections.defaultdict(float)); T=collections.defaultdict(list); N=collections.defaultdict(list)
R=[]
for f in sum([glob.glob(a) for a in sys.argv[1:]],[]):
    log=None; blows=None
    for l in open(f,errors='replace'):
        if l.startswith('RKLOG '): log=json.loads(l.split(' ',3)[3])
        elif l.startswith('RKBLOWS '): blows=json.loads(l.split(' ',3)[3])
        elif l.startswith('RKDEADLY {'):
            r=json.loads(l[9:]); R.append(r); w='near' if r['cls'] in near else 'far'
            for k,v in r['made'].items(): A[k][w+'_made']+=v
            for k,v in r['hit'].items(): A[k][w+'_hit']+=v
            for b in r['blows']: A[b[0]][w+'_worst']=max(A[b[0]][w+'_worst'],b[1])
            A['fights'][w]+=1; A['secs'][w]+=r['t']
            if log:
                for i,q in enumerate(log):
                    if blows:
                        b=[x[0] for x in blows if x[1]==q[1] and q[0]<=x[0]<=(q[5] if len(q)>5 else q[0]+9)]
                        if b: T[q[1]].append(b[0]-q[0])
                    if len(q)>5:
                        n=[p[0] for p in log[i+1:] if p[1] not in ('cens:stroke',)]
                        if n: N[q[1]].append(n[0]-q[5])
print('fights near %d, far %d; %.0f s, %.0f s'%(A['fights']['near'],A['fights']['far'],A['secs']['near']/max(1,A['fights']['near']),A['secs']['far']/max(1,A['fights']['far'])))
for k in sorted(A):
    if k in('fights','secs'): continue
    a=A[k]; f=lambda x: sum(x)/len(x) if x else float('nan')
    print('%-13s near %d hit of %d (worst %.0f%%) | far %d of %d (worst %.0f%%) | to its first blow %.1f s | till the next great one %.1f s'%(k,a['near_hit'],a['near_made'],100*a['near_worst'],a['far_hit'],a['far_made'],100*a['far_worst'],f(T[k]),f(N[k])))
pl=sum(v for r in R for k,v in r['made'].items() if k=='cens:stroke'); al=sum(v for r in R for v in r['made'].values())
print('plain %.0f%% of %d; falls %d of %d; worst blow %.0f%%'%(100*pl/al,al,sum(1 for r in R if r['falls']),len(R),100*max(b[1] for r in R for b in r['blows'])))
