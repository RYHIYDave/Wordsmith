"""RIGHT BEHIND YOU: what is drawn by hand over it. over2.py <pic2.raw> <out.png>"""
import sys, random
from draw import *
P = Page(sys.argv[1])
P.rim(2, 'c0386a', .55); P.rim(1, '28dcf0', .50)
FACE = [
 '......dcdeeffggggggh5566777.......',
 '.....dcbccddeefffggggh55566677....',
 '....cbb54444455deefffggh5556677...',
 '....cbdfghhhhgedddeeffgghd566677..',
 '....cbcfkkwwgdccddeeffggdce5667...',
 '....dbcekkwgecbbcddeeffgdcbd5667..',
 '....cabdghgdcbbbccddeefgecde5677..',
 '...caabdedcbaabbccddeef4edef55677.',
 '..caaabdedcbaabbccdde44fef5556677.',
 '.caaabceedcbbbccdde34445fg5556677.',
 '.dbabcefedccccdde3344555555666777.',
 '..eccehg334edddee333445555566677..',
 '...2112222334ee3222334445556677...',
 '...1122122233432223334455566677...',
 '....ghhhg32233222333445556677.....',
 '....dcde32222222333445556677......',
 '...21222211222233344455566777.....',
 '...1112211222233344555667777......',
 '...111121222233344455667777.......',
 '...11121122233344455667777........',
 '...2111222233344555667777.........',
 '....21122233344455667777..........',
 '.....22123334455667777............',
 '......22334455667777..............',
 '.......33445566777................']
P.stamp(378, 135, FACE, BASE)
ROSE = {'1': rgb('ff9a98'), '2': rgb('ee6c84'), '3': rgb('cc4870'), '4': rgb('962e60'), '5': rgb('5f1c54')}
P.stamp(386, 157, ['..................55....', '.......1122334445555....', '....11122233344455554...', '..1122233444555544......', '.12233444..5544.........', '1233445.................', '1234....................', '234.....................'], ROSE)
# (the beard's own strokes, down and to the point; the cap's seam taken back)
for a, b, c in (((387, 149), (384, 153), '946044'), ((391, 150), (386, 156), '946044'), ((396, 150), (390, 158), '704438'), ((400, 151), (394, 159), '4e2c38'), ((404, 150), (400, 157), '361e34'), ((389, 151), (385, 156), 'e4b884'), ((394, 151), (389, 157), 'c8925c'), ((398, 152), (393, 158), '946044'), ((402, 152), (398, 158), '5c3438'), ((384, 147), (381, 149), 'e4b884'), ((407, 148), (404, 154), '4e2c38')): P.line([a, b], c, .85)
P.line([(387, 128), (397, 128)], '57a898', 1)
# THE HAND: thumb and first finger hold the coin, the others stand off, the little one furthest
HAND = [
 '.....................cb',
 '..................b..db',
 '...............b.cb.dce',
 '..............cb.cbdbe.',
 '...........b..cbdbcebe.',
 '..........cb..dbcbdbe..',
 '..........bbc.dbebcbf..',
 '...........abcdcedbe...',
 '....ab.....abcccccdf...',
 '....aab...cabbccddef...',
 '.....aabbbaabbccddeg...',
 '......abbbbbbccddeeg...',
 '.......cbbbbbccdeef....',
 '........bbbbccddeefg...',
 '.........bbbbccddeeg...',
 '..........bbbbccddeeg..']
P.stamp(346, 119, HAND, BASE)
COIN = ['....oppo....', '..oqstssqo..', '.oqtuuutsqo.', '.qtuutssuqp.', 'oquutsqstqpo', 'psuusqqqssqp', 'psuutsqqsspp', 'oqtuutsstqpo', '.qstuuuusqp.', '.oqsttssqqo.', '..opqqqqpo..', '....oppo....']
P.stamp(346, 115, COIN, GOLD)
# (its glint: a star, four long arms, thin)
for i in range(1, 8): 
    k = [1, 1, .9, .75, .5, .32, .18][i - 1]
    for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)): P.dot(349 + a * i, 118 + b * i, 'fff6c8', k)
for a in (-1, 0, 1):
    for b in (-1, 0, 1): P.dot(349 + a, 118 + b, 'fffdf0', 1 if a * b == 0 else .6)
for a, b in ((2, 2), (-2, 2), (2, -2), (-2, -2)): P.dot(349 + a, 118 + b, 'ffe9a0', .35)
# sparks off his fire
random.seed(5)
for i in range(16):
    t = random.random(); x = 261 + 26 * (random.random() - .5) * (.4 + t * 1.5) - 9 * t; y = 178 - 66 * t; c = ['ffe88c', 'ffa22c', 'fb7a1c', 'd84416'][min(3, int(t * 4))]; P.dot(x, y, c)
    if t < .45 and i % 2: P.dot(x, y + 1, 'ffa22c')
P.out().save(sys.argv[2])
