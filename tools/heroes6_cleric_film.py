# THE CLERIC'S FILMS on a floor at the true speed, each from two sides: python3 tools/heroes6_cleric_film.py <dir of game pictures> <scratch> <out dir> [name ...]
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFont, ImageChops
PL, SC, OUT = sys.argv[1:4]; ONLY = sys.argv[4:]
GO = {'front': (.8165, .408), 'side': (1.1547, 0), 'back': (.8165, -.408), 'sideL': (-1.1547, 0), 'toward': (0, .577), 'frontL': (-.8165, .408), 'backL': (-.8165, -.408), 'away': (0, -.577)}
N = {'stand': 60, 'big_in': 25, 'big_1': 12, 'big_2in': 12, 'big_2': 12, 'big_3in': 12, 'big_3': 12, 'big_go': 18, 'big_end': 19, 'tap1': 23, 'tap2': 23, 'tap3': 23, 'hold': 9, 'hold_on': 20, 'hold_end': 17, 'roll': 14, 'run': 16, 'struck_f': 12, 'struck_b': 12, 'fall': 81, 'stand_coals': 55, 'stand_chain': 39, 'town_stand': 60, 'town_walk': 24}
def play(steps):
    """steps: (move, from, to, more): every picture of it, with what is round her"""
    out, x, fell, was = [], (-125.0 if steps[1][0] == 'run' else 0.0), None, None
    for mv, a, b, *m in steps:
        m = m[0] if m else {}
        for f in range(a, b):
            s = dict(move=mv, f=f, smoke=mv not in ('run', 'roll', 'town_walk'), life=m.get('life', .45), x=x)
            if was and was[0] != mv and was[0] not in ('run', 'roll') and not m.get('fresh'): s['before'] = [was[0], was[1] - a if m.get('cut') else was[1]]
            if mv in ('tap1', 'tap2', 'tap3') and f >= 8: s['coals'] = [8, 12]
            if mv == 'big_go' and f == 9: fell = len(out)
            if fell is not None and (len(out) - fell) / 30 < 1.8: s['judge'] = max(.02, (len(out) - fell) / 30)
            if mv == 'hold' and f >= 3: s['ward'] = min(1, (f - 2) / 3)
            if mv == 'hold_on': s['ward'] = 1; s['hits'] = m.get('hits', 0) + (f - a) // 9
            if mv == 'hold_end':
                if f < 4: s['ward'] = 1; s['hits'] = 4
                elif f < 19: s['splinters'] = (f - 3.5) / 30; s['hits'] = 4
            s['life'] = {'big_2in': .55, 'big_2': .62, 'big_3in': .7, 'big_3': .8}.get(mv, s['life'])
            out.append(s)
            if mv == 'roll' and f < 9: x += 118 / 9
            if mv == 'run': x += 24 / .4 / 16 * 1.0 * (26.5 / 24)
        was = (mv, b)
    return out
F = {
 'judgement': (('front', 'back'), [('stand', 0, 8), ('big_in', 0, 24), ('big_1', 0, 24), ('big_2in', 0, 12), ('big_2', 0, 12), ('big_3in', 0, 12), ('big_3', 0, 24), ('big_go', 0, 18), ('big_end', 0, 18), ('stand', 0, 24)], (-150, -150, 210, 130), 1),
 'roll': (('side', 'front'), [('stand', 0, 6), ('run', 4, 16), ('roll', 0, 13), ('stand', 0, 14), ('roll', 0, 13), ('stand', 0, 16)], (-190, -150, 250, 110), 1),
 'fight': (('front', 'sideL'), [('stand', 0, 6), ('tap1', 0, 13), ('tap2', 0, 13), ('tap3', 0, 22), ('stand', 0, 6), ('tap1', 0, 13), ('tap2', 0, 22), ('hold', 0, 8), ('hold_on', 0, 20), ('hold_on', 0, 20, dict(hits=2)), ('hold_end', 0, 16), ('stand', 0, 6), ('struck_f', 0, 11), ('struck_b', 0, 11), ('stand', 0, 10), ('fall', 0, 80), ('fall', 80, 81), ('fall', 80, 81)], (-150, -120, 150, 100), 1),
 'at_rest': (('front', 'back'), [('stand', 0, 60), ('stand_coals', 0, 54), ('stand', 0, 20), ('stand_chain', 0, 38), ('stand', 0, 20), ('town_stand', 0, 60)], (-70, -90, 70, 40), 2),
}
bg = Image.open(f'{PL}/floor1_bare.png').convert('RGBA'); pad = Image.new('RGBA', (bg.width + 1200, bg.height + 1200), (4, 4, 12, 255)); pad.paste(bg, (600, 600))
SPOT = (633 + 600, 330 + 600); fnt = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
SAY = {'big_in': 'feet wide, the chain let out', 'big_1': 'first', 'big_2in': 'second', 'big_2': 'second', 'big_3in': 'third', 'big_3': 'third', 'big_go': 'let go', 'big_end': 'heaved free', 'tap1': 'tap: one', 'tap2': 'two', 'tap3': 'three', 'hold': 'hold: the ward', 'hold_on': 'the ward', 'hold_end': 'let go', 'struck_f': 'struck', 'struck_b': 'struck from behind', 'fall': 'she dies standing', 'roll': 'the roll', 'stand_coals': 'blows on the coals', 'stand_chain': 'winds the chain tight', 'town_stand': 'in town'}
for name, (sides, steps, box, slow) in F.items():
    if ONLY and name not in ONLY: continue
    d = f'{SC}/film_{name}'; os.makedirs(d, exist_ok=True); rows = play(steps); spec = []
    for j, sd in enumerate(sides):
        for i, s in enumerate(rows): spec.append({k: v for k, v in dict(s, name=f'{j}_{i:04d}', side=sd).items() if k != 'x'})
    n = 4; ps = []
    for i in range(n): open(f'{d}/spec{i}.json', 'w').write(json.dumps(spec[i::n])); ps.append(subprocess.Popen(['node', '--import', 'tsx', 'tools/heroes6_cleric_layers.ts', f'{d}/spec{i}.json', d]))
    if any(p.wait() for p in ps): sys.exit('the layers failed')
    w, h = box[2] - box[0], box[3] - box[1]; k = 4 if w < 200 else 2 if w < 450 else 1; k = 3 if name == 'roll' else k
    across = name != 'roll'; W, H = (2 * w * k + 8, h * k) if across else (w * k, 2 * h * k + 8)
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', f'{OUT}/{name}.mp4'], stdin=subprocess.PIPE)
    def one(i):
        s = rows[i]; im = Image.new('RGB', (W, H), (236, 234, 238))
        for j, sd in enumerate(sides):
            c = pad.crop((SPOT[0] + box[0], SPOT[1] + box[1], SPOT[0] + box[2], SPOT[1] + box[3])); gx, gy = GO[sd]; ox, oy = round(gx * s['x']) - box[0], round(gy * s['x']) - box[1]
            def lay(p, x, y): l = Image.new('RGBA', c.size); l.paste(p, (x, y)); c.alpha_composite(l)
            lay(Image.open(f'{d}/{j}_{i:04d}_floor.png').convert('RGBA'), ox - 320, oy - 270)
            sh = Image.new('RGBA', (60, 30)); ImageDraw.Draw(sh).ellipse((9, 6, 51, 23), fill=(6, 4, 18, 105)); lay(sh, ox - 30, oy - 14)
            lay(Image.open(f'{d}/{j}_{i:04d}.png').convert('RGBA'), ox - 320, oy - 270)
            im.paste(c.convert('RGB').resize((w * k, h * k), Image.NEAREST), (j * (w * k + 8), 0) if across else (0, j * (h * k + 8)))
        t = SAY.get(s['move'])
        if t: ImageDraw.Draw(im).text((14, 10), t, font=fnt, fill=(240, 238, 230), stroke_width=3, stroke_fill=(14, 12, 36))
        return im.tobytes()
    with ThreadPoolExecutor(4) as ex:
        for b0 in range(0, len(rows), 24):
            for t in ex.map(one, range(b0, min(len(rows), b0 + 24))): ff.stdin.write(t)
    ff.stdin.close(); ff.wait(); print(name, len(rows), 'pictures', f'{W}x{H}', os.path.getsize(f'{OUT}/{name}.mp4') // 1000, 'KB')
