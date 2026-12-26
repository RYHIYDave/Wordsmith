"""THE CLERIC'S RUN, OLD BESIDE NEW, LARGE: out of the baked pictures themselves, over a floor that goes under each at her pace in the game (4.6 tiles a second), so that one
sees whether the foot stands.   python3 tools/cleric_stride_pair.py <old heroes dir> <new heroes dir> <out.mp4> [side:seconds ...] [--slow=4] [--list=run] [--sheet=<out.png>]
Left the old one, right the new. Several dirs may be given for one side as dir=group (another hero): <dir>=gladiator_anew."""
import os, subprocess, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from heroes6_cleric_same import load

SIDES = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side']
# (what one tile of her way is on the picture, in picture dots, from each side: skin.ts' stage, 39.19 of her lengths to a tile)
WAY = {'front': (.8165, .40825), 'toward': (0, .57735), 'frontL': (-.8165, .40825), 'sideL': (-1.1547, 0), 'backL': (-.8165, -.40825), 'away': (0, -.57735), 'back': (.8165, -.40825), 'side': (1.1547, 0)}
arg = [a for a in sys.argv[1:] if not a.startswith('--')]; opt = dict(a[2:].split('=') for a in sys.argv[1:] if a.startswith('--'))
slow, LIST, K, FPS, PACE = float(opt.get('slow', 1)), opt.get('list', 'run'), int(opt.get('times', 4)), 30, 4.6
who = []
for a in arg[:2]:
    d, g = (a.split('=') + ['cleric_anew'])[:2]; j, _, get = load(d, g); L = j['lists'][LIST]; ki = {'dungeon': 0, 'town': 1}['town' if LIST.startswith('town') else 'dungeon']
    ki = next(i for i, k in enumerate(j['keys']) if k['place'] == ('town' if LIST.startswith('town') else 'dungeon')); who.append((L, get, ki))
parts = [(p.split(':')[0], float(p.split(':')[1])) for p in arg[3:]] or [('side', 2.2), ('toward', 1.6), ('frontL', 1.4), ('back', 1.4)]
W, H = 1266, 584; PW, PH = W // 2 // K + 1, H // K; CX, CY = PW // 2, int(PH * .74)
Y, X = np.mgrid[0:PH, 0:PW]
def ground(ox, oy):
    # flagstones two tiles by one, three calm tones, a dark joint
    x, y = X - CX + ox, Y - CY + oy; a, b = x / 64 + y / 32, y / 32 - x / 64; row = np.floor(b).astype(int); a2 = a / 1.5 + (row % 2) * .5; col = np.floor(a2).astype(int)
    h = ((col * 73856093) ^ (row * 19349663)) & 7; t = np.array([[58, 56, 78], [64, 62, 86], [61, 59, 82], [68, 66, 90], [60, 58, 80], [64, 62, 84], [56, 54, 76], [62, 60, 83]], float)[h]
    joint = ((a2 - np.floor(a2)) < .03) | ((b - np.floor(b)) < .05); t[joint] = [42, 40, 60]
    return t
def frame(w, side, walked):
    L, get, ki = w; vx, vy = WAY[side]; g = ground(round(vx * 39.19 * walked), round(vy * 39.19 * walked)); i = int(round(walked / L['stride'] * L['n'])) % L['n']
    e = ((X - CX) / 17) ** 2 + ((Y - CY) / 8.5) ** 2; g = np.where((e < 1)[..., None], g * .45, g)
    a, ax, ay = get((ki, SIDES.index(side), LIST, i)); o = np.zeros((PH, PW, 4)); y0, x0 = CY - ay, CX - ax
    ys, xs = max(0, -y0), max(0, -x0); q = a[ys:, xs:][:PH - max(0, y0), :PW - max(0, x0)]; o[max(0, y0):max(0, y0) + q.shape[0], max(0, x0):max(0, x0) + q.shape[1]] = q
    al = o[..., 3:] / 255; return (g * (1 - al) + o[..., :3] * al).astype(np.uint8)
ff = subprocess.Popen(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', arg[2]], stdin=subprocess.PIPE)
sheet = []
for side, secs in parts:
    n = int(secs * FPS * slow)
    for f in range(n):
        two = [frame(w, side, f / FPS / slow * PACE).repeat(K, 0).repeat(K, 1)[:H, :W // 2] for w in who]; two = [np.pad(t, ((0, H - t.shape[0]), (0, 0), (0, 0)), 'edge') for t in two]
        two[1][:, :2] = 20; img = np.concatenate(two, 1); ff.stdin.write(img.tobytes())
        if f in (3, 7): sheet.append(img[::2, ::2])
ff.stdin.close(); ff.wait()
if 'sheet' in opt: Image.fromarray(np.concatenate([np.concatenate(sheet[i:i + 2], 1) for i in range(0, len(sheet), 2)], 0)).save(opt['sheet'])
