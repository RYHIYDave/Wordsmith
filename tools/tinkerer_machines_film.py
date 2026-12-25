# THE TINKERER'S MACHINES MOVING: each golem's fight twice, first as large as on the phone, then twice that.
#   python3 tools/tinkerer_machines_film.py <raw pictures> <out.mp4> [fight ...]      (thirty pictures a second, silent)
import subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from tinkerer_machines_scene import *
from PIL import ImageFont
RAW, OUT = sys.argv[1:3]; WHAT = sys.argv[3:] or ['roller', 'boxer', 'hound']; TITLE = {'roller': 'THE ROLLER', 'boxer': 'THE BOXER', 'hound': 'THE HOUND'}
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 24)
def show(n): return Show(RAW, n, ground(ON[n][0]), ON[n][1])
def cam(s, order):
    """Where the near picture looks: with him, but never past her turrets for long."""
    c, o = None, []
    for f in order: want = s.mid[0] + min(118, max(-112, s.all[f]['golem'][0] * .8 - 8)); c = want if c is None else c + (want - c) * .14; o.append(min(W - 158, max(158, round(c))))
    return o
def part(a):
    n, k, N, tmp = a; s = show(n); order = s.film(); c = cam(s, order); o = []
    for i in range(k, len(order), N):
        im = s.frame(order[i]); far = im.resize((W * 2, H * 2), Image.NEAREST); y = min(H - 146, max(0, s.mid[1] - 40 - 73)); by = im.crop((c[i] - 158, y, c[i] + 158, y + 146)).resize((1264, 584), Image.NEAREST); q = Image.new('RGB', (1266, 584)); q.paste(by, (1, 0))
        for v, e in ((far, ''), (q, '')): t = ImageDraw.Draw(v); t.text((17, 13), TITLE[n], (16, 12, 28), font); t.text((15, 11), TITLE[n], (244, 240, 252), font)
        far.save(f'{tmp}/{n}_0_{i:04d}.png', compress_level=1); q.save(f'{tmp}/{n}_1_{i:04d}.png', compress_level=1)
    gone = next((i for i, f in enumerate(order) if s.mid[0] + s.all[f]['golem'][0] > c[i] + 215), len(order)); return len(order), min(len(order), gone + 3)
if __name__ == '__main__':
    import tempfile
    with tempfile.TemporaryDirectory() as tmp:
        jobs = [(n, k, 4, tmp) for n in WHAT for k in range(4)]
        with ProcessPoolExecutor(4) as e: long = list(e.map(part, jobs))
        L = [f'{tmp}/{n}_{v}_{i:04d}.png' for j, n in enumerate(WHAT) for v in (0, 1) for i in range(long[j * 4][v])]; open(f'{tmp}/l.txt', 'w').write(''.join(f"file '{p}'\nduration 0.0333333\n" for p in L))
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-r', '30', '-f', 'concat', '-safe', '0', '-i', f'{tmp}/l.txt', '-r', '30', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT], check=True); print(len(L) / 30, 's', os.path.getsize(OUT) // 1000, 'kB')
