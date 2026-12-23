"""THE MOTH PAINTED ANEW: her pictures put together (check_moth_anew.gd took them).
  python3 tools/moth_anew_sheet.py <dir of --what=sides> <today's --what=look> <new --what=look> <dir of the poses, one folder each> <dir of entrance pictures> <out dir>
outline.png, look.png, poses.png."""
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sides, old, new, poses, intro, out = sys.argv[1:7]
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
INK, BG = (28, 26, 38), (198, 199, 210)
ORDER = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side']       # (round from facing down and to the right)
EIGHT = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side']
got = lambda n, k: Image.open(f'{sides}/{n}_{k}.png').convert('RGBA')
def flat(im):
    a = np.asarray(im).copy(); on = a[..., 3] > 40; a[on] = (*INK, 255); a[~on] = 0
    return Image.fromarray(a)
def paper(w, h, title):
    p = Image.new('RGB', (w, h), BG); ImageDraw.Draw(p).text((16, 10), title, INK, F(20)); return p
# --- outline
W, H = 1120, 1000
page = paper(8*600, 3*560+50, 'HER OUTLINE, one flat colour, eight sides, at one times in half: at the top of a beat; at its foot; as the ghost wing lands')
for r, n in enumerate(['top', 'foot', 'blow']):
    for k in range(8):
        im = flat(got(n, k)).resize((W//2, H//2), Image.LANCZOS)
        page.paste(im, (k*600+10, r*560+60), im)
d = ImageDraw.Draw(page)
for r in range(3):
    for k in range(8):       # (the hero, 58 dots high, at the same half size, on the floor under her)
        x, y = k*600+10+280+150, r*560+60+385+40
        d.ellipse([x-4, y-29, x+4, y-21], INK); d.polygon([(x-6, y-21), (x+6, y-21), (x+7, y-9), (x+4, y), (x-4, y), (x-7, y-9)], INK); d.line([x+6, y-18, x+17, y-6], INK, 2)
page.save(f'{out}/outline.png', optimize=True)
# --- look: today's eight sides out of the game's own sheets, the new under them; in the game; pieces
D = 'godot/assets/monsters/'
M = json.load(open(D+'moth.json'))
def today(name):
    s = EIGHT.index(name); at = M['at']
    f = next(M['frames'][at[i+3]] for i in range(0, len(at), 4) if at[i] == s and at[i+1] == 0 and at[i+2] == 0)
    p = M['parts'][f[5]]; im = Image.open(D+M['sheets'][f[0]]).convert('RGBA').crop((f[1], f[2], f[1]+f[3], f[2]+f[4]))
    c = Image.new('RGBA', (W, H)); c.paste(im, (560-int(p['ax']*2), 770-int(p['ay']*2))); return c
CW, CH = 720, 640
crop = lambda im, k=.75: im.crop((80, 90, 1040, 943)).resize((CW, CH), Image.LANCZOS)
page = paper(4*CW, 4*CH+2*610+1110, 'TODAY (above) AND ANEW (below), eight sides, the top of a beat')
for k, n in enumerate(ORDER):
    x, y = k % 4*CW, (k//4)*2*CH+40
    for im, dy in ((crop(today(n)), 0), (crop(got('top', k)), CH)):
        page.paste(im, (x, y+dy), im)
    ImageDraw.Draw(page).text((x+12, y+CH-26), n, INK, F(16))
y = 4*CH+60
for i, (p, t) in enumerate(((old, 'IN THE GAME, TODAY, one times'), (new, 'IN THE GAME, ANEW, one times'))):
    for j, q in enumerate((0, 4)):
        im = Image.open(f'{p}/look{q}.png').convert('RGB'); page.paste(im.crop((0, 0, 1266, 585)).resize((1298, 600), Image.LANCZOS), (60+j*1420, y+i*610))
    ImageDraw.Draw(page).text((30, y+i*610+560), t, (240, 240, 250), F(20))
y += 1230
def big(im, box, k, at):
    c = Image.new('RGBA', im.size, (*BG, 255)); c.alpha_composite(im); page.paste(c.convert('RGB').crop(box).resize(((box[2]-box[0])*k, (box[3]-box[1])*k), 0), at)
t, a = today('front'), got('top', 0)
big(t, (560, 390, 800, 640), 4, (10, y)); big(a, (560, 390, 800, 640), 4, (980, y))
big(a, (592, 535, 667, 618), 12, (1950, y))
ImageDraw.Draw(page).text((20, y+1010), 'today, four times', INK, F(20))
ImageDraw.Draw(page).text((1000, y+1010), 'anew, four times', INK, F(20)); ImageDraw.Draw(page).text((1960, y+1010), 'anew, twelve times', INK, F(20))
page.save(f'{out}/look.png', optimize=True)
# --- poses
P = ['ghost/ghost_0', 'ghost/ghost_1', 'ghost/ghost_2', 'ghost/ghost_4', 'hush/hush_1', 'hush/hush_3', 'eclipse/eclipse_1', 'eclipse/eclipse_2', 'phantoms/phantoms_0', 'phantoms/phantoms_2',
     'down/down_1', 'down/down_2', 'unwriting/unwriting_0', 'unwriting/unwriting_1', 'unwriting/unwriting_3', 'die/die_120', 'die/die_290', 'die/die_340', 'die/die_400', 'die/die_430']
A = ['ghost wing: hauled up', 'ghost wing: lands', 'ghost wing: her scales leave her', 'and hang, and let go', 'the hush: the wrench', 'the hush: settled', 'eclipse: the eyes open', 'eclipse: strikes', 'phantoms: shut', 'phantoms: out',
     'she comes down', 'down', 'the unwriting: reared', 'the unwriting: down', 'the unwriting: the ring', 'the scream', 'bare ribs', 'the fur gone', 'two eyes', 'the last of her']
I = [f'{intro}/i{k}.png' for k in range(4)]
w, h = 820, 379
page = Image.new('RGB', (4*w, 6*h), (0, 0, 0))
for i, f in enumerate([f'{poses}/{p}.png' for p in P] + I):
    page.paste(Image.open(f).convert('RGB').resize((w, h), Image.LANCZOS), (i % 4*w, i//4*h))
    s = A[i] if i < len(A) else ['her entrance: her wings over the flame', 'her entrance: it parts', 'her entrance: she opens', 'her entrance: torn open'][i-len(A)]
    dr = ImageDraw.Draw(page); dr.rectangle([i % 4*w+330, i//4*h+h-22, i % 4*w+330+10*len(s)+14, i//4*h+h], (10, 10, 18)); dr.text((i % 4*w+337, i//4*h+h-20), s, (235, 235, 245), F(15))
page.save(f'{out}/poses.png', optimize=True)
