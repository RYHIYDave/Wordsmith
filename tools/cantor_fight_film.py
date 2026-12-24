# THE CANTOR'S FIGHT, A FILM OF IT put together out of one run (godot/scripts/check_cantor_fight.gd --what=film, with --write-movie <dir>/m.avi for its sound):
#   python3 tools/cantor_fight_film.py <dir> <out.mp4> [from seconds] [to seconds] [--nocaptions]
import glob, os, re, subprocess, sys
D, OUT = sys.argv[1:3]; num = [a for a in sys.argv[3:] if not a.startswith('-')]
log = open(f'{D}/log.txt', errors='replace').read(); fr = sorted(int(os.path.basename(f)[:5]) for f in glob.glob(f'{D}/frames/*.jpg')); A, B = fr[0], fr[-1]
if num: A = fr[0] + int(float(num[0]) * 30)
if len(num) > 1: B = min(B, fr[0] + int(float(num[1]) * 30))
NAME = {'cantor:toll': 'THE TOLL', 'cantor:sand': 'THE SAND SINGS', 'cantor:bellow': 'THE SHOUT', 'cantor:down': 'HIS OWN VOICE IN HIS FACE', 'cantor:point': 'THE CHOIR', 'cantor:chord': 'THE CHORD', 'cantor:empty': 'EMPTY', 'dead': 'HIS LAST NOTE'}
marks = [(int(a), b) for a, b in re.findall(r'^CANTORFILM (\d+) (cantor:\w+|dead)?\s*$', log, re.M)]; f = []
for i, (a, n) in enumerate(marks):
    if n not in NAME: continue
    z = marks[i + 1][0] if i + 1 < len(marks) else B
    s, e = (a - A) / 30, (min(z, a + 75) - A) / 30
    if e > 0: f.append(f"drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='{NAME[n]}':fontsize=17:fontcolor=white:box=1:boxcolor=0x140a1ecc:boxborderw=6:x=(w-tw)/2:y=52:enable='between(t,{max(0, s):.2f},{e:.2f})'")
vf = ','.join(f) if f and '--nocaptions' not in sys.argv else 'null'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-start_number', str(A), '-i', f'{D}/frames/%05d.jpg', '-ss', f'{A / 30:.3f}', '-i', f'{D}/m.avi', '-map', '0:v', '-map', '1:a', '-frames:v', str(B - A + 1), '-shortest', '-vf', vf, '-c:v', 'libx264', '-preset', 'slow', '-b:v', os.environ.get('RATE', '1150k'), '-maxrate', '2400k', '-bufsize', '4800k', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', OUT], check=True)
print(OUT, f'{(B - A + 1) / 30:.1f} s, {os.path.getsize(OUT) / 1e6:.1f} MB')
