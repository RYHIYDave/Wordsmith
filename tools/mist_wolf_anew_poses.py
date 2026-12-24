# poses.png of the Mist Wolf painted anew: python3 tools/mist_wolf_anew_poses.py <dir with p_bite, p_claw ... (`--only=wolfanew --what=poses --pose=...`) and arr (`--only=arrivals --side=wolf`)> <out.png>
import sys
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1:3]
P = [('p_bite/bite_1', 'THE BITE: down on haunches that have just come together'), ('p_bite/bite_3', 'SHUT, with the weight of the neck'), ('p_claw/claw_1', 'THE CLAWS: hauled up'), ('p_claw/claw_4', 'the first rake'),
     ('p_claw/claw_10', 'both paws, all of it'), ('p_lunge/lunge_1', 'THE LUNGE: it begins to come apart'), ('p_lunge/lunge_2', 'through you'), ('p_cloud/cloud_1', 'THE CLOUD: the fog drawn in to it'),
     ('p_cloud/cloud_3', 'only eyes and claws'), ('p_howl/howl_2', 'THE HOWL: its breath runs into the trees'), ('p_die/die_70', 'ITS DEATH: its legs give'), ('p_die/die_220', 'the mist it was; its eyes last'),
     ('arr/wolf_090', 'ITS ARRIVAL: a wake, two ears, an eye'), ('arr/wolf_140', 'nothing'), ('arr/wolf_185', 'up out of the mist'), ('arr/wolf_229', 'and down before you')]
W, H = 700, 440
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 19)
o = Image.new('RGB', (W * 4 + 30, (H + 44) * 4), (24, 22, 34)); t = ImageDraw.Draw(o)
for n, (name, word) in enumerate(P):
    x, y = (n % 4) * (W + 10), (n // 4) * (H + 44)
    t.text((x + 8, y + 8), word, font=f, fill=(240, 232, 214))
    im = Image.open(f'{d}/{name}.png').convert('RGB')
    if name.startswith('arr'): im = im.resize((952, 440)).crop((126, 0, 826, 440))
    else: im = im.crop((283, 24, 983, 464))
    o.paste(im, (x, y + 34))
o.save(out, optimize=True)
