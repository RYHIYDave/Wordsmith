"""THE WORDSMITH'S FACE, the page for the owner: python3 tools/talk_faces_page.py <the pictures of check_talk_faces.gd> <out.png>
Above the phone's whole screen, today's talk and the same line with his new face; below his six looks, each in the panel with its line and three times enlarged.
2000 wide; every dot kept square (nothing smoothed): the screens one and a half times, the busts three times what the phone shows."""
import sys
from PIL import Image, ImageDraw, ImageFont
SRC, OUT = sys.argv[1:3]
LOOKS = [('straight', 'STRAIGHT AT YOU'), ('brow', 'ONE BROW UP'), ('sidelong', 'THE SIDELONG LOOK'), ('shrug', 'THE SHRUG'), ('sizes', 'HE SIZES YOU UP'), ('pleased', 'PLEASED WITH HIMSELF')]
W, GROUND, INK = 2000, (232, 228, 218), (28, 26, 48)
FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 34)
pic = lambda n: Image.open(f'{SRC}/{n}.png').convert('RGB')
def half_more(im): return im.resize((im.width * 3, im.height * 3), Image.NEAREST).resize((im.width * 3 // 2, im.height * 3 // 2), Image.BOX)
top = [half_more(pic(n)) for n in ('now', 'brow')]
# (the panel on the screen: talk_panel.gd _draw; its window's place in it)
SW, SH = pic('now').size
PW = min(SW - 36, 1130); PX = (SW - PW) // 2; PY = SH - 214 - 14
WX, WY, OVER = PX + 14 + 3, PY + 14 + 3, 20
CUT = (PX - 8, PY - 14, PX - 8 + 950, SH - 6)
cw, ch = CUT[2] - CUT[0], CUT[3] - CUT[1]
bw, bh = 168 * 3, (186 + OVER) * 3
gap, row = 34, 56 + ch + 18 + bh + 44
H = gap + sum(t.height + gap for t in top) + row * 3 + 6
page = Image.new('RGB', (W, H), GROUND); d = ImageDraw.Draw(page); y = gap
for t in top: page.paste(t, ((W - t.width) // 2, y)); y += t.height + gap
for i, (n, name) in enumerate(LOOKS):
    x, yy = [(W // 2 - cw) // 2 + 4, W // 2 + (W // 2 - cw) // 2 - 4][i % 2], y + (i // 2) * row
    im = pic(n)
    d.text((x + 4, yy + 4), name, font=FONT, fill=INK)
    page.paste(im.crop(CUT), (x, yy + 56))
    page.paste(im.crop((WX - 3, WY - OVER, WX - 3 + 168, WY + 186)).resize((bw, bh), Image.NEAREST), (x + (cw - bw) // 2, yy + 56 + ch + 18))
page.save(OUT, optimize=True); print(OUT, page.size)
