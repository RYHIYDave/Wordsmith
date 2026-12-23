#!/usr/bin/env python3
"""ONE RUN, ONE LIFE: its film joined from `--only=onerunfilm` (godot/scripts/check_one_run.gd film_run).
  tools/one_run_film.py <dir of the pictures> <log> <the avi> <out.mp4>
Each cut's pictures, and the same stretch of the avi's sound (30 frames a second), its ends faded over a few frames."""
import re, subprocess, sys, os, tempfile
d, log, avi, out = sys.argv[1:5]
cuts = [(m[1], int(m[2]), int(m[3]), int(m[4])) for m in re.finditer(r'^ONERUN CUT (\S+) (\d+) (\d+) (\d+)', open(log, errors='replace').read(), re.M)]
t = tempfile.mkdtemp(); parts = []
for i, (name, frame, pic, n) in enumerate(cuts):
    s = n / 30
    p = f'{t}/{i:02d}.mkv'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', '30', '-start_number', str(pic), '-i', f'{d}/fr_%05d.jpg', '-ss', f'{frame / 30:.4f}', '-i', avi,
        '-map', '0:v', '-map', '1:a', '-frames:v', str(n), '-t', f'{s:.4f}',
        '-vf', 'scale=1266:584:flags=lanczos,format=yuv420p', '-af', f'afade=t=in:d=0.08,afade=t=out:st={max(0, s - 0.15):.3f}:d=0.15,apad,atrim=0:{s:.4f}',
        '-c:v', 'libx264', '-crf', '12', '-c:a', 'pcm_s16le', '-ar', '48000', p], check=True)
    parts.append(p); print(name, f'{s:.1f} s')
open(f'{t}/l', 'w').write(''.join(f"file '{p}'\n" for p in parts))
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', f'{t}/l', '-c:v', 'libx264', '-crf', '21', '-preset', 'slow', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out], check=True)
print(out, os.path.getsize(out) // 1024, 'KB')
