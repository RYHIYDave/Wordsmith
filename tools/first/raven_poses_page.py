# THE PAGE OF HER POSES: python3 tools/first/raven_poses_page.py <folder of raven_poses.ts> <out.jpg> [width]
import sys, json
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1:3]; W = int(sys.argv[3]) if len(sys.argv) > 3 else 3000; BG = (92, 90, 100); F = ImageFont.load_default(30)
rows = json.load(open(d + '/poses.json')); k = 2; y = 14; page = Image.new('RGB', (W, 6000), BG); dr = ImageDraw.Draw(page); x = 14; high = 0
for name, n in rows:
    ims = []
    for i in range(n):
        a = Image.open(f'{d}/{name.replace(" ", "_")}_{i}.png').convert('RGBA'); a = a.crop(a.getbbox()); ims.append(a.resize((a.width * k, a.height * k), 0))
    w = sum(i.width for i in ims) + 16 * n
    if x > 14 and x + w > W: y += high + 20; x = 14; high = 0
    dr.text((x, y), name.upper(), font=F, fill=(240, 240, 246)); t = max(i.height for i in ims)
    for i in ims: page.paste(i, (x, y + 40 + t - i.height), i); x += i.width + 16
    high = max(high, t + 40); x += 40
page.crop((0, 0, W, y + high + 14)).save(out, quality=90); print(W, y + high + 14)
