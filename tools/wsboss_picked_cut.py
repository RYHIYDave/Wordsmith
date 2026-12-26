#!/usr/bin/env python3
"""THE FILM OF THE WARPED WORDSMITH AS PICKED, CUT OUT OF ONE RUN:  python3 tools/wsboss_picked_cut.py <run dir of tools/wsboss_picked_film.sh> <out dir> <MB> [seconds left off its head] [and its end]
From the first close picture of his entrance to a moment after his staff has fallen (what drops, and the hero's line, come after it). Writes he_fights.mp4, sounds.json, fight_music.m4a; prints the table."""
import collections, json, re, subprocess, sys
run, out, mb = sys.argv[1], sys.argv[2], float(sys.argv[3])
log = open(run + '/log.txt', errors='replace').read()
first = int(re.search(r'WSFIGHT FROM (\d+)', log).group(1)) / 30.0
began = json.load(open(run + '/sounds.raw.json'))
a = min(e['at'] for e in began['log'] if e['name'] == 'anvil') - 0.05 + (float(sys.argv[4]) if len(sys.argv) > 4 else 0)
die = float(re.search(r'WSFIGHT ([\d.]+) death', log).group(1))
# (to the last picture before he is gone and what he drops lies there)
n = (int(re.search(r'WSFIGHT GONE AT (\d+)', log).group(1)) - 1) / 30.0 - first - a - (float(sys.argv[5]) if len(sys.argv) > 5 else 0)
moves = [(float(t), m) for t, m in re.findall(r'WSFIGHT ([\d.]+) ([a-z]+(?: [a-z]+)?), his life', log)]
name = {'charge': 'the boar\'s charge', 'gore': 'the boar\'s tusks', 'stomp': 'the boar\'s stomp', 'fall': 'the boar\'s death', 'winded': 'he reels', 'spent': 'he is spent', 'death': 'his end'}
S = []
for e in began['log']:
    t = e['at'] - a
    if not 0 <= t < n: continue
    by = ' '.join(e['by']); now = [m for q, m in moves if q <= e['at'] + 0.05]
    who = 'his entrance' if 'boss_cine' in by else 'the hero' if re.search(r'hero|brawler|check_boss', by) and 'ws' not in by.split(' ')[0] else 'the hall' if 'last_hall' in by else ('he, in ' + name.get(now[-1], now[-1]) if now else 'he') if re.search(r'ws_|wsboss|boss_voices', by) else 'the hero, or the game'
    S.append({'t': round(t, 2), 'name': e['name'], 'file': e['file'], 'pitch': e.get('pitch', 1.0), 'db': round(e['db'], 1), 'who': who})
json.dump(S, open(out + '/sounds.json', 'w'), ensure_ascii=False, indent=1)
k = int(mb * 8000 / n - 100); film = out + '/he_fights.mp4'
# (his loudness: -17 LUFS over the whole film, no peak over -1.5 dB; measured first, then one gain and a limiter for the peaks)
sound = ['ffmpeg', '-v', 'info', '-nostats', '-ss', f'{a + first:.3f}', '-t', f'{n:.3f}', '-i', run + '/film.avi', '-vn', '-af']
def loud(chain): return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(sound + [chain + 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])
gain = -17 - loud('')
for _ in range(3): gain += -17 - loud(f'volume={gain:.2f}dB,alimiter=limit=0.8:level=false:attack=2:release=60,')
af = ['-af', f'volume={gain:.2f}dB,alimiter=limit=0.8:level=false:attack=2:release=60']; print(f'louder by {gain:.1f} dB')
v = ['-vf', 'scale=1266:584:flags=neighbor,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-b:v', f'{k}k']
at = ['ffmpeg', '-v', 'error', '-y', '-ss', f'{a + first:.3f}', '-t', f'{n:.3f}', '-i', run + '/film.avi']
subprocess.check_call(at + v + ['-pass', '1', '-passlogfile', run + '/pass', '-an', '-f', 'mp4', '/dev/null'])
subprocess.check_call(at + v + ['-pass', '2', '-passlogfile', run + '/pass', *af, '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', film])
subprocess.check_call(at + ['-vn', *af, '-ac', '1', '-ar', '44100', run + '/film.wav'])
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a + first:.3f}', '-t', f'{n:.3f}', '-i', 'godot/assets/music/music_title.ogg', '-c:a', 'aac', '-b:a', '128k', out + '/fight_music.m4a'])
his = [s for s in S if s['who'].startswith(('he', 'his'))]
print(f'{n:.1f} s; his sounds {len(his) / n:.2f} a second, all {len(S) / n:.2f}; the most often:', collections.Counter(s['name'] for s in S).most_common(5))
for (q, m), (z, _) in zip(moves, moves[1:] + [(a + n, '')]): print(f'{q - a:6.1f}  {m:18} {z - q:4.1f} s till the next')
