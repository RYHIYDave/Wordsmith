# THE RAT KING AS A PILE: his page. python3 tools/ratking_pile_page.py <dir of hall_plate.png and act/> <out dir>
#   (the hall: tools/ratking_anew_page.py's head says how; the moments: node --import tsx tools/ratking_pile_page.ts <dir>/act)
import sys
sys.path.insert(0, 'tools')
from ratking_anew_page import OUT, rows, shot
from PIL import Image
P = rows('THE RAT KING: THE PILE', 'No giant rat: a heap of rats, every tail tied into one knot, the little king on top. Nothing of this is built.', [
    ('HE HIMSELF', 'Heads and teeth all round, and never still: one after another they look at you.', '', '', [('front', 'From the front. Where he parts, one sees the knot.'), ('behind', 'From behind.'), ('close', 'The knot: every tail runs into it. It is his throne.')]),
    ('HOW HE WALKS', 'He rolls over himself. Those behind climb over the top, those in front run under.', '', 'large: the pile and its walk, from eight sides, in three sizes', [('walk1', 'Watch the pale one: he climbs up behind.'), ('walk2', 'Over the top.'), ('walk3', 'And down in front, to run under again.')]),
    ('THE STRING', 'Six of them, tied tail to tail, swung round him like a flail, low, teeth first. His everyday blow.', 'That side is thin now. Go in there.', 'middling: one rat that flies, a rope of tails, the thin side', [('flail1', 'They run out behind him and draw tight.'), ('flail2', 'Once round, all the way.'), ('flail3', 'Two let go and run home. There his light is bare.')]),
    ('THREE WAYS AT ONCE', 'After a tower that missed, or when the water hit him: each third of him wants to go somewhere else.', 'Now, on the knot. Then get away.', 'middling: no new body, only rats that pull, ropes and the knot', [('star1', 'They tear apart, squealing. The tails draw tight.'), ('star2', 'The knot hangs bare in the middle. Now!'), ('star3', 'Too long: they snap back together, and that is a blow.')]),
    ('HOW HE COMES', 'The hall is empty. In place of the giant pouring out of the tunnel.', '', 'middling: runs, climbs, the knot; his words stay', [('intro1', 'Out of the pipes, each with a lamp.'), ('intro2', '\u201cWho\u2019s there? Who\u2019s there?\u201d They crowd.'), ('intro3', 'They climb. All tails still loose.'), ('intro4', 'One jerk, like a rope: the knot.'), ('intro5', '\u201cHear ye! Hear ye!\u201d Up he goes. \u201c...Squeak!\u201d')]),
])
P.save(f'{OUT}/rat_king_pile.jpg', quality=93, subsampling=0); print(P.size)
