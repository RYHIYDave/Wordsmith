# HIS BREATH, BEFORE AND NOW (docs/audit/2026-12-26/wolf-seen/7_his_breath.jpg), out of two films' own pictures (tools/mist_wolf_seen_film.sh with RUN set: <run>/f/f_00000.jpg on, thirty a second).
#   python3 tools/wolf_breath_page.py <before's pictures> <now's pictures> <out.jpg> <three seconds of the howl before> <three now> <three of the ring before> <three now>      (each: 31.0,31.7,32.4)
# The upper pictures as small as they are on the phone (633 dots wide); under them the same moments three times enlarged round his breath: the brightest spot there is told by hand (AT).
import sys
from PIL import Image, ImageDraw, ImageFont
WAS, NOW, OUT = sys.argv[1:4]; T = [[float(v) for v in a.split(',')] for a in sys.argv[4:8]]
AT = [tuple(int(v) for v in a.split(',')) for a in sys.argv[8:12]]  # (the middle of each enlarged row, dots of the film's picture: 600,120 640,120 560,270 540,250)
FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
BG, INK, SOFT, RED, TEAL = (236, 235, 240), (28, 24, 40), (92, 88, 110), (166, 28, 74), (20, 104, 118)
w, h, g = 633, 292, 6
pic = lambda D, t: Image.open(f'{D}/f_{round(t * 30):05d}.jpg').convert('RGB')
o = Image.new('RGB', (w * 3 + g * 4, 60 + 2 * (40 + 4 * (h + 28)) + 10), BG); d = ImageDraw.Draw(o); d.text((g, 12), 'THE MIST WOLF: HIS BREATH, BEFORE AND NOW', font=FN(26), fill=INK); y = 60
for k, (head, what) in enumerate([('AS HE HOWLS', 'one torn plume: narrow at his jaws, wider, bent over by the wind, its end torn off in rags'), ('IN THE RING OF EYES', 'two short jets out of his nostrils, gone within a second; the mist opens for them')]):
    d.text((g, y + 8), head, font=FN(22), fill=RED); d.text((g + 14 + d.textlength(head, font=FN(22)), y + 13), what, font=FN(17, False), fill=INK); y += 40
    for D, ts, name, col, at in [(WAS, T[k * 2], 'before', SOFT, AT[k * 2]), (NOW, T[k * 2 + 1], 'now', TEAL, AT[k * 2 + 1])]:
        for big in (False, True):
            for i, t in enumerate(ts):
                im = pic(D, t); x = g + i * (w + g)
                if big:
                    cw, ch = w // 3, h // 3; X = min(max(0, at[0] - cw // 2), im.width - cw); Y = min(max(0, at[1] - ch // 2), im.height - ch); im = im.crop((X, Y, X + cw, Y + ch)).resize((w, h), 0)
                else: im = im.resize((w, h), Image.Resampling.LANCZOS)
                o.paste(im, (x, y)); d.text((x, y + h + 4), f'{name}, {t:.1f} s' + (', three times enlarged' if big else ', as on the phone'), font=FN(13), fill=col)
            y += h + 28
o.save(OUT, quality=90); print(OUT, o.size)
