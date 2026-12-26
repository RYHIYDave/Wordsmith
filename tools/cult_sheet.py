# THE CULT ANEW, its two sheets of stills: python3 tools/cult_sheet.py <scratch folder> (pack_*.png of check_cult_anew.gd --part=pack in it)
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
S = sys.argv[1]
OUT = 'docs/audit/2026-12-23/prison'
BG = (0x2a, 0x26, 0x36)
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
CW, CH, AX, AY = 68, 92, 34, 74
R = 'godot/assets/monsters/'

def today(k, side, z, lst='idle', f=0, CW=CW, CH=CH, AX=AX, AY=AY):
    d = json.load(open(R + k + '.json'))
    names = [l['name'] for l in json.load(open(R + 'lists.json'))[k]['lists']]
    a = d['at']
    i = next(a[j + 3] for j in range(0, len(a), 4) if a[j:j + 3] == [side, names.index(lst), f])
    fr = d['frames'][i]
    p = d['parts'][fr[5]]
    im = Image.open(R + d['sheets'][fr[0]]).convert('RGBA').crop((fr[1], fr[2], fr[1] + fr[3], fr[2] + fr[4])).resize((fr[3] * z, fr[4] * z), 0)
    c = Image.new('RGB', (CW * z, CH * z), BG)
    c.paste(im, (int((AX - p['ax'] * 2) * z), int((AY - p['ay'] * 2) * z)), im)
    return c

def new(jobs):
    ps = []
    for name, args in jobs:
        ps.append(subprocess.Popen(['node', '--import', 'tsx', 'tools/cult_look.ts', f'{S}/{name}.png'] + args, stdout=subprocess.DEVNULL))
        if len(ps) % 4 == 0:
            [p.wait() for p in ps]
    [p.wait() for p in ps]
    return {n: Image.open(f'{S}/{n}.png').convert('RGB') for n, _ in jobs}

def words(im, at, t):
    ImageDraw.Draw(im).text(at, t, font=F, fill=(255, 240, 214))

def look():
    who = ['cultist', 'dagger', 'priest']
    crop = f'--crop={-AX},{-AY},{CW},{CH}'
    J = new([x for w in who for x in ((f'n6{w}', [f'{w}:0:idle/0', '--z=6', crop]), (f'n12{w}', [f'{w}:0:idle/0', '--z=12', crop, '--sides=0']), (f'l{w}a', [f'{w}:0:idle/0', '--z=6', crop, '--sides=0,2']), (f'l{w}b', [f'{w}:1:idle/0', '--z=6', crop, '--sides=0,2']), (f'l{w}c', [f'{w}:2:idle/0', '--z=6', crop, '--sides=0,2']))])
    W, H = CW * 6, CH * 6
    per = H * 3 + 40
    im = Image.new('RGB', (2532, per * 3 + 1250), (0x14, 0x11, 0x1c))
    for i, w in enumerate(who):
        y = i * per
        for s in range(4):
            im.paste(today(w, s, 6), (s * W, y))
        im.paste(J[f'n6{w}'], (0, y + H))
        im.paste(J[f'n12{w}'], (4 * W + 40, y))
        for k, l in enumerate('abc'):
            im.paste(J[f'l{w}{l}'], (k * 2 * W, y + 2 * H))
        name = {'cultist': 'THE CULTIST', 'dagger': 'THE KNIFE MAN', 'priest': 'THE PRIEST'}[w]
        words(im, (14, y + 10), f'{name}: TODAY')
        words(im, (14, y + H + 10), 'NEW')
        words(im, (4 * W + 54, y + 10), 'NEW, twelve times')
        words(im, (14, y + 2 * H + 10), 'NEW: the three looks')
    y = per * 3
    for j, fl in enumerate(('floor4', 'floor6')):
        for k, t in enumerate(('today', 'new')):
            p = f'{S}/pack_{fl}_{t}.png'
            if os.path.exists(p):
                im.paste(Image.open(p).convert('RGB'), (k * 1266, y + 32 + j * 617))
            words(im, (k * 1266 + 14, y + j * 617), f'{"FLOOR 4" if j == 0 else "FLOOR 6"}, as the phone shows it: {t.upper()}')
    im.save(f'{OUT}/cult_look.png', optimize=True)

ROWS = [('THE THROW', 'cultist:0', 'attack', [8, 17, 28, 34, 36, 42]), ('THE THROW, from the other side', 'cultist:2', 'attack', [8, 17, 28, 34, 36, 42]), ('THE KNIFE: three cuts, the leap, the miss', 'dagger:0', 'attack', [15, 22, 29, 33, 36, 50]),
        ('THE PRIEST: his fire', 'priest:0', 'attack', [6, 16, 20, 22, 25]), ('THE PRIEST: his censer', 'priest:1', 'censer', [8, 14, 18, 22, 24, 30]), ('STRUCK; a great blow', 'cultist:1', 'reel', [0, 2, 4, 9]), ('A DEATH: thrown back', 'cultist:2', 'die', [1, 5, 8, 14, 29]), ('A DEATH: his own flame', 'cultist:0', 'burnt', [2, 8, 14, 20, 35])]

def poses():
    z, crop, w, h = 4, (-62, -100, 132, 134), 132, 134
    jobs = []
    for i, (t, who, l, fs) in enumerate(ROWS):
        side = '2' if i in (1,) else '0'
        jobs.append((f'p{i}', [f'{who}:' + ','.join(f'{l}/{f}' for f in fs), f'--z={z}', '--crop=' + ','.join(map(str, crop)), f'--sides={side}']))
    jobs.append(('pk', ['cultist:1:knee/6,knee/12', f'--z={z}', '--crop=' + ','.join(map(str, crop)), '--sides=0']))
    J = new(jobs)
    im = Image.new('RGB', (w * z * 6, h * z * len(ROWS)), BG)
    for i, r in enumerate(ROWS):
        im.paste(J[f'p{i}'], (0, i * h * z))
        if r[2] == 'reel':
            im.paste(J['pk'], (4 * w * z, i * h * z))
        words(im, (14, i * h * z + 8), r[0])
    im.save(f'{OUT}/cult_poses.png', optimize=True)

KIN = [('keyblade', 3, 'THE KEYBEARER OF THE KNIFE'), ('keyflame', 4, 'THE KEYBEARER OF THE FLAME')]

def kin_look():
    w, h, ax, ay = 104, 118, 52, 94
    crop = f'--crop={-ax},{-ay},{w},{h}'
    J = new([x for k, l, _ in KIN for x in ((f'k3{k}', [f'{k}:{l}:idle/0', '--z=3', crop, '--sides=0,1,2,3,4,5,6,7']), (f'k8{k}', [f'{k}:{l}:idle/0', '--z=8', crop, '--sides=3']))] + [('klow', ['keyflame:4:idle/0', '--z=8', crop, '--sides=2', '--life=0.5'])])
    W, H = w * 3, h * 3
    per = 2 * H + h * 8 + 90
    im = Image.new('RGB', (8 * W, per * 2 + 650), (0x14, 0x11, 0x1c))
    for i, (k, l, name) in enumerate(KIN):
        y = i * per
        for s in range(8):
            im.paste(today(k, s, 3, CW=w, CH=h, AX=ax, AY=ay), (s * W, y + 34))
        im.paste(J[f'k3{k}'], (0, y + 34 + H + 34))
        words(im, (14, y), f'{name}: TODAY, all eight sides')
        words(im, (14, y + 34 + H), 'NEW')
        y2 = y + 2 * H + 72
        im.paste(today(k, 3, 8, CW=w, CH=h, AX=ax, AY=ay), (0, y2))
        im.paste(J[f'k8{k}'], (w * 8 + 10, y2))
        words(im, (14, y2 + 8), 'TODAY')
        words(im, (w * 8 + 24, y2 + 8), 'NEW')
        if k == 'keyflame':
            im.paste(J['klow'], (w * 16 + 20, y2))
            words(im, (w * 16 + 34, y2 + 8), 'NEW, below half his life')
    y = per * 2
    for n, t in enumerate(('today', 'new')):
        p = f'{S}/kin_{t}.png'
        if os.path.exists(p):
            im.paste(Image.open(p).convert('RGB').crop((40, 0, 1266, 585)), (n * 1240, y + 36))
        words(im, (n * 1240 + 14, y), f'FLOOR 5, as the phone shows it: {t.upper()}')
    im.save(f'{OUT}/kin_look.png', optimize=True)

KROWS = [('THE GREAT KEY, whirled and thrown', 'keyblade:3', 'throw', [6, 12, 18, 19, 26, 34], 0), ('THE LEAP: heels over head, and down', 'keyblade:3', 'leap', [9, 16, 20, 25, 27, 38], 0), ('HIS RUN; the stab, the last of it; struck', 'keyblade:3', 'walk/0,walk/5,walk/10,attack/15,attack/36,reel/3', None, 0),
         ('THE FAN', 'keyflame:4', 'fan', [8, 18, 22, 23, 27, 36], 2), ('THE RING', 'keyflame:4', 'ring', [9, 22, 34, 38, 39, 50], 0), ('HIS SIGIL', 'keyflame:4', 'attack', [8, 20, 30, 35, 36, 44], 2), ('HIS END: the crown goes out first', 'keyflame:4', 'die', [0, 4, 10, 18, 27, 39], 0)]

def kin_poses():
    z, w, h, ax, ay = 3, 170, 170, 80, 128
    jobs = [(f'q{i}', [f'{who}:' + (l if fs is None else ','.join(f'{l}/{f}' for f in fs)), f'--z={z}', f'--crop={-ax},{-ay},{w},{h}', f'--sides={side}']) for i, (t, who, l, fs, side) in enumerate(KROWS)]
    J = new(jobs)
    im = Image.new('RGB', (w * z * 6, h * z * len(KROWS)), BG)
    for i, r in enumerate(KROWS):
        im.paste(J[f'q{i}'], (0, i * h * z))
        words(im, (14, i * h * z + 8), r[0])
    im.save(f'{OUT}/kin_poses.png', optimize=True)

if 'kin' in sys.argv[2:]:
    kin_look()
    kin_poses()
    sys.exit()
if 'poses' in sys.argv[2:] or len(sys.argv) == 2:
    poses()
if 'look' in sys.argv[2:] or len(sys.argv) == 2:
    look()
