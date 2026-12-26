#!/usr/bin/env python3
"""THE PRINCE'S BALL BESIDE HIS DRAWN PAGE, one page: python3 tools/prince_ball_page.py <fight_drawn.png> <fight_drawn_2.png> <out.jpg> <close.avi> <far.avi> name=film:picture:x:y ...
Left the page's picture, right the game's own, out of the two films as they are, at the size the phone shows them: the guests come in, the ring, whom they dance after, midnight; the cloak on
the floor, his and the six; the last picture. `film` is close or far, `picture` the number of the film's picture, x y the left upper corner of what is cut out of it (760 by 470), and, if wanted, how many times enlarged (0: the whole picture)."""
import subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
P = [Image.open(p).convert('RGB') for p in sys.argv[1:3]]; out, close, far = sys.argv[3:6]; got = dict(a.split('=') for a in sys.argv[6:])
# (name, its heading, what is said under it, which page, the picture on it)
ROWS = [('come', 'THE GUESTS COME IN', 'two and two, turning', 0, (8, 1149, 598, 1549)), ('ring', 'THE RING ROUND THE DANCE', 'two couples close in, two dance on', 0, (606, 1149, 1196, 1549)),
        ('train', 'THEY DANCE AFTER WHOEVER WEARS HIS FACE', '', 1, (806, 670, 1596, 1069)), ('drop', 'MIDNIGHT: THEY DROP', 'each as what they came as', 1, (1203, 1214, 1793, 1613)),
        ('cloak', 'HIS CLOAK ON THE FLOOR', '', 1, (1801, 1214, 2391, 1613)), ('six', 'THE SIX, WHO WERE ONLY CLOTHES', '', 0, (1204, 1661, 1794, 2060)), ('last', 'THE LAST PICTURE', 'the clock stands still, the stair room is dark', 1, (1801, 1214, 2391, 1613)), ('last2', 'AND IN THE OTHER FILM', '', 1, (1801, 1214, 2391, 1613))]
W, H = 760, 470; rows = [r for r in ROWS if r[0] in got]; cols = 2
S = Image.new('RGB', (cols * (W * 2 + 36) + 12, (len(rows) + 1) // 2 * (H + 62) + 46), (236, 234, 240)); D = ImageDraw.Draw(S)
for c in range(cols):
    for i, t in enumerate(('THE DRAWN PAGE', 'THE GAME, OUT OF THE FILMS')): D.text((14 + c * (W * 2 + 36) + i * (W + 8), 12), t, (30, 24, 48), F(20))
for n, (name, head, says, p, box) in enumerate(rows):
    x, y = 12 + (n % cols) * (W * 2 + 36), 44 + n // cols * (H + 62); D.text((x + 2, y + 4), head, (150, 24, 70), F(20)); D.text((x + 14 + D.textlength(head, F(20)), y + 7), says, (90, 84, 110), F(16)); y += 34
    a = P[p].crop(box); k = min(W / a.width, H / a.height); a = a.resize((round(a.width * k), round(a.height * k)), 1); S.paste(a, (x + (W - a.width) // 2, y + (H - a.height) // 2))
    film, at, cx, cy, k = (got[name] + ':1').split(':')[:5]; w, h = W // max(1, int(k)), H // max(1, int(k))
    with tempfile.NamedTemporaryFile(suffix='.png') as t:
        subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-ss', '%.4f' % (int(at) / 30), '-i', close if film == 'close' else far, '-frames:v', '1', t.name])
        b = Image.open(t.name).convert('RGB')
        if k == '0': b = b.resize((W, round(b.height * W / b.width)), 1); S.paste(b, (x + W + 8, y + (H - b.height) // 2)); continue
        S.paste(b.crop((int(cx), int(cy), int(cx) + w, int(cy) + h)).resize((W, H), 0), (x + W + 8, y))
S.save(out, quality=92, subsampling=0); print(S.size)
