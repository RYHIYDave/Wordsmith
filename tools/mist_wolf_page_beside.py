# THE MIST WOLF'S DRAWN PAGE BESIDE THE RUNNING GAME (docs/audit/2026-12-23/wolf-fight/): its moments cut out of the page, the same before and now (check_wolf_anew.gd
# `--what=page`), side by side, and in numbers:  python3 tools/mist_wolf_page_beside.py <dir of before> <dir of now> <out dir>
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont
B, N, OUT = sys.argv[1:4]; os.makedirs(OUT, exist_ok=True)
P1, P2 = (Image.open(f'docs/audit/2026-12-23/wolf-fight/{n}.png').convert('RGB') for n in ('fight_drawn', 'fight_drawn_2'))
FN = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
# (name, the page and the place on it, the game's picture, what it is)
M = [('1_it_walks', P1, (8, 96, 798, 492), 'walk', 'It walks'), ('2_the_snap', P1, (605, 566, 1195, 962), 'snap', 'The snap'), ('3_ring_of_eyes', P1, (805, 1036, 1595, 1432), 'ring', 'The ring of eyes'), ('4_the_howl', P1, (8, 1506, 798, 1902), 'howl', 'The howl'),
     ('5_the_wave', P1, (805, 1506, 1595, 1902), 'wave', 'The great wave'), ('6_by_the_leg', P2, (8, 96, 798, 492), 'leg', 'By the leg'), ('7_chest_high', P2, (8, 603, 798, 999), 'deep', 'The fog chest-high'), ('8_its_end', P2, (605, 1110, 1195, 1506), 'end1', 'Its end')]
def num(im):
    l = np.asarray(im.convert('RGB')).astype(float) @ [.299, .587, .114]; s = np.asarray(Image.fromarray(l.astype(np.uint8)).resize((im.width // 4, im.height // 4), Image.Resampling.BOX)).astype(float)
    return f'middle {l.mean():.0f}, brightest tenth over {np.percentile(s, 90):.0f}, darker than 40: {100 * (s < 40).mean():.0f}%'
W, H = 1266, 585; sheet = Image.new('RGB', (3 * W + 40, len(M) * (H + 50)), (24, 22, 34)); d = ImageDraw.Draw(sheet); small = Image.new('L', (3 * (W // 4) + 20, len(M) * (H // 4 + 8)), 20)
for i, (n, page, box, g, what) in enumerate(M):
    a = page.crop(box); k = min(W / a.width, H / a.height); a = a.resize((round(a.width * k), round(a.height * k)), 0); t = [Image.new('RGB', (W, H), (24, 22, 34)), None, None]; t[0].paste(a, ((W - a.width) // 2, 0))
    for j, q in ((1, B), (2, N)): f = f'{q}/{g}.png'; t[j] = Image.open(f).convert('RGB') if os.path.exists(f) else Image.new('RGB', (W, H), (60, 0, 0))
    y = i * (H + 50)
    for j, (x, c) in enumerate(zip(t, ('THE PAGE', 'THE GAME BEFORE', 'THE GAME NOW'))):
        sheet.paste(x, (j * (W + 20), y + 40)); d.text((j * (W + 20) + 4, y + 8), f'{what}: {c}' if not j else c, font=FN(22), fill=(240, 236, 248)); d.text((j * (W + 20) + 420, y + 13), num(a if not j else x), font=FN(15), fill=(170, 166, 190))
        small.paste(x.convert('L').resize((W // 4, H // 4), Image.Resampling.BOX), (j * (W // 4 + 10), i * (H // 4 + 8)))
    sheet.crop((0, y, sheet.width, y + H + 44)).save(f'{OUT}/{n}.jpg', quality=90); os.makedirs(f'{OUT}/now', exist_ok=True); t[2].save(f'{OUT}/now/{n}.png', optimize=True)
    print(f'{n:16s} page: {num(a)} | before: {num(t[1])} | now: {num(t[2])}')
k = 4090 / sheet.height; sheet.resize((round(sheet.width * k), 4090), Image.Resampling.LANCZOS).save(f'{OUT}/all_eight.jpg', quality=88); small.save(f'{OUT}/small_grey.png', optimize=True)
# ITS SIGNS, each at half its warning; and what else its page shows
def table(L, name):
    o = Image.new('RGB', (2 * W + 20, (len(L) + 1) // 2 * (H + 50)), (24, 22, 34)); e = ImageDraw.Draw(o)
    for i, (g, what) in enumerate(L): x, y = (i % 2) * (W + 20), i // 2 * (H + 50); e.text((x + 4, y + 8), what, font=FN(22), fill=(240, 236, 248)); o.paste(Image.open(f'{N}/{g}.png').convert('RGB'), (x, y + 40))
    o.save(f'{OUT}/{name}.jpg', quality=90)
table([('sign_snap', 'THE SNAP, half its warning: two eyes, and the bare lane its jaws will reach'), ('sign_leap', 'THE LEAP out of the wall, half its warning: where it comes down'), ('sign_wave', 'THE WAVE, half its warning: it is coming; behind stone and trunk the fog has drawn back'), ('sign_leg', 'BY THE LEG, half its warning: as the snap')], 'signs')
table([('lane', 'One stroke: a lane, down to the green ground'), ('tumble', 'On the nose: only a wolf'), ('found', 'Found: it falls out of its own wall'), ('lee', 'Behind the stone the wave runs past him'), ('trench', 'It has to cross the lane: all of it is seen'), ('wake', 'No wolf: something under the fog, and two eyes')], 'more_of_the_page')
table([('end1', '1.7 s: the moon, the valley'), ('end3', '3.6 s: thin as breath, it looks at him'), ('end4', '4.8 s: with the last shred it is gone'), ('end6', '9 s: quiet')], 'its_end')
table([('arrive0', 'Its arrival: a wake'), ('arrive2', 'Up out of the fog'), ('arrive4', 'Before him'), ('arrive6', 'The fight begins')], 'its_arrival')
