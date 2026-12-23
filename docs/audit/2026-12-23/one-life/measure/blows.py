import json,glob,sys
S='/tmp/claude-0/s/148274827120/scratchpad/'
def rd(k):
    o={}
    for p in glob.glob(S+'book%s/*.txt'%k):
        for l in open(p,errors='replace'):
            if l.startswith('FAIRBOOK {'):
                b=json.loads(l[9:]); o[(b['f'],b['rank'],b['move'])]=b
    return o
if __name__=='__main__':
    o=rd('0'); print(len(o),'blows'); 
    over=[b for b in o.values() if b['after']<b['total']-1e-6]
    print(len(over),'over')
    for b in sorted(over,key=lambda b:-b['total']): print(b['f'],b['rank'],b['move'],'base %d%% total %d%% after %d%% n%d'%(100*b['base'],100*b['total'],100*b['after'],b['n']),b['words'])
