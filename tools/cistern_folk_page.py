# THE CISTERN'S THREE NEW ENEMIES, ONE PICTURE: above, three times enlarged, each from the front and from behind on the floor's own ground, with its name and what it does;
# below, at the game's size, beside the rat, the dredger, the Rat King and today's Warrior.
#   RAW=<dir>/raw_ npx tsx tools/cistern_folk_look.ts <dir>/any.png 1 eel|slinger|crab frontL,back,front,backL,toward,side,away,sideL     (each of the three)
#   python3 tools/cistern_folk_page.py <dir>/raw_ <king.png> <out.png>
# <king.png>: the Rat King at rest, cut out (he is some fifty single rats and has no picture of his own): bash tools/cistern_king_still.sh <king.png>
import sys
from PIL import ImageDraw, ImageFont
from cistern_folk_place import *

CAN = {'eel': (80, 85), 'slinger': (70, 95), 'crab': (150, 155)}   # where each one's foot is on its own canvas (cistern_folk.ts FOLK)
TOLD = {
    'eel': ('VOICE EEL', 'small, in crowds', 'A stolen voice shines in its belly; it rears up and bites once.'),
    'slinger': ('JAR SLINGER', 'throws', 'Slings jars up to 9 m that hit all within 1.5 m; up close he swings one.'),
    'crab': ('CULVERT CRAB', 'large', 'Smashes its great claw down in front, shoots water 8 m out behind; at half its life the rats in its pipe run out.'),
}
font = lambda n, bold=False: ImageFont.truetype(f"/usr/share/fonts/opentype/inter/Inter-{'Bold' if bold else 'Medium'}.otf", n)


def him(bg, raw, who, side, x, y):
    ax, ay = CAN[who]; f = np.array(Image.open(f'{raw}{who}_{side}_floor.png').convert('RGBA'))[..., 0]
    for v, k in ((1, SHADE), (2, np.array([0.55, 0.55, 0.62]))):
        ys, xs = np.nonzero(f >= v * 100); dark(bg, ys + y - ay, xs + x - ax, k)
    put(bg, np.array(Image.open(f'{raw}{who}_{side}.png').convert('RGBA')), x - ax, y - ay)


def told(w, whos, at):
    """A strip of words under a row: the name, what sort it is, what it does."""
    im = Image.new('RGB', (w, 80), (18, 14, 26)); d = ImageDraw.Draw(im)
    for who, x in zip(whos, at):
        name, sort, line = TOLD[who]; d.text((x, 10), name, (255, 214, 150), font(25, True)); d.text((x + d.textlength(name, font(25, True)) + 12, 15), sort, (176, 160, 176), font(19))
        d.text((x, 44), line, (236, 228, 222), font(19)); assert x + d.textlength(line, font(19)) < min([q for q in at if q > x] + [w]) - 8, line
    return np.array(im).astype(float)


if __name__ == '__main__':
    raw, king, out = sys.argv[1:4]; W, K = 1266, 3
    A = place(113.5, 91.5, W // K, 112); B = place(113, 90.5, W // K, 158)
    him(A, raw, 'eel', 'front', 62, 74); him(A, raw, 'eel', 'back', 148, 68)
    him(A, raw, 'slinger', 'frontL', 258, 92); him(A, raw, 'slinger', 'back', 348, 92)
    him(B, raw, 'crab', 'frontL', 114, 108); him(B, raw, 'crab', 'back', 314, 98)
    # (below: the King in his hall, the Warrior before him, and everybody else of the floor about them, as far apart as one can tell them)
    G = place(115.5, 86.5, W, 585); RAT, DR, WA = sheet('monsters/rat'), sheet('monsters/dredger'), sheet('heroes/warrior-anew')
    folk = [('crab', 'frontL', 905, 300), ('crab', 'backL', 330, 255), ('slinger', 'frontL', 968, 405), ('slinger', 'front', 265, 385), ('eel', 'front', 395, 430), ('eel', 'front', 470, 480), ('eel', 'backL', 560, 520), ('eel', 'frontL', 800, 455), ('eel', 'sideL', 692, 450),
            ('rat', 0, 365, 350), ('rat', 2, 850, 395), ('rat', 0, 450, 385), ('dredger', 2, 1085, 345), ('dredger', 0, 200, 330), ('warrior', 3, 640, 455), ('king', 0, 622, 258)]
    for who, side, x, y in sorted(folk, key=lambda q: q[3]):
        if who in CAN: him(G, raw, who, side, x, y)
        elif who == 'king': put(G, np.array(Image.open(king).convert('RGBA')), x - 250, y - 260)
        elif who == 'warrior': stand(G, frame(WA, side, 0, 0, WA['keys'][0]['at']), x, y)
        else: stand(G, frame(RAT if who == 'rat' else DR, side, 0, 0), x, y)
    bar = np.full((8, W, 3), 12.0)
    page = np.concatenate([big(A, K), told(W, ['eel', 'slinger'], [24, 606]), bar, big(B, K), told(W, ['crab'], [24]), bar, G]); save(page, out); print(page.shape)
