# openings: how much of a fight he is between two acts (breath, a few steps), and how much of it blinded: from the measure's RKLOG
import json,sys,glob
A=[]
for f in sum([sorted(glob.glob(a)) for a in sys.argv[1:]],[]):
    log=None
    for l in open(f,errors='replace'):
        if l.startswith('RKLOG '): log=json.loads(l.split(' ',3)[3])
        elif l.startswith('RKDEADLY {') and log:
            r=json.loads(l[9:]); T=r['t']; free=0; blind=0; prev=0; same=0; last=None
            for q in log:
                s=q[0]; e=q[5] if len(q)>5 and isinstance(q[5],(int,float)) else q[0]+q[4]
                if q[1]=='cens:blind': blind+=e-s; same+= last=='cens:blind'; 
                last=q[1]
                free+=max(0,s-prev); prev=max(prev,e)
            free+=max(0,T-prev)
            A.append((r['cls'],T,100*free/T,100*blind/T,same)); print('%-10s %4.0f s  between two acts %4.1f of 100, blinded %4.1f, blinded twice running %d'%A[-1])
n=len(A); print('mean: between two acts %.1f, blinded %.1f, together %.1f'%(sum(a[2] for a in A)/n,sum(a[3] for a in A)/n,sum(a[2]+a[3] for a in A)/n))
