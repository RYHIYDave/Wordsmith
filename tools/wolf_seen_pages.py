# THE MIST WOLF ON HIS LAKE, HIS STILLS AS PAGES (docs/audit/2026-12-26/wolf-seen/): the pictures of `--only=wolfseen --what=mist | stills | comes` (godot/scripts/check_wolf_seen.gd).
#   python3 tools/wolf_seen_pages.py <dir of the shots, searched whole> <out dir>
# 1_the_mist.png: his drawn page's first picture and the game's, at one size. 2_moves_twice.jpg: each move, its sign and its blow, twice enlarged. 3_moves_phone.jpg: the same pictures whole,
# as small as they are in the hand.
import glob, json, os, sys
from PIL import Image, ImageDraw, ImageFont
S, OUT = sys.argv[1:3]
FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
BG, INK, SOFT, RED, TEAL = (236, 235, 240), (28, 24, 40), (92, 88, 110), (166, 28, 74), (20, 104, 118)
def pic(n):
    f = sorted(glob.glob(f'{S}/**/{n}.png', recursive=True) + glob.glob(f'{S}/**/{n}.jpg', recursive=True), key=os.path.getmtime)
    if not f: raise SystemExit('no picture ' + n)
    return Image.open(f[-1]).convert('RGB')
WHERE = {}
for f in sorted(glob.glob(f'{S}/**/where.json', recursive=True), key=os.path.getmtime): WHERE.update(json.load(open(f)))
def middle(n, own):
    """The middle of its crop: so that he, whole, and the hero are in it, as far as it is wide."""
    if own or n not in WHERE: return own
    x, y, hx, hy, z = WHERE[n]; top, low = min(y - 150 * z, hy - 64 * z), max(y + 26 * z, hy + 8 * z); return round((x * 2 + hx) / 3), round((top + low) / 2)
def the_mist():
    page = first(); g = pic('mist').crop((372, 146, 372 + 527, 146 + 264))
    # (as the page has it: one and a half of its dots to one of the game's; both twice here)
    g = g.resize((1581, 792), 0).resize((790, 396), Image.Resampling.BOX)
    o = Image.new('RGB', (2 * 1264 + 24, 760), BG); d = ImageDraw.Draw(o); d.text((8, 8), 'THE MIST WOLF: THE MIST ON HIS LAKE, BESIDE HIS DRAWN PAGE', font=FN(28), fill=INK); d.text((8, 46), 'Both at one size. Left: the page he fights by (its first picture). Right: the running game.', font=FN(19, False), fill=SOFT)
    for i, (p, t) in enumerate([(page, 'DRAWN  “It walks slowly, its nose to the ground.”'), (g, 'IN THE GAME  the same steps of six dots, the same rim of moon, on his lake: five banks, each with an end')]):
        o.paste(p.resize((1264, 634), Image.Resampling.NEAREST), (8 + i * 1272, 80)); d.text((8 + i * 1272, 722), t, font=FN(19), fill=TEAL)
    o.save(f'{OUT}/1_the_mist.png', optimize=True)
def first():
    # (the first picture of the page: under its title, its left one)
    im = Image.open('docs/audit/2026-12-23/wolf-fight/fight_drawn.png').convert('RGB'); return im.crop((8, 96, 798, 492))
# [heading, what it is in three words, [[picture, S(ign) B(low) or nothing, what one sees, the middle of its crop]]]
ROWS = [
    ('HE COMES', 'a fin; it opens; he steps out', [('comes_1', '', 'One low bank comes against the wind. Ears and a back in it.', (780, 270)), ('comes_2', '', 'It lies still, and opens.', (760, 270)), ('comes_3', '', 'He steps out, his head low, whole, one paw before the other.', (700, 250))]),
    ('THE POUNCE', 'he leaps at you', [('pounce_sign', 'S', 'Down on his haunches, his hind feet tread. 0.7 s.', None), ('pounce_blow', 'B', 'Three to four tiles through the air, jaws first.', None)]),
    ('MISSED: HE SKIDS', 'he cannot stop', [('skid_1', '', 'On four feet, claws out, two tiles on.', None), ('skid_2', '', 'His hindquarters swing round.', None), ('skid_3', '', 'Now you hit him.', None), ('skid_4', '', 'He scrabbles, and stands. 1.5 s in all.', None), ('round_2', '', 'Another time all the way round: backward, his face to you.', None), ('round_4', '', 'Never the same twice running.', None)]),
    ('THE RUN-BY', 'he slashes past you', [('runby_round', '', 'A wide curve at full run, the mist streaming off his back.', None), ('runby_sign', 'S', 'He cuts in.', None), ('runby_blow', 'B', 'One forepaw, down and across, and he is past.', None)]),
    ('INTO THE MIST', 'he hides; he bursts out', [('mist_into', '', 'His fur turns to mist, his tail last.', None), ('mist_sign', 'S', 'The bank comes at you. Two low eyes, a growl.', None), ('mist_blow', 'B', 'Out of it in one leap.', None)]),
    ('THE RING OF EYES', 'eyes walk round you', [('ring_shuts', '', 'A cloud before the moon. The banks close, he goes round with them.', None), ('ring_sign', '', 'Six pairs of eyes, at a wolf’s height, walk slowly round.', (650, 280)), ('ring_breath', 'S', 'One pair blinks and breathes.', (680, 250)), ('ring_fin', 'S', 'There his back goes through the mist.', (690, 280)), ('ring_blow', 'B', 'Not found: he leaps out of that very place.', (640, 230))]),
    ('FOUND: HE FALLS', 'he lies on his side', [('found_1', '', 'Struck there he crashes out.', None), ('found_2', '', 'On his side, his legs stretched away from him.', None), ('found_3', '', 'He kicks once and rolls up. 1.8 s, the one time he lies.', None)]),
    ('THE HOWL', 'he howls; ice falls', [('howl_1', '', 'On the plates before the fall, the moon over him. All is still.', (640, 190)), ('howl_cracks', 'S', 'White cracks run up the fall.', (640, 170)), ('howl_shadow', 'S', 'It breaks. Each piece’s shadow stands still half a second before it.', (640, 410)), ('howl_strikes', 'B', 'As large as a cart. The ice splits in a star, and there it stands.', (650, 370)), ('howl_down', '', 'He comes down over them: one leap onto the first,', (520, 250)), ('howl_over', '', 'one onto the second, to and fro, and down onto the lake.', (560, 250)), ('smash_sign', 'S', 'There he sinks for his leap.', None), ('smash_blow', 'B', 'What you stand behind, he goes through.', None), ('second_howl', '', 'His second half: the fall is broken, dark rock behind it.', (640, 190))]),
    ('BY THE LEG', 'he drags you off', [('leg_sign', 'S', 'From half his life: the same crouch.', None), ('leg_has', 'B', 'His jaws are round an ankle.', None), ('leg_drags', '', 'Backward with you, in a curve. Two blows on the muzzle or a swipe free you.', None)]),
    ('HIS END', 'the wind takes him', [('end_1', '', 'He lands, stands, his sides heaving, and looks at you.', None), ('end_2', '', 'The wind gets up: from tail to head he goes off in rags.', None), ('end_3', '', 'The mist goes with him, off the whole lake.', None), ('end_4', '', 'Two eyes hang there a breath longer. One goes out, then the other.', None)]),
]
def moves(twice, name):
    cw, ch, cols, cap = (844, 520, 3, 30) if twice else (633, 292, 4, 28); H = 56 + sum(46 + ((len(r[2]) + cols - 1) // cols) * (ch + cap + 8) for r in ROWS) + 20
    o = Image.new('RGB', (cols * (cw + 8) + 8, H), BG); d = ImageDraw.Draw(o); d.text((8, 10), 'THE MIST WOLF ON HIS LAKE: EVERY MOVE IN THE RUNNING GAME', font=FN(26), fill=INK); d.text((1010, 16), 'twice enlarged' if twice else 'whole, as small as it is on the phone', font=FN(18, False), fill=SOFT); y = 56
    for head, three, ps in ROWS:
        d.text((8, y + 6), head, font=FN(22), fill=RED); d.text((22 + d.textlength(head, font=FN(22)), y + 10), three, font=FN(18), fill=INK); y += 40
        for i, (n, k, t, own) in enumerate(ps):
            im = pic(n); x = 8 + (i % cols) * (cw + 8); yy = y + (i // cols) * (ch + cap + 8)
            if twice:
                cx, cy = middle(n, own); w, h = cw // 2, ch // 2; X = min(max(0, cx - w // 2), im.width - w); Y = min(max(0, cy - h // 2), im.height - h); im = im.crop((X, Y, X + w, Y + h)).resize((cw, ch), 0)
            else: im = im.resize((cw, ch), Image.Resampling.LANCZOS)
            o.paste(im, (x, yy)); s = {'S': 'SIGN  ', 'B': 'BLOW  ', '': ''}[k]; f = 15 if twice else 13; d.text((x, yy + ch + 5), s, font=FN(f), fill=TEAL); d.text((x + d.textlength(s, font=FN(f)), yy + ch + 5), t, font=FN(f, False), fill=INK)
        y += ((len(ps) + cols - 1) // cols) * (ch + cap + 8) + 6
    o.crop((0, 0, o.width, y + 8)).save(f'{OUT}/{name}', quality=90); print(name, o.width, y + 8, os.path.getsize(f'{OUT}/{name}') // 1024, 'KB')
os.makedirs(OUT, exist_ok=True); the_mist(); moves(True, '2_moves_twice.jpg'); moves(False, '3_moves_phone.jpg')
