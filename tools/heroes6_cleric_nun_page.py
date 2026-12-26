# THE WARRIOR NUN, DRAWN: python3 tools/heroes6_cleric_nun_page.py <dir of bare floors> <dir with templar_idle_{front,back}_every_frame_1.png> <scratch> <out.jpg>
# (her layers: tools/heroes6_cleric_layers.ts; the floors: --only=barefloors, check_bare_floors.gd; the December drawings: branch design/heroes6-templar-boots,
# docs/mockups/heroes6_idles/every_frame; the others and the foes: their baked files)
import json, os, subprocess, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont
FL, DEC, SC, OUT = sys.argv[1:5]
LAY = SC + '/nunlay'; os.makedirs(LAY, exist_ok=True)
AX, AY = 380, 300
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'
def font(n, b=False): return ImageFont.truetype(F % ('-Bold' if b else ''), n)
PAPER, INK, HEAD, BG = (236, 234, 238), (28, 26, 44), (20, 116, 132), (46, 43, 58)
def load(path,want='dungeon'):
    d=json.load(open(path)); base=os.path.dirname(path); sh={}
    def sheet(n):
        if n not in sh: sh[n]=Image.open(os.path.join(base,n)).convert('RGBA')
        return sh[n]
    def lut(im):
        beside=path[:-5]+'-inks.png'
        if os.path.exists(beside): L=[bytes(c) for c in Image.open(beside).convert('RGBA').getdata()]
        elif 'inks' in d: L=[bytes.fromhex(v) for v in (d['inks'].get('low') or next(iter(d['inks'].values())))]
        else: return im
        r=im.getchannel('R').tobytes()
        return Image.frombytes('RGBA',im.size,b''.join((L[v] if len(L[v])==4 else L[v]+b'\xff') if v<len(L) else bytes(4) for v in r))
    if 'keys' in d:
        ki=max(range(len(d['keys'])),key=lambda i:(d['keys'][i].get('place') in(want,'demon'),bool(d['keys'][i]['at']))); at=d['keys'][ki]['at']
    else: ki,at=0,d['at']
    m={(at[i],at[i+1],at[i+2]):('f',at[i+3]) for i in range(0,len(at),4)}
    for pi,p in enumerate(d.get('packs',[])):
        a=p['at']
        for i in range(0,len(a),5):
            if a[i]==ki: m[(a[i+1],a[i+2],a[i+3])]=(pi,a[i+4])
    def get(side,li,fr):
        w,i=m[(side,li,fr)]
        if w=='f': s,x,y,ww,h,part=d['frames'][i]; im=sheet(d['sheets'][s])
        else: x,y,ww,h,part=d['packs'][w]['frames'][i]; im=sheet(d['packs'][w]['sheet'])
        p=d['parts'][part];k=p['density']; return lut(im.crop((x,y,x+ww,y+h))),round(p['ax']*k),round(p['ay']*k)
    get.m=m; get.d=d
    return get

_g = {}
def of(p):
    if p not in _g: _g[p] = load('godot/assets/' + p + '.json')
    return _g[p]
SPECS = []
def want(name, **s): SPECS.append(dict(name=name, **s)); return name
SIDES = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side']
for s in SIDES: want('s_' + s, move='stand', f=0, side=s)
want('hit2', move='tap1', f=9, side='front', smoke=True, wide=1.6, coals=[8, 12])
want('hit4', move='tap3', f=8, side='side', smoke=True, wide=1.6, coals=[8, 12])
want('hit18', move='tap2', f=9, side='front', flung=.1)
want('t1', move='tap1', f=9, side='side', smoke=True, wide=1.6, life=.3, coals=[8, 14])
want('t2', move='tap2', f=10, side='front', flung=.1)
want('t3', move='tap3', f=8, side='front', smoke=True, wide=1.6, coals=[8, 10])
want('w1', move='hold', f=3, side='front'); want('w2', move='hold_on', f=3, side='front', hits=3); want('w3', move='hold_end', f=6, side='front', flung=.13, splinters=.13, hits=5)
want('j1', move='big_1', f=9, side='front', smoke=True, wide=1.4, life=.5); want('j2', move='big_2', f=8, side='front', smoke=True, wide=1.8, life=.62); want('j3', move='big_3', f=7, side='front', smoke=True, wide=2.2, life=.8)
want('g', move='big_go', f=17, side='front', judge=.32)
for i, f in enumerate((0, 3, 5, 10)): want(f'r{i}', move='roll', f=f, side='front')
n = 4; ps = []
for i in range(n):
    open(f'{SC}/nun{i}.json', 'w').write(json.dumps(SPECS[i::n])); ps.append(subprocess.Popen(['node', '--import', 'tsx', 'tools/heroes6_cleric_layers.ts', f'{SC}/nun{i}.json', LAY]))
if any(p.wait() for p in ps): sys.exit('the layers failed')
def lay(n, end=''): return Image.open(f'{LAY}/{n}{end}.png').convert('RGBA')
def times(im, k): return im.resize((im.width * k, im.height * k), Image.NEAREST)
def light(c, x, y, r, k=1.0, col=(20, 74, 84)):
    # (her light on the floor, as the game lays a figure's)
    R = int(r * 2.1); g = Image.radial_gradient('L').resize((2 * R, R)); g = g.point(lambda v: int(max(0, 1 - v / 181) ** 1.5 * 255 * min(1, k)))
    l = Image.composite(Image.new('RGB', (2 * R, R), col), Image.new('RGB', (2 * R, R)), g); box = (int(x - R), int(y - R / 2)); a = c.crop((*box, box[0] + 2 * R, box[1] + R)).convert('RGB')
    c.paste(ImageChops.add(a, l).convert('RGBA'), box)
def shade(c, x, y, r=20):
    d = Image.new('RGBA', c.size); ImageDraw.Draw(d).ellipse((x - r, y - r * .4, x + r, y + r * .4), fill=(6, 4, 18, 105)); c.alpha_composite(d)
def stamp(c, im, ax, ay, x, y):
    b = Image.new('RGBA', c.size); b.paste(im, (int(x - ax), int(y - ay))); c.alpha_composite(b)
def foe(c, x, y, k, side, li, fr, hit=0, up=0, rot=0):
    im, ax, ay = of('monsters/' + k)(side, li, fr)
    if rot:
        big = Image.new('RGBA', (200, 200)); big.paste(im, (100 - ax, 126 - ay)); im = big.rotate(-rot, Image.NEAREST); ax, ay = 100, 126
    if hit:
        w = Image.new('RGBA', im.size, (214, 255, 250, 0)); w.putalpha(im.getchannel('A')); im = Image.blend(im, w, hit)
    stamp(c, im, ax, ay, x, y - up)
def scene(fl, box, who, foes=(), glow=()):
    """fl: (picture, the point she stands on); box: round her (l, t, r, b); who: [(layer or (file, side, list, picture), dx, dy)]"""
    c = Image.open(f'{FL}/{fl[0]}').convert('RGBA'); pad = Image.new('RGBA', (c.width + 1000, c.height + 1000), (4, 4, 12, 255)); pad.paste(c, (500, 500)); ox, oy = fl[1][0] + 500, fl[1][1] + 500
    c = pad.crop((ox + box[0] - 60, oy + box[1] - 60, ox + box[2] + 60, oy + box[3] + 60)); ox, oy = 60 - box[0], 60 - box[1]
    for g in glow: light(c, ox + g[0], oy + g[1], *g[2:])
    for w, dx, dy in who:
        if isinstance(w, str): stamp(c, lay(w, '_floor'), AX, AY, ox + dx, oy + dy)
    things = [(dy, 0, w, dx) for w, dx, dy in who] + [(f[1] + (f[3] if len(f) > 3 else 0), 1, f, 0) for f in foes]
    for z, kind, w, dx in things: shade(c, ox + (w[0] if kind else dx), oy + (w[1] if kind else z), 15 if kind else 20)
    for z, kind, w, dx in sorted(things, key=lambda t: t[0]):
        if kind: foe(c, ox + w[0], oy + w[1], *w[2]); continue
        if isinstance(w, str): stamp(c, lay(w), AX, AY, ox + dx, oy + z)
        else: im, ax, ay = of(w[0])(*w[1:]); stamp(c, im, ax, ay, ox + dx, oy + z)
    return c.crop((60, 60, c.width - 60, c.height - 60)).convert('RGB')
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'heroes6_cleric_nun_page_what.py')).read())
