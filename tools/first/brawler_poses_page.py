# THE POSES, pages for looking at: a row for each move (tools/first/brawler_poses.ts), its name, its force card's last line.   python3 tools/first/brawler_poses_page.py <scratch> <out folder>
import subprocess, sys, os, re
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFont
tmp, out = sys.argv[1:3]
cards = {l.split(':')[0]: l for l in open(f'{tmp}/cards.txt').read().split('\n') if re.match(r'^\w+: ', l)}
PAGES = [
 ('1_tap', [('TAP 1: THE SPEAR (left straight)', 'punch1', '6,11,12!,19'), ('TAP 2: THE RISING ELBOW (right)', 'punch2', '4,12,13,14!,16'), ('TAP 3: THE FALLING ELBOW (left)', 'punch3', '5,13,14,15!,19'), ('TAP 4: THE SPINNING ELBOW (right)', 'elbow', '5,11,18,19,20!')]),
 ('2_hold', [('HOLD 1: THE LOW KICK (left shin)', 'kick1', '5,13,15,16!,19'), ('HOLD 2: THE ROUNDHOUSE (right shin)', 'kick2', '6,15,16,17!,20'), ('HOLD 3: THE TAIL (left heel, band round him)', 'kick3', '8,14,15,16!,18,20'), ('KICK FLURRY: one leg, never down', 'kicks', '0,2,8,14!'), ('ITS END: the axe kick, one foot on the floor, stops in them', 'axe', '3,8,9!,22')]),
 ('3_flurry_talents', [('FIST FLURRY: four fists, then it stops', 'flurry', '0!,2,4,8'), ('ITS END: the uppercut', 'flurryEnd', '3,8,11,13!,15'), ('UPPERCUT (talent)', 'uppercut', '10,14,15!,17'), ('SIDE KICK (Leaping Kick now)', 'sidekick', '7,11,15,16!,28'), ('KNEE (Jumping Knee now)', 'knee', '13,18,20,21!')]),
 ('4_the_rest', [('ROLL', 'roll', '0,2,4,6,8,10'), ('STRUCK from before', 'struckF', '2!,5'), ('STRUCK from behind', 'struckB', '2!,5'), ('THE FALL', 'fall', '3,9,14,17,20!')]),
]
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20); g = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17)
os.makedirs(out, exist_ok=True)
def one(r):
    subprocess.run(['npx', 'tsx', 'tools/first/brawler_poses.ts', f'{tmp}/row_{r[1]}.png', '3', '-90', f'{r[1]}:{r[2]}:45'], check=True, stdout=subprocess.DEVNULL)
with ThreadPoolExecutor(3) as ex: list(ex.map(one, [r for _, rows in PAGES for r in rows]))
for name, rows in PAGES:
    ims = []
    for title, id, fr in rows:
        ims.append((title, cards.get(id, ''), Image.open(f'{tmp}/row_{id}.png').convert('RGBA').convert('RGB')))
    W = max(i.width for _, _, i in ims); H = sum(i.height + 30 for _, _, i in ims)
    pg = Image.new('RGB', (W, H), (92, 88, 104)); d = ImageDraw.Draw(pg); y = 0
    for t, c, i in ims:
        d.rectangle([0, y, W, y + 28], fill=(40, 36, 52)); d.text((8, y + 2), t, font=f, fill=(255, 240, 210)); d.text((max(d.textlength(t, font=f) + 30, min(W - 10 - d.textlength(c, font=g), 620)), y + 4), c, font=g, fill=(150, 230, 235))
        pg.paste(i, (0, y + 29)); y += i.height + 30
    if W > 2000: pg = pg.resize((2000, H * 2000 // W), Image.LANCZOS)
    pg.save(f'{out}/{name}.jpg', quality=90); print(name, pg.size, os.path.getsize(f'{out}/{name}.jpg'))
