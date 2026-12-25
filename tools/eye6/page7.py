import sys; from PIL import Image,ImageDraw,ImageFont
P=lambda n:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
a=Image.open('painted_lvl.png').convert('RGB'); s=4455/1500; g=Image.open('../../../../'*0+'/home/user/Wordsmith/docs/audit/2026-12-24/places/all_floors.png').convert('RGB').crop((int(429*s),int(99*s),int(643*s),int(198*s)))
lv=g.crop((0+122,48,122+422,48+190)); W=2532
rows=[('THE LEVEL',lv.resize((W,1140),0)),('HIM, IN THE SAME WATER',a.resize((W,1170),0)),('CLOSER',a.crop((316,40,949,340)).resize((W,1200),0))]
o=Image.new('RGB',(W,sum(96+r[1].height for r in rows)),(20,17,32)); d=ImageDraw.Draw(o); y=0
for t,im in rows: d.text((30,y+22),t,font=P(44),fill=(250,240,220)); o.paste(im,(0,y+96)); y+=96+im.height
o.save(sys.argv[1],quality=91,subsampling=0); o.resize((o.width//2,o.height//2),Image.LANCZOS).save('pg.png')
