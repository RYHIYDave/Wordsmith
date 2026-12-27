# The film out of one run (tools/censor_film.sh): the pictures the check kept, the movie's own sound from the frame they begin at, its level set; the list of sounds; the music by itself.
import glob, json, os, re, subprocess, sys
run, out, name = sys.argv[1:]
log = open(run + '/log').read()
first = int(re.search(r'WALKS IN (\d+)', log).group(1))
n = len(glob.glob(run + '/f/f_*.jpg'))
# (FROM=fight: without the walk to him and his entrance, from the fight's first moment on, the scene's two bars just gone)
skip = int(re.search(r'CENSFIGHT FROM (\d+)', log).group(1)) - first + 8 if os.environ.get('FROM') == 'fight' else 0
first, n = first + skip, n - skip
snd = f'atrim={first / 30}:{(first + n) / 30},asetpts=PTS-STARTPTS'
sh = lambda a: subprocess.run(a, check=True, capture_output=True, text=True).stderr
level = lambda src, f: [float(re.findall(p, sh(['ffmpeg', '-hide_banner', '-i', src, '-af', f + 'ebur128=peak=true', '-vn', '-f', 'null', '-']))[-1]) for p in (r'I:\s+(-?[\d.]+) LUFS', r'Peak:\s+(-?[\d.]+) dBFS')]
loud, peak = level(run + '/f.avi', snd + ',')
gain = -17.0 - loud
sh(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-start_number', str(skip), '-i', run + '/f/f_%05d.jpg', '-i', run + '/f.avi', '-filter_complex',
    f'[1:a]{snd},volume={gain}dB,alimiter=limit=0.72:level=false:attack=2:release=60[a];[0:v]crop=1266:584:0:0,format=yuv420p[v]', '-map', '[v]', '-map', '[a]',
    '-c:v', 'libx264', '-preset', 'slow', '-b:v', f'{int(10.6 * 8192 / (n / 30) - 150)}k', '-maxrate', '2400k', '-bufsize', '4800k', '-c:a', 'aac', '-b:a', '144k', '-movflags', '+faststart', '-shortest', f'{out}/{name}.mp4'])
S = json.load(open(run + '/sounds.json'))
who = lambda e: 'the hero' if any(b.startswith('hero') for b in e['by'][:3]) else 'the Censor' if any('censor' in b or 'monster' in b or 'boss' in b for b in e['by']) else (e['by'][0].split(':')[0] if e['by'] else '')
L = [{'t': round((e['at'] - skip) / 30, 2), 'name': e['name'], 'file': e['file'], 'pitch': e.get('pitch', 1), 'db': round(e['db'], 1), 'who': who(e), 'move': e['act']} for e in S['log'] if e['at'] >= skip]
open(f'{out}/{name}.sounds.json', 'w').write('[\n' + ',\n'.join(json.dumps(e) for e in L) + '\n]\n')
sh(['ffmpeg', '-y', '-loglevel', 'error', '-i', run + '/sounds_MusicOut.wav', '-c:a', 'aac', '-b:a', '128k', f'{out}/{name}.music.m4a'])
print('film %.1f s, %.1f MB; it was %.1f LUFS, peak %.1f; is' % (n / 30, os.path.getsize(f'{out}/{name}.mp4') / 1e6, loud, peak), *level(f'{out}/{name}.mp4', ''))
his = [e for e in L if e['who'] == 'the Censor']
from collections import Counter
print('his sounds a second %.2f' % (len(his) / (n / 30)), Counter(e['name'] for e in his).most_common(5), 'not heard', S['unheard'])
