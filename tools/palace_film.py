# THE PALACE'S SMALL ONES ANEW, their film: python3 tools/palace_film.py <scratch> <out.mp4>. Out of the frames and the sound of
# check_palace_small.gd --part=film (three runs: a swan,servants,order ; b lady,order_1 ; c order_2,rshadow; their logs' CUT lines say which frames).
import re, subprocess, sys
S, OUT = sys.argv[1], sys.argv[2]
cuts = []
for r, d in (('a', 'film_swan_servants_order'), ('b', 'film_lady_order_1'), ('c', 'film_order_2_rshadow')):
    for k, a, b in re.findall(r'CUT (\w+) (\d+) (\d+)', open(f'{S}/run_film_{r}.log').read()):
        cuts.append((r, d, int(a) + 1, int(b) - 3))
inp, flt = [], []
for i, (r, d, a, b) in enumerate(cuts):
    inp += ['-framerate', '30', '-start_number', str(a), '-t', str((b - a) / 30), '-i', f'{S}/shots/{d}/f%05d.jpg']
    inp += ['-ss', str(a / 30), '-t', str((b - a) / 30), '-i', f'{S}/shots/{r}.avi']
    flt.append(f'[{2*i}:v]crop=1266:584:0:0,setsar=1,format=yuv420p[v{i}];[{2*i+1}:a]aresample=44100,aformat=channel_layouts=stereo[a{i}]')
n = len(cuts)
f = ';'.join(flt) + ';' + ''.join(f'[v{i}][a{i}]' for i in range(n)) + f'concat=n={n}:v=1:a=1[v][a]'
subprocess.check_call(['ffmpeg', '-v', 'error', '-y'] + inp + ['-filter_complex', f, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', '23', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', OUT])
print(n, 'cuts', sum(b - a for _, _, a, b in cuts) / 30, 's')
