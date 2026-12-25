import sys, json, glob, os
sys.path.insert(0,'/tmp')
from rgba import load as rload
from PIL import Image, ImageDraw
import numpy as np
G='/home/user/Wordsmith/godot/assets/'
W,H=1266,585
F=json.load(open(G+'font/font.json')); FS={k:np.array(Image.open(G+f'font/{k}.png').convert('RGBA'))[...,3]>0 for k in('normal','small')}
C=dict(ink='#0b0a20',night='#12103a',panel='#16143f',slate='#2a3070',slate2='#343c86',lit='#8592e4',lit2='#4d58ac',dark='#141640',low='#0c0c2a',edge='#3a3f86',text='#f0e8ff',dim='#a6a2e4',cyan='#7af8f0',cyanlo='#22a8c0',pink='#e0287a',pinkhi='#ff8ab4',pinklo='#7a1048',gold='#ffe070',life='#e8344e')
def rgb(c): c=c.lstrip('#'); return tuple(int(c[i:i+2],16) for i in(0,2,4))
_g={}
def glyph(ch,n):
    k=(ch,n)
    if k in _g: return _g[k]
    f=F['normal']; g=f['glyphs'].get(str(ord(ch))) or f['glyphs'][str(F['look_alikes'].get(str(ord(ch)),63))]
    x,w,ink=g; h=f['h']; s=FS['normal']
    a=np.zeros((h+2,w+2),bool)
    if ink:
        for j in range(h):
            for i in range(w):
                a[j+1,i+1]=s[j*2:j*2+2,(x+i)*2:(x+i)*2+2].all()
    o=np.zeros((h*n,w*n+n),bool); t=n//2 if n>2 else 1
    for j in range(1,h+1):
        for i in range(1,w+1):
            y,xx=(j-1)*n,(i-1)*n
            if a[j,i]: o[y:y+n,xx:xx+n]=1; continue
            u,d,l,r=a[j-1,i],a[j+1,i],a[j,i-1],a[j,i+1]
            m=n//2+n%2
            for p in range(m):
                for q in range(m-p):
                    if l and u and not d and not r and not a[j-1,i-1]: o[y+p,xx+q]=1
                    if u and r and not l and not d and not a[j-1,i+1]: o[y+p,xx+n-1-q]=1
                    if d and l and not r and not u and not a[j+1,i-1]: o[y+n-1-p,xx+q]=1
                    if r and d and not u and not l and not a[j+1,i+1]: o[y+n-1-p,xx+n-1-q]=1
    b=max(1,n//3); oo=o.copy()
    for k2 in range(1,b+1): oo[:,k2:]|=o[:,:-k2]
    _g[k]=(oo,(w+1)*n); return _g[k]
def width(s,n=3): return sum(glyph(c,n)[1] for c in s)-n+max(1,n//3) if s else 0
class Cv:
    def __init__(s,base): s.im=base.convert('RGB').copy(); s.d=ImageDraw.Draw(s.im)
    def rect(s,x,y,w,h,c):
        if w>0 and h>0: s.d.rectangle([x,y,x+w-1,y+h-1],fill=c)
    def text(s,x,y,t,c=C['text'],n=3,align='l'):
        "y: the top of a capital"
        w=width(t,n); x=int(x-(w if align=='r' else w//2 if align=='c' else 0)); y=int(y)
        for ch in t:
            g,a=glyph(ch,n)
            s.im.paste(rgb(c),(x,y),Image.fromarray((g*255).astype('uint8'))); x+=a
        return w
    def wrap(s,t,w,n=3):
        out=[];ln=''
        for wd in t.split():
            if width((ln+' '+wd).strip(),n)<=w: ln=(ln+' '+wd).strip()
            else: out.append(ln); ln=wd
        return out+[ln]
    def para(s,x,y,t,w,c=C['text'],n=3,step=29):
        for ln in s.wrap(t,w,n): s.text(x,y,ln,c,n); y+=step
        return y
    def paste(s,im,x,y,alpha=1.0):
        if alpha<1: im=im.copy(); im.putalpha(im.getchannel('A').point(lambda v:int(v*alpha)))
        s.im.paste(im,(int(x),int(y)),im)
    def pastec(s,im,cx,cy,alpha=1.0): s.paste(im,cx-im.width//2,cy-im.height//2,alpha)
    def cut(s,x,y,w,h,c,k=4):
        "a shape with cut corners"
        s.d.polygon([(x+k,y),(x+w-1-k,y),(x+w-1,y+k),(x+w-1,y+h-1-k),(x+w-1-k,y+h-1),(x+k,y+h-1),(x,y+h-1-k),(x,y+k)],fill=c)
    def slab(s,x,y,w,h,state='up',kind='slate',seed=0):
        """THE THING ONE TOUCHES. up: a lit upper edge, a dark foot 6 deep; down (chosen, pressed): sunk 4, its foot gone, no light on it but its rune's"""
        x,y,w,h=map(int,(x,y,w,h))
        top,hi,side,foot={'slate':(C['slate'],C['lit'],C['lit2'],C['low']),'pink':(C['pink'],C['pinkhi'],'#f0508f',C['pinklo']),'dead':('#1c1e4c','#30356e','#262a5e',C['low'])}[kind]
        if state=='down':
            s.cut(x,y,w,h,C['low']); s.cut(x+2,y+6,w-4,h-8,'#16395c'if kind=='slate' else top); s.rect(x+6,y+h-4,w-12,2,C['cyan']); return y+3
        q0=x+w-44; under=s.im.crop((q0,y,q0+10,y+3))
        s.cut(x,y,w,h,foot); s.cut(x,y,w,h-6,top)
        s.rect(x+4,y,w-8,3,hi); s.rect(x,y+4,2,h-14,side)
        # one chip out of its upper edge: the touch of the world
        if w>=100 or seed:
            import random; r=random.Random(seed*7+w+h); q=x+w-30-r.randrange(14)
            s.im.paste(under,(q,y)); s.rect(q-2,y+3,14,2,hi); s.rect(q+2,y+5,7,2,side)
        return y-3
    def notch(s,x,y,w,h,rim=None,fill=None):
        "a slot: sunk in the slate, its far edge in shadow"
        x,y=int(x),int(y); s.cut(x,y,w,h,rim or '#2c3072',4); s.cut(x+2,y+2,w-4,h-4,fill or C['ink'],3); s.rect(x+5,y+2,w-10,3,'#05041a')
    def rivet(s,x,y): s.cut(x,y,12,12,'#0a0924',3); s.cut(x,y,11,10,'#6b719c',3); s.rect(x+3,y+1,5,2,'#b9bede'); s.rect(x+3,y+7,6,2,'#3f4470')
RAR=['#c8c8c8','#6888f8','#f8d858','#f08030']
def it(k): return rload('/tmp/items/'+k+'.rgba')
# --- the words' stones: today's signs, the new stone
HP=json.load(open(G+'hud/hud.json')); HI=Image.open(G+'hud/hud.png').convert('RGBA')
def pic(k): x,y,w,h=HP['pics'][k][:4]; return HI.crop((x,y,x+w,y+h))
_w=[k for k in HP['pics'] if k.startswith('word:')]; _n={}
for k in _w:
    for _,c in pic(k).getcolors(999): _n[c]=_n.get(c,0)+1
GREY={c for c,m in _n.items() if m>len(_w)*.5}
def sign(w):
    p=pic('word:'+w); o=Image.new('RGBA',p.size)
    for y in range(p.height):
        for x in range(p.width):
            c=p.getpixel((x,y))
            if c[3] and c not in GREY: o.putpixel((x,y),c)
    return o.crop((2,2,22,22)) if False else o
def stone(w,m=2,meld=False):
    st=it(('st2_' if m==2 else 'st6_')+('meldstone' if meld else 'stone')).copy(); g=sign(w).resize((24*m,24*m),0)
    a=g.getchannel('A'); from PIL import ImageChops
    lo=Image.new('RGBA',g.size,(30,24,44,255)); lo.putalpha(a); hi=Image.new('RGBA',g.size,(138,127,150,255)); hi.putalpha(a)
    e=max(2,m//2); st.paste(lo,(-e,-e),lo); st.paste(hi,(e,e),hi); st.paste(g,(0,0),g); return st
def rune(rows,c,glow='#ffffff',m=3):
    h=len(rows); w=len(rows[0]); o=Image.new('RGBA',(w*m,h*m)); d=ImageDraw.Draw(o)
    for y,r in enumerate(rows):
        for x,ch in enumerate(r):
            if ch!='.': d.rectangle([x*m,y*m,x*m+m-1,y*m+m-1],fill=rgb(glow if ch=='o' else c)+(255,))
    return o
