#!/usr/bin/env python3
"""A HERO DRAWN NEW BESIDE THOSE HE HAS TO STAND UP TO, at one scale: the Demon, the Stoker, a King's knight, and himself as he is today; on a pale floor, a dark one and a red one.
   python3 -I tools/first/beside.py <out.png> <times> <his cut-out.png> [more of his ...]      each of his: a clear ground, one dot to a dot, his feet at the bottom"""
import json,os,sys
import numpy as np
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../godot/assets/')
def cut(im):
    a=np.asarray(im); ys,xs=np.where(a[...,3]>40); return im.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
def told(im,cols):
    """a sheet of places in a list of colours"""
    a=np.asarray(im.convert('RGBA'))[...,0]; lut=np.zeros((256,4),np.uint8); c=np.asarray(cols,np.uint8)[:256]; lut[:len(c)]=c; return Image.fromarray(lut[a],'RGBA')
def demon():
    d=json.load(open(R+'heroes/demon-anew.json')); p=[p for p in d['packs'] if p['name']=='stand:0'][0]; x,y,w,h=p['frames'][0][:4]
    im=Image.open(R+'heroes/'+p['sheet']).crop((x,y,x+w,y+h))
    return cut(told(im,[[int(s[i:i+2],16) for i in(0,2,4,6)] for s in d['inks']['low']]) if im.mode in ('L','LA') or (lambda q:(q[...,0]==q[...,1]).all() and (q[...,1]==q[...,2]).all())(np.asarray(im.convert('RGBA'))) else im.convert('RGBA'))
def monster(name,side=0,ink=None):
    d=json.load(open(R+f'monsters/{name}.json')); at=d['at']; n=next(at[i+3] for i in range(0,len(at),4) if at[i]==side and at[i+1]==0 and at[i+2]==0); s,x,y,w,h=d['frames'][n][:5]
    im=Image.open(R+'monsters/'+d['sheets'][s])
    im=im.crop((x,y,x+w,y+h))
    return cut(told(im,np.asarray(Image.open(R+'monsters/'+ink).convert('RGBA'))[0]) if ink else im.convert('RGBA'))
def today():
    d=json.load(open(R+'heroes/warrior-moves.json')) if os.path.exists(R+'heroes/warrior-moves.json') else None
    if not d: return None
    try:
        at=d['at']; n=next(at[i+3] for i in range(0,len(at),4) if at[i]==0 and at[i+1]==0 and at[i+2]==0); s,x,y,w,h=d['frames'][n][:5]; im=Image.open(R+'heroes/'+d['sheets'][s]).crop((x,y,x+w,y+h))
        return cut(im.convert('RGBA'))
    except Exception: return None
if __name__=='__main__':
    out,k,his=sys.argv[1],int(sys.argv[2]),[cut(Image.open(f).convert('RGBA')) for f in sys.argv[3:]]
    row=[f for f in [monster('stoker_anew',0,'stoker_anew_ink.png'),his[0] if his else None,demon(),*his[1:],monster('kknight')] if f is not None]
    W=sum(f.size[0] for f in row)+18*(len(row)+1); H=max(f.size[1] for f in row)+24
    F=[(143,138,140),(154,149,148)],[(43,39,64),(49,44,72)],[(90,42,48),(101,48,54)]
    page=Image.new('RGB',(W,H*3))
    for j,(a,b) in enumerate(F):
        yy,xx=np.mgrid[0:H,0:W]; t=(((xx/32+yy/16)//2).astype(int)+((xx/32-yy/16)//2).astype(int))%2; g=np.where(t[...,None],np.array(a),np.array(b)).astype(np.uint8); fl=Image.fromarray(g,'RGB'); x=18
        for f in row: fl.paste(f,(x,H-12-f.size[1]),f); x+=f.size[0]+18
        page.paste(fl,(0,j*H))
    page.resize((page.size[0]*k,page.size[1]*k),Image.NEAREST).save(out); print(page.size,'x',k)
