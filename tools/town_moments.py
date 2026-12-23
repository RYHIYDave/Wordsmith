# THE OASIS TOWN'S FOUR IN MOTION: the best moments of tools/town_film.gd's five parts on one sheet, dot for dot (the small ones doubled).
#   python3 tools/town_moments.py <folder of f_<part>.avi and .log> <out.png>
import re, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
D, O = sys.argv[1:3]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
ROWS = [('FIRE IMPS', 'imps', 2, [(135, 'thrown off a back: the double jump'), (177, 'running alight, the strip it leaves'), (268, 'struck: it bursts'), (331, 'put out: a cold stone, rolling')]),
        ('EMBER LIZARDS', 'lizards', 2, [(59, 'the warning: the fuse nearly at its jaws'), (144, 'the bite and its fire, dodged'), (214, 'the whip of the tail'), (277, 'dead: its light going out')]),
        ('CURSED GUARDS', 'guards', 2, [(89, 'stamp, stamp, thrust'), (216, 'broken: nobody was in it'), (258, 'what was in him goes up; the helmet last'), (332, 'one pulls himself together')]),
        ('THE CAMEL RAIDER', 'camel', 1, [(106, 'the hook held high'), (180, 'up and to the left: over the other flank'), (303, 'the kick: it does not look'), (368, 'struck out of the saddle')]),
        ('THE CAMEL RAIDER', 'camel', 1, [(448, 'on foot'), (538, 'the beast alone, kicking'), (578, 'down, front knees first'), (624, 'and laid along the stones')]),
        ('THIRTY TOGETHER', 'pack', 1, [(84, 'the drill, the thrown embers'), (108, 'three run alight at once'), (180, 'the raider comes through'), (290, 'the last stalls go up')])]
CW, CH = 840, 500
out = Image.new('RGB', (CW * 4 + 18, (CH + 34) * len(ROWS)), (24, 16, 38))
q = ImageDraw.Draw(out)
for r, (name, part, z, L) in enumerate(ROWS):
    a = int(re.search(rb'PART %s AT FRAME (\d+)' % part.encode(), open(f'{D}/f_{part}.log', 'rb').read()).group(1)) + 3
    for c, (f, say) in enumerate(L):
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{D}/f_{part}.avi', '-vf', f'select=eq(n\\,{a + f})', '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
        im = Image.frombytes('RGB', (1266, 584), raw)
        w, h = CW // z, CH // z
        y = 584 - h if z == 1 and part == 'pack' else 150 if z == 2 else 6
        im = im.crop((633 - w // 2, min(y, 584 - h), 633 - w // 2 + w, min(y, 584 - h) + h)).resize((CW, CH), 0)
        out.paste(im, (c * (CW + 6), r * (CH + 34) + 30))
        q.text((c * (CW + 6) + 8, r * (CH + 34) + 6), f'{name}: {say}', font=F, fill=(244, 226, 190))
out.save(O, optimize=True)
