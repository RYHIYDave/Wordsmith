# THE PALACE'S SMALL ONES ANEW, their sheets of stills: python3 tools/palace_sheet.py <scratch folder> <outline|look|crowd>
# (the game's own stills of check_palace_small.gd --part=stand and --part=crowd in <scratch>/shots)
import json, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
S, WHAT = sys.argv[1], sys.argv[2]
OUT = 'docs/audit/2026-12-23/small'
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
# (who; today's figure; its name; the floor's own ground)
ALL = [('swan', 'swan', 'WILD SWAN', '46583c'), ('swant', 'swan', 'WILD SWAN, A TORN WING', '46583c'), ('groom', 'groom', 'HUSHED GROOM', '46583c'), ('gardener', 'gardener', 'HUSHED GARDENER', '46583c'),
       ('guest', 'order', 'THE SILENT ORDER (17)', '4c4a5c'), ('armed', 'order_1', 'THE ARMED LAST (19)', '3a4458'), ('mask', 'order_2', 'THE LAST MASKS (20)', '7c7c78'), ('lady', 'lady', 'LADY-IN-WAITING (18)', '6c6480'),
       ('princess', 'rshadow', 'ROYAL SHADOW: THE PRINCESS', '7c7c78'), ('prince', 'rshadow_1', 'THE PRINCE', '7c7c78'), ('queen', 'rshadow_2', 'THE QUEEN', '7c7c78'), ('king', 'rshadow_3', 'THE KING', '7c7c78')]
CROP = (-52, -96, 104, 112)
R = 'godot/assets/monsters/'

def look(name, args):
    return subprocess.Popen(['node', '--import', 'tsx', 'tools/palace_look.ts', f'{S}/{name}.png'] + args, stdout=subprocess.DEVNULL)

def wait(jobs):
    for i in range(0, len(jobs), 4):
        ps = [look(*j) for j in jobs[i:i + 4]]
        [p.wait() for p in ps]

def today(k, side, z, bg):
    d = json.load(open(R + k + '.json'))
    a = d['at']
    fr = d['frames'][next(a[j + 3] for j in range(0, len(a), 4) if a[j:j + 3] == [side, 0, 0])]
    p = d['parts'][fr[5]]
    im = Image.open(R + d['sheets'][fr[0]]).convert('RGBA').crop((fr[1], fr[2], fr[1] + fr[3], fr[2] + fr[4])).resize((fr[3] * z, fr[4] * z), 0)
    c = Image.new('RGB', (CROP[2] * z, CROP[3] * z), '#' + bg)
    c.paste(im, (int((-CROP[0] - p['ax'] * 2) * z), int((-CROP[1] - p['ay'] * 2) * z)), im)
    return c

def words(im, at, t, f=F):
    ImageDraw.Draw(im).text(at, t, font=f, fill=(255, 240, 214), stroke_width=2, stroke_fill=(20, 16, 28))

def knight():
    d = json.load(open('godot/assets/heroes/warrior-axe.json'))
    q = d['frames'][0]
    im = Image.open('godot/assets/heroes/' + d['sheets'][q[0]]).convert('RGBA').crop((q[1], q[2], q[1] + q[3], q[2] + q[4]))
    return im

if WHAT == 'outline':
    M = {'swan': ['doze/0', 'idle/0', 'run/0', 'attack/15', 'die/10'], 'swant': ['doze/0', 'walk/4', 'run/6', 'attack/10', 'fly/6'], 'groom': ['idle/0', 'walk/2', 'attack/14', 'attack/25', 'die/8'],
         'gardener': ['idle/0', 'walk/2', 'attack/20', 'reel/2', 'die/8'], 'lady': ['idle/0', 'glideBack/0', 'attack/16', 'attack/27', 'die/8'], 'king': ['idle/0', 'walk/4', 'attack/60', 'weight/60', 'die/6'],
         'princess': ['idle/0', 'walk/4', 'snare/14', 'attack/16', 'die/6'], 'queen': ['idle/0', 'walk/4', 'attack/14', 'blinkIn/12', 'die/6'], 'prince': ['idle/0', 'walk/4', 'attack/16', 'masks/16', 'die/6']}
    J = []
    for w, *_ in ALL:
        ps = M.get(w, ['idle/0', 'walk/3', 'knife/16', 'attack/28', 'die/18'])
        J.append((f'o_{w}', [f'{w}:' + ','.join(ps), '--flat=1', '--z=1', '--bg=a8a2ac', '--sides=0,3', '--crop=-64,-106,130,136']))
        J.append((f'h_{w}', [f'{w}:' + ','.join(ps[:2]), '--flat=1', '--z=1', '--bg=ff00ff', '--sides=0,1,2,3', '--crop=-64,-106,130,136']))
    wait(J)
    im = Image.new('RGB', (1890, len(ALL) * 136), '#a8a2ac')
    K = knight()
    for i, (w, _, name, _g) in enumerate(ALL):
        kf = Image.new('RGBA', K.size, (20, 20, 20, 255))
        m = K.split()[3].point(lambda v: 255 if v == 255 else 0)
        im.paste(kf, (10, i * 136 + 106 - 66), m)
        im.paste(Image.open(f'{S}/o_{w}.png'), (80, i * 136))
        h = Image.open(f'{S}/h_{w}.png').convert('RGB')
        for n, (x, y) in enumerate([(0, 0), (34, -8), (70, 2), (104, -6), (16, 14), (52, 18), (88, 14), (124, 10)]):
            c = h.crop((n * 130, 0, n * 130 + 130, 136))
            im.paste(Image.new('RGB', c.size, (20, 20, 20)), (1390 + x, i * 136 + y - 8), Image.eval(c.split()[1], lambda v: 255 if v > 10 else 0))
        ImageDraw.Draw(im).text((1650, i * 136 + 60), name.replace('THE HUSHED: ', ''), font=ImageFont.truetype(F.path, 13), fill=(60, 40, 70))
    im = im.resize((im.width, im.height))
    im.save(f'{OUT}/c_outline.png', optimize=True)

if WHAT == 'look':
    c = '--crop=' + ','.join(map(str, CROP))
    wait([x for w, _, _, g in ALL for x in ((f'l4_{w}', [f'{w}:idle/0', '--z=4', c, f'--bg={g}']), (f'l12_{w}', [f'{w}:idle/0', '--z=12', '--sides=0', f'--bg={g}', '--crop=-32,-68,64,74']))])
    w4, h4 = CROP[2] * 4, CROP[3] * 4
    im = Image.new('RGB', (w4 * 4 + 770 + 1266, (h4 * 2 + 10) * len(ALL)), (20, 17, 28))
    for i, (w, old, name, g) in enumerate(ALL):
        y = i * (h4 * 2 + 10)
        for s in range(4):
            im.paste(today(old, s, 4, g), (s * w4, y))
        im.paste(Image.open(f'{S}/l4_{w}.png').convert('RGB'), (0, y + h4))
        im.paste(Image.open(f'{S}/l12_{w}.png').convert('RGB'), (w4 * 4, y))
        words(im, (10, y + 8), f'{name}: TODAY'); words(im, (10, y + h4 + 8), 'NEW'); words(im, (w4 * 4 + 10, y + 8), 'NEW, twelve times')
    ys = 0
    for k in ['swan', 'groom', 'gardener', 'order', 'lady', 'order_1', 'order_2', 'rshadow']:
        for t in ['today', 'new']:
            p = Image.open(f'{S}/shots/stand_{k}_{t}.png').convert('RGB')
            im.paste(p, (w4 * 4 + 770, ys)); words(im, (w4 * 4 + 780, ys + 556), f'AS THE PHONE SHOWS IT: {k.upper()}, {t.upper()}'); ys += 590
    im.save(f'{OUT}/c_look.png', optimize=True)

if WHAT == 'crowd':
    im = Image.new('RGB', (1266 * 2, 590 * 4), (20, 17, 28))
    for i, k in enumerate(['swan', 'groom', 'gardener', 'order', 'lady', 'order_1', 'order_2', 'rshadow']):
        im.paste(Image.open(f'{S}/shots/crowd_{k}_new.png').convert('RGB'), ((i % 2) * 1266, (i // 2) * 590))
    im.save(f'{OUT}/c_crowd.png', optimize=True)
