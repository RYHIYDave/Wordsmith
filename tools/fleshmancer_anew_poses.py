# poses.png of the Fleshmancer painted anew, from the pictures of `--only=fleshanew --what=poses`: python3 tools/fleshmancer_anew_poses.py <dir> <out.png>
import sys
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1:3]
P = [('shards1_0', 'THE SHARDS: hauled back, hung'), ('shards1_1', 'hammered over'), ('rings_0', 'THE RINGS: he hangs, and comes down'), ('rings_1', 'the arms break out'),
     ('rings_2', 'ring by ring'), ('fire_2', 'THE FIRE: it drags him round'), ('fire_3', 'and the floor burns'), ('raise_1', 'RAISE THE DEAD: the pull'),
     ('raise_2', 'they come'), ('blink_0', 'THE TELEPORT: they seize him'), ('rise_0', 'where he will come up'), ('rise_1', 'he comes'),
     ('die_62', 'HIS DEATH: they come for him'), ('die_145', 'he holds on'), ('die_180', 'by the hood'), ('die_290', 'what is left')]
W, H = 700, 440
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
o = Image.new('RGB', (W * 4 + 30, (H + 34) * 4 + 30), (24, 22, 34))
t = ImageDraw.Draw(o)
for n, (name, word) in enumerate(P):
    x, y = (n % 4) * (W + 10), (n // 4) * (H + 44)
    t.text((x + 8, y + 7), word, font=f, fill=(240, 232, 214))
    o.paste(Image.open(f'{d}/{name}.png').convert('RGB').crop((283, 60, 983, 500)), (x, y + 34))
o.save(out)
print(o.size)
