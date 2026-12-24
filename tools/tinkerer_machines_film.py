# THE TINKERER'S MACHINES MOVING: each golem's fight twice, first as large as on the phone, then twice that.
#   python3 tools/tinkerer_machines_film.py <raw pictures> <out.mp4> <fight=floor.png@x,y> ...      (thirty pictures a second, silent; four fights' halves painted at once)
import subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from tinkerer_machines_scene import *
from PIL import ImageFont
RAW, OUT = sys.argv[1:3]; WHAT = [(a.split('=')[0], *a.split('=')[1].split('@')) for a in sys.argv[3:]]; TITLE = {'roller': 'THE ROLLER', 'boxer': 'THE BOXER', 'hound': 'THE HOUND'}
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 24)
def show(n, p, m): i = Image.open(p).convert('RGB'); return Show(RAW, n, i.resize((W, H), Image.NEAREST) if i.width != W else i, tuple(int(v) for v in m.split(',')))
def cam(s, order):
    """Where the near picture looks: with him, but never past her turrets for long."""
    c, o = None, []
    for f in order: want = s.mid[0] + min(118, max(-112, s.all[f]['golem'][0] * .8 - 8)); c = want if c is None else c + (want - c) * .14; o.append(min(W - 158, max(158, round(c))))
    return o
def part(a):
    n, p, m, k, N, tmp = a; s = show(n, p, m); order = s.film(); c = cam(s, order); o = []
    for i in range(k, len(order), N):
        im = s.frame(order[i]); far = im.resize((W * 2, H * 2), Image.NEAREST); y = min(H - 146, max(0, s.mid[1] - 40 - 73)); by = im.crop((c[i] - 158, y, c[i] + 158, y + 146)).resize((1264, 584), Image.NEAREST); q = Image.new('RGB', (1266, 584)); q.paste(by, (1, 0))
        for v, e in ((far, ''), (q, '')): t = ImageDraw.Draw(v); t.text((17, 13), TITLE[n], (16, 12, 28), font); t.text((15, 11), TITLE[n], (244, 240, 252), font)
        far.save(f'{tmp}/{n}_0_{i:04d}.png', compress_level=1); q.save(f'{tmp}/{n}_1_{i:04d}.png', compress_level=1)
    return len(order)
if __name__ == '__main__':
    import tempfile
    with tempfile.TemporaryDirectory() as tmp:
        jobs = [(n, p, m, k, 4, tmp) for n, p, m in WHAT for k in range(4)]
        with ProcessPoolExecutor(4) as e: long = list(e.map(part, jobs))
        L = [f'{tmp}/{n}_{v}_{i:04d}.png' for j, (n, _, _) in enumerate(WHAT) for v in (0, 1) for i in range(long[j * 4])]; open(f'{tmp}/l.txt', 'w').write(''.join(f"file '{p}'\nduration 0.0333333\n" for p in L))
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-r', '30', '-f', 'concat', '-safe', '0', '-i', f'{tmp}/l.txt', '-r', '30', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT], check=True); print(len(L) / 30, 's', os.path.getsize(OUT) // 1000, 'kB')
