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
# (SOUNDS=1: the lists of its sounds alone, the film left as it is)
ONLY = os.environ.get('SOUNDS') == '1'
# (its sound at about -17 LUFS, no peak over -1 dB)
m = subprocess.run(['ffmpeg', '-nostdin', *common, '-af', 'ebur128', '-vn', '-f', 'null', '-'], capture_output=True, text=True).stderr
loud = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1]); level = ['-af', f'volume={float(os.environ.get("LUFS", "-17")) - loud:.2f}dB,alimiter=limit=0.62:level=0:attack=2:release=60']
print(f'{loud} LUFS as it was')
for p in () if ONLY else (1, 2):
    run('ffmpeg', '-nostdin', '-v', 'error', '-y', *common, '-vf', size, '-c:v', 'libx264', '-preset', 'medium', '-b:v', rate, '-maxrate', '2600k', '-bufsize', '5200k', '-pix_fmt', 'yuv420p', '-pass', str(p), '-passlogfile', f'{raw}/p',
        *(['-an', '-f', 'null', '/dev/null'] if p == 1 else [*level, '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', f'{out}/film.mp4']))
if os.path.exists(f'{raw}/sounds.json'):
    q = json.load(open(f'{raw}/sounds.json'))['log']
    who = lambda s: 'the fight' if any(k in ' '.join(s.get('by', [])) for k in ('crier', 'cantor', 'pair/', 'duet', 'sewer', 'snipper', 'hand.gd', 'boss_cine', 'boss_voices', 'scraper', 'quill')) or (s.get('by') or [''])[0].startswith(('ph_hall', 'ph_fight', 'physician.gd', 'monsters.gd:speak')) else 'the hero and the rest'
    q = [{'t': round(s['at'] - A / 30, 2), 'name': s['name'], 'file': s['file'], 'db': round(s['db'], 1), 'pitch': s.get('pitch', 1), 'who': who(s)} for s in q if A / 30 <= s['at'] <= B / 30 and s['db'] > -60]
    json.dump(q, open(f'{out}/sounds.json', 'w'), indent=0)
    his = [s for s in q if s['who'] == 'the fight']
    print(f'{len(q)} sounds, {len(q) * 30 / (B - A):.1f} a second; of the fight itself {len(his) * 30 / (B - A):.2f} a second')
w = f'{raw}/sounds_MusicOut.wav'
if os.path.exists(w):
    late = (A - marks['music']) / 30
    run('ffmpeg', '-nostdin', '-v', 'error', '-y', *(['-ss', f'{late:.3f}'] if late > 0 else []), '-t', f'{(B - A) / 30:.3f}', '-i', w, '-c:a', 'aac', '-b:a', '128k', f'{out}/fight_music.m4a')
print({k: round((v - A) / 30, 1) for k, v in marks.items()}, f'{(B - A) / 30:.1f} s, {os.path.getsize(out + "/film.mp4") / 1e6:.1f} MB')
