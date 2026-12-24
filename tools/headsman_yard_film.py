# THE HEADSMAN IN HIS WIDE YARD, FILM AND SOUND LIST: from one run of `--only=headsmanfight --what=whole --soundlog=<dir>/heard.json --write-movie <dir>/film.avi`
#   python3 tools/headsman_yard_film.py <dir with film.avi, heard.json, log> <out dir> [last second] [seconds cut off its head]
import collections, json, os, re, subprocess, sys
src, out = sys.argv[1:3]
log = open(src + '/log', errors='replace').read()
a = int(re.search(r'FILM BEGINS AT FRAME (\d+)', log)[1]); b = int(re.search(r'FILM ENDS AT FRAME (\d+)', log)[1])
start, secs = a / 30, (b - a) / 30
head = float(sys.argv[4]) if len(sys.argv) > 4 else 0.0
if len(sys.argv) > 3: secs = min(secs, float(sys.argv[3]))
start += head; secs -= head
os.makedirs(out, exist_ok=True)
rate = int(11.2 * 8 * 1000 / secs) - 128
f = out + '/he_fights.mp4'
cut = ['-ss', f'{start:.3f}', '-t', f'{secs:.3f}', '-i', src + '/film.avi', '-vf', f'crop=1266:584:0:0,setsar=1,fade=out:st={secs - .5:.2f}:d=0.5', '-r', '30', '-c:v', 'libx264', '-preset', 'slow', '-b:v', f'{rate}k', '-pix_fmt', 'yuv420p']
for n in ('1', '2'):
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', *cut, '-pass', n, '-passlogfile', src + '/pass', *(['-an', '-f', 'null', '/dev/null'] if n == '1' else ['-c:a', 'aac', '-ar', '44100', '-ac', '2', '-b:a', '112k', '-movflags', '+faststart', f])])
def who(q):
    by = q['by'][0] if q['by'] else ''
    if q['name'].startswith('headsman') or 'headsman_fight' in by: return "a head of his" if q['name'] in ('headsman_teeth',) else 'he'
    if 'headsman_head' in by: return 'a head of his'
    if 'boss_cine' in by or 'boss_cines' in by: return 'his entrance'
    return 'the hero or the place'
L = [{'t': round(q["at"] / 30 - head, 2), 'name': q['name'], 'file': q['file'], 'pitch': q['pitch'], 'db': q['db'], 'who': who(q), 'by': (q['by'] or [''])[0]} for q in json.load(open(src + '/heard.json'))['log'] if head <= q["at"] / 30 <= head + secs]
json.dump(L, open(out + '/sounds.json', 'w'), indent=0)
n = collections.Counter(q['who'] for q in L)
print(f'{secs:.1f} s, {os.path.getsize(f) / 1e6:.1f} MB; sounds a second:', {k: round(v / secs, 2) for k, v in n.items()}, 'most often:', collections.Counter(q['name'] for q in L).most_common(5))
