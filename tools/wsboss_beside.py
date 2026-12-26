#!/usr/bin/env python3
"""HIS SIZE AND HIS LIGHT BESIDE NOVEMBER'S, every move, one page: November's film left, the running game right, the hero as high in both.
   python3 tools/wsboss_beside.py <folder of check_wsboss_anew.gd --what=beside, its print in log.txt (lines WSSCALE)> <out.jpg> [rows.json: {move: text under it}]"""
import io, json, re, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
say = json.load(open(sys.argv[3])) if len(sys.argv) > 3 else {}
scale = {m: float(k) for m, k in re.findall(r'WSSCALE (\w+) ([\d.]+)', open(src + '/log.txt', errors='replace').read())}
NOV = 'docs/mockups/endless_tablet/pictures/standard/boss_%s.mp4'
# move: [November's film, its second, its dots to one of the hero's, where he is in it]
AT = {'charge': ['charge', 0.95, 3], 'gore': ['gore', 0.8, 3], 'stomp': ['stomp', 0.95, 3], 'power': ['power', 2.72, 3], 'flame': ['flame', 2.5, 2], 'frost': ['frost', 1.5, 2], 'lightning': ['lightning', 3.0, 2], 'poison': ['poison', 2.6, 2],
      'fall': ['fall', 3.2, 3], 'shade': ['eruption', 0.7, 2], 'eruption': ['eruption', 2.5, 2], 'hailstorm': ['hailstorm', 4.0, 2], 'thunder': ['thunder', 3.0, 1], 'avalanche': ['avalanche', 4.5, 1], 'contagion': ['contagion', 3.6, 2], 'scald': ['scald', 5.0, 1],
      'blight': ['blight', 3.4, 2], 'fumes': ['fumes', 3.7, 2], 'wildfire': ['wildfire', 5.05, 2], 'frostbite': ['frostbite', 3.5, 1], 'death': ['death', 1.3, 3]}
W, H, COLS = 560, 330, 2
F, G = (ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % b, z) for b, z in (('-Bold', 19), ('', 15)))
L = [m for m in AT]
rows = (len(L) + COLS - 1) // COLS
page = Image.new('RGB', (COLS * (2 * W + 24) + 8, 44 + rows * (H + 56)), (236, 232, 224))
d = ImageDraw.Draw(page)
d.text((12, 10), 'Left: your films of November.  Right: the game today.  The hero is as tall in both.', font=F, fill=(40, 34, 46))
def cut(a, k):
    # (so many of the picture's dots to one of the hero's, brought to 1.0 on the page; its middle kept)
    a = a.resize((round(a.width / k), round(a.height / k)), Image.LANCZOS if k > 1 else Image.NEAREST)
    c = Image.new('RGB', (W, H), (18, 16, 22)); c.paste(a, ((W - a.width) // 2, (H - a.height) // 2)); return c
for i, m in enumerate(L):
    x, y = 8 + (i % COLS) * (2 * W + 24), 44 + (i // COLS) * (H + 56)
    f, t, k = AT[m]
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', NOV % f, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True).stdout
    page.paste(cut(Image.open(io.BytesIO(raw)).convert('RGB'), k), (x, y))
    page.paste(cut(Image.open(f'{src}/{m}_0.png').convert('RGB'), scale[m]), (x + W + 4, y))
    d.text((x + 4, y + H + 5), {'fall': 'The boar down', 'shade': 'He and his shade', 'death': 'His end'}.get(m, m.capitalize()), font=F, fill=(40, 34, 46))
    d.text((x + 4, y + H + 29), say.get(m, ''), font=G, fill=(80, 70, 86))
page.save(out, quality=88)
print(page.size)
