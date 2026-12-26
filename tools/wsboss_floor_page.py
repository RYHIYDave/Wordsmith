# The broken floor and its wave (six pictures, three times enlarged), the entrance's boar, the ash:  python3 tools/wsboss_floor_page.py <game pictures> <entrance frames> <out.png>
import glob, sys
from PIL import Image, ImageDraw, ImageFont
src, ent, out = sys.argv[1:4]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
P = Image.new('RGB', (2412, 3010), (14, 13, 18)); d = ImageDraw.Draw(P)
def head(y, t): d.text((6, y + 5), t, font=F, fill=(230, 214, 190))
def cut(f, x, y, w, h, k): return Image.open(f).convert('RGB').crop((x, y, x + w, y + h)).resize((w * k, h * k), Image.NEAREST)
head(0, 'THE BROKEN FLOOR, three times enlarged: the hammer (as it lands; a moment on; its third blow)')
for i, n in enumerate([0, 1, 3]): P.paste(cut(f'{src}/hammer_{n}.png', 538, 298, 267, 180, 3), (i * 804, 32))
head(580, 'THE WAVE, three times enlarged: the stomp (0.1, 0.3 and 0.5 seconds on)')
for i, n in enumerate([1, 3, 4]): P.paste(cut(f'{src}/wave_{n}.png', [430, 640, 660][i], [180, 170, 170][i], 267, 180, 3), (i * 804, 612))
head(1160, 'TWO SECONDS LATER the paving is whole; his next warning lit')
P.paste(Image.open(f'{src}/wave_5.png').convert('RGB').crop((233, 60, 1037, 460)), (0, 1192))
d.text((830, 1165), "THE ENTRANCE'S BOAR, twice enlarged", font=F, fill=(230, 214, 190))
L = sorted(glob.glob(f'{ent}/f_*.jpg'))
P.paste(Image.open(L[150]).convert('RGB').crop((380, 100, 1184, 500)), (804, 1192)); P.paste(Image.open(L[300]).convert('RGB').crop((233, 90, 1037, 490)), (1608, 1192))
head(1600, "THE ASH, twice enlarged: the boar grey; the wind comes; its shape going over the rim, the curve of its tusks last (3.2, 3.8, 4.2, 4.6, 5.0, 5.35 seconds into its fall)")
for i in range(6): P.paste(cut(f'{src}/ash_{i}.png', 330, 244, 402, 340, 2), ((i % 3) * 804, 1632 + (i // 3) * 688))
P.save(out)
