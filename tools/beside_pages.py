# THE TOWNS BESIDE THE WHEEL, THE PAGES (docs/audit/2026-12-25/town-beside-wheel/): the same places before and after, out of the running game.
#   python3 tools/beside_pages.py <before dir> <after dir> <out dir>
#   (the two dirs: `--only=townanew --town=town|camp|rim --townanew=1 --campanew=1 --rimanew=1 --portal=1 --phone=1266x585 --touch=1 --at=x,y;x,y`, godot/scripts/check_towns_look.gd, with the old files and with the new)
import sys
from PIL import Image, ImageDraw, ImageFont
OLD, NEW, OUT = sys.argv[1:4]
PAPER, INK, SOFT = (243, 239, 226), (30, 27, 44), (96, 90, 110)
K, W, H = 3, 208, 160
font = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
pic = lambda d, name: Image.open('%s/%s.png' % (d, name)).convert('RGB')
def page(w, h, title):
    o = Image.new('RGB', (w, h), PAPER); ImageDraw.Draw(o).text((24, 18), title, INK, font(34)); return o
def places(o, y0, L):
    """each: what it is, which picture, the middle of the piece; before and after, three times enlarged"""
    g, cw, ch = ImageDraw.Draw(o), 2 * W * K + 12, H * K + 48
    for i, (what, name, x, y) in enumerate(L):
        X, Y = 24 + (i % 2) * (cw + 24), y0 + (i // 2) * ch; g.text((X, Y), what, INK, font(24))
        for j, d in enumerate((OLD, NEW)):
            p = pic(d, name); a, b = max(0, min(p.width - W, x - W // 2)), max(0, min(p.height - H, y - H // 2))
            o.paste(p.crop((a, b, a + W, b + H)).resize((W * K, H * K), 0), (X + j * (W * K + 12), Y + 34)); g.text((X + (j + 1) * (W * K + 12) - 100, Y + 6), ('before', 'after')[j], SOFT, font(18))
    return y0 + (len(L) + 1) // 2 * ch
TALL = lambda L: (len(L) + 1) // 2 * (H * K + 48)
def hall(title, name, file):
    a = pic(OLD, name); o = page(a.width + 48, 74 + 2 * (a.height + 40) + 6, title); g = ImageDraw.Draw(o)
    for i, d in enumerate((OLD, NEW)): o.paste(pic(d, name), (24, 74 + i * (a.height + 40))); g.text((24, 78 + i * (a.height + 40) + a.height), ('before', 'after')[i], SOFT, font(20))
    o.save('%s/%s' % (OUT, file), quality=94)
def close(title, L, file): o = page(2580, 80 + TALL(L), title); places(o, 78, L); o.save('%s/%s' % (OUT, file), quality=93)
def both(title, name, L, file):
    a = pic(OLD, name); o = page(2592, 74 + a.height + 50 + TALL(L), title); g = ImageDraw.Draw(o)
    for i, d in enumerate((OLD, NEW)): o.paste(pic(d, name), (24 + i * (a.width + 12), 74)); g.text((24 + i * (a.width + 12), 78 + a.height), ('before', 'after')[i], SOFT, font(20))
    places(o, 74 + a.height + 46, L); o.save('%s/%s' % (OUT, file), quality=92)
def middle(p):
    h = p.convert('L').histogram(); n = sum(h); s = 0
    for i, v in enumerate(h):
        s += v
        if s * 2 >= n: return i
A = 'town_12.9_11.8'
hall('THE CASTLE HALL', A, 'hall.jpg')
close('THE CASTLE HALL, THREE TIMES ENLARGED', [['The forge, its shelf and its wall', A, 1026, 232], ['The tops of the walls', A, 300, 96], ['The two pillars, the window', A, 588, 168], ['The chest, the boards over the stairs', A, 470, 436],
    ["The mystic's counter, the barrels", A, 842, 404], ['The yard', 'town_20.2_8.6', 884, 140]], 'hall_close.jpg')
both('THE CAMP IN THE CITY', 'camp_21.3_22.1', [['A tent, the paving, the wall', 'camp_21.3_22.1', 392, 260], ['The wagon, the counter', 'camp_21.3_22.1', 978, 268], ['The carts', 'camp_18.0_19.0', 772, 352], ['A loaded cart, crates', 'camp_18.0_19.0', 256, 330],
    ['The forge', 'camp_21.3_22.1', 1150, 330], ['The heads of the walls', 'camp_24.0_28.0', 640, 434]], 'camp.jpg')
both("THE SHAFT'S RIM", 'rim_7.9_9.1', [['The boards, the chest, a post', 'rim_7.9_9.1', 408, 290], ["The crane's weight, the wall behind", 'rim_7.9_9.1', 1150, 190], ['The upper gallery, its rail', 'rim_7.9_9.1', 980, 70], ['The record stone, the boards', 'rim_7.9_9.1', 560, 262],
    ['The forge, the rack', 'rim_7.9_9.1', 960, 440], ['The lower gallery', 'rim_16.0_16.0', 170, 440]], 'rim.jpg')
for n in (A, 'town_14.7_9.1', 'town_8.0_9.0', 'town_20.2_8.6', 'town_21.0_18.5', 'town_7.5_18.5'): print(n, 'middle lightness', middle(pic(OLD, n)), '->', middle(pic(NEW, n)))
