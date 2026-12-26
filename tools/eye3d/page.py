# THE PAGE OF STILLS: python page.py <out.jpg> <the picture out of our own copy> <list.json>; list: [{"name", "file", "zoom": [x, y] middle of what is shown three times enlarged}],
# "patches": [[file, x, y, name], ...] forty by forty dots, eight times enlarged. 2400 wide.
import sys,json; from PIL import Image,ImageDraw,ImageFont
out,own,L=sys.argv[1],sys.argv[2],json.load(open(sys.argv[3])); W=2400; G=20; BG=(22,20,34); F=lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
rows=[]
def label(t,s=30,h=46): i=Image.new('RGB',(W,h),BG); ImageDraw.Draw(i).text((G,6),t,font=F(s),fill=(236,230,214)); return i
o=Image.open(own).convert('RGB'); w=(W-3*G)//2; p=Image.new('RGB',(W,round(585*w/1266)),BG); a=Image.open(L['approved']).convert('RGB').crop((0,0,2532,1170)); p.paste(a.resize((w,p.height),Image.LANCZOS),(G,0)); p.paste(o.resize((w,p.height),Image.LANCZOS),(2*G+w,0)); rows+=[label('The picture you picked (left); made again by these tools (right)'),p]
rows.append(label('In the game: as the phone shows it, and three times enlarged'))
sh=L['shots']; w1=950; h1=round(585*w1/1266); wz=W-2*G-w1-6
cells=[]
for s in sh:
    im=Image.open(s['file']).convert('RGB'); x,y=s['zoom']; zw,zh=wz//3,h1//3; x0=min(max(0,x-zw//2),im.width-zw); y0=min(max(0,y-zh//2),im.height-zh); c=Image.new('RGB',(w1+6+wz,h1+38),BG); ImageDraw.Draw(c).text((2,2),s['name'],font=F(24),fill=(236,230,214)); c.paste(im.resize((w1,h1),Image.LANCZOS),(0,36)); c.paste(im.crop((x0,y0,x0+zw,y0+zh)).resize((zw*3,zh*3),Image.NEAREST),(w1+6,36)); cells.append(c)
for c in cells: r=Image.new('RGB',(W,c.height+6),BG); r.paste(c,(G,0)); rows.append(r)
rows.append(label('Six places of forty by forty dots')); n=len(L['patches']); q=(W-(n+1)*G)//n; r=Image.new('RGB',(W,q+34),BG); d=ImageDraw.Draw(r)
for i,(f,x,y,t) in enumerate(L['patches']): r.paste(Image.open(f).convert('RGB').crop((x-20,y-20,x+20,y+20)).resize((q,q),Image.NEAREST),(G+i*(q+G),32)); d.text((G+i*(q+G),2),t,font=F(20),fill=(236,230,214))
rows.append(r); H=sum(i.height for i in rows)+G; p=Image.new('RGB',(W,H),BG); y=0
for i in rows: p.paste(i,((W-i.width)//2,y)); y+=i.height
p.save(out,quality=93,subsampling=0); print(p.size)
