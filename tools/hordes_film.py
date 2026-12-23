#!/usr/bin/env python3
"""THE HORDE's film (godot/scripts/film_hordes.gd): each scene's frames, taken from the game's own screen, with the avi's sound, joined.
  tools/hordes_film.py <out.mp4> <scene dir>...     (each with log.txt, a.avi, fr_00000.jpg on; 30 frames a second)"""
import re, subprocess, sys, os, tempfile
out, dirs = sys.argv[1], sys.argv[2:]
t = tempfile.mkdtemp(); parts = []
for d in dirs:
    m = re.search(r'^HORDEFILM CUT (\S+) (\d+) (\d+)', open(f'{d}/log.txt', errors='replace').read(), re.M)
    a, s = int(m[2]) / 30, int(m[3]) / 30
    p = f'{t}/{len(parts):02d}.mkv'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', '30', '-i', f'{d}/fr_%05d.jpg', '-ss', f'{a:.3f}', '-i', f'{d}/a.avi', '-map', '0:v', '-map', '1:a',
        '-t', f'{s:.3f}', '-vf', 'crop=1266:584:0:0,format=yuv420p', '-af', f'afade=t=in:d=0.1,afade=t=out:st={s - 0.25:.3f}:d=0.25,apad,atrim=0:{s:.3f}',
        '-c:v', 'libx264', '-crf', '12', '-c:a', 'pcm_s16le', '-ar', '48000', p], check=True)
    parts.append(p); print(m[1], f'{s:.1f} s')
open(f'{t}/l', 'w').write(''.join(f"file '{p}'\n" for p in parts))
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', f'{t}/l', '-c:v', 'libx264', '-crf', '27', '-preset', 'slow', '-pix_fmt', 'yuv420p',
    '-af', 'volume=-1.3dB', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out], check=True)
print(out, os.path.getsize(out) // 1024, 'KB')
