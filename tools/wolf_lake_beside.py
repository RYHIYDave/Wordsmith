# THE MIST WOLF ON HIS LAKE BESIDE HIS DRAWN PAGE (docs/audit/2026-12-23/wolf-fight/), both wolves at one size; and the four stills with their lightness:
#   python3 tools/wolf_lake_beside.py <dir of the game's pictures> <out dir>       (check_wolf_anew.gd `--what=page --pose=hall,howl,squall,ring --wolfice=1 --place=wolf_lake`)
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont
N, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True); FN = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n); BG = (24, 22, 34); INK = (240, 236, 248)
P = Image.open('docs/audit/2026-12-23/wolf-fight/fight_drawn.png').convert('RGB'); light = lambda im: np.asarray(im.convert('L')).astype(float)
def num(im): l = light(im); return 'middle %.0f, brightest tenth over %.0f, darker than 40: %.0f%%' % (np.median(l), np.percentile(l, 90), 100 * (l < 40).mean())
for i, n in enumerate(('hall', 'howl', 'squall', 'ring'), 1): im = Image.open(f'{N}/{n}.png').convert('RGB'); im.save(f'{OUT}/{i}_{n}.png', optimize=True); print(n, num(im))
# (one length on both wolves, in dots of each picture: from the tip of the muzzle to the sole of the fore paw as he walks, to the highest and lowest of him as he howls)
for n, what, box, page_len, game_len, at in (('hall', 'HE WALKS', (8, 96, 798, 492), *map(float, sys.argv[3].split(',')[:2]), sys.argv[3].split(',')[2:]), ('howl', 'HE HOWLS', (8, 1506, 798, 1902), *map(float, sys.argv[4].split(',')[:2]), sys.argv[4].split(',')[2:])):
    W, H = 1180, 700; k = 2.0; page = P.crop(box); g = Image.open(f'{N}/{n}.png').convert('RGB'); s = k * game_len / page_len; page = page.resize((round(page.width * s), round(page.height * s)), Image.Resampling.LANCZOS if s < 1 else Image.Resampling.BICUBIC)
    x, y = map(int, at); w, h = round(W / k), round(H / k); x = min(max(0, x - w // 2), g.width - w); y = min(max(0, y - h // 2), g.height - h); o = Image.new('RGB', (2 * W + 20, H + 40), BG); d = ImageDraw.Draw(o)
    px = page if page.width <= W else page.crop(((page.width - W) // 2, 0, (page.width + W) // 2, page.height)); o.paste(px, ((W - px.width) // 2, 40 + max(0, (H - px.height) // 2))); o.paste(g.crop((x, y, x + w, y + h)).resize((W, H), 0), (W + 20, 40))
    d.text((4, 8), f'{what}: THE PAGE', font=FN(22), fill=INK); d.text((W + 24, 8), f'THE GAME, the wolf as large', font=FN(22), fill=INK); o.save(f'{OUT}/{n}_beside_the_page.jpg', quality=92); print(n, 'page times %.2f, game times %.2f' % (s, k))
