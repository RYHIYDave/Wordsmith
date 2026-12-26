#!/usr/bin/env python3
"""THE NEW WAY TO PLAY'S FILM (godot/scripts/check_play_film.gd).  tools/play_film.py play <dir>     the one playing, every picture kept
                                                                    tools/play_film.py marks <dir>    what happened when
                                                                    tools/play_film.py cut <dir> <out.mp4> <from-to> ...   seconds, joined"""
import copy, json, os, re, subprocess, sys, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); what, D = sys.argv[1], os.path.abspath(sys.argv[2])
if what in ('play', 'try'):  # (try: without a screen or pictures, quickly: how a playing goes)
    os.makedirs(D, exist_ok=True); x = tempfile.mkdtemp()
    u = f'{x}/godot/app_userdata/' + re.search(r'config/name="([^"]+)"', open(f'{ROOT}/godot/project.godot').read())[1]; os.makedirs(u)
    d = json.load(open(f'{ROOT}/docs/audit/2026-12-23/one-life/old_saves/normal.json')); r = d['run']
    kit = json.load(open(f'{ROOT}/godot/assets/loot/trials.json'))['trials']['warrior'][os.environ.get('KIT', '2')]
    r.update(cls='warrior', level=kit['level'], attrs=kit['attrs'], gear=kit['gear'], bag=[], front=[['fire'], ['power'], [None]], behind=[[os.environ.get('BEHIND') or None], [None], [None]], picks={}, points=0,
             talents=['greatsword'] + (['sweepingcut'] if kit['level'] >= 5 else []), way=int(os.environ.get('FLOOR', '3')), cleared=int(os.environ.get('FLOOR', '3')) - 1, depth=int(os.environ.get('FLOOR', '3')), oneLife=True, caved=True, b5Mended=True, furnace=os.environ.get('FURNACE', 'done'), asked=True, body=True, burnTut='done', words={}, meld='', gold=120, bird='', birdParts=0)
    for k in ('visit', 'endless', 'keep'): r.pop(k, None)
    d['meta'].update(classWords=['warlock', 'tinkerer', 'brawler'], taught=True)
    json.dump(d, open(f'{u}/wordsmith_save.json', 'w'))
    open(f'{u}/owned.cfg', 'w').write('[owned]\n\nclasses=["warlock", "tinkerer", "brawler"]\n')
    now = 20810 * 86400 + 8 * 3600 + (int(os.environ.get('DAY', '5')) - 1) * 86400
    seen = ['xvfb-run', '-a', 'godot', '--rendering-driver', 'opengl3', '--write-movie', f'{D}/sound.avi'] if what == 'play' else ['godot', '--headless']
    subprocess.run(['timeout', '5400'] + seen + ['--path', f'{ROOT}/godot', '--fixed-fps', '30', '--',
        '--only=playfilm', '--run=1', '--splash=0', '--phone=1266x585', '--touch=1', '--shop=fake', '--ad=fake', '--whirl1=1', f'--now={now}', f'--shots={D}',
        '--warrioranew=1', '--rangeranew=1', '--mageanew=1', '--heroglowbehind=1', '--demonhero=1', '--tinkturrets=1', '--cardstrue=1', '--talentstrue=1', '--truehand=1'],
        stdout=open(f'{D}/log.txt', 'w'), stderr=subprocess.STDOUT, env={**os.environ, 'XDG_DATA_HOME': x})
elif what == 'marks':
    for l in open(f'{D}/log.txt', errors='replace'):
        m = re.match(r'PLAYFILM (\S+) (\d+)$', l)
        if m: print(f'{int(m[2]) / 30:7.1f} {m[1]}')
        elif l.startswith('PLAYFILM') or 'SCRIPT ERROR' in l: print(l.rstrip())
else:
    t = tempfile.mkdtemp(); parts = []
    for i, c in enumerate(sys.argv[4:]):
        a, b = (float(q) for q in c.split('-')); n = round((b - a) * 30); p = f'{t}/{i:02d}.mkv'; s = n / 30
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', '30', '-start_number', str(round(a * 30)), '-i', f'{D}/fr_%06d.jpg', '-ss', f'{a:.4f}', '-i', f'{D}/sound.avi', '-map', '0:v', '-map', '1:a',
            '-frames:v', str(n), '-t', f'{s:.4f}', '-vf', 'scale=1266:584:flags=lanczos,format=yuv420p', '-af', f'afade=t=in:d=0.08,afade=t=out:st={max(0, s - .15):.3f}:d=0.15,apad,atrim=0:{s:.4f}',
            '-c:v', 'libx264', '-crf', '12', '-c:a', 'pcm_s16le', '-ar', '48000', p], check=True); parts.append(p)
    open(f'{t}/l', 'w').write(''.join(f"file '{p}'\n" for p in parts))
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', f'{t}/l', '-c:v', 'libx264', '-crf', '23', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', sys.argv[3]], check=True)
    print(sys.argv[3], os.path.getsize(sys.argv[3]) // 1024, 'KB')
