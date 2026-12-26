#!/usr/bin/env python3
"""ONE RUN OF HIS FIGHT AS A FILM: python3 tools/chief_anew_film.py <run's folder> <out.mp4> [cut_from cut_to]...
<run> holds log.txt (CHIEFFIGHT lines), run.avi (--write-movie, for the sound) and frames/f_NNNNN.jpg, named by the frame drawn. The film begins two seconds
before his arrival and ends as the fight's check does; pairs of seconds after it leave stretches of the walk in out."""
import re, subprocess, sys, os
run, out = sys.argv[1:3]
log = open(run + '/log.txt', errors='replace').read()
ln = [m.groups() for m in re.finditer(r'CHIEFFIGHT (\d+) ([\d.]+) (\S+)', log)]
scene = next((int(f) for f, t, w in ln if w == 'scene'), int(ln[0][0])); last = int(re.findall(r'CHIEFFIGHT (\d+) (?:DONE|END)', log)[-1])
lead = int(float(os.environ.get('LEAD', '2.4')) * 30); a = scene - lead
cuts = [(a, int(float(os.environ['TO']) * 30) + a if 'TO' in os.environ else last)]
frames = sorted(int(re.search(r'f_(\d+)', f).group(1)) for f in os.listdir(run + '/frames'))
# (never before the first picture there is, or the sound would run ahead of it)
cuts = [(max(cuts[0][0], frames[0]), cuts[0][1])]
have = set(frames)
with open(run + '/list.txt', 'w') as f:
    prev = None
    for i in range(cuts[0][0], cuts[0][1]):
        if i in have: prev = i
        if prev is not None: f.write(f"file '{run}/frames/f_{prev:05d}.jpg'\nduration 0.0333333\n")
n = cuts[0][1] - cuts[0][0]
# (MB=11.4: in two passes, to that size)
kbit = float(os.environ['MB']) * 8000 / (n / 30) - 104 if 'MB' in os.environ else 0
if kbit:
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', run + '/list.txt', '-t', f'{n / 30:.4f}', '-an', '-vf', 'fps=30,crop=1266:584:0:0', '-c:v', 'libx264', '-b:v', f'{kbit:.0f}k', '-preset', os.environ.get('PRESET', 'fast'), '-pix_fmt', 'yuv420p', '-pass', '1', '-passlogfile', run + '/pass', '-f', 'null', '-'])
# (LUFS=-17: as loud as that, measured over the stretch that is cut)
gain = []
if 'LUFS' in os.environ:
    said = subprocess.run(['ffmpeg', '-hide_banner', '-ss', f'{cuts[0][0] / 30:.4f}', '-t', f'{n / 30:.4f}', '-i', run + '/run.avi', '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    loud, peak = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', said)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', said)[-1]); up = float(os.environ['LUFS']) - loud
    print(f'as recorded {loud} LUFS, peak {peak} dB; {up:+.1f} dB'); gain = ['-af', f'volume={up:.2f}dB']
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', run + '/list.txt', '-ss', f'{cuts[0][0] / 30:.4f}', '-t', f'{n / 30:.4f}', '-i', run + '/run.avi', '-map', '0:v', '-map', '1:a',
    '-vf', 'fps=30,crop=1266:584:0:0', '-c:v', 'libx264', *(['-b:v', f'{kbit:.0f}k', '-pass', '2', '-passlogfile', run + '/pass'] if kbit else ['-crf', os.environ.get('CRF', '23')]), '-preset', os.environ.get('PRESET', 'fast'), '-pix_fmt', 'yuv420p', *gain, '-c:a', 'aac', '-b:a', '96k' if kbit else '128k', '-shortest', '-movflags', '+faststart', out])
open(out + '.from', 'w').write('%d %d' % (cuts[0][0], n))
print(out, n / 30, 's', os.path.getsize(out) / 1e6, 'MB')
