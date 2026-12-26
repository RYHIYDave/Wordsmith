# cut-outs of what is in the game's sheets, counted by the gate's outlines.py: him, the marbles, him as marble, an ink body
import json,sys
sys.path.insert(0,'/tmp/censor/gate')
import numpy as np
from PIL import Image
import outlines as O
R='godot/assets/'
def rgba(num,T,rim=None):
    h,w=num.shape; a=np.zeros((h+4,w+4,4),np.uint8); n=np.zeros((h+4,w+4),int); n[2:-2,2:-2]=num
    for v in range(h+4):
        for u in range(w+4):
            if n[v,u]: a[v,u]=(*T[n[v,u]][:3],255)
    if rim:
        A=n>0; B=np.zeros_like(A)
        for dy,dx in((0,1),(1,0),(0,-1),(-1,0)): B|=np.roll(np.roll(A,dy,0),dx,1)
        a[B&~A]=(*rim,255)
    return Image.fromarray(a)
def said(name,L):
    q=[O.count(i,r) for i,r in L]; print(f"{name:44s} line " + ' '.join(f'{x[1]:4.1f}' for x in q)+'   edge '+' '.join(f'{x[2]:4.0f}' for x in q)+'   dark '+' '.join(f'{x[3]:4.0f}' for x in q)); return q
t=Image.open(R+'fx/censor_busts_tones.png').convert('RGB'); T=[t.getpixel((i,0)) for i in range(64)]; N=[t.getpixel((i,1)) for i in range(64)]
J=json.load(open(R+'fx/censor_busts.json')); d=J['pics']; G=np.asarray(Image.open(R+'fx/censor_busts.png').convert('RGBA'))[...,0]; H=np.asarray(Image.open(R+'fx/censor_heads.png').convert('L'))
cut=lambda g,q: g[q[1]:q[1]+q[3],q[0]:q[0]+q[2]]
worst=[0,0]; wl=we=None
for i,p in enumerate(J['places']):
    for k in(['stand','less'] if not p.get('great') else ['stand']):
        n,l,e,dk=O.count(rgba(cut(G,d[f'{k}{i}']),T),False); 
        if l>worst[0]: worst[0]=l; wl=(k,i,p['who'])
        if e>worst[1]: worst[1]=e; we=(k,i,p['who'])
print('the marbles as they stand, all of them: line at most %.1f (%s), edge at most %.0f (%s)'%(worst[0],wl,worst[1],we))
for w in(0,2,3,4,6,10): said(f'head {w} as it rolls, three turns',[(rgba(cut(H,d[f'roll{w}_0_{q}']),T),False) for q in(0,4,8)])
B=json.load(open(R+'fx/censor_bodies.json'))['pics']; BG=np.asarray(Image.open(R+'fx/censor_bodies.png').convert('L')); LOOK=[0,1,2,2,3,5,7,0]
print('body numbers',sorted(set(BG.flatten().tolist()))[:20])
def body(pose,side,i,who):
    p=B[f'{pose}_{side}_{i}']; q=d[f'up{who}_{LOOK[side]}']; b=cut(BG,p); h=cut(H,q); W,HH=200,220; n=np.zeros((HH,W),int); ox,oy=100,170
    x,y=ox-p[4],oy-p[5]; s=n[y:y+p[3],x:x+p[2]]; s[b>0]=b[b>0]
    x,y=ox+p[6]-q[4],oy+p[7]+2-q[5]; s=n[y:y+q[3],x:x+q[2]]; s[h>0]=h[h>0]
    return rgba(n,T,(196,70,132))
L=[body('walk',2,3,4),body('rise',1,15,0),body('hold',3,6,6)]
for i,q in enumerate(L): q.resize((q.width*3,q.height*3),Image.NEAREST).save(f'/tmp/censor/cutbody{i}.png')
said('an ink body, three poses',[(q,True) for q in L])
M=json.load(open(R+'monsters/censor_anew.json')); ink=Image.open(R+'monsters/censor_anew_ink.png').convert('RGBA'); print('his colours',ink.size)
I=[ink.getpixel((i,0)) for i in range(min(256,ink.size[0]))]
LI=[l['name'] for l in json.load(open(R+'monsters/censor_anew_lists.json'))['censor_anew']['lists']]
def him(lst,side,i):
    li=LI.index(lst); at=M['at']
    for k in range(0,len(at),4):
        if at[k]==side and at[k+1]==li and at[k+2]==i:
            f=M['frames'][at[k+3]]; g=np.asarray(Image.open(R+f'monsters/censor_anew-{f[0]}.png').convert('L')) ; return rgba(g[f[2]:f[2]+f[4],f[1]:f[1]+f[3]],I)
for a in(('idle',0,3),('walk',2,5),('attack',0,10),('attack',0,26),('sweep',2,20),('sweep',2,34),('hush',0,30),('flood',2,30)): said('he: %s side %d picture %d'%a,[(him(*a),True)])
