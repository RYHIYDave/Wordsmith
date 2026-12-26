# beside.py <run> <first> <last> <hit picture of the arm> <out dir> [crop x]: the film's pictures, and after them his arm beside the hardest boss blow in the game, both landing together
import sys,os,shutil; from PIL import Image,ImageDraw,ImageFont
r,a,b,hit,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]; cx=int(sys.argv[6]) if len(sys.argv)>6 else 60
shutil.rmtree(out,ignore_errors=True); os.makedirs(out); n=0
for k in range(a,b+1): os.link(f'{r}/f/{k:05d}.jpg',f'{out}/{n:05d}.jpg'); n+=1
F=ImageFont.truetype('/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf',19); W,H=Image.open(f'{r}/f/{a:05d}.jpg').size
for k in range(-22,45):
    o=Image.new('RGB',(W,H),(20,17,42)); d=ImageDraw.Draw(o); g=Image.open(f'measure/g/{62+k:04d}.png').convert('RGB'); s=.85; g=g.resize((round(g.width*s),round(g.height*s)),Image.LANCZOS)
    m=Image.open(f'{r}/f/{hit+k:05d}.jpg').crop((cx,0,cx+W-420,H)); o.paste(m,(420,0)); y=(H-g.height)//2+14; o.paste(g,(14,y)); d.rectangle((13,y-1,14+g.width,y+g.height),outline=(92,84,128)); d.rectangle((419,0,420,H),fill=(92,84,128))
    d.text((14,y-54),'The hardest boss blow',font=F,fill=(214,208,232)); d.text((14,y-30),'in the game now',font=F,fill=(214,208,232)); d.text((436,14),'The swamp eye\'s arm',font=F,fill=(214,208,232)); o.save(f'{out}/{n:05d}.jpg',quality=94); n+=1
print(n,'pictures',round(n/30,2),'s',W,H)
