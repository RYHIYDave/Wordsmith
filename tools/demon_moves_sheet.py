# ALL HIS MOVES AS POSES, one sheet a side.   python3 tools/demon_moves_sheet.py <raw dir> <side 0-7> <out.png> [w: the Warlock's] [scale]
import sys, json, gzip, base64
from PIL import Image, ImageDraw, ImageFont
raw, side, out = sys.argv[1:4]; w = len(sys.argv) > 4 and sys.argv[4] == 'w'; k = int(sys.argv[5]) if len(sys.argv) > 5 else 1
P = {(p['list'], p['i']): p for p in json.loads(gzip.open(f'{raw}/{side}.json.gz').read())}
D = [('tap1', 'RAKE ONE', (0, 4, 8, 12, 13, 14, 16, 19, 23, 29)), ('tap2', 'RAKE TWO', (0, 4, 8, 12, 13, 14, 15, 17, 23, 29)), ('tap3', 'RAKE THREE', (0, 4, 8, 12, 13, 14, 16, 19, 23, 29)), ('tap1_walk0', 'ONE, WALKING', (0, 4, 8, 12, 13, 14, 16, 19, 23, 29)),
     ('hold', 'DAMNING', (0, 5, 8, 14, 20, 22, 23, 24, 27, 36)), ('roll', 'THE DODGE', (0, 1, 2, 3, 4, 5, 6, 8, 10, 12)), ('big_in', 'HELLGATE: to the knee', (0, 4, 8, 10, 12, 14, 16, 18, 20, 22)), ('big_1', 'to the chest', (0, 6, 12, 14, 16, 18, 20, 22)), ('big_2', 'to the eyes', (0, 6, 12, 14, 16, 18, 20, 22)),
     ('big_go', 'gone; and he rises', (0, 1, 2, 3, 8, 9, 10, 11, 13, 15)), ('big_end', 'out of it', (0, 4, 8, 10, 12, 14, 16, 18, 22, 26)), ('struck_f', 'STRUCK, from in front', (0, 1, 2, 4, 6, 8, 10, 12)), ('struck_b', 'STRUCK, from behind', (0, 1, 2, 4, 6, 8, 10, 12)), ('fall', 'HIS FALL', (2, 6, 10, 13, 18, 24, 30, 36, 42, 46))]
W = [('roll', 'THE ROLL', (0, 1, 2, 3, 4, 5, 6, 7, 9, 12)), ('big_in', 'HELLGATE', (0, 4, 7, 9, 11, 12, 14, 18, 23)), ('big_1', 'one', (0, 4, 8, 12)), ('big_2', 'two', (0, 4, 8, 12)), ('big_3', 'three', (0, 4, 8, 12)), ('big_walk', 'walking', (0, 3, 6, 9, 12, 15, 18, 21)), ('big_go', 'let go', (0, 1, 2, 3, 4)), ('big_end', 'after', (0, 3, 6, 9, 12, 15, 19))]
cw, up, dn = (90, 100, 26) if w else (232, 214, 74); rows = W if w else D; H = up + dn
c = Image.new('RGB', (cw * 10, H * len(rows)), (112, 100, 90)); g = ImageDraw.Draw(c); F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 9 if w else 13)
for r, (m, name, fs) in enumerate(rows):
    g.rectangle([0, r * H, cw * 10, r * H + H], fill=(112, 100, 90) if r % 2 else (74, 76, 98))
    for i, f in enumerate(fs):
        p = P[(m, max(j for l, j in P if l == m and j <= f))]; im = Image.frombytes('RGBA', (p['w'], p['h']), base64.b64decode(p['d'])); c.paste(im, (i * cw + cw // 2 - p['ax'], r * H + up - p['ay']), im)
        g.text((i * cw + 4, r * H + H - 16), str(f), (220, 216, 226), F)
    g.text((4, r * H + 4), name, (255, 255, 255), F)
c.resize((c.width * k, c.height * k), Image.NEAREST).save(out, optimize=True)
