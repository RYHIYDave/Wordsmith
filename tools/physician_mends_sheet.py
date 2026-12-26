"""His three mends side by side (docs/audit/2026-12-25/physician-page/mends.jpg): python3 tools/physician_mends_sheet.py <dir of the stills> <the film before> <out.jpg>
The stills are check_physician_fight.gd's `--pose=holes`, `--pose=bed --signs=1` (both --what=page) and `--pose=intro --what=fight --asfilm=1`, all in one dir; the first of each row out of the film before."""
import subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont
D, OLD, OUT = sys.argv[1:4]; T = tempfile.mkdtemp()
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
def old(t):
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', str(t), '-i', OLD, '-frames:v', '1', f'{T}/{t}.png'], check=True); return Image.open(f'{T}/{t}.png').convert('RGB')
def cut(im, x, y, w, h, k=4): return im.crop((x, y, x + w, y + h)).resize((w * k, h * k), Image.NEAREST)
G = lambda n: Image.open(f'{D}/{n}.png').convert('RGB')
W = 1920; o = Image.new('RGB', (W + 12, 2700), (20, 18, 28)); d = ImageDraw.Draw(o); y = 6
def row(t, pics):
    global y
    if t: d.text((8, y + 3), t, font=F(17), fill=(240, 230, 200)); y += 28
    x = 6; top = 0
    for n, p in pics:
        o.paste(p, (x, y)); d.rectangle((x, y, x + 14 + d.textlength(n, font=F(13)), y + 21), fill=(20, 18, 28)); d.text((x + 6, y + 3), n, font=F(13), fill=(190, 186, 210)); x += p.width + 6; top = max(top, p.height)
    y += top + 6
a0, a1, r0, r1 = G('holes_arm0'), G('holes_arm1'), G('holes_rap0'), G('holes_rap1')
row('1  THE HOLES, four times enlarged: four breaks of the red arm, then of the needle', [('before', cut(old(56), 470, 206, 160, 92)), ('stepped, across joints', cut(a0, 768, 408, 158, 92)), ('long and narrow', cut(a0, 648, 408, 158, 92))])
row('', [('a whole board still over it', cut(a1, 622, 408, 158, 92)), ('caved in', cut(a1, 780, 408, 158, 92)), ('the oldest closes, board by board', cut(G('holes_shut0'), 600, 404, 160, 92))])
row('', [('the needle\'s', cut(r0, 632, 418, 118, 66)), ('the needle\'s', cut(r0, 786, 418, 118, 66)), ('the needle\'s', cut(r1, 628, 418, 118, 66)), ('the needle\'s', cut(r1, 792, 418, 118, 66))])
row('2  THE BED\'S TRACK, four times enlarged', [('now', cut(G('sign_bed2_bare'), 568, 372, 480, 92))])
row('', [('before', cut(old(55), 405, 205, 238, 120)), ('now, in the film', cut(G('film_track'), 0, 0, 238, 120))])
row('3  THE LAMP IN HIS ENTRANCE, four times enlarged', [('before', cut(old(4), 136, 180, 158, 150)), ('now', cut(G('intro0'), 96, 150, 158, 150)), ('now, as he pulls at it', cut(G('intro4'), 310, 215, 158, 150))])
o.crop((0, 0, W + 12, y)).save(OUT, quality=88); print(y)
