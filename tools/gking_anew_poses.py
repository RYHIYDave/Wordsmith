# poses.png of the King painted anew: python3 tools/gking_anew_poses.py <dir of `--only=gkinganew --what=poses`> <dir of the entrance's frames, e_<n>.png> <out.png>
import sys
from PIL import Image, ImageDraw, ImageFont
d, fr, out = sys.argv[1:4]
P = [('charge_0', 'THE CHARGE: sunk back, the lane cut'), ('charge_2', 'the Hush rides him at you'), ('charge_4', 'the furrow bursts'), ('decree_0', 'THE DECREE: heaved up'), ('decree_1', 'driven into the stones'),
     ('weight_1', "THE CROWN'S WEIGHT: it hurls it up"), ('weight_3', 'the shadow burns in'), ('weight_5', 'hauled down'), ('curtains_0', 'THE CURTAINS: wound round'), ('curtains_3', 'the faces come'),
     ('climb_1', 'IT CLIMBS OFF HIM'), ('grab_1', 'THE HUSH: it reaches'), ('shield_1', 'it wraps itself round him'), ('fog_2', 'its fog lies'), ('die_235', 'HIS DEATH: a tower comes down'), ('die_350', 'on his side, the Hush gone'),
     ('e_1', 'THE ENTRANCE: a thing in his bed, his crown on it'), ('e_2', 'he tears it off him'), ('e_3', 'a king for one breath'), ('e_4', 'it is on his back')]
W, H = 640, 440
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 19)
o = Image.new('RGB', ((W + 10) * 4, (H + 40) * 5), (24, 22, 34)); t = ImageDraw.Draw(o)
for n, (name, word) in enumerate(P):
    x, y = (n % 4) * (W + 10), (n // 4) * (H + 40)
    t.text((x + 8, y + 8), word, font=f, fill=(240, 232, 214))
    im = Image.open(f'{fr if name[:2] == "e_" else d}/{name}.png').convert('RGB')
    o.paste(im.crop((300, 40, 940, 480)) if name[:2] != 'e_' else im.resize((953, 440)).crop((156, 0, 796, 440)), (x, y + 34))
o.save(out, optimize=True); print(o.size)
