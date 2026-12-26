#!/usr/bin/env python3
"""THE PORTAL RUN'S FILM (godot/scripts/check_portal_play_film.gd).  tools/portal_play_film.py play <dir> [flags]   the one playing, its pictures kept, its sound
                                                                       tools/portal_play_film.py try <dir> [flags]    the same without a screen: how it goes
                                                                       tools/portal_play_film.py marks <dir>          what happened when (seconds)
                                                                       tools/portal_play_film.py cut <dir> <out.mp4> <from-to> ...   seconds, joined (<another dir>@<from-to>: out of another playing)
GAME=<a frozen copy>: tools/freeze.sh; FPS=60: pictures a second, where another check kept them (tools/portal_fall_film.sh)"""
import glob, json, os, re, subprocess, sys, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); what, D = sys.argv[1], os.path.abspath(sys.argv[2]); FPS = int(os.environ.get('FPS', '30'))
if what in ('play', 'try'):
    os.makedirs(D, exist_ok=True); x = tempfile.mkdtemp()
    seen = ['xvfb-run', '-a', 'godot', '--rendering-driver', 'opengl3', '--write-movie', f'{D}/sound.avi'] if what == 'play' else ['godot', '--headless']
    subprocess.run(['timeout', '7000'] + seen + ['--path', os.environ.get('GAME', f'{ROOT}/godot'), '--fixed-fps', '30', '--', '--only=playfilm', '--portalrun=1', '--splash=0', '--phone=1266x585', '--touch=1',
        '--shop=fake', '--ad=fake', '--truehand=1', '--race=1', f'--shots={D}'] + sys.argv[3:], stdout=open(f'{D}/log.txt', 'w'), stderr=subprocess.STDOUT, env={**os.environ, 'XDG_DATA_HOME': x})
elif what == 'marks':
    told = set()
    for l in open(f'{D}/log.txt', errors='replace'):
        if 'SCRIPT ERROR' in l and l in told: continue
        told.add(l)
        m = re.match(r'PLAYFILM (\S+) (\d+)$', l)
        if m: print(f'{int(m[2]) / 30:7.1f} {m[1]}')
        elif l.startswith('PLAYFILM') or 'SCRIPT ERROR' in l: print(l.rstrip())
else:
    t = tempfile.mkdtemp(); parts = []
    for i, c in enumerate(sys.argv[4:]):
        src, c = c.rsplit('@', 1) if '@' in c else (D, c)
        a, b = (float(q) for q in c.split('-')); n = round((b - a) * FPS); p = f'{t}/{i:02d}.mkv'; s = n / FPS; f0 = round(a * FPS)
        lost = [k for k in range(f0, f0 + n) if not os.path.exists(f'{src}/fr_{k:06d}.jpg')]
        assert not lost, f'{c}: {len(lost)} pictures are not there, from {lost[0] / FPS:.1f} s'
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', str(FPS), '-start_number', str(f0), '-i', f'{src}/fr_%06d.jpg', '-ss', f'{a:.4f}', '-i', f'{src}/sound.avi', '-map', '0:v', '-map', '1:a',
            '-frames:v', str(n), '-t', f'{s:.4f}', '-vf', 'scale=1266:584:flags=lanczos,format=yuv420p', '-af', f'afade=t=in:d=0.08,afade=t=out:st={max(0, s - .15):.3f}:d=0.15,apad,atrim=0:{s:.4f}',
            '-c:v', 'libx264', '-crf', '12', '-c:a', 'pcm_s16le', '-ar', '48000', p], check=True); parts.append(p)
    open(f'{t}/l', 'w').write(''.join(f"file '{p}'\n" for p in parts)); whole = f'{t}/whole.mkv'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', f'{t}/l', '-c', 'copy', whole], check=True)
    def loud(chain, f):
        said = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', f'{chain}loudnorm=print_format=json', '-vn', '-f', 'null', '-'], capture_output=True, text=True).stderr
        return json.loads(said[said.rindex('{'):])
    # (as loud as the owner's films are: one gain for all of it, only a peak over -1.5 dB held)
    gain = -17.0 - float(loud('', whole)['input_i'])
    hold = lambda g: f'volume={g}dB,alimiter=limit=0.80:level=disabled:attack=2:release=60'
    gain += -17.0 - float(loud(hold(gain) + ',', whole)['input_i'])
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', whole, '-af', hold(gain) + ',aresample=48000', '-c:v', 'libx264', '-crf', os.environ.get('CRF', '24'), '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k',
        '-movflags', '+faststart', sys.argv[3]], check=True)
    m = loud('', sys.argv[3]); print(sys.argv[3], os.path.getsize(sys.argv[3]) // 1024, 'KB,', m['input_i'], 'LUFS, peak', m['input_tp'])
