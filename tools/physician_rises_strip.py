"""One of his patients out of bed in eight pictures (docs/audit/2026-12-26/physician-beds/): python3 tools/physician_rises_strip.py <dir of the stills, log.txt in it> <out.jpg> <up,far,cut> [times larger]
The stills are check_physician_fight.gd's `--what=rises`; each is cut out round the bed (its place is in the log)."""
import re, sys
from PIL import Image, ImageDraw, ImageFont
D, OUT, KINDS = sys.argv[1], sys.argv[2], sys.argv[3].split(','); K = int(sys.argv[4]) if len(sys.argv) > 4 else 2
S = {'bed': [-0.1, 0.1, 0.24, 0.4, 0.58, 0.8, 1.04, 1.8], 'up': [-0.1, 0.1, 0.24, 0.4, 0.58, 0.8, 1.04, 2.5], 'cut': [-0.1, 0.07, 0.18, 0.3, 0.44, 0.6, 0.8, 1.3]}
at = {m[1]: (int(m[2]), int(m[3])) for m in re.finditer(r'PAGE (\w+?\d) bed (-?\d+) (-?\d+)', open(f'{D}/log.txt').read())}
W, H = 230, 190; F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 14)
T = Image.new('RGB', (4 * (W * K + 4), len(KINDS) * 2 * (H * K + 4)), (20, 18, 28)); d = ImageDraw.Draw(T)
for r, n in enumerate(KINDS):
    for i in range(8):
        x, y = at[f'{n}{i}']; q = Image.open(f'{D}/{n}{i}.png').convert('RGB'); x0 = max(0, min(q.width - W, x - 90)); y0 = max(0, min(q.height - H, y - 105))
        o = (i % 4 * (W * K + 4), (r * 2 + i // 4) * (H * K + 4)); T.paste(q.crop((x0, y0, x0 + W, y0 + H)).resize((W * K, H * K), Image.NEAREST), o)
        t = S.get(n, S['bed' if n.startswith('bed') else 'up'])[i]; s = 'before' if t < 0 else f'{t:.2f} s'; d.rectangle((*o, o[0] + 12 + d.textlength(s, font=F), o[1] + 20), fill=(20, 18, 28)); d.text((o[0] + 6, o[1] + 2), s, font=F, fill=(240, 230, 200))
T.save(OUT, quality=90)
