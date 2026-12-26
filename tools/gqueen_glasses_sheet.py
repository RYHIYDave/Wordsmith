# HER BROKEN GLASSES ON ONE SHEET:  python3 tools/gqueen_glasses_sheet.py <stills dir> <out dir>      (stills: `--what=stills --pose=glasses,ringout,m8`, tools/gqueen_stills.sh)
# her hall with every glass broken; the five breaks and the great one's, twice as large; the ring's six as she is found; her last glass
import json, sys
from PIL import Image, ImageDraw, ImageFont
N, OUT = sys.argv[1:3]; F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
g = lambda n: Image.open(f'{N}/{n}.png').convert('RGB').crop((0, 0, 1266, 584))
T, J = Image.open('godot/assets/gqueen_fight/things.png'), json.load(open('godot/assets/gqueen_fight/things.json'))
o = Image.new('RGB', (1286, 584 + 430 + 470 + 110), (236, 235, 240)); d = ImageDraw.Draw(o)
d.text((10, 8), 'HER HALL, EVERY GLASS OF IT BROKEN', (30, 28, 44), F); o.paste(g('glasses'), (10, 32)); y = 624
d.text((10, y), 'THE FIVE BREAKS, AND THE GREAT ONE\'S', (30, 28, 44), F); p = Image.new('RGB', (1266, 430), (40, 42, 90)); ImageDraw.Draw(p).rectangle((0, 300, 1266, 430), fill=(84, 88, 124))
def put(n, x, y, k=2): q = J[n]; im = T.crop((q[0], q[1], q[0] + q[2], q[1] + q[3])); im = im.resize((im.width * k, im.height * k), 0); p.paste(im, (x - q[4] * k, y - q[5] * k), im)
for i in range(5): put(f'heap{i}_p', 110 + i * 196, 316); put(f'gone{i}_p', 110 + i * 196, 316)
put('heap0_g', 1130, 340); put('gone0_g', 1130, 340); o.paste(p, (10, y + 24)); y += 464
d.text((10, y), 'THE RING, AS SHE IS FOUND', (30, 28, 44), F); d.text((660, y), 'HER LAST GLASS', (30, 28, 44), F); o.paste(g('ro2').crop((330, 40, 966, 510)), (10, y + 24)); o.paste(g('m8').crop((380, 160, 693, 395)).resize((626, 470), 0), (660, y + 24))
o.save(f'{OUT}/broken_glasses.jpg', quality=88)
