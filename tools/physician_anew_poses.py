# poses.png of the Physician painted anew: python3 tools/physician_anew_poses.py <dir of `--only=physiciananew --what=poses`> <dir of the fight's `--frames`> <out.png>
import sys
from PIL import Image, ImageDraw, ImageFont
d, fr, out = sys.argv[1:4]
P = [('rap_1', 'THE RAP: hauled back on one leg'), ('rap_2', 'his whole length behind the cane'), ('draw_0', 'THE DRAW: folded small'), ('draw_2', 'one line from heel to quill'),
     ('rounds_0', 'HIS ROUNDS: hoisted'), ('rounds_2', 'the Hush rolls out'), ('diagnose_1', 'THE DIAGNOSIS: his eye in the lens'), ('operate_1', 'HE OPERATES: his shadow over you'),
     ('operate_2', 'the strike'), ('die_60', 'HIS DEATH: the hat goes'), ('die_150', 'joint by joint; the words stand up'), ('die_220', 'and go'),
     (60, 'THE ENTRANCE: he counts'), (168, 'his whole length on the chain'), (215, 'the lamp over you'), (262, 'the next bed')]
W, H = 700, 440
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
o = Image.new('RGB', (W * 4 + 30, (H + 44) * 4), (24, 22, 34)); t = ImageDraw.Draw(o)
for n, (name, word) in enumerate(P):
    x, y = (n % 4) * (W + 10), (n // 4) * (H + 44)
    t.text((x + 8, y + 7), word, font=f, fill=(240, 232, 214))
    if isinstance(name, int): im = Image.open(f'{fr}/f_{name:05d}.jpg').convert('RGB').resize((953, 440)).crop((60, 0, 760, 440))
    else: im = Image.open(f'{d}/{name}.png').convert('RGB').crop((233, 40, 933, 480))
    o.paste(im, (x, y + 34))
o.save(out, optimize=True)
