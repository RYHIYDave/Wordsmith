# THE FILM of the Warrior's roll, big moves and new blows: true speed, two sides at once (facing right; and from behind), on two of the new floors.
#   python3 tools/warrior_moves_big_film.py <scratch> <out.mp4>     (<scratch>/f/<weapon>_<side or away>: tools/warrior_moves_big_film.ts; <scratch>/fl/plates_*: tools/warrior_moves_big_page.py)
import os, subprocess, sys
from multiprocessing import Pool
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from warrior_moves_big_fx import *
S, OUT = sys.argv[1:3]; W, H = 1266, 584; FT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 24)
SIDES = (('side', 'pit', (300, 160, 616, 452), (92, 176)), ('away', 'eyrie', (440, 170, 756, 462), (158, 226)))
jobs = []; R = {}
for arm in ('sword', 'axe', 'hammer'):
    for sd in ('side', 'away'): R[arm, sd] = json.load(open(f'{S}/f/{arm}_{sd}/run.json'))
    jobs += [(arm, i) for i in range(len(R[arm, 'side']))]
P = {n: Image.open(f'{S}/fl/plates_{n}.png').convert('RGB') for n in ('pit', 'eyrie')}
def one(job):
    n, (arm, i) = job; o = Image.new('RGB', (W, H))
    for j, (sd, pl, box, foot) in enumerate(SIDES):
        im = P[pl].crop(box); t = R[arm, sd][i]; at = (foot[0] + t['x'], foot[1] + t['y'])
        # (the view goes with him once he is past the middle)
        over = max(0, at[0] - 190) if sd == 'side' else 0
        if over: im = P[pl].crop((box[0] + int(over), box[1], box[2] + int(over), box[3])); at = (at[0] - int(over), at[1])
        k = 24 * (1 - min(.4, t['lift'] / 260)); im = shade(im, (at[0] + 2, at[1] + 1), k, k * .42)
        b = sweep(im.size, t['path'], at, last=22) if t['path'] else None
        if b: im.paste(b[0], (0, 0), b[0])
        put(im, Image.open(f'{S}/f/{arm}_{sd}/{i}.png').convert('RGBA'), (t['ax'], t['ay'] + t['lift']), at)
        if b: im.paste(b[1], (0, 0), b[1])
        o.paste(im.resize((632, 584), 0), (j * 634, 0))
    ImageDraw.Draw(o).text((W / 2, 8), R[arm, 'side'][i]['say'], fill=(255, 255, 255), font=FT, anchor='ma', stroke_width=4, stroke_fill=(14, 12, 36)); o.save(f'{S}/ff/{n:04d}.png'); return n
if __name__ == '__main__':
    os.makedirs(f'{S}/ff', exist_ok=True)
    for f in os.listdir(f'{S}/ff'): os.remove(f'{S}/ff/{f}')
    with Pool(4) as p: p.map(one, list(enumerate(jobs)), 8)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', f'{S}/ff/%04d.png', '-c:v', 'libx264', '-crf', '20', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT], check=True)
    at = 0
    for a in ('sword', 'axe', 'hammer'): print(a, at); at += len(R[a, 'side'])
    print('FILM', len(jobs) / 30, 's', os.path.getsize(OUT) // 1024, 'KB')
