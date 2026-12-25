"""Cuts one run of tools/clean_film.sh: <raw dir> <out dir>. The marks are FILM <picture> <what> on the run's log: begin, fight, falls, end."""
import json, os, re, subprocess, sys
raw, out = sys.argv[1:3]
log = open(f'{out}/run.log', errors='replace').read()
marks = {}
for n, w in re.findall(r'^FILM (\d+) (.+)$', log, re.M): marks.setdefault(w.strip(), int(n))
A, B = marks['begin'] + int(os.environ.get('SKIP', '0')), marks['end']
run = lambda *a: subprocess.run(a, check=True)
size = 'crop=1266:584:0:0'
common = ['-ss', f'{A / 30:.3f}', '-t', f'{(B - A) / 30:.3f}', '-i', f'{raw}/f.avi']
rate = os.environ.get('RATE', '1150k')
for p in (1, 2):
    run('ffmpeg', '-nostdin', '-v', 'error', '-y', *common, '-vf', size, '-c:v', 'libx264', '-preset', 'medium', '-b:v', rate, '-maxrate', '2600k', '-bufsize', '5200k', '-pix_fmt', 'yuv420p', '-pass', str(p), '-passlogfile', f'{raw}/p',
        *(['-an', '-f', 'null', '/dev/null'] if p == 1 else ['-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', f'{out}/film.mp4']))
if os.path.exists(f'{raw}/sounds.json'):
    q = json.load(open(f'{raw}/sounds.json'))
    q = [{'t': round((s['frame'] - A) / 30, 2), **{k: v for k, v in s.items() if k not in ('frame', 't')}} for s in q if A <= s.get('frame', 0) <= B]
    json.dump(q, open(f'{out}/sounds.json', 'w'), indent=0)
m = re.search(r'^FILMMUSIC from (\d+) at ([-\d.]+)', log, re.M)
if m and os.path.exists(f'{raw}/music.wav'):
    late = (A - int(m[1])) / 30
    run('ffmpeg', '-nostdin', '-v', 'error', '-y', *(['-ss', f'{late:.3f}'] if late > 0 else []), '-t', f'{(B - A) / 30:.3f}', '-i', f'{raw}/music.wav', '-af', f'volume={m[2]}dB', '-c:a', 'aac', '-b:a', '128k', f'{out}/fight_music.m4a')
print({k: round((v - A) / 30, 1) for k, v in marks.items()}, f'{(B - A) / 30:.1f} s, {os.path.getsize(out + "/film.mp4") / 1e6:.1f} MB')
