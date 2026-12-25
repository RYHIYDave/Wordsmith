# The baked Gladiator read back as the game reads him (json, sheets, places, inks): every picture there, in its bounds; and a sheet to look at.
#   python3 tools/heroes6_gladiator_baked.py <out.png> [gladiator_two_anew]
import json, sys
N = sys.argv[2] if len(sys.argv) > 2 else 'gladiator_anew'  # (gladiator_two_anew: with two swords)
from PIL import Image
D='godot/assets/heroes/'; J=json.load(open(D+N+'.json')); INK=list(Image.open(D+N+'-inks.png').convert('RGBA').get_flattened_data() if hasattr(Image.Image,'get_flattened_data') else Image.open(D+N+'-inks.png').convert('RGBA').getdata())
SH={}
def sheet(n):
    if n not in SH: SH[n]=Image.open(D+n); assert SH[n].mode=='L',n
    return SH[n]
key=J['keys'][0]; at={}
for i in range(0,len(key['at']),4): v,l,f,x=key['at'][i:i+4]; at[v,l,f]=(J['sheets'][J['frames'][x][0]],J['frames'][x][1:])
for p in J['packs']:
    for i in range(0,len(p['at']),5):
        k,v,l,f,x=p['at'][i:i+5]
        if k==0: at[v,l,f]=(p['sheet'],p['frames'][x])
bad=0; n=0
for name,L in J['lists'].items():
    if name=='card': continue
    for v in range(8):
        assert key['lens'][v][L['at']]==L['n'],name
        for t in ('tip','root','crest'): assert len(L[t])==8 and len(L[t][v])==L['n'],(name,t)
        for f in range(L['n']):
            n+=1; s,(x,y,w,h,p)=at[v,L['at'],f]; im=sheet(s); P=J['parts'][p]
            if x+w>im.width or y+h>im.height or P['w']*2!=w or P['h']*2!=h: bad+=1; continue
            c=im.crop((x,y,x+w,y+h)); e=c.getextrema()
            if e[1]==0 or e[1]>=256: bad+=1
def inks(worn=0,look='plain'):
    c=list(INK)
    for ch in (J['worn']['inks'][worn],J['looks'][look]['inks']):
        for k,h in ch.items(): k=int(k); c[k]=tuple(int(h[i:i+2],16) for i in (1,3,5))+(c[k][3],)
    return c
def pic(name,v,f,ink):
    s,(x,y,w,h,p)=at[v,J['lists'][name]['at'],min(f,J['lists'][name]['n']-1)]; q=sheet(s).crop((x,y,x+w,y+h)); o=Image.new('RGBA',(w,h)); o.putdata([ink[i] for i in q.tobytes()]); return o,J['parts'][p]
W=2400; R=Image.new('RGBA',(W,1500),(60,56,84,255)); K=3
def row(y,items):
    x=10
    for name,v,f,ink in items:
        name=name if name in J['lists'] else 'run'; f=min(f,J['lists'][name]['n']-1)
        o,P=pic(name,v,f,ink); o=o.resize((o.width*K,o.height*K),0); R.alpha_composite(o,(x,int(y-P['ay']*2*K))); 
        t=J['lists'][name]['tip'][v][f]; tx=x+int((P['ax']+t[0])*2*K); ty=int(y+t[1]*2*K)
        for d in range(-6,7):
            for q in ((tx+d,ty),(tx,ty+d)):
                if 0<=q[0]<W and 0<=q[1]<1500: R.putpixel(q,(255,0,255,255))
        x+=o.width+14
row(270,[('stand',0,0,inks(w)) for w in range(9)])
row(560,[('stand',v,0,inks(0,l)) for l in J['looks'] for v in (0,2)])
row(860,[('tap1',7,5,inks()),('tap2',7,5,inks()),('tap3',7,8,inks()),('hold',0,17,inks(8)),('roll',7,5,inks()),('big_3',0,2,inks(8)),('big_3',3,2,inks(8)),('big_go',7,7,inks(8))])
row(1150,[('big_go',7,8,inks()),('big_end',0,6,inks()),('struck_f',0,2,inks()),('fall',0,18,inks()),('fall',0,36,inks()),('town_stand',0,0,inks()),('town_walk',0,4,inks()),('run_bare',0,3,inks())])
t=Image.open(D+N+'-things.png').convert('RGBA'); t=t.resize((t.width*3,t.height*3),0); R.alpha_composite(t.crop((0,0,min(W,t.width),320)),(10,1190))
R.convert('RGB').save(sys.argv[1]); print(f'GLADIATOR BAKED: {n} places, {len(J["lists"])} lists, {bad} wrong')
