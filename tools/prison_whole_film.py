# THE FIVE FLOORS AS ONE FILM: tools/prison_whole_film.py <folder with film1 to film5> <out.mp4>
# Each folder is one run of `--only=prisonwhole --floor=N` with `--write-movie <folder>/s.avi` (check_prison_whole.gd): its filmed frames, its sound, and its
# log's marks. Of each floor four pieces out of that one run: the first step in, the fight, the floor's great thing, his entrance's great moment.
import os, re, subprocess, sys
src, out = sys.argv[1:3]
# (floor: a piece's mark, from how many seconds after it, how long; "boss": by his scene's own clock)
CUT = {
    1: [('in', 0.0, 4.6), ('fight', 0.8, 6.6), ('great', 0.6, 4.4), ('boss', 3.0, 7.2)],
    2: [('in', 0.0, 4.4), ('fight', 0.8, 6.6), ('great', 0.0, 4.6), ('boss', 0.4, 6.6)],
    3: [('in', 0.0, 4.0), ('fight', 0.8, 6.0), ('great', 1.6, 6.4), ('boss', 0.6, 5.6)],
    4: [('in', 0.0, 6.0), ('fight', 0.8, 6.2), ('great', 0.4, 3.4), ('boss', 3.4, 6.8)],
    5: [('in', 0.0, 4.4), ('fight', 0.8, 6.2), ('great', 0.4, 5.0), ('boss', 2.6, 6.8)],
}
parts, whole = [], 0.0
for f, L in CUT.items():
    d = f'{src}/film{f}'
    log = open(f'{d}/log.txt', errors='replace').read()
    marks = {m[1]: int(m[2]) for m in re.finditer(r'^FILM (\w+) (\d+)', log, re.M) if m[1] != 'cut'}
    ends = sorted(int(x) for x in re.findall(r'^FILM \w+ (\d+)', log, re.M))
    cine = re.search(r'^CINE (\d+) ([\d.]+)', log, re.M)
    for k, at, long in L:
        a = round(int(cine[1]) - float(cine[2]) * 30 + at * 30) if k == 'boss' else marks[k] + 1 + round(at * 30)
        n = round(long * 30)
        stop = min((e for e in ends if e > a), default=a + n)
        n = min(n, stop - a)
        while not os.path.exists(f'{d}/f{a + n - 1:06d}.jpg'):
            n -= 1
        p = f'{src}/part{f}_{k}.mp4'
        s = n / 30
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-start_number', str(a), '-i', f'{d}/f%06d.jpg', '-ss', str(a / 30), '-i', f'{d}/s.avi', '-map', '0:v', '-map', '1:a', '-frames:v', str(n), '-t', str(s),
                        '-vf', 'crop=1266:584:0:0', '-af', f'afade=t=in:d=0.12,afade=t=out:st={s - 0.2}:d=0.2', '-c:v', 'libx264', '-crf', '22', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-ar', '48000', '-b:a', '128k', p], check=True)
        parts.append(p)
        whole += s
        print(f, k, a, round(s, 1), 's')
open(f'{src}/list.txt', 'w').write(''.join(f"file '{p}'\n" for p in parts))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{src}/list.txt', '-c', 'copy', '-movflags', '+faststart', out], check=True)
print(round(whole, 1), 's in all')
