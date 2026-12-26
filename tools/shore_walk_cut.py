#!/usr/bin/env python3
"""THE WALK, cut out of its runs: tools/shore_walk_cut.py <out.mp4> <run dir>:<first frame>-<last frame> ...   (runs: --frames=<run>/f --soundlog=<run>/sounds.json, movie <run>/s.avi)
Whole pieces of whole runs, put one after another at quiet moments; each piece's sound is its own, faded over a twentieth of a second at its ends. 1266 x 584, about -17 LUFS, MB=11.6 at most.
Beside it <out>_sounds.json: every sound of it, at its second."""
import json, os, re, subprocess, sys
out, parts = sys.argv[1], []
for q in sys.argv[2:]:
    run, a, b = re.fullmatch(r'(.+):(\d+)-(\d+)', q).groups(); parts.append((run, int(a), int(b)))
FPS, tmp = 30, os.path.splitext(out)[0] + '_cut'
total = sum(b - a + 1 for _, a, b in parts) / FPS
cmd, flt, n = ['ffmpeg', '-v', 'error', '-y'], '', len(parts)
for run, a, b in parts:
    cmd += ['-framerate', str(FPS), '-start_number', str(a), '-t', f'{(b - a + 1) / FPS:.4f}', '-i', f'{run}/f/f_%05d.jpg']
for run, a, b in parts:
    cmd += ['-ss', f'{a / FPS:.4f}', '-t', f'{(b - a + 1) / FPS:.4f}', '-i', f'{run}/s.avi']
for i, (_, a, b) in enumerate(parts):
    long = (b - a + 1) / FPS
    flt += f'[{i}:v]crop=1266:584:0:0,setsar=1[v{i}];[{n + i}:a]aresample=48000,afade=t=in:d=0.05,afade=t=out:st={long - 0.06:.3f}:d=0.06,apad,atrim=0:{long:.4f}[a{i}];'
flt += ''.join(f'[v{i}][a{i}]' for i in range(n)) + f'concat=n={n}:v=1:a=1[v][a]'
wav, vid = tmp + '.wav', tmp + '.mkv'
subprocess.run(cmd + ['-filter_complex', flt, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '8', '-pix_fmt', 'yuv420p', '-c:a', 'pcm_s16le', vid], check=True)
loud = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-i', vid, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])
rate = int((float(os.environ.get('MB', '11.6')) * 8000 - 128 * total) / total)
V = ['-c:v', 'libx264', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-b:v', f'{rate}k', '-passlogfile', tmp]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vid, *V, '-pass', '1', '-an', '-f', 'null', '/dev/null'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vid, *V, '-pass', '2', '-af', f'volume={-17 - loud:.2f}dB,alimiter=limit=0.84:level=false', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', out], check=True)
log, t0 = [], 0.0
for run, a, b in parts:
    for s in json.load(open(f'{run}/sounds.json'))['log']:
        if a <= s['at'] <= b: log.append({**{k: s[k] for k in ('name', 'file', 'pitch', 'db') if k in s}, 't': round(t0 + (s['at'] - a) / FPS, 2)})
    t0 += (b - a + 1) / FPS
json.dump(log, open(os.path.splitext(out)[0] + '_sounds.json', 'w'), indent=0)
end = subprocess.run(['ffmpeg', '-hide_banner', '-i', out, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
print(f'{total:.1f} s, {os.path.getsize(out) / 1e6:.2f} MB,', *re.findall(r'(?:I:\s+-?[\d.]+ LUFS|Peak:\s+-?[\d.]+ dBFS)', end)[-2:], f'; {len(log)} sounds')
os.remove(vid)
