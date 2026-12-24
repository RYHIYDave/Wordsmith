# THE MOUNTAIN'S SECOND HALF, their film: python3 tools/mountain2_film.py <scratch> <out.mp4> [crf] [the kinds]. Out of the frames and the sound of check_mountain_two.gd
# --part=film --shots=<scratch>/shots, one run a kind (<scratch>/film_<kind>.log, <scratch>/shots/<kind>.avi; the logs' CUT lines say which frames).
import re, subprocess, sys
S, OUT, CRF = sys.argv[1], sys.argv[2], (sys.argv[3:] or ['23'])[0]
cuts = []
for k in (sys.argv[4:] or ['qgolem', 'crawler', 'scorpion', 'deer', 'spawn', 'drowned']):
    a, b = re.findall(r'CUT \w+ (\d+) (\d+)', open(f'{S}/film_{k}.log').read())[-1]
    cuts.append((k, int(a) + 1, int(b) - 3))
inp, flt = [], []
for i, (k, a, b) in enumerate(cuts):
    n = str((b - a) / 30)
    inp += ['-framerate', '30', '-start_number', str(a), '-t', n, '-i', f'{S}/shots/film_{k}/f%05d.jpg', '-ss', str(a / 30), '-t', n, '-i', f'{S}/shots/{k}.avi']
    flt.append(f'[{2*i}:v]crop=1266:584:0:0,setsar=1,format=yuv420p[v{i}];[{2*i+1}:a]aresample=44100,aformat=channel_layouts=stereo[a{i}]')
n = len(cuts)
f = ';'.join(flt) + ';' + ''.join(f'[v{i}][a{i}]' for i in range(n)) + f'concat=n={n}:v=1:a=1[v][a]'
subprocess.check_call(['ffmpeg', '-v', 'error', '-y'] + inp + ['-filter_complex', f, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', CRF, '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', OUT])
print(n, 'cuts', sum(b - a for _, a, b in cuts) / 30, 's')
