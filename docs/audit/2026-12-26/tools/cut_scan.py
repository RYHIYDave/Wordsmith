#!/usr/bin/env python3
"""WHICH BAKED PICTURES ARE CUT OFF AT AN EDGE: a claw, a horn, a wing that ends in a straight line because the bake's canvas was too small.
   python3 -I cut_scan.py <godot/assets> [--only=<part of a name>] [--least=6] [--sheet=<out.jpg>]
Goes through every baked figure (json with `frames` or `packs`, and `parts`), and on the border of every picture looks for dots in a row that are the figure's own body
(neither empty nor its one-dot edge of light). Prints one line a figure: how many pictures, how many cut, the worst. --sheet lays the worst forty side by side, twice as large,
a red bar at the cut side. A trail, a beam, a wall or a floor's shade may end straight on purpose, and a figure stored in strips is cut everywhere: LOOK at the sheet."""
import sys,os,json,collections,itertools
import numpy as np
from PIL import Image, ImageDraw
A=[a for a in sys.argv[1:] if not a.startswith('--')]; O=dict(a[2:].split('=',1) for a in sys.argv[1:] if a.startswith('--') and '=' in a)
root=A[0]; least=int(O.get('least',6)); worst=[]
def runs(on):
    best=n=0
    for o in on:
        n=n+1 if o else 0; best=max(best,n)
    return best
for dp,_,fs in sorted(os.walk(root)):
    for fn in sorted(fs):
        if not fn.endswith('.json'): continue
        p=os.path.join(dp,fn); name=os.path.relpath(p,root)[:-5]
        if O.get('only','') not in name: continue
        try: d=json.load(open(p))
        except Exception: continue
        if not isinstance(d,dict) or 'parts' not in d or not ('frames' in d or 'packs' in d): continue
        im={}
        def sheet(n):
            if n not in im:
                q=Image.open(os.path.join(dp,n)); L=q.mode in ('L','I;16','I'); a=np.asarray(q.convert('RGBA')).copy()
                if L: a[...,3]=np.where(a[...,0]>0,255,0)
                im[n]=a
            return im[n]
        try:
            F=[('',i,d['sheets'][f[0]],f[1:5]) for i,f in enumerate(d.get('frames') or [])]
            for k in (d.get('packs') or []): F+=[(k['sheet'],i,k['sheet'],f[:4]) for i,f in enumerate(k['frames'])]
        except Exception as e: print(f'{name}: not read ({e!r:.60})'); continue
        col=collections.Counter(); B=[]
        for tag,i,s,(x,y,w,h) in F:
            if not all(isinstance(v,(int,float)) for v in (x,y,w,h)): continue
            x,y,w,h=int(x),int(y),int(w),int(h)
            try: a=sheet(s)[y:y+h,x:x+w]
            except Exception: continue
            if a.shape[0]<4 or a.shape[1]<4: continue
            E={'left':a[:,0],'right':a[:,-1],'top':a[0],'bottom':a[-1]}; B.append((i,s,(x,y,w,h),E))
            for e in E.values():
                c=(e[:,0].astype(int)<<16)+(e[:,1].astype(int)<<8)+e[:,2]; v,n=np.unique(c[e[:,3]>0],return_counts=True)
                for q,m in zip(v.tolist(),n.tolist()): col[q]+=m
        edge=[c for c,_ in col.most_common(2)]; cut=[]
        for i,s,r,E in B:
            for k,e in E.items():
                c=(e[:,0].astype(int)<<16)+(e[:,1].astype(int)<<8)+e[:,2]; n=runs((e[:,3]>0)&~np.isin(c,edge))
                if n>=least: cut.append((n,k,i,s,r))
        cut.sort(key=lambda t:-t[0]); m=len(set((c[2],c[3]) for c in cut))
        if m:
            print(f'{name}: {len(B)} pictures, {m} cut; worst '+'; '.join(f'{n} dots {k}, {s} no. {i}' for n,k,i,s,r in cut[:3]))
            if m<len(B)*.25:
                seen=set()
                for c in cut:
                    if c[3] in seen: continue
                    seen.add(c[3]); worst.append((c[0],name,c,dp))
                    if len(seen)>=3: break
print('CUTSCAN DONE')
if 'sheet' in O and worst:
    worst.sort(key=lambda t:-t[0]); W=2000; im=Image.new('RGB',(W,4200),(64,62,76)); dr=ImageDraw.Draw(im); x=y=8; row=0
    for n,name,(_,k,i,s,(a,b,w,h)),dp in worst[:40]:
        q=Image.open(os.path.join(dp,s)); g=q.crop((a,b,a+w,b+h)); L=g.mode=='L'; g=g.convert('RGBA'); 
        if L: v=np.asarray(g).copy(); v[...,3]=np.where(v[...,0]>0,255,0); g=Image.fromarray(v)
        z=2 if max(w,h)<=300 else 1; g=g.resize((w*z,h*z),0)
        if x+g.size[0]+8>W: x=8; y+=row+26; row=0
        if y+g.size[1]>4170: break
        im.paste(g,(x,y),g); X,Y=x+g.size[0],y+g.size[1]
        dr.rectangle({'left':(x-4,y,x-1,Y),'right':(X+1,y,X+4,Y),'top':(x,y-4,X,y-1),'bottom':(x,Y+1,X,Y+4)}[k],fill=(255,40,40)); dr.text((x,Y+7),f'{name.split("/")[-1]} {i}',fill=(255,255,255)); x+=max(g.size[0],110)+14; row=max(row,g.size[1])
    im.crop((0,0,W,min(4200,y+row+40))).save(O['sheet'],quality=88)
