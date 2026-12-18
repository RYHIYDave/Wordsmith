"""Her hands at eight times (the dispatcher's ruling on hands, 18 Dec 2026, Movement 10), a mock-up's sheet, nothing of the game.

    npx -y tsx docs/mockups/heroes6_idles/necromancer_hands.ts <dir>
    python3 docs/mockups/heroes6_idles/necromancer_hands.py <dir> <out.png>

One column for each of her eight sides; one row for each of: standing and gliding, her right fist and her open left hand, at the
picture of the loop where that hand is smallest on the screen and where it is most turned. Each square is 20 picture pixels about
the hand, eight times, on grey; under it the picture's number. (Count the
squares for a hand's size: each is one pixel of the game's picture.)
"""
import json,sys
from PIL import Image, ImageDraw
d=sys.argv[1]; out=sys.argv[2]
H=json.load(open(d+'/hands.json'))
S=['front','toward','frontL','sideL','backL','away','back','side']
rows=[(k,h,w) for k in ['idle','walk'] for h in ['R','L'] for w in ['small','turned']]
T=20;Z=8;C=T*Z;pad=4;top=18;left=150
W=left+len(S)*(C+pad);Hh=top+len(rows)*(C+pad+12)
sh=Image.new('RGB',(W,Hh),(40,40,46));dr=ImageDraw.Draw(sh)
for j,s in enumerate(S): dr.text((left+j*(C+pad)+4,4),s,fill=(230,230,230))
for i,(k,h,w) in enumerate(rows):
  y=top+i*(C+pad+12)
  dr.text((4,y+C//2),f"{'standing' if k=='idle' else 'gliding'} {'fist R' if h=='R' else 'open L'}\n{'smallest' if w=='small' else 'most turned'}",fill=(230,230,230))
  for j,s in enumerate(S):
    e=[q for q in H if q['kind']==k and q['side']==s and q['hand']==h and q['which']==w][0]
    im=Image.open(f"{d}/hand_{k}_{s}_{h}_{w}.png").convert('RGBA')
    bg=Image.new('RGBA',im.size,(92,96,104,255));bg.alpha_composite(im)
    x0=int(round(e['cx']-T/2));y0=int(round(e['cy']-T/2))
    c=bg.crop((x0,y0,x0+T,y0+T)).resize((C,C),Image.NEAREST)
    x=left+j*(C+pad);sh.paste(c.convert('RGB'),(x,y))
    dr.text((x+2,y+C+1),f"picture {e['picture']}",fill=(200,200,200))
sh.save(out)
