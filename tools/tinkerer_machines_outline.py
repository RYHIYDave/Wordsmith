# THE TINKERER'S MACHINES, their outlines: her, three turrets, three golems in one row.   python3 tools/tinkerer_machines_outline.py <her dir> <machines dir> <out.png>
import sys
from PIL import Image
her, d, out = sys.argv[1:4]; crop = lambda p: (lambda i: i.crop(i.getbbox()))(Image.open(p).convert('RGBA'))
L = [crop(f'{her}/tap1_0_front.png')] + [crop(f'{d}/rest_{n}.png') for n in ('bombs', 'bolts', 'flames', 'wheel', 'roller', 'boxer', 'hound')]
G = 14; W = sum(i.width + G for i in L) + G; H = max(i.height for i in L) + 14
def row(bg, flat):
    o = Image.new('RGB', (W, H), bg); x = G
    for i in L:
        q = Image.new('RGBA', i.size, (0, 0, 0, 255)) if flat else i; o.paste(q, (x, H - 7 - i.height), i); x += i.width + G
    return o
R = [row((30, 27, 40), 0), row((190, 181, 176), 0), row((255, 255, 255), 1)]
P = Image.new('RGB', (W * 2, H * 6 + H), (255, 255, 255))
for k, r in enumerate(R): P.paste(r.resize((W * 2, H * 2), 0), (0, H * 2 * k))
P.paste(R[2], (0, H * 6)); P.paste(R[0], (W, H * 6)); P.save(out, optimize=True); print(P.size)
