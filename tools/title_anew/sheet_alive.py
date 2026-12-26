"""THE PAGES of the living picture 1: sheet_alive.py <the film's own folder (TITLE_RUN: t*.png, log)> <folder with chalk_00.png .. chalk_98.png> <folders of the start screen's check: tablet, half steps> <out>
moments.jpg: six moments of the running title, as large as on the phone; a_game_begins.jpg: from the press to the town, every fourth picture; the_light.jpg:
the light that comes out of the wheel, eight pictures one after the other, as large as on the phone; chalk.jpg: the wall with 0, 1, 23 and
98 levels ended; tablets.jpg: the tablet's form, whole and in half steps."""
import sys, os, re
from PIL import Image, ImageDraw, ImageFont
RUN, CHALK, T1, T2, OUT = sys.argv[1:6]; os.makedirs(OUT, exist_ok=True); BG = (14, 12, 26); INK = (236, 232, 244); GOLD = (255, 208, 96); log = open(RUN + '/log').read(); num = lambda k: int(re.search(k + r' at picture (\d+)', log)[1]); A, C, G = num('begins'), num('CONTINUE'), num('the game')
def font(n):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default(n)
def frame(i): return Image.open(f'{RUN}/t{i:08d}.png').convert('RGB').crop((0, 0, 1266, 584))
def page(name, cells, cols, w, h, head=34, gap=10):
    rows = -(-len(cells) // cols); P = Image.new('RGB', (cols * w + (cols - 1) * gap, rows * (h + head + gap) - gap), BG); d = ImageDraw.Draw(P)
    for i, (t, im) in enumerate(cells): x, y = (i % cols) * (w + gap), (i // cols) * (h + head + gap); d.text((x + 8, y + head // 2), t, fill=INK, font=font(17), anchor='lm'); P.paste(im if im.size == (w, h) else im.resize((w, h), 0 if w % im.width == 0 else 3), (x, y + head))
    P.save(f'{OUT}/{name}.jpg', quality=93, subsampling=0); print(name, P.size)
AT = [float(v) for v in os.environ.get('AT', '0.5 2.6 4.1 6.1 9.0 12.6').split()]
page('moments', [(f'{t:.1f} s', frame(A + round(t * 60))) for t in AT], 2, 1266, 584)
page('a_game_begins', [(f'{(i - C) / 60:.2f} s after the press', frame(i)) for i in range(C + 2, C + 2 + 4 * 27, 4)], 3, 844, 389)
page('the_light', [(f'{t:.2f} s after the press', frame(C + round(t * 60))) for t in [float(v) for v in os.environ.get('LIGHT', '0.78 0.90 0.97 1.07 1.17 1.23 1.37 1.45').split()]], 2, 1266, 584)
W = [Image.open(f'{CHALK}/chalk_{k:02d}.png').convert('RGB') for k in (0, 1, 23, 98)]; W = [im.resize((im.width // 2, im.height // 2), 0) for im in W]; page('chalk', [(t, im) for t, im in zip(('a new player', 'one level ended', 'twenty-three, by all heroes together', 'ninety-eight and more: the wall is full'), W)], 2, 1266, 585)
a, b = (Image.open(d + '/t_menu.png').convert('RGB') for d in (T1, T2)); P = Image.new('RGB', (a.width + b.width + 10, max(a.height, b.height)), BG); P.paste(a, (0, 0)); P.paste(b, (a.width + 10, 0)); P.save(OUT + '/tablets.jpg', quality=93, subsampling=0); print('tablets', P.size)
