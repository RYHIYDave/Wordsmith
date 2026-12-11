# A boss's turn-around film (src: tools/facings_f13_16.ts --film wrote its frames): every frame cropped to what all of them hold,
# made as big as fits whole pixels on a 1920x1080 film over the dark of a floor, at 30 frames a second.
#   python3 tools/facings_film.py <frames dir> <figure> <out.mp4>
import os, subprocess, sys, tempfile
from PIL import Image, ImageDraw

src, name, out = sys.argv[1], sys.argv[2], sys.argv[3]
fd = os.path.join(src, name, 'film')
files = sorted(f for f in os.listdir(fd) if f.endswith('.png'))
ims = [Image.open(os.path.join(fd, f)).convert('RGBA') for f in files]
box = None
for im in ims:
    b = im.getbbox()
    if not b:
        continue
    box = b if box is None else (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
w, h = box[2] - box[0], box[3] - box[1]
k = max(1, min((1920 - 80) // w, (1080 - 120) // h))
tmp = tempfile.mkdtemp()
for i, im in enumerate(ims):
    fr = Image.new('RGBA', (1920, 1080), (22, 20, 28, 255))
    c = im.crop(box).resize((w * k, h * k), Image.NEAREST)
    fr.alpha_composite(c, ((1920 - w * k) // 2, 60 + (1080 - 120 - h * k) // 2))
    ImageDraw.Draw(fr).text((24, 20), f'{name}: turning through its eight sides, then its attack from the front, frontL and back', fill=(200, 200, 215, 255))
    fr.convert('RGB').save(os.path.join(tmp, f'f{i:04d}.png'))
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', os.path.join(tmp, 'f%04d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', out], check=True)
print(out, len(ims), 'frames', f'{len(ims) / 30:.1f} s')
