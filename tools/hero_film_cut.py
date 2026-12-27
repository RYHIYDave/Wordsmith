"""The raw film of tools/hero_film.sh cut, brought to one loudness, its sounds and its music written beside it: python3 tools/hero_film_cut.py <run dir> <out dir> <hero>"""
import collections, json, re, subprocess, sys
run, out, hero = sys.argv[1:4]
log = open(run + '/log.txt', errors='replace').read()
a, b = (int(re.search(r'^FILM %s (\d+)' % w, log, re.M)[1]) for w in ('FROM', 'TO'))
ears = int(re.search(r'^SOUNDS FROM (\d+)', log, re.M)[1])
sh = lambda *c: subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', *c], check=True)
long = float(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=duration', '-of', 'csv=p=0', run + '/f.avi']))
end = int(re.search(r'^FILM TO (\d+)', log, re.M)[1])
# (Godot writes its first picture before the first counted one; what is after the end is dark)
at, sec = (a + 1) / 30, (b - a - 1) / 30
said = subprocess.run(['ffmpeg', '-nostdin', '-ss', f'{at:.4f}', '-t', f'{sec:.4f}', '-i', run + '/f.avi', '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
loud, peak = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', said)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', said)[-1])
gain = -17.0 - loud
sh('-ss', f'{at:.4f}', '-t', f'{sec:.4f}', '-i', run + '/f.avi', '-vf', 'crop=1266:584:0:0', '-af', f'volume={gain:.2f}dB,alimiter=limit=0.84:level=false', '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-maxrate', '3400k', '-bufsize', '6800k',
   '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', f'{out}/{hero}.mp4')
OWN = {'cannoneer': 'cn_', 'assassin': 'as_', 'necromancer': 'nc_', 'gladiator': 'gl_', 'cleric': 'cl_', 'spellslinger': 'ss_', 'tinkerer': ('tk_', 'golem', 'turret', 'roller')}[hero]
heard = json.load(open(run + '/heard.json'))
rows = [{'t': round((q['at'] - a) / 30, 2), 'name': q['name'], 'file': q['file'], 'pitch': round(q.get('pitch', 1.0), 3), 'db': round(q['db'], 1),
         'who': 'the hero' if q['name'].startswith(OWN) else "the hero's voice" if q['name'].startswith(hero) else 'the game'} for q in heard['log'] if a <= q['at'] < b]
open(out + '/sounds.json', 'w').write('[\n' + ',\n'.join(json.dumps(r) for r in rows) + '\n]\n')
sh('-ss', f'{(a - ears) / 30:.4f}', '-t', f'{sec:.4f}', '-i', run + '/heard_MusicOut.wav', '-c:a', 'aac', '-b:a', '128k', out + '/fight_music.m4a')
print(f'{hero}: {sec:.2f} s; as filmed {loud} LUFS, peak {peak}; brought up by {gain:.1f} dB; {len(rows)} sounds, {len(rows) / sec:.1f} a second')
print('not heard:', heard['unheard'])
for (w, n), c in collections.Counter((r['who'], r['name']) for r in rows).most_common(): print(f'  {c:3} {w} | {n}')
