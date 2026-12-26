"""THE NAME ITSELF: what is drawn by hand over it. over3.py <pic3.raw> <out.png>"""
import sys, random
from draw import *
P = Page(sys.argv[1]); P.oy -= 8  # (all of it eight dots up, as pic3.cpp has it)
TALL = len(sys.argv) > 3 and sys.argv[3] == 'tall'; OX, OY = (35, -88) if TALL else (0, 0)  # (how far the O and what looks through it have moved)
# the beast behind the letters: only so much of it as the coals let one guess; all of it round the eye
H, W = P.im.shape[:2]; y, x = np.mgrid[0:H, 0:W].astype(np.float32); d = np.hypot(x - P.ox - 172 - OX, y - P.oy - 96 - OY); w = (P.r['who'] == 2)
for lim, k in ((58, .80), (78, .62), (110, .48)): q = w & (d > lim); P.im[q] = P.im[q] * (k / {58: 1, 78: .80, 110: .62}[lim]) + np.array(rgb('0c0a20'), np.float32) * (1 - k / {58: 1, 78: .80, 110: .62}[lim])
P.rim(2, 'c0386a', .42)
# steam off the trough, behind the letters, away to the right as it goes up
MIST = ['3a3050', '6c5c78', 'a894a4', 'a8848c', 'f0d2b4']
wisps(P, [(492, 194, 130, 10, 18, 12, 1.0, .3, .95), (514, 194, 205, 14, 30, 15, 1.1, 2.2, 1), (536, 194, 262, 17, 52, 18, 1.2, 1.0, 1), (556, 194, 170, 12, 16, 13, 1.05, 3.4, 1), (572, 193, 238, 13, 58, 16, 1.25, 5.2, .9), (503, 194, 84, 8, -10, 8, .9, 4.4, .9)], MIST, behind=13.0)
# (and a low veil on the water itself)
for lo, hi, k in ((482, 578, .30), (492, 566, .26), (508, 548, .22)):
    m = (y - P.oy < 195) & (y - P.oy > 195 - (7 + 5 * np.sin((x - P.ox) * .13) + 3 * np.sin((x - P.ox) * .37 + 1)) * (k / .26)) & (x - P.ox > lo) & (x - P.ox < hi) & (P.r['z'] > 13.0); P.im[m] = P.im[m] * (1 - k) + np.array(rgb('b8989c'), np.float32) * k
P.rim(1, '28dcf0', .50)
# the wet of the eye: a window's glint and a small one; what runs out of it over the iron
P.stamp(160 + OX, 87 + OY, ['..www', '.wwww', 'wwww.', 'www..', '.w...'], {'w': rgb('fffdf4')}); P.stamp(181 + OX, 105 + OY, ['.w', 'ww'], {'w': rgb('ffe8b0')})
A = {'a': rgb('7e2c14'), 'b': rgb('c0661a'), 'c': rgb('f0a838'), 'd': rgb('ffe08c'), 'e': rgb('fffbe0')}
P.stamp(158 + OX, 116 + OY, ['.bccb....', '.bcdcb...', '..bdcb...', '..bdca...', '...ddca..', '...bdca..', '...bdca..', '...bdcb..', '...bdca..', '...bdca..', '...adcb..', '...bdca..', '..bcdcb..', '..bcdcba.', '..bcdccb.', '..abdcca.', '...bdcb..', '...bdca..', '...bdca..', '....dc...', '....dc...', '....db...', '....db...', '....dc...', '....dc...', '...bdcb..', '...bdeca.', '..bcdecb.', '..bcddca.', '...bccb..', '....ba...'], A)
P.stamp(184 + OX, 117 + OY, ['.bcb', '..cb', '..db', '..d.', '..d.', '..c.', '..d.', '.bdb', '.cec', '..b.'], A)
# HIS FACE, thrown back: brow, nose, beard, the coals on it
B = {**SKIN, '1': rgb('fff6ea'), '2': rgb('ecd8c8'), '3': rgb('c0aab8'), '4': rgb('8c7ea4'), '5': rgb('5c5484'), 'k': rgb('1e1230')}
P.stamp(96, 159, ['...edc..........', '..fedcb.........', '..ge12cb........', '..gf112bab......', '..gfekdbaab.....', '..hgfedcbaab....', '..hgfe.ddcb.....', '...hg32112......', '...h432111122...', '....4321111112..', '....43321111112.', '....443211111112', '.....43321111112', '.....44332111112', '.....54433211112', '......4433211112', '......5443321112', '.......443321112', '.......544332112', '........44332112', '........5443321.', '.........443321.', '.........544321.', '..........4432..', '..........5432..', '...........432..', '...........43...', '............3...'], B)
# the runes down his coat's front
for x, y in ((105, 205), (106, 217), (107, 229)): P.stamp(x, y, ['.c.', 'c.c', 'cwc', 'c.c', '.c.'], {'c': rgb('3cdce8'), 'w': rgb('e8fffe')}, .95)
P.stamp(66, 162, ['.c.', 'c.c', '.c.'], {'c': rgb('5ce8ee')})
# sparks: off the coals, off the two that are still hot
random.seed(11)
for i in range(46):
    t = random.random() ** 1.3; x0 = random.choice([random.uniform(60, 440), random.uniform(60, 440), random.uniform(480, 580)]); y0 = 172 if x0 < 450 else 130; x = x0 + 14 * t * random.uniform(-.4, 1.2); y = y0 - (110 if x0 < 450 else -40) * t
    c = ['ffe88c', 'ffc84c', 'fb7a1c', 'd84416', '8e2c26'][min(4, int(t * 5))]; P.dot(x, y, c)
    if t < .35: P.dot(x - (i % 2), y + 1, 'fb7a1c')
P.out().save(sys.argv[2])
