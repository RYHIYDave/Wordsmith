# THREE NEW ENEMIES OF A FLOOR, ONE PICTURE: above, three times enlarged, each from the front and from behind on the floor's own ground, its name and what it does under it; below, the floor at the game's size with
# them, those who live there today, its boss and today's Warrior.
#   RAW=<dir>/raw_ npx tsx tools/folk_look.ts <dir>/any.png 1 hand,pupil,dispensary frontL,back,front,side      then      python3 tools/folk_page.py <theatre|wood> <dir>/raw_ <out.png> [wood: the picture of the ground]
import sys
from folk_game import *
from PIL import ImageDraw, ImageFont
FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
which, raw, out = sys.argv[1:4]
K, W = 3, 1620
WAR = sheet('heroes/warrior-anew'); war = lambda s: frame(WAR, s, 0, 0, None, WAR['keys'][0]['at'])

def new(bg, who, side, x, y, tint=None):
    f = np.array(Image.open(f'{raw}{who}_{side}_floor.png').convert('RGBA')); ax, ay = int(f[0, 0, 1]), int(f[0, 0, 2])
    for v, k in ((1, SHADE), (2, np.array([0.55, 0.55, 0.62]))):
        ys, xs = np.nonzero(f[..., 0] >= v * 100); dark(bg, ys + y - ay, xs + x - ax, k)
    put(bg, np.array(Image.open(f'{raw}{who}_{side}.png').convert('RGBA')), x - ax, y - ay)
def scene(bg, L):
    """Everybody by how near he is: (y, x, how he is drawn)."""
    for y, x, f in sorted(L, key=lambda q: q[0]): f(x, y)

def theatre():
    near = ground('house_anew', 'floor14', 48.9, 178.3, W // K, 150, pieces=False); far = ground('house_anew', 'floor14', 47.4, 176.6, W, 600)
    PAT, ORD, PH = sheet('city_small/city_patient'), sheet('city_two/city2_orderly'), sheet('monsters/physician_fight')
    for x, y, w, s in ((38, 126, 'hand', 'frontL'), (100, 126, 'hand', 'back'), (170, 128, 'pupil', 'frontL'), (240, 128, 'pupil', 'back'), (340, 128, 'dispensary', 'frontL'), (462, 128, 'dispensary', 'back')): new(near, w, s, x, y)
    G = lambda w, s: lambda x, y: new(far, w, s, x, y)
    O = lambda fr: lambda x, y: stand(far, fr, x, y)
    pat = lambda s: O(frame(PAT, s, 0, 0, 'city_patient-c0-pal.png')); orde = lambda s: O(frame(ORD, s, 0, 0, 'city2_orderly-c0-pal.png'))
    scene(far, [(214, 700, O(frame(PH, 0, 0, 0))), (312, 1020, G('dispensary', 'frontL')), (282, 540, G('dispensary', 'front')), (366, 560, G('pupil', 'side')), (375, 1120, G('pupil', 'frontL')), (430, 800, O(war(1))),
                (345, 700, G('hand', 'front')), (350, 890, G('hand', 'frontL')), (398, 950, G('hand', 'frontL')), (446, 900, G('hand', 'sideL')), (400, 690, G('hand', 'side')), (470, 730, G('hand', 'back')), (392, 628, G('hand', 'side')), (432, 1000, G('hand', 'frontL')), (488, 840, G('hand', 'back')),
                (290, 660, pat(0)), (308, 900, pat(0)), (330, 420, orde(0)), (240, 930, orde(2))])
    return near, far, [
        ('STEADY HAND', 'small, in crowds', 'A surgeon\'s hand in a jar: each of its five steel legs does what one finger does. Leaps 2 m at one hero and stabs once with the lancet.', 0, 0.25),
        ('THE PUPIL', 'throws', 'He used to watch; now he takes part. Throws three lancets in a fan, 9 m. Or a needle on a thread: whoever it hits is pulled 4 m to him.', 0.25, 0.54),
        ('THE DISPENSARY', 'large', 'Carries the medicine cabinet. Bows, and all of it comes down 3 m before him. Shakes, and drawers fly 4 m out of both its sides. Drops a jar from the top: a Steady Hand climbs out.', 0.54, 1.0)]

def stag(d, side):
    """The great stag as he stands, his eye laid on as the game lays it (godot/scripts/stag_anew.gd LOOKS)."""
    a, ax, ay = frame(d, side, 0, 0); f = next(d['at'][k + 3] for k in range(0, len(d['at']), 4) if d['at'][k:k + 3] == [side, 0, 0]); s, x, y, w, h, _ = d['frames'][f]
    n = np.array(Image.open(d['dir'] + d['sheets'][s]).crop((x, y, x + w, y + h))); e = json.load(open(ROOT + 'monsters/stag_anew_lists.json'))['eyes'][side][0]
    ys, xs = np.nonzero((n >= 1) & (n <= 6)); dx, dy = xs + 0.5 - (ax + e[0]) - 3, ys + 0.5 - (ay + e[1]) - 3; r = np.hypot(dx, dy); slit = (abs(dy) < 6.3) & (abs(dx) < 1.9 * (1 - (dy / 6.8) ** 2))
    for m, c in ((r < 7, (138, 60, 20)), (r < 5.6, (224, 138, 28)), (r < 3.4, (255, 208, 72)), (slit, (14, 6, 18))): a[ys[m], xs[m], :3] = c
    return a, ax, ay
def wood():
    # (the autumn wood as its own branch paints it, tools/godot_solid.ts autumn floor9 --at=46.6,61.6: a picture of it, W by 600)
    far = np.array(Image.open(sys.argv[4]).convert('RGB')).astype(float); near = far[395:545, 470:470 + W // K].copy()
    WO, DE, ST = sheet('small/small_wolf'), sheet('mountain2/two_deer'), sheet('monsters/stag_anew')
    for x, y, w, s in ((40, 122, 'antler', 'frontL'), (104, 122, 'antler', 'back'), (178, 130, 'huntsman', 'toward'), (244, 132, 'huntsman', 'back'), (345, 116, 'beetle', 'frontL'), (467, 113, 'beetle', 'back')): new(near, w, s, x, y)
    G = lambda w, s: lambda x, y: new(far, w, s, x, y)
    O = lambda fr: lambda x, y: stand(far, fr, x, y)
    wolf = lambda s: O(frame(WO, s, 0, 0, 'pal_wolf_0.png')); deer = lambda s: O(frame(DE, s, 0, 0, 'pal_deer_0.png'))
    scene(far, [(330, 740, O(stag(ST, 0))), (400, 1180, G('beetle', 'frontL')), (410, 420, G('beetle', 'front')), (372, 1016, G('huntsman', 'sideL')), (500, 330, G('huntsman', 'side')), (505, 800, O(war(1))),
                (420, 640, G('antler', 'front')), (400, 860, G('antler', 'frontL')), (455, 960, G('antler', 'frontL')), (510, 980, G('antler', 'sideL')), (480, 620, G('antler', 'side')), (550, 690, G('antler', 'back')), (555, 880, G('antler', 'back')), (452, 1066, G('antler', 'frontL')), (530, 550, G('antler', 'front')),
                (380, 570, wolf(0)), (530, 1130, wolf(0)), (330, 300, deer(0)), (480, 1330, deer(0))])
    return near, far, [
        ('CAST ANTLER', 'small, in crowds', 'An antler the great stag has shed, with his eye in the break. Runs on its points, tumbling over them; brings its crown down once on one hero.', 0, 0.27),
        ('THE HOLLOW HUNTSMAN', 'throws', 'Hornets have built where his head was. He points, and they fly 8 m in a line. Or he throws a piece of the nest: for 3 s it stings everyone within 2 m.', 0.27, 0.56),
        ('STAG BEETLE', 'large', 'Takes a hero in its jaws and throws him 4 m. Sweeps its jaws 3 m round before it. Opens its back, flies 6 m and lands on whoever stands there.', 0.56, 1.0)]

def wrap(d, t, f, w):
    L, cur = [], ''
    for q in t.split():
        if d.textlength(f'{cur} {q}'.strip(), f) > w: L.append(cur); cur = q
        else: cur = f'{cur} {q}'.strip()
    return L + [cur]
near, far, T = {'theatre': theatre, 'wood': wood}[which]()
top = big(near, K); band = 128; page = np.concatenate([top, np.full((band, W, 3), (18., 15, 30)), far])
im = Image.fromarray(page.clip(0, 255).astype(np.uint8)); d = ImageDraw.Draw(im); y0 = top.shape[0]
for name, kind, says, a, z in T:
    x = int(a * W) + 22; d.text((x, y0 + 10), name, (244, 240, 250), FN(20)); d.text((x + d.textlength(name, FN(20)) + 12, y0 + 14), kind, (214, 150, 170), FN(15, False))
    for i, l in enumerate(wrap(d, says, FN(15, False), (z - a) * W - 40)): d.text((x, y0 + 38 + i * 20), l, (212, 208, 224), FN(15, False))
im.save(out, optimize=True); print(out, im.size)
