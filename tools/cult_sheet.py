# THE CULT ANEW, its two sheets of stills: python3 tools/cult_sheet.py <scratch folder> (pack_*.png of check_cult_anew.gd --part=pack in it)
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
S = sys.argv[1]
OUT = 'docs/audit/2026-12-23/prison'
BG = (0x2a, 0x26, 0x36)
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
CW, CH, AX, AY = 68, 92, 34, 74
R = 'godot/assets/monsters/'

def today(k, side, z, lst='idle', f=0):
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
    im.quantize(255, dither=0).save(f'{OUT}/cult_look.png', optimize=True)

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
    im.quantize(255, dither=0).save(f'{OUT}/cult_poses.png', optimize=True)

if 'poses' in sys.argv[2:] or len(sys.argv) == 2:
    poses()
if 'look' in sys.argv[2:] or len(sys.argv) == 2:
    look()
