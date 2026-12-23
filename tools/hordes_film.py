#!/usr/bin/env python3
"""THE HORDE's film (godot/scripts/film_hordes.gd): its cuts joined, a caption at the top of each.
  tools/hordes_film.py <out.mp4> <log> <avi> <caption|caption..> [<log> <avi> <captions>]..."""
import re, subprocess, sys, os, tempfile
out, rest = sys.argv[1], sys.argv[2:]
t = tempfile.mkdtemp(); parts = []
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
for k in range(0, len(rest), 3):
    log, avi, caps = rest[k:k + 3]; caps = caps.split('|')
    for i, m in enumerate(re.finditer(r'^HORDEFILM CUT (\S+) (\d+) (\d+)', open(log, errors='replace').read(), re.M)):
        a, s = int(m[2]) / 30, int(m[3]) / 30
        f = f'{t}/c{len(parts)}.txt'; open(f, 'w').write(caps[i]); p = f'{t}/{len(parts):02d}.mkv'
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{a:.3f}', '-t', f'{s:.3f}', '-i', avi, '-vf',
            f"scale=1266:584:flags=neighbor,drawtext=fontfile={FONT}:textfile={f}:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=8:x=(w-tw)/2:y=12,format=yuv420p",
            '-af', f'afade=t=in:d=0.1,afade=t=out:st={s - 0.25:.3f}:d=0.25', '-c:v', 'libx264', '-crf', '12', '-c:a', 'pcm_s16le', '-ar', '48000', p], check=True)
        parts.append(p); print(m[1], f'{s:.1f} s')
open(f'{t}/l', 'w').write(''.join(f"file '{p}'\n" for p in parts))
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', f'{t}/l', '-c:v', 'libx264', '-crf', '23', '-preset', 'slow', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out], check=True)
print(out, os.path.getsize(out) // 1024, 'KB')
