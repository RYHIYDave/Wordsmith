"""The scenes of tools/free_roll_film.sh cut out of their raw films, laid one behind the other, brought to one loudness, their sounds written beside it: python3 tools/free_roll_film_cut.py <run dir> <out dir>"""
import collections, glob, json, os, re, subprocess, sys
run, out = sys.argv[1:3]
sh = lambda *c: subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', *c], check=True)
names = [l.split('|')[0] for l in open(run + '/scenes.txt') if l.strip()]
rows, parts, now = [], [], 0.0
for n in names:
    d = f'{run}/{n}'
    if not os.path.exists(d + '/f.avi') or not os.path.exists(d + '/heard.json'): print('NOT THERE:', n); continue
    log = open(d + '/log.txt', errors='replace').read()
    a, b = int(re.findall(r'^FILM FROM (\d+)', log, re.M)[-1]), int(re.findall(r'^FILM TO (\d+)', log, re.M)[-1])
    # (Godot writes its first picture before the first counted one; each scene brought near the others' loudness, no more than 6 dB either way)
    at, sec = (a + 1) / 30, (b - a - 1) / 30
    cut = ('-ss', f'{at:.4f}', '-t', f'{sec:.4f}', '-i', d + '/f.avi')
    said = subprocess.run(['ffmpeg', '-nostdin', *cut, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    loud = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', said)[-1])
    gain = max(-6.0, min(6.0, -20.0 - loud))
    sh(*cut, '-vf', 'crop=1266:584:0:0', '-af', f'volume={gain:.2f}dB,afade=t=in:d=0.04,afade=t=out:st={sec - 0.08:.3f}:d=0.08', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '8', '-pix_fmt', 'yuv420p', '-c:a', 'pcm_s16le', '-ar', '48000', '-ac', '2', f'{d}/cut.mkv')
    long = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{d}/cut.mkv']))
    heard = json.load(open(d + '/heard.json'))
    rows += [{'t': round(now + (q['at'] - a) / 30, 2), 'scene': n, 'name': q['name'], 'file': q['file'], 'db': round(q['db'], 1)} for q in heard['log'] if a <= q['at'] < b]
    print(f'{n}: {sec:.2f} s from {now:.2f}; {loud} LUFS, {gain:+.1f} dB'); parts.append(f'{d}/cut.mkv'); now += long
open(run + '/list.txt', 'w').write(''.join(f"file '{p}'\n" for p in parts))
sh('-f', 'concat', '-safe', '0', '-i', run + '/list.txt', '-c', 'copy', run + '/all.mkv')
said = subprocess.run(['ffmpeg', '-nostdin', '-i', run + '/all.mkv', '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
gain = -17.0 - float(re.findall(r'I:\s+(-?[\d.]+) LUFS', said)[-1])
rate = min(3400, int(11.2 * 8000 / max(1.0, now)) - 160)
sh('-i', run + '/all.mkv', '-af', f'volume={gain:.2f}dB,alimiter=limit=0.72:level=false', '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-maxrate', f'{rate}k', '-bufsize', f'{rate * 2}k', '-pix_fmt', 'yuv420p', '-r', '30',
   '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out + '/the_roll.mp4')
said = subprocess.run(['ffmpeg', '-nostdin', '-i', out + '/the_roll.mp4', '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
print(f"THE ROLL: {now:.1f} s, {os.path.getsize(out + '/the_roll.mp4') / 1e6:.1f} MB, {re.findall(r'I: +(-?[0-9.]+) LUFS', said)[-1]} LUFS, peak {re.findall(r'Peak: +(-?[0-9.]+) dBFS', said)[-1]} dB, {len(rows)} sounds")
open(out + '/sounds.json', 'w').write('[\n' + ',\n'.join(json.dumps(r) for r in rows) + '\n]\n')
