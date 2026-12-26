# THE TINKERER'S NEW MOVES AS A FILM: from two sides at once on a real floor, thirty pictures a second, then the roll and SALVO at a third of the speed.
#   python3 tools/tinkerer_moves_film.py <scratch> <out.mp4>        (her bare poses with what she holds; the rack's fire painted in)
import sys; OUTF = sys.argv[2]; sys.argv = [sys.argv[0], sys.argv[1], 'none']
from tinkerer_moves_page import *
SIDES = (('side', 1, 0), ('front', .5 ** .5 * 1.2, .5 ** .5 * .6))
def seq(n, a, b, slow=1): return [(n, f) for f in range(a, b) for _ in range(slow)]
def run(slow=1): return seq('roll', 0, 13, slow)
def salvo(slow=1, k=1): return seq('big_in', 0, 12, slow) + seq('big_1', 0, 24, 1) * k + seq('big_to2', 0, 9, slow) + seq('big_2', 0, 20, 1) * k + seq('big_to3', 0, 9, slow) + seq('big_3', 0, 12, 1) * (2 * k) + seq('big_go', 0, 10, slow) + seq('big_end', 0, 19, slow)
CUTS = [('TAP, TAP, TAP', (seq('tap1', 0, 15) + seq('tap2', 0, 15) + seq('tap3', 0, 24)) * 2), ('HOLD: THE WHISTLE', seq('hold', 0, 26) * 2), ('THE ROLL', run() + seq('tap1', 0, 1) * 8 + run()), ('SALVO', salvo()), ('STRUCK', seq('struck_f', 0, 13) + seq('struck_b', 0, 13)), ('HER FALL', seq('fall', 0, 59) + [('fall', 58)] * 14), ('THE ROLL, SLOW', run(3)), ('SALVO, SLOW', salvo(3))]
need = sorted({f'{n}:{f}:{s[0]}' for _, c in CUTS for n, f in c for s in SIDES}); paint(need)
bg = floor('c6_1'); W, H = 1266, 584; halves = [bg.crop((330, 130, 330 + 316, 130 + 260)), bg.crop((620, 130, 620 + 316, 130 + 260))]
p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', OUTF], stdin=subprocess.PIPE)
n = 0
for title, c in CUTS:
    way = 0.0; was = None
    for i, (m, f) in enumerate(c):
        if m == 'roll' and (m, f) != was: way = min(1, f / 9) * 117.6 if f else 0
        im = Image.new('RGB', (W, H), (20, 18, 40))
        for h, (sd, kx, ky) in enumerate(SIDES):
            q = Scene(halves[h], (0, 0, 316, 260)); x0 = 100 if 'ROLL' in title else 150; q.she(f'{m}:{f}:{sd}', round(x0 + way * kx * (1 if h == 0 else .84)), round((170 if h == 0 else 140) + way * ky), sh=18)
            if m == 'big_go' and 2 <= f <= 6: a = q.m['pod'], q.m['butt']; d = ((.92, -.35), (.75, .1))[h]; q.mouth(a[0][0], a[0][1], *d, f - 1, 3, .7).mouth(a[1][0], a[1][1], -d[0], -d[1], f, 5, .5)
            im.paste(q.big(2), (h * 634, 32))
        d = ImageDraw.Draw(im); d.text((14, 5), title, (240, 236, 250), F(20, True)); p.stdin.write(im.tobytes()); n += 1; was = (m, f)
p.stdin.close(); assert p.wait() == 0; print(n / 30, 's', os.path.getsize(OUTF) // 1000, 'kB')
