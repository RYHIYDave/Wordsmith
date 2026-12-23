import json,glob,collections as C,math
S='/tmp/claude-0/s/148274827120/scratchpad/'
def rd(g,tag): return [json.loads(l[len(tag):]) for p in glob.glob(S+'raw/'+g) for l in open(p,errors='replace') if l.startswith(tag)]
F=rd('F_*','OLFLOOR ')+rd('G_*','OLFLOOR '); B=[x for x in rd('B_*','OLBOSS ')+rd('C_*','OLBOSS ') if x['t'] is not None]
N=json.load(open(S+'names.json')); cl=['warrior','brawler','mage','ranger','warlock','tinkerer']
T=json.load(open('godot/assets/loot/trials.json'))['trials']['warrior']
lv=lambda f: 1 if f==1 else T[str(f)]['level']
BN=dict(warden='The Warden',headsman='The Headsman',chained='The Chained One',amalgam='The Ossuary Amalgamation',fleshmancer='The Fleshmancer',unfinished='The Unfinished',queen='The Carrion Queen',cantor='The Cantor',stag='The Hollow Stag',warchief='The Troll Chieftain (side)',mistwolf='The Mist Wolf (side)',eye='The Drowned Eye',crier='The Crier',ratking='The Rat King',scraper='The Scraper (of the pair)',quill='The Quill (of the pair)',physician='The Physician',censor='The Censor',princess='The Princess',prince='The Prince',gqueen='The Queen',gking='The King',moth='The Moth')
def nm(k):
    b,*t=k.split('*'); n=N.get(b,b)
    if b=='(ground or trap)': return 'ground or trap'
    return n+(' champion' if 'champion' in t else ' elite' if 'elite' in t else '')
n2=lambda s: math.ceil(1/s-1e-9)
o=[]
o.append('### The floors: packs and traps, no boss\n\n| Floor | Hero level | Falls (runs) | Lowest life + barrier, per hero (W B M R Wl T) | The three hardest blows: average share of life + barrier, the biggest seen, average blows from full to dead |\n|---|---|---|---|---|')
for f in range(1,21):
    r=[x for x in F if x['f']==f]; k=C.defaultdict(lambda:[0,0.,0.])
    for x in r:
        for n,(a,b,c) in x['kinds'].items(): k[n][0]+=a;k[n][1]+=b;k[n][2]=max(k[n][2],c)
    top=sorted([(n,v) for n,v in k.items() if v[0]>=3],key=lambda z:-z[1][1]/z[1][0])[:3]
    low=' '.join('%d%%'%round(100*min(x['low'] for x in r if x['cls']==c)) for c in cl)
    o.append('| %d | %d | %d (%d) | %s | %s |'%(f,lv(f),sum(len(x['falls']) for x in r),len(r),low,'; '.join('%s %d%%, %d%%, %d'%(nm(n),round(100*v[1]/v[0]),round(100*v[2]),n2(v[1]/v[0])) for n,v in top)))
o.append('\n### The bosses\n\n| Floor | Boss | Middling: heroes who fell | Never dodges: heroes who fell | All blows, average | Heaviest move: average, biggest | Heaviest moves from full to dead |\n|---|---|---|---|---|---|---|')
for b in BN:
    r=[x for x in B if x['boss']==b]; k=C.defaultdict(lambda:[0,0.,0.])
    for x in r:
        for n,(a,s,m) in x['moves'].items(): k[n][0]+=a;k[n][1]+=s;k[n][2]=max(k[n][2],m)
    c=max([z for z in k.items() if z[1][0]>=2] or k.items(),key=lambda z:z[1][1]/z[1][0])
    def w(p):
        q=[x for x in r if x['player']==p]
        if not q: return 'not run'
        return '%d of %d'%(sum(x['falls']>0 for x in q),len(q))+(' ('+', '.join(x['cls'].capitalize()+(' x%d'%x['falls'] if x['falls']>1 else '') for x in q if x['falls'])+')' if any(x['falls'] for x in q) else '')
    t=[sum(v[i] for v in k.values()) for i in (0,1)]
    o.append('| %d | %s | %s | %s | %d%% | %s %d%%, %d%% | %d |'%(r[0]['f'],BN[b],w('good'),w('careless'),round(100*t[1]/t[0]),c[0].split(':')[-1],round(100*c[1][1]/c[1][0]),round(100*c[1][2]),n2(c[1][1]/c[1][0])))
o.append('\n### By hero\n\n| Hero | Boss fights he fell in, middling | Never dodges | Floor 19 runs he fell in |\n|---|---|---|---|')
for c in cl:
    g=lambda p:[x for x in B if x['cls']==c and x['player']==p and x['boss']!='quill']
    o.append('| %s | %d of %d | %d of %d | %d of 2 |'%(c.capitalize(),sum(x['falls']>0 for x in g('good')),len(g('good')),sum(x['falls']>0 for x in g('careless')),len(g('careless')),sum(bool(x['falls']) for x in F if x['f']==19 and x['cls']==c)))
open(S+'tables.md','w').write('\n'.join(o)+'\n'); print('\n'.join(o))
g=[x for x in B if x['player']=='good' and x['boss']!='quill']; print(len(g),sum(x['falls']>0 for x in g),sum(x['falls']>1 for x in g)); g=[x for x in B if x['player']!='good' and x['boss']!='quill']; print(len(g),sum(x['falls']>0 for x in g),sum(x['falls']>1 for x in g))
