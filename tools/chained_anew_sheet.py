# THE CHAINED ONE PAINTED ANEW, HIS SHEETS (docs/audit/2026-12-23/chained3): from what is baked and from pictures of the running game.
#   python3 tools/chained_anew_sheet.py look <out.png> <shots of today> <shots of the new>      today above, new below: eight sides at four times, one of each at twelve; both in the game
#   python3 tools/chained_anew_sheet.py states <out.png> <shots of the new>                     his three states side by side, standing and walking, at three times; all three at one time
#   python3 tools/chained_anew_sheet.py poses <out.png> <shots of the new>                      his moves from the running game
#   python3 tools/chained_anew_sheet.py outline <out.png>                                       all of him in one flat colour, eight sides, three states, at one times beside the hero
import json, sys, functools, subprocess, tempfile, os
from PIL import Image, ImageDraw, ImageFont
D = 'godot/assets/monsters/'
SIDES = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side']
ROUND = ['toward', 'front', 'side', 'away', 'back', 'backL', 'sideL', 'frontL']
BG = (30, 28, 41)
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)

@functools.lru_cache(None)
def fig(name):
    d = json.load(open(D + name + '.json'))
    info = json.load(open(D + ('chained_anew_lists.json' if 'anew' in name else 'lists.json')))[name]['lists']
    ink = Image.open(D + 'chained_anew_ink.png').convert('RGBA') if 'anew' in name else None
    at = {(d['at'][i], info[d['at'][i + 1]]['name'], d['at'][i + 2]): d['at'][i + 3] for i in range(0, len(d['at']), 4)}
    return d, at, ink
@functools.lru_cache(6)
def sheet(f): return Image.open(D + f).copy()
def pic(name, lst, side, i):
    d, at, ink = fig(name)
    s, x, y, w, h, p = d['frames'][at[(SIDES.index(side), lst, i)]]
    im = sheet(d['sheets'][s]).crop((x, y, x + w, y + h))
    if ink:
        pal = [ink.getpixel((k, 0)) for k in range(256)]
        o = Image.new('RGBA', im.size); o.putdata([pal[v] for v in im.tobytes()]); im = o
    q = d['parts'][p]
    return im.convert('RGBA'), round(q['ax'] * 2), round(q['ay'] * 2)
def cell(size, foot, items, k):
    c = Image.new('RGB', size, BG)
    for (im, ax, ay), dx in items:
        im = im.resize((im.width * k, im.height * k), Image.NEAREST)
        c.paste(im, (foot[0] + dx * k - ax * k, foot[1] - ay * k), im)
    return c
def text(im, xy, s, n=26): ImageDraw.Draw(im).text(xy, s, font=F(n), fill=(236, 230, 214))
def grab(d, n, box=None):
    im = Image.open(f'{d}/{n}.png').convert('RGB')
    return im.crop(box) if box else im

what, out = sys.argv[1:3]
if what == 'look':
    old, new = sys.argv[3:5]
    W, CW, CH = 3400, 850, 860
    im = Image.new('RGB', (W, 60 + 4 * CH + 2160 + 640), BG)
    for r, (nm, tag) in enumerate([('chained', 'TODAY'), ('chained_anew0', 'NEW')]):
        for j, s in enumerate(ROUND):
            im.paste(cell((CW, CH), (CW // 2 + 10, CH - 180), [(pic(nm, 'idle', s, 0), 0)], 4), ((j % 4) * CW, 50 + (r * 2 + j // 4) * CH))
        text(im, (24, 60 + r * 2 * CH), tag, 40)
    y = 60 + 4 * CH
    for r, nm in enumerate(['chained', 'chained_anew0']): im.paste(cell((1700, 2160), (820, 1740), [(pic(nm, 'idle', 'front', 0), 0)], 12), (r * 1700, y))
    text(im, (24, y + 10), 'TODAY', 40); text(im, (1724, y + 10), 'NEW', 40)
    y += 2160
    for r, (d, tag) in enumerate([(old, 'TODAY, as the phone shows it'), (new, 'NEW')]): im.paste(grab(d, 'look00'), (200 + r * 1500, y + 46)); text(im, (200 + r * 1500, y + 6), tag, 28)
elif what == 'outline':
    CW, CH = 330, 325
    im = Image.new('RGB', (CW * 8, 50 + (CH + 30) * 3), BG)
    h = json.load(open('godot/assets/heroes/warrior.json')); f = h['frames'][0]; q = h['parts'][f[5]]
    hero = Image.open('godot/assets/heroes/' + h['sheets'][f[0]]).convert('RGBA').crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
    flat = Image.new('RGBA', hero.size, (92, 196, 214, 255)); flat.putalpha(hero.getchannel('A').point(lambda v: 255 if v == 255 else 0))
    for k, t in enumerate(['IN ALL HIS CHAINS', 'THE LEFT ONE TORN', 'FREE OF THE BALL']):
        o = tempfile.mktemp('.png')
        subprocess.run(['node', '--import', 'tsx', 'tools/chained_anew_look.ts', o, '1', ','.join(f'{k}:idle:0:{s}' for s in ROUND)], check=True, env={**os.environ, 'FLAT': '206,200,216', 'BG': ','.join(map(str, BG)), 'CROP': '160,490,110,435'})
        im.paste(Image.open(o).convert('RGB'), (0, 50 + k * (CH + 30)))
        for j in range(8): im.paste(flat, (j * CW + 262 - round(q['ax'] * 2), 50 + k * (CH + 30) + 236 - round(q['ay'] * 2)), flat)
        text(im, (12, 44 + k * (CH + 30)), t, 22)
elif what == 'states':
    new = sys.argv[3]
    CW, CH = 760, 850
    im = Image.new('RGB', (CW * 4, 60 + CH * 3 + 640), BG)
    names = ['IN ALL HIS CHAINS', 'THE LEFT ONE TORN', 'FREE OF THE BALL']
    cols = [('idle', 'front', 'from the front'), ('idle', 'side', 'a side'), ('idle', 'back', 'behind'), ('walk', 'side', 'walking')]
    for f in range(3):
        for c, (l, s, t) in enumerate(cols):
            i = [6, 4, 0][f] if l == 'walk' else 2
            im.paste(cell((CW, CH), (CW // 2 - 70, CH - 190), [(pic(f'chained_anew{f}', l, s, i), 0)], 3), (c * CW, 60 + f * CH))
            if f == 0: text(im, (c * CW + 20, 14), t, 26)
        text(im, (20, 64 + f * CH), names[f], 26)
    y = 60 + 3 * CH
    for f in range(3): im.paste(grab(new, f'look{f}1', (260, 0, 260 + 1000, 585)), (f * 1013, y + 44)); text(im, (f * 1013 + 8, y + 8), names[f] + ', at one times', 24)
else:
    d = sys.argv[3]
    # (of each blow the moment before it, and the moment it lands)
    P = [('lash_0', 'THE LASH: before'), ('lash_2', 'across'), ('lash_3', 'before'), ('lash_4', 'and back across'), ('lash_5', 'THE TWO RAILS: before'), ('lash_6', 'down'), ('lash2_1', 'the same, free: before'), ('lash2_2', 'down'),
         ('whirl_1', 'THE WHIRL'), ('whirl2_0', 'the same, free'), ('whirl_3', 'THE WHEEL: before'), ('whirl_5', 'down, a star of eight'), ('hook_0', 'THE HOOK: before'), ('hook_2', 'flung'), ('hook_3', 'hauled hand over hand'), ('hook_4', 'closer'),
         ('hook_5', 'THE CAGE: before'), ('hook_6', 'down'), ('ball_0', 'THE BALL hauled in'), ('ball_1', 'swung round low'), ('ball_2', 'held: before'), ('ball_4', 'down, the floor caves in'), ('ball_5', 'the hole'), ('ball_6', 'dragged home'),
         ('breakL_0', 'A CHAIN BREAKS: he pulls'), ('breakL_1', 'a second on: before'), ('breakL_2', 'it goes'), ('breakL_3', 'what is left whips round him'), ('breakBall_0', "THE BALL'S: he pulls"), ('breakBall_1', 'before'), ('breakBall_2', 'it goes'), ('breakBall_4', 'he stands up'),
         ('die_40', 'HIS DEATH: they come over him'), ('die_80', 'he gets up, once'), ('die_142', 'twice, less'), ('die_270', 'the light goes out')]
    N, w, h = 4, 620, 430
    im = Image.new('RGB', (w * N, (h + 34) * ((len(P) + N - 1) // N)), (18, 16, 26))
    for j, (n, t) in enumerate(P):
        g = grab(d, n)
        # (he a little left of the middle, what he sends out before him: every picture as the phone shows it, cut from it dot for dot)
        bx, by = map(int, open(f'{d}/{n}.txt').read().split())
        x0, y0 = max(0, min(g.width - w, bx - 250)), max(0, min(g.height - h, by - 250))
        im.paste(g.crop((x0, y0, x0 + w, y0 + h)), ((j % N) * w, (j // N) * (h + 34) + 34)); text(im, ((j % N) * w + 8, (j // N) * (h + 34) + 5), t, 20)
im.save(out)
print(out, im.size)
