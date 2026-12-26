# THE WARPED WORDSMITH AS PICKED: his melds and four of his words out of the running game, at one time with November's films of the same moments:
#   python3 tools/wsboss_melds_stills.py <folder of the game's pictures (check_wsboss_anew.gd --what=stills)> <out.png> name[,name...] [width of a picture]
import subprocess, sys
from PIL import Image, ImageDraw, ImageFont
NOV = 'docs/mockups/endless_tablet/pictures/standard/boss_%s.mp4'
# (seconds of November's film; the game's own are a second later for a meld: check_wsboss_anew.gd STILLS)
AT = {'eruption': [1.5, 2.0, 2.5, 3.5], 'hailstorm': [1.7, 2.5, 4.0, 4.5], 'avalanche': [2.5, 3.1, 3.6, 4.5], 'thunder': [2.0, 3.0, 3.5, 5.0], 'contagion': [2.0, 2.5, 3.0, 3.6], 'scald': [2.0, 2.6, 4.5, 5.5],
      'blight': [1.7, 2.4, 3.2, 4.5], 'fumes': [2.0, 3.0, 3.7, 4.6], 'wildfire': [2.0, 3.0, 4.4, 5.05], 'frostbite': [1.6, 2.2, 3.5, 5.0], 'frost': [0.85, 1.5, 2.5, 3.5], 'flame': [1.5, 2.5, 3.5, 4.4],
      'lightning': [1.5, 2.5, 3.0, 4.0], 'poison': [1.5, 2.1, 2.6, 3.5]}
src, out, names, w = sys.argv[1], sys.argv[2], sys.argv[3].split(','), int(sys.argv[4]) if len(sys.argv) > 4 else 560
h, hn = round(w * 0.62), round(w * 0.44)
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
page = Image.new('RGB', (w * 4 + 3 * 4, (h + hn + 30) * len(names)), (14, 13, 18))
d, y = ImageDraw.Draw(page), 0
def fit(a, W, H):
    k = max(W / a.width, H / a.height); a = a.resize((round(a.width * k), round(a.height * k)), Image.LANCZOS)
    x, z = (a.width - W) // 2, (a.height - H) // 2
    return a.crop((x, z, x + W, z + H))
for n in names:
    d.text((6, y + 5), n.upper() + ':  above November, below the game now, the same moments', font=F, fill=(230, 214, 190))
    for i, t in enumerate(AT[n]):
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', NOV % n, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True).stdout
        open('/tmp/_nov.png', 'wb').write(raw)
        page.paste(fit(Image.open('/tmp/_nov.png').convert('RGB'), w, hn), (i * (w + 4), y + 30))
        a = Image.open(f'{src}/{n}_{i}.png').convert('RGB')
        k = a.width / 1266
        page.paste(fit(a.crop((round(163 * k), 0, round(1103 * k), round(583 * k))), w, h), (i * (w + 4), y + 30 + hn))
    y += h + hn + 30
page.save(out)
