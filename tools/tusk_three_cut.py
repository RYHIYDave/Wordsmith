#!/usr/bin/env python3
# THE FILM OF THE JUNGLE'S THREE THINGS out of its playings (tools/tusk_three_film.sh):  tusk_three_cut.py <run dir> <out.mp4> <part_seed>:<from>-<to> ...   (seconds of that film; LUFS -17, peaks under -1 dB)
import os, re, subprocess, sys
run, out, cuts = sys.argv[1], sys.argv[2], [re.match(r'(\w+):([\d.]+)-([\d.]+)$', a).groups() for a in sys.argv[3:]]
ins, f = [], ''
for i, (n, a, b) in enumerate(cuts):
    ins += ['-ss', a, '-t', str(float(b) - float(a)), '-i', f'{run}/{n}.avi']
    d = float(b) - float(a)
    f += f'[{i}:v]crop=1266:584:0:0,fps=30,setpts=PTS-STARTPTS[v{i}];[{i}:a]asetpts=PTS-STARTPTS,afade=t=in:d=0.12,afade=t=out:st={d - 0.15}:d=0.15[a{i}];'
f += ''.join(f'[v{i}][a{i}]' for i in range(len(cuts))) + f'concat=n={len(cuts)}:v=1:a=1[v][x]'
tmp = f'{run}/cut.mkv'
subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', f, '-map', '[v]', '-map', '[x]', '-c:v', 'libx264', '-crf', '12', '-preset', 'veryfast', '-c:a', 'pcm_s16le', tmp], check=True)
say = lambda p: subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128=peak=true', '-vn', '-f', 'null', '-'], capture_output=True, text=True).stderr
lufs = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', say(tmp))[-1])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', f'volume={-17 - lufs}dB,alimiter=limit=0.8:level=false', '-c:v', 'libx264', '-crf', os.environ.get('CRF', '28'), '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', out], check=True)
s = say(out)
print(out, f'{os.path.getsize(out) / 1e6:.1f} MB', re.findall(r'Duration: ([\d:.]+)', s)[0], re.findall(r'I:\s+(-?[\d.]+ LUFS)', s)[-1], re.findall(r'Peak:\s+(-?[\d.]+ dBFS)', s)[-1])
