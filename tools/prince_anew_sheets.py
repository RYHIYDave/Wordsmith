# The stills of the Prince painted anew:  python3 tools/prince_anew_sheets.py look|outline|poses <dir of tools/prince_anew_sheet.ts's pictures> <dir of the game's pictures> <out.png>
# (`look`: <dir>/today_game.png and new_game.png beside them; `poses`: the pictures of --only=princeanew --what=poses, and the entrance's, intro_*.png)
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
    for rh in (180, 175, 210, 190):
        for n in range(8):
            o.paste(m, (n * 250 + 34 - int(p['ax'] * 2), y + rh - 28 - int(p['ay'] * 2)), h.split()[3].point(lambda a: 255 if a > 120 else 0))
        y += rh
    o.save(out)
elif what == 'look':
    W, H, K = 170, 172, 4
    rows = [flat(Image.open(f'{d}/{n}.png')) for n in ('today', 'new')]
    big = (125 * 12, 166 * 12)
    wide = 4 * W * K + big[0] + 30
    each = big[1] + 60
    games = [Image.open(f'{g}/{n}_game.png').convert('RGB') for n in ('today', 'new')]
    o = Image.new('RGB', (wide, 2 * each + 585 + 90), BG)
    t = ImageDraw.Draw(o)
    for r, (im, word) in enumerate(zip(rows, ('TODAY', 'NEW'))):
        y0 = r * each
        t.text((20, y0 + 14), word, font=font(34), fill=(240, 232, 214))
        for i in range(8):
            o.paste(im.crop((i * W, 0, i * W + W, H)).resize((W * K, H * K), 0), ((i % 4) * W * K, y0 + 160 + (i // 4) * (H * K + 60)))
        o.paste(im.crop((2 * W + 18, 3, 2 * W + 143, 169)).resize(big, 0), (4 * W * K + 30, y0 + 60))
    for i, (gm, word) in enumerate(zip(games, ('TODAY, on the phone', 'NEW, on the phone'))):
        x = i * (wide // 2) + (wide // 2 - gm.width) // 2
        t.text((x, 2 * each + 14), word, font=font(30), fill=(240, 232, 214))
        o.paste(gm, (x, 2 * each + 66))
    o.save(out)
else:
    P = [('thrust_0', 'THE THRUST: bent like a bow'), ('thrust_1', 'one line'), ('masks_0', 'MASKS: the fan, held high'), ('masks_1', 'thrown with his whole back'),
         ('dance_0', 'THE DANCE: the bow'), ('dance_1', 'the flourish'), ('dance_3', 'the ring of partners'), ('dance_5', 'it snaps shut'),
         ('waltz_0', 'THE WALTZ: she is in his arm'), ('waltz_1', 'he turns'), ('midnight_0', 'MIDNIGHT: drawn back'), ('midnight_1', 'it strikes'),
         ('midnight_2', 'the light tears off the boards and runs'), ('dart_1', 'THE DART'), ('die_62', 'HIS DEATH: the mask cracks'), ('die_145', 'no face'), ('die_215', 'one more turn, alone'), ('die_290', 'and lies down'),
         ('intro_0', 'THE ENTRANCE: he waltzes alone'), ('intro_1', '“No mask? Then wear mine.”'), ('intro_2', 'through its eyes'), ('intro_3', 'his fight')]
    W, H = 620, 400
    o = Image.new('RGB', (W * 4 + 30, (H + 44) * 6), (24, 22, 34))
    t = ImageDraw.Draw(o)
    for n, (name, word) in enumerate(P):
        x, y = (n % 4) * (W + 10), (n // 4) * (H + 44)
        t.text((x + 8, y + 9), word, font=font(20), fill=(240, 232, 214))
        im = Image.open(f'{g}/{name}.png').convert('RGB')
        o.paste(im.resize((W, int(W * im.height / im.width))) if name.startswith('intro') else im.crop((323, 70, 323 + W, 70 + H)), (x, y + 38))
    o.save(out)
print(Image.open(out).size)
