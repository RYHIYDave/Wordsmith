# A WHOLE FILM OF THE MIST WOLF AS ONE SHEET: a picture every two seconds, as small as it is on the phone, under each its second and the three words for what one sees
# (tools/mist_wolf_seen_film.sh made the film).
#   python3 tools/wolf_seen_film_sheet.py <frames dir> <the film's log> <out.jpg> <title> [every]
# Beside it, <out>.md: the same words second by second, each thing he does as it begins.
import os, re, sys
from PIL import Image, ImageDraw, ImageFont
D, LOG, OUT, TITLE = sys.argv[1:5]; EVERY = float(sys.argv[5]) if len(sys.argv) > 5 else 2.0
FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
BG, INK, SOFT, RED = (236, 235, 240), (28, 24, 40), (92, 88, 110), (166, 28, 74)
fs = sorted(f for f in os.listdir(D) if f.endswith('.jpg')); long_ = len(fs) / 30
# (in [ ] the film's own second)
log = open(LOG, errors='replace').read(); A = float(re.search(r'THE FIGHT FROM [\d.]+ s, \[([\d.]+)\]', log)[1])
plays = [(float(a), b.strip(), c) for b, c, a in re.findall(r'WOLFPLAY +[\d.]+ s: ([a-z ]+?) \(([a-zA-Z ]+)\); \[([\d.]+)\]', log)]
ends = [(b, float(a)) for b, a in re.findall(r'WOLFEND ([a-z]+) at \[([\d.]+)\]', log)]
end = float(re.search(r'WOLFPLAY its end at \[([\d.]+)\]', log)[1])
def words(t):
    if t < 0.7: return 'an empty lake'
    if t < 2.7: return 'something swims there'
    if t < A: return 'he steps out'
    if t > end:
        return {'lands': 'he lands', 'thrown': 'thrown back', 'turns': 'he looks up', 'stands': 'he looks up', 'goes': 'wind takes him', 'hangs': 'two eyes hang', 'last': 'two eyes hang', 'clear': 'the lake, empty'}[([e for e, s in ends if s <= t + 0.02] or ['lands'])[-1]]
    w = [p for p in plays if p[0] <= t + 0.02]
    if not w: return 'he circles me'
    s, what, now = w[-1]; u = t - s
    if what == 'cry': return 'he stands there' if u < 0.45 else 'he howls' if u < 1.75 else 'the ice falls'
    if what == 'skid': return 'he hits ice' if 'slam' in now else 'he skids'
    if what == 'fall': return 'he falls down' if u < 1.3 else 'he gets up'
    if what == 'ring': return 'mist closes in' if u < 0.9 else 'eyes circle me'
    return {'hunt': 'he circles me', 'crouch': 'he crouches', 'pounce': 'he leaps', 'runby round': 'he runs round', 'runby in': 'he cuts in', 'runby slash': 'he slashes past', 'into': 'he hides away', 'bank': 'eyes come nearer', 'fall': 'he falls down', 'run': 'he runs off', 'up': 'he climbs up', 'down': 'he leaps down', 'haul': 'he drags me'}[what]
W, H, C, CAP = 633, 292, 3, 26
ts = [i * EVERY for i in range(int(long_ / EVERY) + 1) if i * EVERY < long_]
im = Image.new('RGB', (C * (W + 8) + 8, 84 + (len(ts) + C - 1) // C * (H + CAP + 8) + 4), BG); d = ImageDraw.Draw(im)
d.text((8, 8), TITLE, font=FN(24), fill=INK)
S = re.search(r'WOLFSECS of ([\d.]+) s: (.*)', log)
d.text((8, 44), f'The fight {S[1]} s: {S[2]}.', font=FN(16, False), fill=SOFT)
for i, t in enumerate(ts):
    x, y = 8 + i % C * (W + 8), 84 + i // C * (H + CAP + 8)
    im.paste(Image.open(os.path.join(D, fs[round(t * 30)])).convert('RGB').crop((0, 0, 1266, 584)).resize((W, H), Image.Resampling.LANCZOS), (x, y))
    d.text((x, y + H + 4), '%d s' % round(t), font=FN(15, False), fill=SOFT); d.text((x + 52, y + H + 4), words(t), font=FN(15), fill=RED)
at = sorted({0.0, 0.7, 2.7, *(p[0] for p in plays), *(p[0] + 0.5 for p in plays if p[1] == 'cry'), *(p[0] + 1.75 for p in plays if p[1] == 'cry'), *(p[0] + 0.9 for p in plays if p[1] == 'ring'), *(p[0] + 1.3 for p in plays if p[1] == 'fall'), end + 0.03, *(s for e, s in ends)})
at = [t for t in at if t < long_ and not (t > end + 0.03 and any(abs(t - p[0]) < 0.01 for p in plays))]
said = []
for t in at:
    w = words(t + 0.03)
    if w == 'eyes circle me' and any(p[1] == 'fall' and 0 <= t - p[0] for p in plays[-1:]): continue
    if not said or said[-1][1] != w: said.append((t, w))
open(OUT.rsplit('.', 1)[0] + '.md', 'w').write(f'# {TITLE}: SECOND BY SECOND\n\nThe fight {S[1]} s: {S[2]}.\n\n| second | what one sees |\n|---|---|\n' + ''.join(f'| {t:.1f} | {w} |\n' for t, w in said))
im.save(OUT, quality=86); print(OUT, im.size, os.path.getsize(OUT) // 1024, 'KB')
