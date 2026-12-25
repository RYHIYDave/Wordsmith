## THE HOLD LIST: ordinary monsters whose new paint is NOT to be seen yet (24 Dec 2026): painted again, or a face that reads wrong. Each of these kinds shows the
## picture it had before, whatever the switch of its set says, on the test page and with "Everything new" on: its body, what it throws and what it leaves.
## ONE LINE GOES OUT the day its mend comes in; then run tools/held_files.py (their new sheets are left out of the app while they are held). Read by all the sets: act1/dead2.gd, cult_anew.gd, small_trolls.gd, act1/small_anew.gd,
## act1/mountain_two.gd, city_small.gd, city_two.gd, palace_small.gd, palace_guards.gd, dancers_anew.gd, fleshmancer_anew.gd, and by the marks that are drawn with them.
## `--holdlist=0`: nobody held, for whoever paints them. Checked by --only=lineup (check_line_up.gd).
extends RefCounted

const HELD := [
	# (faces: art/hushed-faces)
	"hushed", "fieldhand", "patient", "watch", "groom", "gardener", "lady",
	# (a lost mark each: the same branch)
	"keyflame", "chanter",
	# (painted again as they were picked)
	"minifm", "firepot", "rubbling", "crawler", "wolf", "drowned", "hound", "orderly", "bookwarden", "xbow", "rshade", "hshape",
	# (24 Dec 2026: the owner picked new drawings of these in December, live today, bat4, brute4, devil4, leech4, inkling4: this week's are other creatures. The fog wolf,
	# the crawler and the rubbling above: the same. The red troll, a brute by kind, is not held: small_trolls.gd)
	"bat", "brute", "devil", "leech", "inkling",
]
static var ON := true


## Whether `kind` is kept in the paint it had.
static func held(kind: String) -> bool:
	return ON and kind in HELD


## Whether `kind` is shown in its new paint, its set's switch being `on`.
static func anew(on: bool, kind: String) -> bool:
	return on and not held(kind)
