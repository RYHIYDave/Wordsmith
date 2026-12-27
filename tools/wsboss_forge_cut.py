#!/usr/bin/env python3
"""THE FILM OF THE FORGE, CUT OUT OF ONE RUN:  tools/wsboss_picked_film.sh <run dir> --film=forge ...; python3 tools/wsboss_forge_cut.py <run dir> <out dir> [MB]
One word on the boar, then four melds one after another, each from just before it begins to a little into its attack. Writes the_forge.mp4, sounds.json; prints the table."""
import json, re, subprocess, sys
run, out, mb = sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 9
log = open(run + '/log.txt', errors='replace').read()
first = int(re.search(r'WSFIGHT FROM (\d+)', log).group(1)) / 30.0
LONG = {'flame': 4.0, 'scald': 5.0, 'thunder': 5.7, 'fumes': 5.9, 'avalanche': 5.4}; BEFORE = 0.3
cuts = [(int(f) / 30.0 - BEFORE - first, LONG[m.split()[-1]] + BEFORE, m, float(t) - BEFORE) for f, t, m in re.findall(r'WSFRAME (\d+) ([\d.]+) ([a-z]+(?: [a-z]+)?)', log) if m.split()[-1] in LONG]
n = sum(c[1] for c in cuts); k = int(mb * 8000 / n - 130); film = out + '/the_forge.mp4'
vf = ';'.join(f'[0:v]trim={a + first:.3f}:{a + first + l:.3f},setpts=PTS-STARTPTS[v{i}];[0:a]atrim={a + first:.3f}:{a + first + l:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.05,afade=t=out:st={l - 0.25:.3f}:d=0.25[a{i}]' for i, (a, l, _, _t) in enumerate(cuts))
join = ';' + ''.join(f'[v{i}][a{i}]' for i in range(len(cuts))) + f'concat=n={len(cuts)}:v=1:a=1[v][q]'
def loud(gain):
    r = subprocess.run(['ffmpeg', '-v', 'info', '-nostats', '-i', run + '/film.avi', '-filter_complex', vf + join + f';[q]volume={gain:.2f}dB,alimiter=limit=0.8:level=false:attack=2:release=60,ebur128=peak=true[z];[v]nullsink', '-map', '[z]', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])
gain = 0.0
for _ in range(4): gain += -17 - loud(gain)
end = vf + join + f';[v]scale=1266:584:flags=neighbor,format=yuv420p[w];[q]volume={gain:.2f}dB,alimiter=limit=0.8:level=false:attack=2:release=60[z]'
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', run + '/film.avi', '-filter_complex', end, '-map', '[w]', '-map', '[z]', '-c:v', 'libx264', '-preset', 'slow', '-b:v', f'{k}k', '-maxrate', f'{2 * k}k', '-bufsize', f'{3 * k}k', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', film])
S, at = [], 0.0
for a, l, m, b in cuts:
    print(f'{at:6.1f}  {m}'); 
    S += [{'t': round(at + e['at'] - b, 2), 'name': e['name'], 'file': e['file'], 'pitch': e.get('pitch', 1.0), 'db': round(e['db'], 1)} for e in json.load(open(run + '/sounds.raw.json'))['log'] if b <= e['at'] < b + l]
    at += l
json.dump(S, open(out + '/sounds.json', 'w'), indent=1); print(f'{n:.1f} s, louder by {gain:.1f} dB, {len(S)} sounds')
