# HIS DRAWN PAGES BESIDE THE FILM (docs/audit/2026-12-26/wolf-seen/4_page_and_film.jpg): for each picture of docs/audit/2026-12-23/wolf-fight/ whose move is still in the fight, the same
# moment out of the film, at one size.
#   python3 tools/wolf_seen_beside.py <the Warrior's frames> <out.jpg> <of each of the eight moments its second and the middle of its piece of the film, x and y, by commas>
import os, sys
from PIL import Image, ImageDraw, ImageFont
D, OUT, AT = sys.argv[1], sys.argv[2], [float(v) for v in sys.argv[3].split(',')]
FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
BG, INK, SOFT, TEAL = (236, 235, 240), (28, 24, 40), (92, 88, 110), (20, 104, 118)
P = [Image.open(f'docs/audit/2026-12-23/wolf-fight/{n}.png').convert('RGB') for n in ('fight_drawn', 'fight_drawn_2')]
fs = sorted(f for f in os.listdir(D) if f.endswith('.jpg'))
# [page, its piece of it, how wide a piece of the film stands beside it (dots), what it is]
ROWS = [
    (0, (8, 96, 797, 491), 560, 'THE MIST AND THE WOLF'), (0, (605, 566, 1194, 961), 640, 'OUT OF IT'),
    (0, (805, 1036, 1594, 1431), 640, 'THE RING OF EYES: ONE BREATHES'), (0, (1603, 1036, 2392, 1431), 560, 'FOUND: on his side now, no more paws in the air'),
    (0, (8, 1506, 797, 1901), 760, 'THE HOWL: no wave and no snow wolves; the frozen fall comes down'), (1, (8, 96, 797, 491), 560, 'HE DRAGS YOU OFF: by the leg, for everybody has one'),
    (1, (8, 603, 797, 998), 620, 'ONLY EARS AND A BACK: so he arrives, and so he goes round in the ring'), (1, (8, 1110, 597, 1506), 620, 'THE WIND TAKES HIM'),
]
W, H, CAP = 790, 396, 26
im = Image.new('RGB', (2 * (2 * W + 8) + 40, 84 + 4 * (H + CAP + 14)), BG); d = ImageDraw.Draw(im)
d.text((8, 8), 'THE MIST WOLF: HIS DRAWN PAGES, AND THE FILM', font=FN(28), fill=INK); d.text((8, 48), 'In each pair: left as drawn, right out of the Warrior’s film.', font=FN(18, False), fill=SOFT)
for i, (n, box, wide, what) in enumerate(ROWS):
    x, y = 8 + i % 2 * (2 * W + 8 + 24), 84 + i // 2 * (H + CAP + 14)
    a = P[n].crop(box); w = round(a.width * H / a.height); a = a.resize((w, H), Image.Resampling.LANCZOS)
    im.paste(a, (x + (W - w) // 2, y))
    t, cx, cy = AT[i * 3:i * 3 + 3]; h = round(wide * H / W)
    f = Image.open(os.path.join(D, fs[round(t * 30)])).convert('RGB').crop((0, 0, 1266, 584))
    X, Y = min(max(0, round(cx - wide / 2)), 1266 - wide), min(max(0, round(cy - h / 2)), 584 - h)
    im.paste(f.crop((X, Y, X + wide, Y + h)).resize((W, H), Image.Resampling.LANCZOS), (x + W + 8, y))
    d.text((x, y + H + 4), what, font=FN(16), fill=TEAL); d.text((x + W + 8, y + H + 4), '%.1f s of the film' % t, font=FN(14, False), fill=SOFT)
im.save(OUT, quality=88); print(OUT, im.size, os.path.getsize(OUT) // 1024, 'KB')
