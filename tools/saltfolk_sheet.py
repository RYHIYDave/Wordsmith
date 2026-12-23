# THE SALT MONSTERS' SHEET: python3 tools/saltfolk_sheet.py <dir with shots/> <out.png>
import sys
from PIL import Image, ImageDraw, ImageFont
S=sys.argv[1]; out=sys.argv[2]
P=[("rest","AT REST. Above: from the front. Below: from behind. Left to right: baby worm swimming, baby worm up, crab shut (a salt heap), crab, cultist"),
   ("blow","AT THE HEIGHT OF THE BLOW. Worm: the leap. Crab: the hammer up, the hammer down. Cultist: the robe torn open"),
   ("more","ALSO: two cultists beating the post; worms caught out of the water; crabs without the shell; cultists turned to salt"),
   ("horde","THE HORDE: forty round the hero")]
f=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",15)
ims=[Image.open(f"{S}/shots/{k}.png").convert("RGB") for k,_ in P]
W=ims[0].width; H=sum(i.height+28 for i in ims)
o=Image.new("RGB",(W,H),(24,16,38)); d=ImageDraw.Draw(o); y=0
for (k,t),i in zip(P,ims):
    d.text((10,y+5),t,font=f,fill=(255,240,210)); o.paste(i,(0,y+28)); y+=i.height+28
o.save(out,optimize=True); print(o.size)
