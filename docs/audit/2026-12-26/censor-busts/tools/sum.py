import sys,json,re,glob
for f in sorted(sum([glob.glob(a) for a in sys.argv[1:]],[])):
    for l in open(f,errors='replace'):
        if l.startswith('RKDEADLY {'):
            r=json.loads(l[9:]); m=r['made']; plain=m.get('cens:stroke',0); al=sum(m.values())
            top=max([b[1] for b in r['blows']] or [0])
            print('%-9s %-8s %s %3ds falls %d flasks %d | plain %d of %d (%.0f%%) | heads %d bodies %d cross %d hush %d out %d flood %d take %d | top blow %.0f%% | hit %s'%(r['cls'],r['hand'],'WON ' if r['won'] else 'LOST',r['t'],r['falls'],r['flasks'],plain,al,100*plain/max(1,al),m.get('cens:heads',0),m.get('cens:bodies',0),m.get('cens:cross',0),m.get('cens:hush',0),m.get('cens:out',0),m.get('cens:flood',0),m.get('cens:take',0),100*top,{k[5:]:v for k,v in r['hit'].items()}))
        elif 'SCRIPT ERROR' in l: print(f.split('/')[-1],l.strip()[:200])
