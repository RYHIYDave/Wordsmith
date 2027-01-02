#!/usr/bin/env python3
"""THE PAGE NOW | NEW of a hero's first look: 2556 x 1179, left as he is today, right as he is drawn new, the same spot, the same scale (three dots of the phone to a dot of the game): standing, in full run, and the
last blow at its peak in a crowd. From the pictures of film_first.gd --stills=1.
   python3 -I tools/first/now_new.py <run with the switch off> <run with it on> <out.jpg> [stand=stand] [run=run_01] [peak=peak_01] [peakxy=30,-20] [runxy=0,0]"""
import sys
from PIL import Image
A=[a for a in sys.argv[1:] if '=' not in a]; O=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a)
off,on,out=A[:3]; K=3; W,H=2556,1179; HW=W//2; hw,hh=HW//K,H//K                       # a half: 426 x 393 dots
xy=lambda k,d:tuple(int(v) for v in O.get(k,d).split(','))
LET={'N':['#...#','##..#','#.#.#','#..##','#...#','#...#','#...#'],'O':['.###.','#...#','#...#','#...#','#...#','#...#','.###.'],'W':['#...#','#...#','#...#','#.#.#','#.#.#','##.##','#...#'],'E':['#####','#....','#....','####.','#....','#....','#####']}
def letters(im,word,x,y,k):
    for dx,dy,c in [(-1,0,(24,18,44)),(1,0,(24,18,44)),(0,-1,(24,18,44)),(0,1,(24,18,44)),(1,1,(24,18,44)),(0,2,(24,18,44)),(0,0,(255,246,220))]:
        q=x
        for ch in word:
            for r,row in enumerate(LET[ch]):
                for i,p in enumerate(row):
                    if p=='#': im.paste(c,(q+i*k+dx*k//2,y+r*k+dy*k//2,q+i*k+k+dx*k//2,y+r*k+k+dy*k//2))
            q+=6*k
def part(d,name,w,h,off_):
    im=Image.open(f'{d}/{name}.png').convert('RGB'); x=im.size[0]//2-w//2+off_[0]; y=im.size[1]//2-h//2+off_[1]
    return im.crop((x,y,x+w,y+h)).resize((w*K,h*K),Image.NEAREST)
page=Image.new('RGB',(W,H),(16,12,30)); top=176; gap=2
for j,(d,word) in enumerate(((off,'NOW'),(on,'NEW'))):
    x0=j*HW+(gap*K if j else 0); w=hw-gap
    a=w//2-1
    page.paste(part(d,O.get('stand','stand'),a,top,xy('standxy','0,-22')),(x0,0)); page.paste(part(d,O.get('run','run_01'),w-a-gap,top,xy('runxy','0,-22')),(x0+(a+gap)*K,0))
    page.paste(part(d,O.get('peak','peak_01'),w,hh-top-gap,xy('peakxy','36,-34')),(x0,(top+gap)*K))
    letters(page,word,x0+30,30,12)
page.save(out,quality=93,subsampling=0); print(page.size)
