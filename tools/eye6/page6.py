import sys; from PIL import Image,ImageDraw,ImageFont
a,b=(Image.open(f'painted_{k}.png').convert('RGB') for k in ('nov','new')); W=2532; H=1170; bar=96; z=(316,40,949,340)
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',60); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',42)
rows=[('A','STILL, DARK WATER',a.resize((W,H),0)),('B','DARK RIPPLES',b.resize((W,H),0)),('','CLOSER',a.crop(z).resize((W,1200),0))]
o=Image.new('RGB',(W,sum(bar+r[2].height for r in rows)),(20,17,32)); d=ImageDraw.Draw(o); y=0
for l,t,im in rows:
    x=30
    if l: d.text((x,y+12),l,font=F,fill=(255,205,90)); x+=80
    d.text((x,y+24),t,font=f,fill=(250,240,220)); o.paste(im,(0,y+bar)); y+=bar+im.height
o.save(sys.argv[1],quality=91,subsampling=0); print(o.size)
