#!/usr/bin/env python3
"""A FILM OF FIGHTS FROM FAR, cut out of runs that tools/ranged_runs.sh kept picture by picture (FILM=1).
  tools/far_film.py moves <dir> <boss> <hero>                what he does and when, in seconds of the fight, with who was struck
  tools/far_film.py sheet <dir> <boss> <hero> <from> <to> <out.jpg> [every, s: 1]   a contact sheet of a stretch
  tools/far_film.py cut <out.mp4> <dir>/<boss>/<hero>:<from>-<to>[,<from>-<to>...] ...   hard cuts, its own sound under it, about -17 LUFS, peak under -1 dB"""
import glob, json, os, re, subprocess, sys, tempfile
FPS = 30


def run_of(d, boss, hero):
    log = f'{d}/far_{boss}_{hero}_1.log'
    first, r = 0, None
    for l in open(log, errors='replace'):
        if l.startswith('RANGEDFILM from'):
            first = int(l.split()[-1])
        if l.startswith('RANGED {'):
            r = json.loads(l[7:]); break
    return first, r, f'{d}/f_{boss}_{hero}', f'{d}/{boss}_{hero}.avi'


def moves(d, boss, hero):
    first, r, _, _ = run_of(d, boss, hero)
    n = len(glob.glob(f'{d}/f_{boss}_{hero}/f_*.jpg'))
    print(f'first picture {first}, {n} pictures ({n / FPS:.0f} s)' + (f"; {r['t']} s, {r['why']}, worst {100 * r['worst']:.0f}%" if r else '; the fight is not over'))
    if r:
        for m in r['moves']:
            print(f"  {m['t']:5.1f} to {m['end']:5.1f}  {m['id']:<14}{m['d']:4.1f} off  " + ('STRUCK' if m['hit'] else 'moved him' if m['moved'] else '-'))


def frame(first, t):
    return first + round(t * FPS)


if sys.argv[1] == 'moves':
    moves(*sys.argv[2:5])
elif sys.argv[1] == 'sheet':
    from PIL import Image, ImageDraw
    d, boss, hero, a, b, out = sys.argv[2:8]
    every = float(sys.argv[8]) if len(sys.argv) > 8 else 1.0
    first, _, pics, _ = run_of(d, boss, hero)
    ims, t = [], float(a)
    while t <= float(b):
        f = f'{pics}/f_{frame(first, t):05d}.jpg'
        if os.path.exists(f):
            im = Image.open(f).convert('RGB').resize((633, 292)); ImageDraw.Draw(im).text((6, 4), f'{t:.1f}', fill=(255, 255, 0)); ims.append(im)
        t += every
    o = Image.new('RGB', (633 * 4, 292 * ((len(ims) + 3) // 4)))
    for i, im in enumerate(ims):
        o.paste(im, ((i % 4) * 633, (i // 4) * 292))
    o.save(out, quality=86); print(len(ims), 'pictures', o.size)
elif sys.argv[1] == 'cut':
    out = sys.argv[2]
    with tempfile.TemporaryDirectory(dir=os.path.dirname(os.path.abspath(out))) as tmp:
        lines, sounds, n = [], [], 0
        for part in sys.argv[3:]:
            where, spans = part.rsplit(':', 1)
            d, boss, hero = where.rsplit('/', 2)
            first, _, pics, avi = run_of(d, boss, hero)
            for s in spans.split(','):
                a, b = (frame(first, float(x)) for x in s.split('-'))
                have = [i for i in range(a, b) if os.path.exists(f'{pics}/f_{i:05d}.jpg')]
                lines += [f"file '{os.path.abspath(pics)}/f_{i:05d}.jpg'\nduration {1 / FPS:.6f}" for i in have]
                w = f'{tmp}/{len(sounds)}.wav'
                long = len(have) / FPS
                # (its own sound, a breath of fading at both ends of a stretch, that no cut clicks)
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{have[0] / FPS:.4f}', '-t', f'{long:.4f}', '-i', avi, '-vn', '-ac', '2', '-ar', '48000', '-af', f'afade=t=in:d=0.05,afade=t=out:st={max(0.0, long - 0.12):.3f}:d=0.12,apad=whole_dur={long:.4f}', w], check=True)
                sounds.append(w); n += len(have)
        open(f'{tmp}/v.txt', 'w').write('\n'.join(lines) + '\n'); open(f'{tmp}/a.txt', 'w').write(''.join(f"file '{w}'\n" for w in sounds))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{tmp}/a.txt', '-c:a', 'pcm_s16le', f'{tmp}/a.wav'], check=True)
        said = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'{tmp}/a.wav', '-af', 'loudnorm=I=-17:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
        L = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', said).group(0))
        fix = f"loudnorm=I=-17:TP=-1.5:LRA=11:measured_I={L['input_i']}:measured_TP={L['input_tp']}:measured_LRA={L['input_lra']}:measured_thresh={L['input_thresh']}:offset={L['target_offset']}:linear=true,aresample=48000"
        # (as large as MB says, 11.4, in two passes: flat colours and hard edges want more dots than a photograph)
        rate = int((float(os.environ.get('MB', '11.4')) * 8e6 / (n / FPS) - 128e3) * 0.985)
        pic = ['-vf', f'fps={FPS},crop=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-preset', os.environ.get('PRESET', 'slow'), '-tune', 'animation', '-b:v', str(rate), '-maxrate', str(rate * 3), '-bufsize', str(rate * 6), '-pix_fmt', 'yuv420p', '-passlogfile', f'{tmp}/pass']
        look = ['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{tmp}/v.txt']
        subprocess.run(look + pic + ['-pass', '1', '-an', '-f', 'null', '-'], check=True)
        subprocess.run(look + ['-i', f'{tmp}/a.wav', '-af', fix] + pic + ['-pass', '2', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-shortest', out], check=True)
    e = subprocess.run(['ffmpeg', '-hide_banner', '-i', out, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    print(f"{out}: {n / FPS:.1f} s, {os.path.getsize(out) / 1e6:.1f} MB, {re.findall(r'I: +(-?[0-9.]+) LUFS', e)[-1]} LUFS, peak {re.findall(r'Peak: +(-?[0-9.]+) dBFS', e)[-1]} dB")
