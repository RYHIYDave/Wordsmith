from kit import *
S='/tmp/s1/'; OUT=sys.argv[1]
def lab(c,x,y,t,n=4,col=C['text']): c.text(x,y,t,col,n)
rows=[('IN PLAY','/tmp/p2/play_today_2.png','play'),('GEAR',S+'gear_today.png','gear'),('ATTACKS, AND FROST\'S CARD',S+'attacks_today.png','attacks'),('TALENTS',S+'talents_today.png','talents'),('CHOOSE YOUR HERO','/tmp/c/cards_today.png','heroes')]
c=Cv(Image.new('RGB',(2560,20+5*650),'#2a2a34'))
for i,(t,a,b) in enumerate(rows):
    y=16+i*650; lab(c,9,y+6,'TODAY: '+t); lab(c,1285,y+6,'NEW: '+t,col=C['cyan'])
    c.im.paste(Image.open(a).convert('RGB'),(9,y+48)); c.im.paste(Image.open(f'/tmp/new/{b}.png'),(1285,y+48))
c.im.save(OUT+'/one_page.png',optimize=True)
d=Cv(Image.new('RGB',(2560,1290),'#2a2a34'))
N={k:Image.open(f'/tmp/new/{k}.png') for k in('gear','talents')}; T={'gear':Image.open(S+'gear_today.png').convert('RGB'),'talents':Image.open(S+'talents_today.png').convert('RGB')}
def z(im,box,x,y,m=4): q=im.crop(box); d.im.paste(q.resize((q.width*m,q.height*m),0),(x,y))
lab(d,20,14,'TODAY, FOUR TIMES AS LARGE'); lab(d,1290,14,'NEW, FOUR TIMES AS LARGE',col=C['cyan'])
z(T['gear'],(637,4,857,36),20,60); z(N['gear'],(645,4,875,78),1290,60)
z(T['gear'],(636,446,768,490),20,400); z(N['gear'],(650,384,868,454),1290,400)
lab(d,930,110,'BUTTONS',3); lab(d,2224,170,'CHOSEN: IT SINKS,',3); lab(d,2224,200,'ITS LETTERS CYAN',3)
lab(d,570,470,'SLOTS',3); lab(d,2180,520,'SLOTS',3)
z(T['talents'],(830,222,985,360),20,700); z(N['talents'],(700,268,1034,403),1290-66,700,4) if False else z(N['talents'],(768,268,1038,403),1290,700)
lab(d,660,800,'TALENT POINTS',3)
lab(d,1290,1252,'BRIGHT CYAN: TAKEN.  PALE RIM: TO BE HAD.  DARK: NOT YET OPEN.',3)
d.im.save(OUT+'/detail.png',optimize=True)
