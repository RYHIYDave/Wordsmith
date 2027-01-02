# THE POSES PAGES:  python3 tools/first/gunslinger_poses.py     writes docs/audit/2027-01-01/spellslinger/poses_*.jpg
import json, subprocess, os, tempfile
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFont
R=os.path.realpath(os.path.join(os.path.dirname(__file__),'../..')); OUT=R+'/docs/audit/2027-01-01/spellslinger'; T=tempfile.mkdtemp(); OLD=R+'/docs/audit/2026-12-26/heroes-first/gunslinger/cut/'
BG=(96,92,104); SIDES=['front','toward','frontL','sideL','backL','away','back','side']
F=lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
def row(spec,k,box):
    f=f"{T}/{abs(hash((spec,k,box)))}.png"
    subprocess.run(['npx','tsx','tools/first/gunslinger_sheet.ts',f,str(k),'front',spec],cwd=R,env={**os.environ,'BOX':box},check=True,stdout=subprocess.DEVNULL); return Image.open(f).convert('RGB')
def rows(specs,k,box):
    with ThreadPoolExecutor(4) as p: return list(p.map(lambda s: row(s,k,box),specs))
def onrun(specs):
    out=[]
    for n,q in enumerate(specs):
        f=f'{T}/on{n}.png'; subprocess.run(['npx','tsx','tools/first/gunslinger_onrun_sheet.ts',f,'2',q],cwd=R,check=True,stdout=subprocess.DEVNULL); out.append(Image.open(f).convert('RGB'))
    return side(*out)
foot=json.load(open(OLD+'foot.json'))
def old(name,k,box):
    w,h,l,u=map(int,box.split(',')); im=Image.new('RGB',(w,h),BG); p=Image.open(OLD+name+'.png').convert('RGBA'); a=foot.get(name) or foot.get(name+'.png'); ax,ay=(a['ax'],a['ay']) if isinstance(a,dict) else a[:2]
    im.paste(p,(l-int(ax),u-int(ay)),p); return im.resize((w*k,h*k),0)
def page(name,W,parts,title):
    H=56+sum(p.height+34 for _,p in parts); c=Image.new('RGB',(W,H),(58,54,66)); d=ImageDraw.Draw(c); d.text((16,12),title,font=F(26),fill=(240,236,224)); y=56
    for t,p in parts: d.text((16,y+6),t,font=F(18),fill=(150,240,240)); c.paste(p,(0,y+34)); y+=p.height+34
    if W>2000: c=c.resize((2000,H*2000//W),Image.LANCZOS)
    c.save(f'{OUT}/{name}.jpg',quality=88); print(name,c.size)
def side(*ims):
    c=Image.new('RGB',(sum(i.width for i in ims),max(i.height for i in ims)),BG); x=0
    for i in ims: c.paste(i,(x,0)); x+=i.width
    return c
# --- 1: the arms, old and new
B='128,106,64,88'; n=rows(['stand:20@front','stand:20@frontL','run:4@front','run:4@frontL'],4,B)
def pair(way,a): return side(old(f'{way}_front',4,B),a[0],old(f'{way}_frontL',4,B),a[1])
S='124,104,62,86'; eight=lambda w,i: side(*rows([f'{w}:{i}@{s}' for s in SIDES],2,S))
page('poses_1_arms',2048,[('STANDING: before, NOW, before, NOW',pair('stand',n[:2])),('RUNNING: before, NOW, before, NOW',pair('run',n[2:])),('standing, all eight sides',eight('stand',20)),('running, all eight sides',eight('run',4))],'THE SPELLSLINGER: his arms straight out from the shoulder, the wand the arm\'s own end')
card=lambda t: open(R+f'/docs/art/attacks/gunslinger_first/CARD_BODY.txt').read().count('1 of 1 pass') and 'force card: 1 of 1 pass (a shot: NEW kind, its sizes set the bar)'
B='132,118,62,100'
def taps(a): return [(f'QUICKDRAW {i}: {w}.   {card(i)}',side(*rows([f'tap{i}:{f}@front',f'tap{i}:{h}@back'],3,B))) for i,w,f,h in a]
page('poses_2_quickdraw',1980,taps([(1,'the duellist, side on','6,8,10,17',8),(2,'leaned back, the other wand still high','6,8,10,17',8),(3,'low and long, one line','6,8,10,17',8)]),'QUICKDRAW, shots 1 to 3: drawn, SHOT, kick, after it; the shot from behind')
page('poses_3_quickdraw',1980,taps([(4,'in step, unhurried','6,8,10,17',8),(5,'down on one knee','6,8,10,17',8),(6,'both together, and it blows him back','9,11,14,22',11)]),'QUICKDRAW, shots 4 to 6')
page('poses_4_reload_scattershot',1980,[('RELOAD: flicked down, whirled, caught, full',side(*rows(['reload:4,14,24,45@front','reload:45@back'],3,B))),('SHOOTING AND RELOADING ON THE RUN: backing away; to his right; to his left; the reload',onrun(['2:top_r:sideL:0:7','3:top_l:frontL:2:5,7','1:top_both:front:0:7,9','0:top_reload:front:0:12'])),('SCATTERSHOT: crossed, then a shot every third picture, hands in turn; out',side(*rows(['hold:5@front','hold_on:1,4@front','hold_end:6@front','hold_on:4@back'],3,B)))],'RELOAD AND SCATTERSHOT')
B='150,114,74,96'
page('poses_5_dance',1800,[('beats 1 to 4, from the front',rows(['big_on:0,6,12,18@front'],3,B)[0]),('beats 5 to 8',rows(['big_on:24,30,36,42@front'],3,B)[0]),('beats 1 to 4, from behind',rows(['big_on:0,6,12,18@back'],3,B)[0]),('beats 5 to 8, from behind',rows(['big_on:24,30,36,42@back'],3,B)[0])],'THE DANCE: a beat every sixth picture, both wands go off on it; the game turns him so that they point at somebody')
