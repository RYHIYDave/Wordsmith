# poses.png of the Warped Wordsmith painted anew: python3 tools/wsboss_anew_poses.py <dir of `--only=wsbossanew --what=poses`> <dir of `--only=wsintro --wsrun=look`> <out.png>
import sys
from PIL import Image, ImageDraw, ImageFont
d, fr, out = sys.argv[1:4]
P = [('charge_0', 'THE CHARGE: sunk back, the lane cut'), ('charge_2', 'full out, the back one wave'), ('gore_1', 'THE GORE: the whole beast thrown up behind its tusks'), ('stomp_1', 'THE STOMP: down'), ('stomp_2', 'the flags heave out from it'),
     ('power_1', 'POWER: his hammer over the cut'), ('power_2', 'down'), ('flame_2', 'FLAME'), ('frost_2', 'FROST'), ('lightning_2', 'LIGHTNING'), ('poison_2', 'POISON'), ('winded_0', 'WINDED'),
     ('fall_1', 'THE BOAR FALLS: he drives the tongs in the floor'), ('fall_3', 'the iron hand on its head'), ('fall_4', 'he turns on you'), ('fall_5', 'the blow'),
     ('meld_1', 'THE MELD: heaved up'), ('meld_2', 'driven down'), ('meld_4', 'and the floor splits: ERUPTION'), ('spent_0', 'SPENT'), ('death_0', 'HIS DEATH: his words burn through him'), ('death_1', 'his shade gone'), ('death_3', 'the last blow'), ('death_4', 'what is left'),
     ('wi_00.80', 'THE ENTRANCE: him at his work'), ('wi_04.23', 'he beats your word'), ('wi_08.44', 'the boar rears'), ('wi_09.14', 'and comes down')]
W, H = 640, 440
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 19)
o = Image.new('RGB', ((W + 10) * 4, (H + 40) * 7), (24, 22, 34)); t = ImageDraw.Draw(o)
for n, (name, word) in enumerate(P):
    x, y = (n % 4) * (W + 10), (n // 4) * (H + 40)
    t.text((x + 8, y + 8), word, font=f, fill=(240, 232, 214))
    wi = name[:3] == 'wi_'; im = Image.open(f'{fr if wi else d}/{name}.png').convert('RGB')
    o.paste(im.crop((330, 30, 970, 470)) if not wi else im.resize((953, 440)).crop((156, 0, 796, 440)), (x, y + 34))
o.save(out, optimize=True); print(o.size)
