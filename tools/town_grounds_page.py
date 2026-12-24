#!/usr/bin/env python3
"""THE PAGE OF A TOWN'S GROUNDS AND CORNERS: the hall with its grounds from its four edges, as the phone shows it; its corners before | after, three times.
  town_grounds_page.py <folder of check_town_anew.gd --part=edges> <before.png: the same place as edge_12_11> <out.png>"""
import sys
from PIL import Image, ImageDraw, ImageFont
D, B, OUT = sys.argv[1], Image.open(sys.argv[2]).convert('RGB'), sys.argv[3]
F = lambda s, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
PAPER, INK, SOFT = (243, 238, 226), (34, 28, 48), (104, 94, 116)
W, M = 2600, 24
E = [('edge_7_6', 'AT THE BACK, BY THE STRANGER'), ('edge_21_7', 'AT THE RIGHT, BY THE FORGE'), ('edge_7_19', 'AT THE LEFT, BY THE HORSE'), ('edge_21_19', 'AT THE FRONT, BY THE SHAFT')]
A = Image.open(f'{D}/edge_12_11.png').convert('RGB')
C = [('Over the wagon and the horse', 215, 5), ('Right of the windows', 690, 20), ('Over the chalk gate', 850, 60), ('Behind the chimney', 1000, 100), ('The end of the long wall', 0, 120)]
ew = (W - 3 * M) // 2; eh = round(ew * 584 / 1266); cw, ch = 210, 120
H = 120 + 2 * (eh + 62) + 90 + 3 * (ch * 3 + 62) + 20
P = Image.new('RGB', (W, H), PAPER); d = ImageDraw.Draw(P)
d.text((M, 22), 'THE TOWN: ITS GROUNDS AND ITS CORNERS', INK, F(62))
y = 120
for k, (f, t) in enumerate(E):
    x, Y = M + (k % 2) * (ew + M), y + (k // 2) * (eh + 62)
    i = Image.open(f'{D}/{f}.png').convert('RGB')
    P.paste(i.resize((i.width * 3, i.height * 3), 0).resize((ew, eh), Image.LANCZOS), (x, Y)); d.text((x, Y + eh + 8), t, INK, F(30))
y += 2 * (eh + 62) + 6
d.text((M, y), 'THE CORNERS, THREE TIMES AS LARGE: BEFORE | AFTER', INK, F(38)); y += 70
for k, (t, x0, y0) in enumerate(C):
    x, Y = M + (k % 2) * (ew + M), y + (k // 2) * (ch * 3 + 62)
    for q, im in enumerate((B, A)):
        P.paste(im.crop((x0, y0, x0 + cw, y0 + ch)).resize((cw * 3 - 6, ch * 3), 0), (x + q * cw * 3, Y))
    d.text((x, Y + ch * 3 + 8), t, SOFT, F(28, False))
P.save(OUT, optimize=True); print(P.size)
