"""His drawn page beside the game, moment by moment: python3 tools/physician_page_and_game.py <panels cut out of his page> <dir of the game's stills> <out.jpg>
The stills are check_physician_fight.gd's `--what=page`; the panels those tools/physician_page_sheet.py takes."""
import sys
from PIL import Image, ImageDraw, ImageFont
P, G, OUT = sys.argv[1:4]; W, H = 620, 286
M = [('HE LOOKS', 'p_look', 'look'), ('THE RAP', 'p_rap_down', 'rap_down'), ('THE LENS', 'p_lens', 'lens'), ('THE RED NEEDLE', 'p_red', 'red'), ('THE RED ARM', 'p_club', 'sign_club2'), ('ON ALL FOURS', 'p_green', 'green'),
     ('THE WRONG GLASS', 'p_blue', 'blue'), ('THE LEECHES', 'p_leeches', 'leeches'), ('THE BED', 'p_bed', 'bed_run'), ('THE OPERATION', 'p_op', 'op2'), ('HELD', 'p_end_held', 'end_held2'), ('DAY', 'p_end_day', 'end_day')]
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
rows = (len(M) + 1) // 2; o = Image.new('RGB', (4 * W + 40, 24 + rows * (H + 24)), (20, 18, 28)); d = ImageDraw.Draw(o)
for i, t in enumerate(('HIS PAGE', 'THE GAME', 'HIS PAGE', 'THE GAME')): d.text((8 + i * W + (i // 2) * 20, 4), t, font=F(14), fill=(240, 230, 200))
for n, (t, p, g) in enumerate(M):
    x, y = 6 + (n % 2) * (2 * W + 26), 24 + n // 2 * (H + 24); d.text((x + 2, y + 3), t, font=F(12), fill=(190, 186, 210))
    a = Image.open(f'{P}/{p}.png').convert('RGB'); k = min((W - 4) / a.width, H / a.height); a = a.resize((round(a.width * k), round(a.height * k)), Image.LANCZOS)
    o.paste(a, (x + (W - 4 - a.width) // 2, y + 20 + (H - a.height) // 2)); o.paste(Image.open(f'{G}/{g}.png').convert('RGB').resize((W - 4, H), Image.LANCZOS), (x + W, y + 20))
o.save(OUT, quality=90)
