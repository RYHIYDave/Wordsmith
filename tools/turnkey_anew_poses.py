# poses.png of the Turnkey painted anew: python3 tools/turnkey_anew_poses.py <dir with cosh_*, irons_*, fall_*.png of check_turnkey_anew.gd --what=poses> <out dir>
import sys
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1:3]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
ROWS = [('THE COSH: hauled back behind him, trembling; the stamp; landed at 0.8 s, as today; the keys come over him after', (470, 130, 870, 430), ['cosh_b_070', 'cosh_b_080', 'cosh_b_090', 'cosh_c_080']),
    ('THE IRONS: his line of throw a chain run out slack, pulled taut and burning; he turns once round under them', (440, 100, 840, 400), ['irons_a_045', 'irons_a_060', 'irons_a_090', 'irons_b_080']),
    ('THE IRONS: flung with all of him behind them (1.05 s, as today); in the air; on the hero', (440, 100, 840, 400), ['irons_a_103', 'irons_a_110', 'irons_a_120', 'irons_a_160']),
    ('HE FALLS: the wire snaps; the bones go first; the cloak stands a moment alone', (380, 110, 780, 410), ['fall_010', 'fall_060', 'fall_080', 'fall_100']),
    ('... and pours down; the vault’s key stays spinning, and is the one the hero takes', (380, 110, 780, 410), ['fall_145', 'fall_170', 'fall_210', 'fall_360'])]
W, H = 800, 600
o = Image.new('RGB', (W * 4, (H + 40) * len(ROWS)), (30, 28, 42)); t = ImageDraw.Draw(o)
for r, (name, box, fs) in enumerate(ROWS):
    t.text((12, r * (H + 40) + 8), name, font=F, fill=(240, 232, 214))
    for i, f in enumerate(fs): o.paste(Image.open(f'{d}/{f}.png').convert('RGB').crop(box).resize((W, H), 0), (i * W, r * (H + 40) + 40))
o.save(f'{out}/poses.png', optimize=True)
