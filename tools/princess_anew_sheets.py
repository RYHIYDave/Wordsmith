# The stills of the Princess painted anew:  python3 tools/princess_anew_sheets.py look|outline|poses <dir of tools/princess_anew_sheet.ts's pictures> <dir of the game's pictures> <out.png>
# (`look`: today_game.png and new_game.png there; `poses`: the pictures of --only=princessanew --what=poses, and the entrance's, intro_*.png)
import json, sys
from PIL import Image, ImageDraw, ImageFont
what, d, g, out = sys.argv[1:5]
BG = (30, 28, 42)
font = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
def flat(im):
    b = Image.new('RGBA', im.size, BG + (255,)); b.alpha_composite(im.convert('RGBA')); return b.convert('RGB')
if what == 'outline':
    o = Image.open(f'{d}/outline.png').convert('RGB')
    j = json.load(open('godot/assets/heroes/warrior.json'))
    f = j['frames'][0]; p = j['parts'][f[5]]
    h = Image.open('godot/assets/heroes/' + j['sheets'][f[0]]).convert('RGBA').crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
    m = Image.new('RGB', h.size, (96, 104, 128))
    y = 0
    for rh in (165, 160, 185, 290):
        for n in range(8):
            o.paste(m, (n * 250 + 34 - int(p['ax'] * 2), y + rh - 28 - (100 if rh == 290 else 0) - int(p['ay'] * 2)), h.split()[3].point(lambda a: 255 if a > 120 else 0))
        y += rh
    o.save(out)
elif what == 'look':
    W, H, K = 190, 160, 4
    rows = [flat(Image.open(f'{d}/{n}.png')) for n in ('today', 'new')]
    big = (150 * 12, 135 * 12)
    wide = 4 * W * K + big[0] + 30
    each = max(big[1], 2 * H * K + 60) + 80
    games = [Image.open(f'{g}/{n}_game.png').convert('RGB') for n in ('today', 'new')]
    o = Image.new('RGB', (wide, 2 * each + 585 + 90), BG)
    t = ImageDraw.Draw(o)
    for r, (im, word) in enumerate(zip(rows, ('TODAY', 'NEW'))):
        y0 = r * each
        t.text((20, y0 + 14), word, font=font(34), fill=(240, 232, 214))
        for i in range(8):
            o.paste(im.crop((i * W, 0, i * W + W, H)).resize((W * K, H * K), 0), ((i % 4) * W * K, y0 + 70 + (i // 4) * (H * K + 40)))
        o.paste(im.crop((2 * W + 20, 20, 2 * W + 170, 155)).resize(big, 0), (4 * W * K + 30, y0 + 60))
    for i, (gm, word) in enumerate(zip(games, ('TODAY, on the phone', 'NEW, on the phone'))):
        x = i * (wide // 2) + (wide // 2 - gm.width) // 2
        t.text((x, 2 * each + 14), word, font=font(30), fill=(240, 232, 214))
        o.paste(gm, (x, 2 * each + 66))
    o.save(out)
else:
    P = [('lash_1', 'THE LASH: her whole body wound back'), ('lash_2', 'half way'), ('lash_3', 'the quarter turn'), ('snare_1', 'THE SNARE: dashed down'),
         ('snare_3', 'the thicket bursts up'), ('eleven_0', 'THE ELEVEN: her arms two wings'), ('eleven_3', 'they come'), ('vow_0', 'THE VOW: a finger on her lips'),
         ('vow_2', 'thrown open'), ('vow_3', 'the ring goes with her'), ('ride_1', 'HER STEED forms out of the grass'), ('leap_0', 'THE LEAP: gathered'),
         ('leap_2', 'over you'), ('leap_3', 'down'), ('die_35', 'HER DEATH'), ('die_150', 'the nettles go grey and drop'),
         ('die_200', 'a young woman in a torn gown'), ('intro_0', 'THE ENTRANCE: she knits'), ('intro_1', 'it fits'), ('intro_2', 'a finger on her lips'), ('intro_3', 'and they are gone')]
    W, H = 760, 470
    o = Image.new('RGB', (W * 4 + 30, (H + 44) * 6), (24, 22, 34))
    t = ImageDraw.Draw(o)
    for n, (name, word) in enumerate(P):
        x, y = (n % 4) * (W + 10), (n // 4) * (H + 44)
        t.text((x + 8, y + 9), word, font=font(20), fill=(240, 232, 214))
        im = Image.open(f'{g}/{name}.png').convert('RGB')
        o.paste(im.resize((W, int(W * im.height / im.width)), Image.LANCZOS) if name.startswith('intro') else im.crop((253, 55, 253 + W, 55 + H)), (x, y + 38))
    o.save(out)
print(Image.open(out).size)
