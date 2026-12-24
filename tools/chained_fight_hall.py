# The windows into the empty pit that tools/chained_fight_drawn.py paints over: <dir>/shots/pit4, 6, 8_1.0.png -> <dir>/pit/. The shots: tools/chained_fight_hall.gd, on art/scale-floor3.
from PIL import Image,ImageDraw
G={4:[(55,262),(315,132),(405,185),(130,310)],8:[(180,356),(432,232),(536,286),(290,408)],6:[(-60,430),(110,395),(205,440),(80,530)]}
R={4:[(760,258,95,58),(1000,190,140,40)],8:[(890,355,95,58),(1130,285,140,40)],6:[(560,520,95,58),(810,450,140,40)]}
def mask(n):
    m=Image.new('L',(1266,584));d=ImageDraw.Draw(m);d.polygon(G[n],fill=255);n==8 and d.polygon([(0,0),(0,420),(150,350),(560,168),(860,10),(860,0)],fill=255)
    for x,y,a,b in R[n]:d.ellipse((x-a,y-b,x+a,y+b),fill=255)
    return m
import sys
S = sys.argv[1].rstrip('/') + '/'
for i,(a,b) in enumerate((((4,560,300),(4,620,290)),((8,640,222),(6,640,395)),((8,660,300),(8,740,320)))):
    n,x,y=a; Image.open(S+f'shots/pit{n}_1.0.png').convert('RGB').crop((x-264,y-124,x+263,y+123)).resize((790,370),0).save(S+f'pit/pit{i}_1.5.png')
    n,x,y=b; Image.open(S+f'shots/pit{n}_1.0.png').convert('RGB').crop((x-395,y-185,x+395,y+185)).save(S+f'pit/pit{i}_1.0.png')
    n,x,y=a; mask(n).crop((x-264,y-124,x+263,y+123)).resize((790,370),0).save(S+f'pit/not{i}_1.5.png')
    n,x,y=b; mask(n).crop((x-395,y-185,x+395,y+185)).save(S+f'pit/not{i}_1.0.png')
