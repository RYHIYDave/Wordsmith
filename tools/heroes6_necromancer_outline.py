# HER OUTLINE BESIDE THE OTHERS', filled with one flat colour, at one time and at three.   python3 tools/heroes6_necromancer_outline.py <scratch: act/, her6/ (brawler, tinkerer)> <out dir>
import json, sys
from PIL import Image
S, OUT = sys.argv[1:3]; H = 'godot/assets/heroes/'
def first(js, folder):
    j = json.load(open(js)); k = next((k for k in j['keys'] if k['place'] == 'dungeon'), j['keys'][0]); at = k['at']
    if at: f = j['frames'][next(at[i + 3] for i in range(0, len(at), 4) if at[i:i + 3] == [0, 0, 0])]; sh = j['sheets'][f[0]]
    else: pk = j['packs'][0]; f = [0] + pk['frames'][0]; sh = pk['sheet']
    p = j['parts'][f[5]]; return Image.open(folder + sh).convert('RGBA').crop((f[1], f[2], f[1] + f[3], f[2] + f[4])), round(p['ax'] * p['density']), round(p['ay'] * p['density'])
A = json.load(open(f'{S}/act/actors.json')); act = lambda n: (Image.open(f'{S}/act/{n}.png').convert('RGBA'), A[n]['ax'], A[n]['ay'])
R = [first(H + 'warrior-anew.json', H), first('godot/assets/heroes_anew/mage.json', 'godot/assets/heroes_anew/'), first(H + 'ranger_anew.json', H), first(f'{S}/her6/tinkerer.json', f'{S}/her6/'), first(f'{S}/her6/brawler.json', f'{S}/her6/'), act('stand'), first(H + 'demon-anew.json', H)]
R2 = [act(n) for n in ('standl', 'behind', 'tap1_8_side', 'tap2_9_side', 'tap3_9_side', 'roll_4_side')]
c = Image.new('RGB', (980, 330), (226, 222, 214))
for row, (rs, step, x0, y0) in enumerate(((R, 120, 60, 130), (R2, 142, 70, 290))):
    for i, (im, ax, ay) in enumerate(rs): m = im.split()[3].point(lambda v: 255 if v > 200 else 0); c.paste((38, 32, 60), (x0 + i * step - ax, y0 - ay), m)
o = Image.new('RGB', (980 * 3, 330 * 3 + 340), (226, 222, 214)); o.paste(c.resize((2940, 990), 0), (0, 0)); o.paste(c, (840, 1000)); o.save(f'{OUT}/outline.png', optimize=True)
