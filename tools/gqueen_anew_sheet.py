# The Queen of Glass painted anew, laid beside today's, out of the game's own baked files:
#   python3 tools/gqueen_anew_sheet.py outline <hero.png from a still, or -> <out.png>      her filled with one flat colour, at one times, the hero beside her
#   python3 tools/gqueen_anew_sheet.py look <today in game.png> <new in game.png> <out.png>
import json, sys
from PIL import Image, ImageDraw, ImageFont
D = 'godot/assets/monsters/'
SIDES = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side']
ROUND = ['toward', 'front', 'side', 'back', 'away', 'backL', 'sideL', 'frontL']
font = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
lists = json.load(open(D + 'lists.json'))
LISTS = [l['name'] for l in lists['gqueen']['lists']]
class Fig:
    def __init__(s, name):
        s.d = json.load(open(D + name + '.json')); s.sh = {}; s.at = {}
        a = s.d['at']
        for i in range(0, len(a), 4): s.at[(a[i], a[i + 1], a[i + 2])] = a[i + 3]
        s.ink = Image.open(D + name + '_ink.png').convert('RGBA') if s.d.get('mark') == 'anew' else None
    def pic(s, side, lst, i, w, h, ax, ay):
        n, x, y, pw, ph, p = s.d['frames'][s.at[(SIDES.index(side), LISTS.index(lst), i)]][:6]
        if n not in s.sh: s.sh[n] = Image.open(D + s.d['sheets'][n])
        im = s.sh[n].crop((x, y, x + pw, y + ph)); q = s.d['parts'][p]; k = q.get('density', 1)
        if s.ink:
            pal = list(s.ink.getdata()); im = im.convert('L'); o = Image.new('RGBA', im.size); o.putdata([pal[v] for v in im.getdata()]); im = o
        out = Image.new('RGBA', (w, h)); out.alpha_composite(im.convert('RGBA'), (round(ax - q['ax'] * k), round(ay - q['ay'] * k))); return out
def flat(im, bg):
    b = Image.new('RGBA', im.size, bg + (255,)); b.alpha_composite(im); return b.convert('RGB')
new, old = Fig('gqueen_anew'), Fig('gqueen')
if sys.argv[1] == 'outline':
    hero = Image.open('godot/assets/heroes/warrior-0.png') if False else None
    W, H, bg, ink = 290, 215, (208, 206, 216), (30, 26, 44)
    rows = [('STANDING, eight sides', [(s, 'idle', 0) for s in ROUND]), ('GLIDING', [(s, 'walk', 6) for s in ROUND]), ('SHATTER, held', [(s, 'shatter', 37) for s in ROUND]), ('THE COMB, at full length', [(s, 'attack', 24) for s in ROUND])]
    o = Image.new('RGB', (W * 8 + 90, (H + 26) * 4), bg); t = ImageDraw.Draw(o)
    man = Image.open(sys.argv[2]).convert('RGBA')
    for r, (word, cells) in enumerate(rows):
        y = r * (H + 26); t.text((8, y + 4), word, font=font(15), fill=ink)
        for c, q in enumerate(cells):
            im = new.pic(*q, W, H, 140, 150)
            px = im.load()
            for yy in range(H):
                for xx in range(W):
                    # (not the torn lights on the floor)
                    if px[xx, yy][3] > 125 or (px[xx, yy][3] > 50 and yy < 120): o.putpixel((c * W + xx, y + 26 + yy), ink)
        m = man.load()
        for yy in range(man.height):
            for xx in range(man.width):
                if m[xx, yy][3] > 60: o.putpixel((W * 8 + 8 + xx, y + 26 + 150 - man.height + yy + 4), ink)
    o.save(sys.argv[3]); print(o.size)
else:
    BG = (34, 32, 46); W, H, K = 136, 176, 4; big = (108 * 12, 142 * 12)
    each = max(2 * H * K, big[1]) + 60; wide = 4 * W * K + big[0] + 40
    g = [Image.open(p).convert('RGB') for p in sys.argv[2:4]]; o = Image.new('RGB', (wide, 2 * each + g[0].height + 90), BG); t = ImageDraw.Draw(o)
    for r, (fig, word) in enumerate(((old, 'TODAY'), (new, 'NEW'))):
        y0 = r * each; t.text((20, y0 + 14), word, font=font(30), fill=(240, 232, 214))
        for i, s in enumerate(ROUND):
            o.paste(flat(fig.pic(s, 'idle', 0, W, H, 72, 140), BG).resize((W * K, H * K), 0), ((i % 4) * W * K, y0 + 60 + (i // 4) * H * K + (big[1] - 2 * H * K) // 2))
        o.paste(flat(fig.pic('front', 'idle', 0, 108, 142, 62, 130), BG).resize(big, 0), (4 * W * K + 40, y0 + 60))
    for i, (im, word) in enumerate(zip(g, ('TODAY, on the phone', 'NEW, on the phone'))):
        x = i * (wide // 2) + (wide // 2 - im.width) // 2
        t.text((x, 2 * each + 14), word, font=font(30), fill=(240, 232, 214)); o.paste(im, (x, 2 * each + 66))
    o.save(sys.argv[4]); print(o.size)
