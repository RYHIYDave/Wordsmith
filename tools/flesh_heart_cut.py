# The film cut from one run, its sound list and its music cut the same: python3 tools/flesh_heart_cut.py <run dir> <seed> <out dir> [from-to,from-to ...]   (seconds of the fight left out)
import json, os, re, subprocess as sp, sys
R, SEED, OUT = sys.argv[1:4]; skip = [tuple(map(float, q.split('-'))) for q in (sys.argv[4].split(',') if len(sys.argv) > 4 and sys.argv[4] else [])]
log = open(f'{R}/fight_{SEED}.log').read(); f0, f1 = (int(re.search(rf'^FLESHFIGHT {w} (\d+)', log, re.M)[1]) for w in ('FROM', 'OVER')); whole = (f1 - f0) / 30
keep, t = [], 0.0
for a, b in skip: keep.append((t, a)); t = b
keep.append((t, whole))
def cut(src, dst, off, video):
    k = len(keep); parts = ''.join((f'[0:v]trim={a+off}:{b+off},setpts=PTS-STARTPTS,crop=1266:584:0:0[v{i}];' if video else '') + f'[0:a]atrim={a+off}:{b+off},asetpts=PTS-STARTPTS,afade=t=in:d=0.04,afade=t=out:st={b-a-0.04}:d=0.04[a{i}];' for i, (a, b) in enumerate(keep))
    join = ''.join((f'[v{i}]' if video else '') + f'[a{i}]' for i in range(k)) + f'concat=n={k}:v={int(video)}:a=1' + ('[v][a]' if video else '[a]')
    out = ['-map', '[v]', '-c:v', 'libx264', '-preset', 'slow', '-b:v', os.environ.get('KBPS', '740') + 'k', '-maxrate', '2400k', '-bufsize', '6000k', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'] if video else []
    sp.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', src, '-filter_complex', parts + join + f';[a]volume={os.environ.get("GAIN", "0")}dB[s]', '-map', '[s]', *out, '-c:a', 'aac', '-b:a', '128k' if video else '96k', dst], check=True)
cut(f'{R}/fight_{SEED}.avi', f'{OUT}/he_fights.mp4', f0 / 30, True); 
# (sfx_log.gd tapes the music's bus from the first picture of the check on: as long before his waking as it is longer than the fight)
w = f'{R}/sounds_{SEED}_MusicOut.wav'; long_ = float(sp.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', w], capture_output=True, text=True).stdout); cut(w, f'{OUT}/fight_music.m4a', max(0.0, long_ - whole), False)
def at(t):
    s = 0.0
    for a, b in keep:
        if a <= t < b: return s + t - a
        s += b - a
rows = [{'t': round(at(q['at'] / 30), 2), 'name': q['name'], 'file': q['file'], 'pitch': round(q['pitch'], 3), 'db': round(q['db'], 1)} for q in json.load(open(f'{R}/sounds_{SEED}.json'))['log'] if at(q['at'] / 30) is not None]
json.dump(rows, open(f'{OUT}/sounds.json', 'w'), indent=0); long = sum(b - a for a, b in keep)
his = [q for q in rows if q['name'].startswith('flesh') and not q['name'].startswith('flesh3_x')]
from collections import Counter
print(f'{long:.1f} s, {len(rows)} sounds; his {len(his) / long:.2f} a second; ' + ', '.join(f'{n} {c}' for n, c in Counter(q['name'] for q in his).most_common(5)))
