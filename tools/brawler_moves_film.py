# THE BRAWLER'S MOVES AS A SMALL FILM (no game: his pictures over the floor of his pages, twice as big, 30 a second, the true speed): the three punches and the three kicks as they
# follow each other, the uppercut, the roll, a hundred fists with its end, a hundred kicks, struck, his fall; each from two sides; then the great blow at a third of the speed.
#   python3 tools/brawler_moves_film.py <scratch dir of brawler_moves_pages.sh> <out.mp4>
import sys, json, math, os, subprocess
from PIL import Image, ImageDraw, ImageFont
from brawler_moves_kit import ROOT
from brawler_moves_fx import swept, crack, rgba, shade, muzzle
S, OUT = sys.argv[1], sys.argv[2]; D = f'{S}/film'; os.makedirs(D, exist_ok=True)
SQ = Image.open(f'{S}/fl/sq.png').convert('RGB'); T = 32 / math.sqrt(2 / 3); W, H = 633, 292
# (which way a tile forward goes on the picture, by the side he is seen from: due east, down to the right, up to the left)
WAY = {'side': (45.25, 0), 'front': (32, 16), 'toward': (0, 22.6), 'backL': (-32, -16), 'sideL': (-45.25, 0), 'away': (0, -22.6)}
LEN = {'jab': 28, 'cross': 28, 'hook': 32, 'uppercut': 46, 'roundkick': 36, 'push': 44, 'spinkick': 50, 'roll': 13, 'big_in': 14, 'big_end': 48, 'struck_f': 16, 'struck_b': 16, 'fall': 90}
# a blow's own sheet: tip, root, from picture, to picture, how many pictures back
SHEET = {'jab': None, 'cross': None, 'hook': ('handL', 'shoulderL', 15, 19, 1.6), 'uppercut': ('handR', 'shoulderR', 15, 19, 3), 'roundkick': ('toeL', 'kneeL', 16, 19, 2), 'push': ('toeR', 'kneeR', 17, 20, 1.8), 'spinkick': ('toeR', 'kneeR', 15, 17, 1.8), 'big_end': ('handR', 'shoulderR', 11, 16, 3.4)}
def seq(*m): return [(x, f) for x in m for f in range(LEN[x])]
def loop(m, n, long): return [(m, f % long) for f in range(n)]
st = lambda n: loop('stand', n, 60)
PLAN = []
for sd, at in (('side', (470, 330)), ('front', (430, 290))):
    PLAN += [('PUNCH: tap, tap, tap', sd, at, st(6) + seq('jab', 'cross', 'hook') + st(5), 1), ('KICK: hold, hold, hold', sd, at, st(6) + seq('roundkick', 'push', 'spinkick') + st(5), 1)]
PLAN += [('PUNCH with the uppercut', 'side', (470, 330), st(4) + seq('jab', 'cross', 'uppercut') + st(6), 1)]
for sd, at in (('side', (400, 330)), ('backL', (720, 400))): PLAN += [('THE ROLL', sd, at, loop('run', 10, 16) + seq('roll') + loop('run', 10, 16) + seq('roll') + st(10), 1)]
for sd, at in (('side', (440, 340)), ('front', (430, 290))): PLAN += [('SWIPE AND HOLD: A HUNDRED FISTS', sd, at, st(4) + seq('big_in') + loop('big_on', 24, 18) + loop('big_walk', 48, 36) + seq('big_end') + st(8), 1)]
PLAN += [('A HUNDRED KICKS (his tree)', 'side', (480, 340), loop('kicks_on', 54, 18), 1), ('STRUCK: from in front, from behind', 'front', (560, 330), st(4) + seq('struck_f') + st(8) + seq('struck_b') + st(8), 1),
         ('HIS FALL', 'front', (600, 330), st(6) + seq('fall') + [('fall', 90)] * 20, 1), ('THE LAST ONE, at a third of the speed', 'side', (520, 340), seq('big_end')[:34], 3)]
# (painted: every picture once, three jobs at once)
need = {}
for _, sd, _, fr, _ in PLAN:
    for m, f in fr:
        s = SHEET.get(m); need[(m, sd, f)] = f'{m}:{sd}:{f}' + (f':{s[0]}:{s[1]}:{s[4]}' if s and s[2] <= f <= s[3] else '')
subprocess.run(['npx', 'esbuild', 'tools/brawler_moves_pics.ts', '--bundle', '--platform=node', '--format=esm', f'--outfile={D}/pics.mjs', '--log-level=error'], cwd=ROOT, check=True)
ks = sorted(need); jobs = [subprocess.Popen(['node', f'{D}/pics.mjs', f'{D}/{j}'] + [f'{m}_{sd}_{f}={need[(m, sd, f)]}' for m, sd, f in ks[j * len(ks) // 3:(j + 1) * len(ks) // 3]], cwd=ROOT) for j in range(3)]
assert not any(j.wait() for j in jobs)
INFO = {}
for j in range(3):
    for n, v in json.load(open(f'{D}/{j}/pics.json')).items(): INFO[n] = (f'{D}/{j}/{n}.png', v)
carry = json.loads(subprocess.run(['npx', 'tsx', '-e', "import {NEW_MOVES} from './src/art/brawler_moves_anew'; import {carryAt} from './src/dev/veteran_moves'; const o:any={}; for (const k of Object.keys(NEW_MOVES)) o[k]=Array.from({length:NEW_MOVES[k].long+1},(_,f)=>carryAt(NEW_MOVES[k],f)); console.log(JSON.stringify(o))"], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
carry['kicks_on'] = [[0.6 * T * f / 18, 0] for f in range(19)]
pipe = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1266x584', '-r', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
FT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 24); CR, CO = crack(44); n = 0
CV = {'big_walk': 36, 'big_on': 18, 'run': 16, 'kicks_on': 18, 'stand': 60}
for title, sd, (x, y), fr, slow in PLAN:
    fx, fy = WAY[sd]; base = 0.0; hit = None; cam = max(0, min(1266 - W, x + (150 if fx > 0 else -150 if fx < 0 else 0) - W // 2)), max(60, min(584 - H, y - 190))
    for i, (m, f) in enumerate(fr):
        if i and (fr[i - 1][0] != m or f == 0): base += carry[fr[i - 1][0]][min(len(carry[fr[i - 1][0]]) - 1, fr[i - 1][1] + 1)][0] / T if fr[i - 1][0] != 'fall' else 0
        go = base + carry[m][min(f, len(carry[m]) - 1)][0] / T; X, Y = x + fx * go, y + fy * go; img = SQ.crop((cam[0], cam[1], cam[0] + W, cam[1] + H)); P = lambda a, b: (round(a - cam[0]), round(b - cam[1]))
        path, v = INFO[f'{m}_{sd}_{f}']
        if m in ('spinkick', 'big_end') and f == (16 if m == 'spinkick' else 11): hit = (i, X + (fx * .75 if m == 'spinkick' else 0), Y + (fy * .75 if m == 'spinkick' else 0))
        t = (i - hit[0]) if hit else 99
        if t < 9: img.paste(rgba(CR[t][1]), P(hit[1] - CO[0], hit[2] - CO[1]), rgba(CR[t][1]))
        img = shade(img, P(X + 3, Y + 1), 25, 10)
        if 'path' in v:
            a, (ox, oy) = swept(v['path'], 6, 1.35); a = rgba(a); img.paste(a, P(X - v['ax'] + ox, Y - v['ay'] + oy), a)
        p = Image.open(path).convert('RGBA'); img.paste(p, P(X - v['ax'], Y - v['ay']), p)
        if (m, f) in (('jab', 12), ('jab', 13), ('cross', 14), ('cross', 15)):
            h = v['handL' if m == 'jab' else 'handR']; L = math.hypot(fx, fy); pk = muzzle(fx / L, fy / L - .15, .45 if m == 'jab' else .6, 5, 4); q = rgba(pk[0][1 + f % 2]); img.paste(q, P(X - v['ax'] + h[0] + fx / L * 8 - pk[1][0], Y - v['ay'] + h[1] + fy / L * 8 - pk[1][1]), q)
        if t < 9: img.paste(rgba(CR[t][0]), P(hit[1] - CO[0], hit[2] - CO[1]), rgba(CR[t][0]))
        big = img.resize((1266, 584), Image.NEAREST); d = ImageDraw.Draw(big); w = d.textlength(title, FT); d.rectangle([633 - w / 2 - 12, 8, 633 + w / 2 + 12, 44], fill=(16, 14, 34)); d.text((633 - w / 2, 11), title, (240, 240, 250), FT)
        b = big.tobytes()
        for _ in range(slow): pipe.stdin.write(b); n += 1
pipe.stdin.close(); assert pipe.wait() == 0
print('FILM', OUT, n, 'pictures,', round(n / 30, 1), 's,', os.path.getsize(OUT) // 1024, 'KB')
