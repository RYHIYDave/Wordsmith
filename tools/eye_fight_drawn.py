# THE DROWNED EYE: HE EATS THE FLOOR, DRAWN, as two pages, and his black shapes. Nothing of it is built.
#   (the hall's plates: floor 10 anew's own boss hall, without figures, once with no light under its water and once with all of it)
#   python3 tools/eye_fight_drawn.py prep <dir>;  node --import tsx tools/eye_fight_drawn.ts <dir>;  python3 tools/eye_fight_drawn.py page <dir> <out dir>
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
what, D = sys.argv[1:3]
HERO = 'godot/assets/heroes/'
# (which of the Warrior's pictures: standing, struck out, leaping, flung, running, looking up)
POSE = {'stand': 2340, 'stand2': 1960, 'back': 400, 'side': 435, 'lunge': 1340, 'lungeL': 540, 'leap': 1140, 'fly': 1040, 'flyL': 1080, 'run': 2160, 'runL': 1920, 'high': 545, 'highL': 285, 'chop': 270, 'low': 1200, 'up': 120, 'kneel': 1600, 'strikeL': 1914, 'cut': 255, 'away': 590, 'rollL': 1280}
def prep():
    os.makedirs(f'{D}/prep', exist_ok=True)
    J = json.load(open(HERO + 'warrior.json')); HS = [Image.open(HERO + n).convert('RGBA') for n in J['sheets']]; o = {'hero': {}}
    for n, i in POSE.items():
        f = J['frames'][i]; q = J['parts'][f[5]]; im = HS[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); open(f'{D}/prep/hero_{n}.rgba', 'wb').write(im.tobytes()); o['hero'][n] = {'w': im.width, 'h': im.height, 'ax': round(q['ax'] * 2), 'ay': round(q['ay'] * 2)}
    if os.path.exists(f'{D}/plate/plate_c_0_bare.png'):
        a, b = (clean(Image.open(f'{D}/plate/plate_c_{k}_bare.png').convert('RGB')) for k in (0, 1)); open(f'{D}/prep/dark.rgb', 'wb').write(a.tobytes()); open(f'{D}/prep/lit.rgb', 'wb').write(b.tobytes())
        o['plate'] = {'w': a.width, 'h': a.height, **PLACE}
    json.dump(o, open(f'{D}/prep/prep.json', 'w'))
def clean(im):
    # (what stands or lies there today and is not the place: his own shadow and its ring, the hero's shade, the front stone and its kerbs, a long shade)
    g = np.asarray(im).copy(); rng = np.random.RandomState(3)
    def patch(x, y, w, h, dx, dy=0, rag=10):
        for j in range(y, min(y + h, g.shape[0])):
            l, r = rng.randint(0, rag + 1), rng.randint(0, rag + 1); g[j, x + l:x + w - r] = g[j + dy, x + l + dx:x + w - r + dx]
    patch(428, 74, 412, 212, 420, 0, 14); patch(604, 384, 120, 46, 195, 0, 0); patch(588, 432, 168, 100, 195, 0, 0); patch(313, 434, 182, 58, 163, 0, 0)
    return Image.fromarray(g)
PLACE = {'x': 633, 'y': 428, 'k': 1.0}
if what == 'prep': prep()
FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
PW, GAP, INK, BG = 2400, 10, (26, 24, 38), (236, 235, 240)
P = lambda n: Image.open(f'{D}/pan/{n}.png').convert('RGB')
def today():
    """Today's figure, out of the pictures of 23 December, at its size in the game, on the same stone."""
    a = Image.open('docs/audit/2026-12-23/eye-anew/look.png').convert('RGB').crop((250, 270, 1790, 1210)); g = np.asarray(a).astype(int); bg = g[2, 2]; m = (np.abs(g - bg).sum(2) > 9) * 255
    im = a.convert('RGBA'); im.putalpha(Image.fromarray(m.astype(np.uint8))); im = im.resize((round(im.width * 0.41), round(im.height * 0.41)), Image.LANCZOS); al = np.asarray(im).copy(); al[..., 3] = np.where(al[..., 3] > 110, 255, 0); im = Image.fromarray(al)
    # (the stone and the hero stand before him: he is seen as far down as the stone's far edge)
    h = P('hall'); full = h.copy(); g = np.asarray(h).astype(int); edge = EDGE; im = im.crop((0, 0, im.width, min(im.height, 300))); full.paste(im, (396 - im.width // 2, edge - 300), im); full.paste(h.crop((0, edge, h.width, h.height)), (0, edge)); return full
# (where the stone's far edge lies in the first row's pictures)
EDGE = round(470 / 2 + (156 * 0.8660254 + 90 * 0.5) - 206 * 0.5)
class Page:
    def __init__(p, title, sub, tall=3000):
        p.im = Image.new('RGB', (PW, tall), BG); p.d = ImageDraw.Draw(p.im); p.d.text((8, 8), title, INK, FN(28)); p.d.text((8 + p.d.textlength(title, FN(28)) + 30, 15), sub, (80, 78, 92), FN(20, False)); p.y = 50
    def bar(p, a, b=''):
        p.d.rectangle([0, p.y, PW, p.y + 32], fill=INK); p.d.text((8, p.y + 4), a, (255, 206, 92), FN(20)); p.d.text((8 + p.d.textlength(a, FN(20)) + 26, p.y + 6), b, (220, 218, 230), FN(18, False)); p.y += 38
    def row(p, no, name, line, work, build, pans, crop=None):
        d = p.d; x = 8; head = f'{no}  {name}' if no else name; d.text((x, p.y), head, (168, 28, 84), FN(21)); d.text((x + d.textlength(head, FN(21)) + 20, p.y + 2), line, INK, FN(19)); p.y += 28
        if work: d.text((x, p.y), 'What you work out:', (20, 110, 120), FN(17)); x += d.textlength('What you work out:', FN(17)) + 8; d.text((x, p.y), work, INK, FN(17, False)); x += d.textlength(work, FN(17, False)) + 34
        if build: d.text((x, p.y), 'To build:', (90, 88, 104), FN(17)); x += d.textlength('To build:', FN(17)) + 8; d.text((x, p.y), build, (90, 88, 104), FN(17, False)); assert x + d.textlength(build, FN(17, False)) < PW, build
        p.y += 25; n = len(pans); w = (PW - GAP * (n - 1)) // n; hh = 0
        for i, (im, cap) in enumerate(pans):
            im = P(im) if isinstance(im, str) else im
            if im.width > w: im = im.crop(((im.width - w) // 2, 0, (im.width - w) // 2 + w, im.height))
            if crop: im = im.crop((0, crop[0], im.width, crop[1]))
            X = i * (w + GAP); p.im.paste(im, (X, p.y)); d.text((X + 4, p.y + im.height + 3), cap, INK, FN(17, False)); assert d.textlength(cap, FN(17, False)) < w, cap; hh = max(hh, im.height)
        p.y += hh + 31
    def save(p, f): im = p.im.crop((0, 0, PW, p.y)); print(f, im.size); im.save(f, optimize=True)
def page(out):
    os.makedirs(out, exist_ok=True)
    p = Page('THE DROWNED EYE: HE EATS THE FLOOR', 'There is something under the water, and it eats the stone you stand on, bite by bite. In the end it eats you. Nothing of this is built. 1 of 2.')
    p.row('', 'HIS LOOK', 'The creature you drew: the head that splits, the eye on its tongue. New: eyes in his folds, and all he ever swallowed stuck in his back.', '', 'large: his pictures are painted anew, much bigger than today', [(today(), 'Today.'), ('look_shut', 'New, shut: a wet hill with a seam down it, and it blinks.'), ('look_split', 'New, split: he fills half your screen from side to side.')])
    p.row('1', 'THE TENTACLE', 'It rears out of the water, on any side, as high as the picture, and falls across the whole stone. His everyday blow.', 'The light under the water is him: it shows you which side is next. Strike the arm while it lies there.', 'middling: the arms stand; the torn one that stays is new', [('arm1', 'Its shadow falls first, right across.'), ('arm2', 'It lies there for a second. Cut!'), ('arm3', 'Torn off, it stays: a wall to hide behind.')])
    p.row('2', 'THE BITE', 'He comes up through the floor like a shark and takes the piece you stood on. It is gone for the rest of the fight.', 'He bites where you stand. So you choose what he gets: give him the far corners first.', 'large: the leap, and a floor that can lose pieces', [('bite1', 'His light has stopped, right under the stone. The slabs begin to hop. Run!'), ('bite2', 'Up he comes, one half on either side of it.')])
    p.y -= 4
    n = p.y; p.y = n; w = (PW - GAP) // 2
    for i, (im, cap) in enumerate((('bite3', 'SNAP. He hangs there with your floor in his mouth, then falls back.'), ('bite4', 'Black water, and the marks of his teeth. That hole stays.'))): im = P(im); p.im.paste(im, (i * (w + GAP), n)); p.d.text((i * (w + GAP) + 4, n + im.height + 3), cap, INK, FN(17, False))
    p.y = n + 531
    p.row('3', 'HE SPITS OUT WHAT HE DOES NOT LIKE', 'He chews, splits, and out comes a whole wagon in a flood of slime, drowned men hanging on it.', 'It stays where it lands. Stand so that it falls where you want it. You will need it.', 'middling: three wrecks, and they block the way', [('spit1', 'Something in there does not taste good.'), ('spit2', 'Its shadow shows you where.'), ('spit3', 'CRASH. The drowned get up, the wagon stays.')])
    p.save(f'{out}/fight_drawn.png')
    p = Page('THE DROWNED EYE: HE EATS THE FLOOR', 'What he has bitten off stays gone. Nothing of this is built. 2 of 2.')
    p.row('4', 'THE JAWS JAM', 'He bites where a wreck lies, and the beam sticks in his mouth. He cannot shut it.', 'Stand behind the wreck and let him come. Then run into his mouth and beat the eye until the beam breaks.', 'middling: the leap again, stuck; you may walk into him', [('jam1', 'CRUNCH. A mast, right across.'), ('jam2', 'Five seconds. Go!')])
    p.row('5', 'THE EYE LOOKS', 'He rests split open at the edge. The eye climbs out on its tongue, sways like a cobra, and strikes.', 'Its pupil goes thin as a thread just before. Step aside, and it sticks in the stone.', 'middling: the tongue and the eye stand; sway and strike are new', [('eye1', 'It looks for you. Now it has found you.'), ('eye2', 'Down it comes, a whole tongue long.'), ('eye3', 'Stuck. It cannot get out for a moment.')])
    p.row('6', 'BOTH ARMS RAKE', 'Your second drawing: he lays his open mouth at the end of the stone, and two arms sweep all of it toward his teeth.', 'Whatever gets there before you jams him. Leave a wreck between him and you.', 'middling: the two arms stand; they now take wrecks along', [('rake1', 'They reach round the whole stone.'), ('rake2', 'Wagon, ram, drowned men, you: all of it goes his way. Jump!'), ('rake3', 'The mast got there first.')])
    p.bar('ACT TWO BEGINS', 'Once only.')
    p.row('7', 'HE DRINKS THE SWAMP', 'He sucks, and the water sinks. For the first and only time you see how big he is.', 'It all comes back. Get up on a wreck, and stay on it.', 'large: a picture of the whole swamp without its water, once', [('drink1', 'Wound round everything you stand on, without an end. All those eyes are on you.'), ('drink2', 'And back it comes, with the drowned in it.')])
    p.bar('ACT THREE', 'Only an island is left.')
    p.row('', 'HE EATS YOU', 'His two halves come up left and right of all that is left, and meet over your head.', 'In there you stand on what he has eaten: the very floor and wrecks of this fight. Whatever you fed him is what you get.', 'middling: the stomach stands; the islands in it are new', [('all1', 'Teeth on every side.'), ('all2', 'They shut. Then it is black.'), ('belly', 'His stomach, as it is. But this is your floor.')])
    p.row('', 'HIS END', 'The eye bursts, and he melts.', '', 'middling: his bursting and melting stand, for the new figure', [('end1', 'The last blow.'), ('end2', 'The two halves slide apart and down, like wax.'), ('end3', 'The light under the water goes out.')])
    p.save(f'{out}/fight_drawn_2.png')
    # HIS BLACK SHAPES, for us
    N = [n[:-10] for n in sorted(os.listdir(f'{D}/pan')) if n.endswith('.shape.png') and not n.startswith('hall')]; order = 'look arm bite spit jam eye rake drink all belly end'.split(); N.sort(key=lambda n: (next(i for i, o in enumerate(order) if n.startswith(o)), {'look_shut': 0}.get(n, 1), n))
    c, w, h = 6, 392, 234; s = Image.new('RGB', (c * (w + 8), ((len(N) + c - 1) // c) * (h + 26)), (250, 250, 252)); d = ImageDraw.Draw(s)
    for i, n in enumerate(N): im = Image.open(f'{D}/pan/{n}.shape.png').convert('RGB'); im = im.resize((w, round(im.height * w / im.width)), 0); im = im.crop((0, 0, w, min(h, im.height))); s.paste(im, (i % c * (w + 8), i // c * (h + 26))); d.text((i % c * (w + 8) + 4, i // c * (h + 26) + im.height + 1), n.replace('_', ' '), INK, FN(14, False))
    s.save(f'{out}/shapes.png', optimize=True); print('shapes', s.size)
if what == 'page': page(sys.argv[3])
