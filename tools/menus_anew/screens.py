from kit import *
import random
S=os.environ.get('MENUS_SHOTS','/tmp/s1/'); FG=os.environ.get('MENUS_FIGS','/tmp/shots/')
def base(n,fb=(8,10,24)):
    p=S+n+'.png'
    return Image.open(p).convert('RGB') if os.path.exists(p) else Image.new('RGB',(W,H),fb)
INFO=json.load(open(S+'info.json')) if os.path.exists(S+'info.json') else None
X0,X1=652,1226
def panel(c):
    c.rect(633,0,633,H,C['panel']); c.rect(633,0,2,H,C['edge']); c.rect(635,0,1,H,C['ink'])
def tabs(c,on):
    names=['GEAR','ATTACKS','STATS','TALENTS']; x=X0
    pad=(X1-X0-4*4-sum(width(t) for t in names+['DONE']))//10
    for i,t in enumerate(names):
        w=width(t)+2*pad; d=c.slab(x,10,w,62,'down' if t==on else 'up',seed=i+1); c.text(x+pad,10+20+d-10,t,C['cyan'] if t==on else C['text']); x+=w+4
    d=c.slab(x,10,X1-x,62,kind='pink',seed=9); c.text(x+(X1-x)//2,20+d,'DONE',align='c')
def ground(c,cx,cy,rx,ry,seed=1):
    "a piece of the game's own floor, broken out, lit in two steps from the upper left"
    f=Image.open(GROUND).convert('RGB'); r=random.Random(seed)
    # (floor out of the running game's own picture, beside the hero)
    fx,fy=GROUND_AT; g=f.crop((fx,fy,fx+2*rx,fy+2*ry))
    m=Image.new('L',g.size); d=ImageDraw.Draw(m); l1=Image.new('L',g.size); d1=ImageDraw.Draw(l1); l2=Image.new('L',g.size); d2=ImageDraw.Draw(l2)
    import math
    def ring(k,j,ox=0,oy=0): return [(int((rx+ox+math.cos(a/22*6.283)*rx*k*(1+r.uniform(-j,j)))//2*2),int((ry+oy+math.sin(a/22*6.283)*ry*k*(1+r.uniform(-j,j)))//2*2)) for a in range(22)]
    o=ring(.93,.06); d.polygon(o,fill=255); d1.polygon(ring(.74,.05,-6,-2),fill=255); d2.polygon(ring(.45,.07,-8,-2),fill=255)
    A=np.array(g).astype(float); a1=np.array(l1)>0; a2=np.array(l2)>0
    A=A*1.1+np.array([8,10,26]); A[a1]=A[a1]*1.35+np.array([10,24,36]); A[a2]=A[a2]*1.3+np.array([16,36,44])
    g=Image.fromarray(A.clip(0,255).astype('uint8'))
    # its broken edge: a hand thick
    for k in range(16,0,-2):
        dk=Image.new('RGB',g.size,'#0a0a22' if k>6 else '#262a52'); c.im.paste(dk,(cx-rx,cy-ry+k),m)
    c.im.paste(g,(cx-rx,cy-ry),m)
    s=Image.new('RGBA',g.size); ds=ImageDraw.Draw(s); ds.ellipse([rx-34,ry-6,rx+62,ry+18],fill=(4,4,20,150)); c.paste(s,cx-rx,cy-ry)
GROUND_AT=(455,340); GROUND=os.environ.get('MENUS_FLOOR','/tmp/s2/play_bare_1.png')
FIGS={}
def fig(k,i='s00',scale=1):
    p=FG+f'fig{str(scale).replace(".","")}_{k}_{i}.png'
    if not os.path.exists(p): return None,(0,0)
    im=Image.open(p).convert('RGBA'); b=im.getbbox(); return im.crop(b),(400-b[0],700-b[1])
def stand(c,k,i,x,y,scale=1):
    im,a=fig(k,i,scale)
    if im: c.paste(im,x-a[0],y-a[1])
def shaft(c,cx,foot,w,top,x0,x1):
    "his light: two flat steps, from the upper left"
    ov=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(ov)
    for k,col in((1,(122,200,255,16)),(.55,(122,220,255,20))):
        d.polygon([(cx-int(w*k)-70,top),(cx+int(w*k*.35)-70,top),(cx+int(w*k),foot),(cx-int(w*k),foot)],fill=col) if k==1 else None
        if k!=1:
            o2=Image.new('RGBA',(W,H)); ImageDraw.Draw(o2).polygon([(cx-int(w*k)-70,top),(cx+int(w*k*.35)-70,top),(cx+int(w*k),foot),(cx-int(w*k),foot)],fill=col); c.im.paste(o2,(0,0),o2)
        else: c.im.paste(ov,(0,0),ov)
WORDS=['frost','fire','power','swift','lightning','poison','heavy','eruption']
def wcell(c,x,y,w,n=None,sel=False,s=66):
    c.notch(x,y,s,s,C['cyan'] if sel else None); c.pastec(stone(w,2,w=='eruption'),x+s//2,y+s//2-(3 if n else 0))
    if n: c.rect(x+s-24,y+s-28,22,26,C['ink']); c.text(x+s-5,y+s-26,str(n),align='r')
BAG=["greatsword:0","greatsword:1","greatsword:2","u:windcutter","battleaxe:0","warhammer:1","helm:2","hood:0","armor:0","gloves:2","boots:0","belt:2","ring:1","amulet:2","bow:1","staff:2","wrench:0","wraps:1","u:deathknell","u:rimecrown","u:vaultdoor","u:wardenskeys","u:drownedarm","u:thickskull"]
WORN=[(724,78,'helm:1'),(724,152,'armor:1'),(724,226,'gloves:1'),(652,78,'greatsword:1'),(652,152,'ring:2'),(1084,78,'amulet:1'),(1084,152,'belt:0'),(1084,226,'boots:1'),(1156,78,None),(1156,152,'ring:0')]
def cell(c,x,y,k,s=66):
    r=RAR[3 if k.startswith('u:') else int(k[-1])]; c.notch(x,y,s,s,r); c.pastec(it(('b_' if s<66 else 's_')+k),x+s//2,y+s//2)
def coin(c,x,y):
    p=pic('gold'); p=p.resize((p.width*2,p.height*2),0); c.pastec(p,x,y)
def gear():
    c=Cv(base('half_bare')); panel(c); tabs(c,'GEAR')
    shaft(c,937,284,120,76,0,0); ground(c,937,280,138,34); stand(c,'warrior',HERO_F,937,277,HERO_S)
    for x,y,k in WORN:
        if k: cell(c,x,y,k)
        else: c.notch(x,y,66,66); g=glyph_off(); c.pastec(g,x+33,y+33)
    c.text(685,234,'LV',C['dim'],align='c'); c.text(685,264,'20',C['cyan'],align='c')
    coin(c,1189,244); c.text(1189,264,'1240',C['gold'],align='c')
    for i in range(6): wcell(c,X0+i*72+3,322,WORDS[i],3,s=60)
    d=c.slab(X0+6*72,322,142,60,seed=3); c.text(X0+6*72+71,322+17+d-322+1,'RUNES',align='c')
    for i,k in enumerate(BAG): cell(c,X0+(i%8)*72+3,389+(i//8)*63,k,60)
    return c.im
def glyph_off():
    "an empty off hand: a shield's dark outline"
    im=it('s_swordshield:0'); o=Image.new('RGBA',(40,46)); d=ImageDraw.Draw(o); d.polygon([(2,4),(20,0),(38,4),(36,28),(20,45),(4,28)],fill=rgb('#262a5e')+(255,)); d.polygon([(8,9),(20,6),(32,9),(30,26),(20,37),(10,26)],fill=rgb('#1a1c46')+(255,)); return o
FROST=json.load(open(G+'words/words.json'))
def attacks():
    c=Cv(base('half_bare')); panel(c); tabs(c,'ATTACKS')
    mv=MOVES if INFO else [['Strike',[12,19],'1.09/s'],['Whirlwind',[7,10],''],['Lunge',[4,6],'']]
    c.text(X0,84,'IN FRONT',C['dim']); c.text(1010,84,'BEHIND',C['dim']); c.text(X1,84,'HIT',C['dim'],align='r')
    fr=[['frost',None],['power',None],[None,None]]; bh=[['fire'],[None],[None]]
    for r in range(3):
        y=112+r*76; nm=['STRIKE','WHIRLWIND','LUNGE'][r] if not INFO else ID[r]
        for side,x in((fr,652),(bh,1010)):
            for k in range(len(side[r])):
                w=side[r][k]; xx=x+k*57; c.notch(xx,y+4,54,62,C['cyan'] if w and r==0 else None)
                if w: c.pastec(stone(w),xx+27,y+35)
                else: c.rect(xx+18,y+33,18,4,C['lit2']); c.rect(xx+25,y+26,4,18,C['lit2'])
        d=c.slab(770,y,236,70,'down' if r==0 else 'up',seed=r+4); d=d-y
        c.pastec(it('ab_'+['strike','whirl','lunge'][r]),803,y+32+d//2+(3 if d<0 else 0))
        c.text(830,y+13+d,nm,C['cyan'] if r==0 else C['text']); c.text(830,y+38+d,['TAP','HOLD','SWIPE+HOLD'][r],C['dim'])
        h=mv[r][1]; c.text(X1,y+24,f'{int(h[0])}-{int(h[1])}',HP['element_ramp']['frost'][3] if r==0 else C['text'],align='r')
    x=X0; y=348
    for t,col in NAME0: x+=c.text(x,y,t,col)+12
    y=c.para(X0,y+31,READ0,X1-X0,C['text'],step=27); c.para(X0,y+2,'Hit one enemy in front of you for 100% damage.',X1-X0,C['dim'],step=27)
    for i in range(6): wcell(c,X0+i*72+3,512,WORDS[i],3,sel=WORDS[i]=='frost',s=60)
    d=c.slab(X0+6*72,512,142,60,seed=3); c.text(X0+6*72+71,512+17+d-512+1,'RUNES',align='c')
    # --- FROST's card
    c.cut(40,10,586,565,C['edge'],10); c.cut(42,12,582,561,C['panel'],9); c.rivet(604,20)
    c.paste(stone('frost',6),50,18); c.text(204,34,'FROST','#58a8f0',6); c.text(204,92,'DAMAGE RUNE',C['dim']); c.text(204,122,'YOU HAVE 3')
    x=56
    for i,t in enumerate(['IN FRONT','BEHIND','MONSTER']):
        w=[190,172,184][i]; d=c.slab(x,160,w,54,'down' if i==0 else 'up',seed=i+6); c.text(x+w//2,160+15+(d-160),t,C['cyan'] if i==0 else C['text'],align='c'); x+=w+4
    c.para(56,226,FROST_FRONT,562,step=25)
    d=c.slab(56,508,270,60,seed=3); c.text(56+135,508+16,'SHOW ITS MELDS',align='c') if width('SHOW ITS MELDS')<262 else c.text(56+135,508+16,'ITS MELDS',align='c')
    d=c.slab(436,508,174,60,seed=5); c.text(436+87,508+16,'CLOSE',align='c')
    return c.im
MOVES=[['',[19,31]],['',[27,44]],['',[57,92]]]  # (the game's own numbers, a run with --swipeholdall=1)
ID=['STRIKE','WHIRL','LUNGE']; NAME0=[('FROST','#58a8f0'),('STRIKE','#ffffff'),('OF FLAME','#ff8a2a')]
READ0='19 to 31 frost damage a hit, 1.16 a second.'
FROST_FRONT='Converts attack damage to frost damage. 25% increased frost damage. On hit, apply Chill. Chill: Slowed by 30% for 2.5 seconds. Hitting a Chilled enemy applies Freeze. Freeze: Cannot act for 1.1 seconds, then cannot be frozen again for 4 seconds. 0.6 seconds on Elites. Does not affect Bosses. Single Target attacks hit nearby enemies for 100% damage.'
import re
src=open('/home/user/Wordsmith/godot/scripts/talents_page.gd').read()
def rows(n): m=re.search(r'^const '+n+r' := (\[.*?\])$',src,re.M); return json.loads(m.group(1))
TJ=json.load(open(G+'talents.json')); WT=TJ['trees']['warrior']; T={t['id']:t for t in WT['talents']}; PC={p['id']:p['color'] for p in WT['paths']}
RR={'axe':rows('AXEHEAD'),'gsword':rows('BLADE'),'hammer':rows('MAUL'),'join':rows('JOIN_STAR'),'iron':TJ['words']['guarding']['rows']}
def oct(c,cx,cy,s,col,k=None): c.cut(cx-s//2,cy-s//2,s,s,col,k or s//4)
def point(c,cx,cy,t,st,sel=False):
    "a talent point: an iron eye set in the weapon; taken, its rune burns cyan; to be had, its rim is lit"
    s=58 if t['big'] else 46; col=PC[t['path']]
    if sel: oct(c,cx,cy,s+14,C['cyan']); oct(c,cx,cy,s+8,C['ink'])
    oct(c,cx+1,cy+3,s+2,'#07061a')
    if st=='took': oct(c,cx,cy,s,C['cyan']); oct(c,cx,cy,s-6,'#0f5a72'); c.rect(cx-s//4,cy-s//2,s//2,3,'#ffffff')
    elif st=='can': oct(c,cx,cy,s,'#aab2ee'); oct(c,cx,cy,s-6,'#2c3278'); 
    else: oct(c,cx,cy,s,'#5a5f8c'); oct(c,cx,cy,s-6,'#14163c')
    if st=='shut': c.rect(cx-s//4,cy-s//2,s//2,2,'#8287b4')
    m=5 if t['big'] else 4; r=rune(RR[t['path']],'#d8fffa' if st=='took' else (col if st=='can' else '#6d70a4'),'#ffffff' if st!='shut' else '#8f92c0',m); c.pastec(r,cx,cy)
def talents():
    c=Cv(base('half_bare')); panel(c); tabs(c,'TALENTS')
    taken=INFO['taken'] if INFO else ['greatsword','sweepingcut','drilledleap','giantslayer','footwork']; sel=INFO['sel'] if INFO else 'gswhirlwind'; left=int(INFO['head']) if INFO else 5
    c.text(X0,82,f'{left} POINT TO SPEND' if left==1 else f'{left} POINTS TO SPEND',C['cyan'])
    CX={0:724,2:867,4:1010,6:1153}; mid={1:795,3:938,5:1081}; YR={0:142,1.4:222,2.4:302,3.4:382,4.4:466}
    def at(t):
        x,y=t['at']
        if y==3.85: return (CX[round(x-.8)]+50,448)
        return ({**CX,**mid}[int(x)],YR[y])
    P={k:at(t) for k,t in T.items()}
    def line(a,b,on,w=4):
        col=C['cyan'] if on else '#4a5098'
        c.d.line([a,b],fill=C['ink'],width=w+4); c.d.line([a,b],fill=col,width=w)
    weapon={'battleaxe','greatsword','warhammer'}
    def lines(join):
        for t in T.values():
            for f in t['from']:
                j=t['path']=='join'
                if j!=join or f in weapon: continue
                line(P[f],P[t['id']],t['id'] in taken and f in taken)
    lines(True)
    for k,x in(('axe',724),('sword',867),('hammer',1010),('kite',1153)):
        im=it('tree_'+k); im=im.resize((im.width*2,im.height*2),0); b=im.getbbox(); im=im.crop(b)
        if k in('axe','hammer'):  # (not his: the same thing, out of the light)
            A=np.array(im).astype(float); A[...,:3]=A[...,:3]*.5+np.array([20,20,62])*.5; im=Image.fromarray(A.astype('uint8'),'RGBA')
        y=176; c.paste(im,x-(im.width//2),y)
    lines(False)
    # the light runs up the blade to the last point taken
    for w,p0,ids in(('greatsword',(867,430),['sweepingcut','drilledleap','footwork']),('battleaxe',(724,430),['rend','redmist','headlong']),('warhammer',(1010,430),['heavyhead','bulldozer','wideswing'])):
        if w in taken:
            line(p0,P[ids[0]],ids[0] in taken,6)
            line((p0[0],p0[1]),P[{'greatsword':'gswhirlwind','battleaxe':'twinaxes','warhammer':'tremors'}[w]],False)
    for k,t in T.items():
        if k in weapon: continue
        ok=k not in taken and (all(f in taken for f in t['from'][:1]) or any(f in taken for f in t['from']) or not t['from']) and not any(f in weapon and f not in taken for f in t['from'])
        point(c,*P[k],t,'took' if k in taken else('can' if ok else 'shut'),k==sel)
    for x,s in((724,'SWAP'),(867,'YOURS'),(1010,'SWAP')):
        d=c.slab(x-60,518,120,56,'down' if s=='YOURS' else 'up',seed=x); c.text(x,518+(d-518)+16,s,C['cyan'] if s=='YOURS' else C['text'],align='c')
    c.text(1153,534,'IRON',C['dim'],align='c')
    # --- its card
    t=T[sel]; txt=(INFO or {}).get('text') or t['text']
    ls=c.wrap(txt,542); h=108+len(ls)*28+14+70+14; y=max(12,min(573-h,P[sel][1]-h//2)); x=40
    c.cut(x,y,586,h,C['edge'],10); c.cut(x+2,y+2,582,h-4,C['panel'],9); c.rivet(x+562,y+12)
    point(c,x+58,y+58,{**t,'big':True},'can')
    nm=t['name'].upper(); n=6 if width(nm,6)<450 else 5 if width(nm,5)<450 else 4
    c.text(x+106,y+24,nm,n=n); c.text(x+106,y+76,[p['name'] for p in WT['paths'] if p['id']==t['path']][0]+' TALENT' if t['path']!='join' else 'TALENT',PC[t['path']])
    c.para(x+22,y+114,txt,542,step=28)
    d=c.slab(x+16,y+h-82,554,68,kind='pink',seed=2); c.text(x+16+277,y+h-82+20,'TAKE (1 POINT)',align='c')
    return c.im
ORDER=['warrior','ranger','mage','demon','tinkerer','brawler','necromancer','assassin','cannoneer','gladiator','cleric','spellslinger']
YOURS={'demon','gladiator','tinkerer'}; FREE={'warrior','ranger','mage'}
def lock():
    r=["..XXX..",".X...X.",".X...X.","XXXXXXX","XXXoXXX","XXXoXXX","XXXXXXX"]; return rune(r,'#a6a2e4','#14163c',3)
CH='gladiator'
def heroes():
    c=Cv(base('title_bare',rgb('#0c0b2a')))
    c.text(40,18,'CHOOSE YOUR HERO',n=5)
    for i in range(6):
        x=40+i*128
        for j in range(2):
            k=ORDER[i+6*j]; y=70+j*212; on=k==CH
            d=c.slab(x,y,122,206,'down' if on else 'up',seed=i+7*j+1)-y
            # the dark behind him, he stands in it cut off at the knee
            win=(x+7,y+10+d//2+(0 if on else 3),108,184); c.cut(*win,'#14153f' if not on else '#1d4a6c',5)
            im,a=fig(k,'s00',1)
            if im:
                vp=Image.new('RGBA',(win[2],win[3])); fx,fy=TILE.get(k,(54,152)); vp.paste(im,(fx-a[0],fy-a[1]),im); c.paste(vp,win[0],win[1])
            if k in YOURS: c.rect(win[0],win[1]+win[3]-30,win[2],30,C['ink']); c.text(win[0]+54,win[1]+win[3]-25,'YOURS',C['cyan'],align='c')
            elif k not in FREE: c.rect(win[0],win[1]+win[3]-30,30,30,C['ink']); c.pastec(lock(),win[0]+15,win[1]+win[3]-15)
    cx=1020
    shaft(c,cx,390,170,0,0,0); ground(c,cx,386,186,44,3); stand(c,CH,CHF,cx,394,CHS)
    cl=HEROES[CH]; c.text(cx,24,cl[0],cl[2],6,'c')
    y=448
    ls=c.wrap(cl[1],400)
    for l in ls: c.text(cx,y-0,l,align='c'); y+=0 if False else 27
    c.slab(40,508,132,66,seed=1); c.text(106,508+20,'BACK',align='c')
    c.slab(1036,516 if False else 508,190,66,kind='pink',seed=2); c.text(1131,508+20,'CONFIRM',align='c')
    c.text(190,520,'ONE LIFE: A HERO WHO FALLS IS GONE FOR GOOD.',C['dim']); c.text(190,548,'THE STASH AND THE LEXICON STAY.',C['dim'])
    return c.im
HEROES={'gladiator':('GLADIATOR','Fight in style. The crowd pays you back.','#ff5a5a')}
CHF,CHS,HERO_F,HERO_S,TILE='r00',2,'s00',1.5,{}
SATCH=["......kkkk......","....kkk..kkk....","...kXXXXXXXXk...","..kXooooooooXk..",".kXooooooooooXk.",".kXooYooooYooXk.",".kXdYYdddYYddXk.",".kXXXYXXXXYXXXk.",".koodYddddYdook.","kXkooooooooookXk","kXkoXXXXXXXXokXk","kXkoXddddddXokXk","kXkoXddYYddXokXk","kXkoXddddddXokXk",".kkoXXXXXXXXokk.","..kkkkkkkkkkkk.."]
def satchel():
    "his pack, seen from the front: a flap with two straps, a pocket"
    col={'X':'#e2b276','o':'#a8693c','Y':'#ffe070','d':'#6a3830','k':'#1c0f22'}
    o=Image.new('RGBA',(48,48)); d=ImageDraw.Draw(o)
    for y,r in enumerate(SATCH):
        for x,ch in enumerate(r):
            if ch in col: d.rectangle([x*3,y*3,x*3+2,y*3+2],fill=rgb(col[ch])+(255,))
    return o
def globe(c,cx,cy,r,f):
    for y in range(-r,r,2):
        for x in range(-r,r,2):
            q=((x+1)**2+(y+1)**2)**.5
            if q>r: continue
            if q>r-6: col='#aab2ee' if x+y<-r*.75 else('#6b719c' if x+y<r*.5 else '#33366a')
            elif q>r-9: col='#0a0818'
            else:
                full=y>(r-9)*(1-2*f)
                l=((x+r*.3)**2+(y+r*.32)**2)**.5
                col=('#ff7a80' if l<r*.24 else '#e8344e' if l<r*.75 else '#b01c40' if l<r*1.05 else '#7a1238') if full else '#2a0c28'
            c.rect(cx+x,cy+y,2,2,col)
def play():
    c=Cv(Image.open(PS+f'play_bare_{PLAY}.png'))
    t=Image.open(PS+f'play_today_{PLAY}.png').convert('RGB')
    globe(c,84,56,42,1.0); c.text(84,46,str(int(LIFE)),'#ffffff',align='c')
    c.slab(136,22,66,66); c.pastec(it('big_potion'),166,48); c.rect(176,58,20,24,C['ink']); c.text(195,60,'3',align='r')
    c.text(214,28,'LV 20',C['cyan']); coin(c,226,68); c.text(250,58,'1240',C['gold'])
    c.pastec(stone('power'),138,136); c.text(168,125,'24',HP['word_color'].get('power','#ff6a50') if isinstance(HP['word_color'].get('power'),str) else '#ff6a50')
    # inventory, the map, the pause
    c.slab(40,106,66,66); c.pastec(satchel(),73,135)
    mx,my,mw,mh=MAP; m=t.crop((mx,my,mx+mw,my+mh)); x=1226-mw-8-74; c.cut(x-6,12,mw+12,mh+12,C['edge'],8); c.cut(x-4,14,mw+8,mh+8,C['ink'],7); c.im.paste(m,(x,18))
    c.slab(1160,12,66,66); c.rect(1181,28,8,28,C['text']); c.rect(1197,28,8,28,C['text'])
    # the three moves: over each its NAME, every word in its own colour; in the slab its stones and its sign, how it is done small at the slab's foot
    WC=HP['word_color']; LIFT=18
    mv=[('strike',['frost',None],['fire'],'TAP',[[('FROST',WC['frost']),('STRIKE','#ffffff')],[('OF',C['dim']),('FLAME',WC['fire'])]]),
        ('whirl',['power',None],[None],'HOLD',[[('POWER',WC['power']),('WHIRL','#ffffff')]]),('lunge',[None,None],[None],'SWIPE+HOLD',[[('LUNGE','#ffffff')]])]
    sw=240; sh=94; x=633-(3*sw+2*12)//2; y=H-LIFT-sh
    for i,(a,f,b,how,name) in enumerate(mv):
        c.slab(x,y,sw,sh,seed=i+1)
        for w,xx in((f[0],x+7),(f[1],x+61),(b[0],x+sw-59)):
            c.notch(xx,y+8,52,52)
            if w: c.pastec(stone(w),xx+26,y+34)
            else: c.rect(xx+17,y+32,18,4,C['lit2']); c.rect(xx+24,y+25,4,18,C['lit2'])
        c.pastec(it('ab_'+a),x+147,y+33)
        c.text(x+sw//2,y+63,how,C['dim'],align='c')
        for k,ln in enumerate(name):
            w=sum(width(t) for t,_ in ln)+12*(len(ln)-1); xx=x+(sw-w)//2; yy=y-32-27*(len(name)-1-k)
            for t,col in ln:
                for dx in(-3,0,3):
                    for dy in(-3,0,3): c.text(xx+dx,yy+dy,t,C['ink'])
                xx+=width(t)+12
            xx=x+(sw-w)//2
            for t,col in ln: c.text(xx,yy,t,col); xx+=width(t)+12
        x+=sw+12
    return c.im
PS=os.environ.get('MENUS_PLAY','/tmp/p2/'); PLAY,MAP,LIFE='2',(1128,14,120,80),369
if os.path.exists('/tmp/work/tune.py'): exec(open('/tmp/work/tune.py').read())
ALL=dict(play=play,gear=gear,attacks=attacks,talents=talents,heroes=heroes)
if __name__=='__main__':
    os.makedirs('/tmp/new',exist_ok=True)
    for k in sys.argv[1:] or ALL: ALL[k]().save(f'/tmp/new/{k}.png')
