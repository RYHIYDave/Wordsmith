# The Crier painted anew, his three pictures: python3 tools/crier_anew_sheets.py outline|look|poses ...
#   outline <dir of tools/crier_anew_sheet.ts> <out.png>
#   look <dir> <today in game.png> <new in game.png> <out.png>
#   poses <dir of `--only=crieranew --what=poses`> <dir of the fight's `--frames`> <the frame his entrance begins> <out.png>
import sys
from PIL import Image, ImageDraw, ImageFont
BG = (30, 28, 42); INK = (240, 232, 214)
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
def flat(im):
    b = Image.new('RGBA', im.size, BG + (255,)); b.alpha_composite(im.convert('RGBA')); return b.convert('RGB')
what, a = sys.argv[1], sys.argv[2:]
if what == 'outline':
    k = Image.open('godot/assets/heroes/warrior-deadweight-0.png').convert('RGBA').crop((0, 0, 60, 76))
    kn = Image.new('RGBA', k.size, (0, 0, 0, 0)); kn.paste((120, 200, 214, 255), (0, 0), k.split()[3].point(lambda v: 255 if v > 100 else 0))
    im = Image.open(f'{a[0]}/flat.png').convert('RGBA'); W, H = 340, 290
    rows = im.height // H
    o = Image.new('RGBA', (W * 8 + 120, (H + 30) * rows + 10), BG + (255,)); t = ImageDraw.Draw(o)
    for r, w in enumerate(('STANDING', 'MARCHING', 'THE SHOUT', 'HE CALLS THE CROWD')):
        y = r * (H + 30)
        o.alpha_composite(kn, (40, y + 30 + 232 - 66)); o.alpha_composite(im.crop((0, r * H, W * 8, r * H + H)), (120, y + 30))
        t.text((12, y + 8), w, font=F(18), fill=INK)
    o.convert('RGB').save(a[1])
elif what == 'look':
    W, H, K, KB = 200, 180, 4, 12
    cell, bw, bh = W * K, 150 * KB, 156 * KB
    wide, each = 4 * cell + bw + 40, max(2 * H * K, bh) + 60
    games = [Image.open(p).convert('RGB') for p in a[1:3]]
    o = Image.new('RGB', (wide, 2 * each + games[0].height + 90), BG); t = ImageDraw.Draw(o)
    for r, w in enumerate(('TODAY', 'NEW')):
        s, y0 = flat(Image.open(f'{a[0]}/{w.lower()}.png')), r * each
        for i in range(8): o.paste(s.crop((i * W, 0, i * W + W, H)).resize((cell, H * K), 0), ((i % 4) * cell, y0 + 60 + (i // 4) * H * K))
        # (from the side he is mostly met from: down the screen and to the left)
        o.paste(s.crop((2 * W + 14, 8, 2 * W + 164, 164)).resize((bw, bh), 0), (4 * cell + 40, y0 + 60)); t.text((20, y0 + 14), w, font=F(34), fill=INK)
    for i, (g, w) in enumerate(zip(games, ('TODAY, on the phone', 'NEW, on the phone'))):
        x = i * (wide // 2) + (wide // 2 - g.width) // 2
        t.text((x, 2 * each + 14), w, font=F(34), fill=INK); o.paste(g, (x, 2 * each + 66))
    o.save(a[3], optimize=True)
else:
    d, fr, n0, out = a[0], a[1], int(a[2]), a[3]
    P = [('toll_0', 'THE TOLL: his handbell hauled up'), ('toll_1', 'rung with his whole back'), ('toll_4', 'the dust draws tight round you'), ('toll_5', 'and the stones jump'),
         ('shout_1', 'THE SHOUT: all the air of the square goes in'), ('shout_2', 'and out: he is half as broad behind it'), ('shout_5', 'a low wall of bent air'), ('shout_8', 'and back off three walls'),
         ('proclaim_0', "THE PROCLAMATION: the city's banner"), ('proclaim_1', 'flung down the lane'), ('proclaim_4', 'it burns through'), ('crowd_0', 'THE CROWD: sunk round the breath'),
         ('crowd_1', 'flung up at the sky'), ('die_60', 'HIS DEATH: the Hush pours out of him'), ('die_140', 'his knees go'), ('die_260', 'on his face, empty'),
         (n0 + 60, 'THE ENTRANCE: heels together'), (n0 + 128, 'he breathes in'), (n0 + 166, 'the shout nobody hears'), (n0 + 236, 'very satisfied')]
    W, H = 700, 440
    o = Image.new('RGB', (W * 4 + 30, (H + 44) * 5), (24, 22, 34)); t = ImageDraw.Draw(o)
    for n, (name, word) in enumerate(P):
        x, y = (n % 4) * (W + 10), (n // 4) * (H + 44)
        t.text((x + 8, y + 7), word, font=F(20), fill=INK)
        if isinstance(name, int): im = Image.open(f'{fr}/f_{name:05d}.jpg').convert('RGB').resize((953, 440)).crop((126, 0, 826, 440))
        else: im = Image.open(f'{d}/{name}.png').convert('RGB').crop((233, 40, 933, 480))
        o.paste(im, (x, y + 34))
    o.save(out, optimize=True)
