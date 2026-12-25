"""THE NAME ITSELF: what is drawn by hand over it. over3.py <pic3.raw> <out.png>"""
import sys, random
from draw import *
P = Page(sys.argv[1])
P.rim(2, 'c0386a', .42)
# steam off the trough, behind the letters, away to the right as it goes up
steam(P, [(494, 190, 11, 1), (512, 184, 15, 1), (540, 187, 13, 1), (566, 190, 10, 1), (528, 170, 17, 1), (556, 168, 14, .95), (545, 150, 21, 1), (574, 146, 15, .9), (566, 124, 23, .95), (598, 116, 18, .85), (586, 92, 24, .85), (616, 82, 20, .7), (604, 58, 26, .7), (628, 40, 22, .55), (616, 14, 28, .5)],
      ['3c3458', '5a4a6c', '86687c', 'b88c88', 'e8bc98'], seed=4, behind=10.6, light=(-1.0, -.35))
P.rim(1, '28dcf0', .50)
# the wet of the eye: a window's glint and a small one; what runs out of it over the iron
P.stamp(160, 87, ['..www', '.wwww', 'wwww.', 'www..', '.w...'], {'w': rgb('fffdf4')}); P.stamp(181, 105, ['.w', 'ww'], {'w': rgb('ffe8b0')})
A = {'a': rgb('7e2c14'), 'b': rgb('c0661a'), 'c': rgb('f0a838'), 'd': rgb('ffe08c'), 'e': rgb('fffbe0')}
P.stamp(158, 116, ['.bccb....', '.bcdcb...', '..bdcb...', '..bdca...', '...ddca..', '...bdca..', '...bdca..', '...bdcb..', '...bdca..', '...bdca..', '...adcb..', '...bdca..', '..bcdcb..', '..bcdcba.', '..bcdccb.', '..abdcca.', '...bdcb..', '...bdca..', '...bdca..', '....dc...', '....dc...', '....db...', '....db...', '....dc...', '....dc...', '...bdcb..', '...bdeca.', '..bcdecb.', '..bcddca.', '...bccb..', '....ba...'], A)
P.stamp(184, 117, ['.bcb', '..cb', '..db', '..d.', '..d.', '..c.', '..d.', '.bdb', '.cec', '..b.'], A)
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
