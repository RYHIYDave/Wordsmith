#!/usr/bin/env python3
"""THE PRINCE'S FIGHT, FILMED, CUT TO A FILM: python3 tools/prince_fight_film.py <run's folder> <out folder> <name>
<run>: s.avi, log.txt, heard.json and heard_MusicOut.wav of check_prince_fight.gd (--what=fight --film=1 --bare=1 --soundlog=<run>/heard.json with --write-movie <run>/s.avi).
Writes <name>.mp4 (from the hall's first picture to the end; its loudness set to -17 LUFS, no peak over -1 dB), <name>_sounds.json {t, name, file, pitch, db, who} and
<name>_music.m4a, where the floor has a song; prints what it sounds like: his sounds a second, the hero's, the five heard most, the share of low and of high, the longest stretch without one of his."""
import collections, json, re, subprocess, sys
import numpy as np
run, out, name = sys.argv[1:4]
log = open(run + '/log.txt', errors='replace').read()
first, last = (int(re.search(r'PF FILM %s picture (\d+)' % w, log)[1]) for w in ('from', 'to'))
first += 2   # (the hall's first picture still wears the screen's own writing)
sec = (last - first) / 30
def ff(*a): return subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-y', *a], capture_output=True, text=True).stderr
cut = ['-ss', '%.4f' % (first / 30), '-t', '%.4f' % sec, '-i', run + '/s.avi']
was = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', ff(*cut, '-vn', '-af', 'ebur128', '-f', 'null', '-'))[-1])
rate = min(1050, int(11.2 * 8192 / sec - 128))
sound = 'volume=%.2fdB,alimiter=limit=0.72:attack=2:release=60:level=disabled' % (-17.0 - was)
for p in (1, 2): e = ff(*cut, '-c:v', 'libx264', '-preset', 'slow', '-b:v', '%dk' % rate, '-pass', str(p), '-passlogfile', run + '/x264', '-pix_fmt', 'yuv420p', *(['-an', '-f', 'null', '-'] if p == 1 else ['-af', sound, '-ar', '48000', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', f'{out}/{name}.mp4']))
e = ff('-i', f'{out}/{name}.mp4', '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-')
loud = float(re.findall(r'max_volume: (-?[\d.]+) dB', ff('-i', run + '/heard_MusicOut.wav', '-af', 'volumedetect', '-f', 'null', '-'))[-1])
if loud > -80: ff('-ss', '0.0667', '-t', '%.4f' % sec, '-i', run + '/heard_MusicOut.wav', '-c:a', 'aac', '-b:a', '128k', f'{out}/{name}_music.m4a')
S = []
for q in json.load(open(run + '/heard.json'))['log']:
    t = (q['at'] - first) / 30
    if not 0 <= t < sec: continue
    n, by = q['name'], ' '.join(q['by'])
    who = 'the Prince' if n.startswith('prince_') or 'prince' in by else "the hero's steps" if n.startswith('step') else 'the hero, his blows and what they do' if re.search(r'hero|hit_monster|monsters?\.gd|loot|fx', by) or n.startswith(('hurt', 'warrior_', 'ranger_')) else 'the place'
    S.append({'t': round(t, 2), 'name': n, 'file': q['file'], 'pitch': q.get('pitch', 1.0), 'db': round(q['db'], 1), 'who': who})
json.dump(S, open(f'{out}/{name}_sounds.json', 'w'), ensure_ascii=False, indent=0)
raw = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{out}/{name}.mp4', '-ac', '1', '-ar', '32000', '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(float)
P = np.zeros(4097); W = np.hanning(8192)
for i in range(0, len(raw) - 8192, 4096): P += np.abs(np.fft.rfft(raw[i:i + 8192] * W)) ** 2
f = np.fft.rfftfreq(8192, 1 / 32000); his = [s['t'] for s in S if s['who'] == 'the Prince']; gap = max((b - a, a) for a, b in zip([0] + his, his + [sec]))
print('%s: %.1f s, %.1f MB; loudness %s LUFS, peak %s dB; the Prince %.2f sounds a second, the hero %.2f; most heard: %s; middle of the sound %d Hz, under 250 Hz %d%%, over 3000 Hz %d%%; longest without a sound of his %.1f s (at %.0f); %s' % (name, sec,
    __import__('os').path.getsize(f'{out}/{name}.mp4') / 1e6, re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1], re.findall(r'Peak:\s+(-?[\d.]+) dBFS', e)[-1], len(his) / sec, sum(s['who'].startswith('the hero') for s in S) / sec,
    ', '.join('%s %d' % c for c in collections.Counter(s['name'] for s in S).most_common(5)), (P * f).sum() / P.sum(), 100 * P[f < 250].sum() / P.sum(), 100 * P[f > 3000].sum() / P.sum(), *gap, 'the song beside it' if loud > -80 else 'this floor has no song'))
