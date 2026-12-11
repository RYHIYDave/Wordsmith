## SWIPE+HOLD, ITS OWN MOVE, AND A PLAIN ROLL ON THE SWIPE FROM LEVEL 1 (the queue card "Swipe+hold as its own move, a plain roll on
## swipe from level 1"; the design: docs/design/swipe_hold.md). His words, 3 Dec 2026: “I also want to visit the idea of swipe+hold, if
## that even possible.  Then you could have swipe+hold be another move and just put a generic roll on swipe, which you could then
## augment on the tree or something.  Taken point to turn the roll into lunge, that sort of thing.  That would also give the player
## swipe from level 1.  Which is a plus.”
##   A SWIPE is now a plain ROLL, every class's, from level 1 (roll.gd): 3 tiles in 0.3 s, untouchable for its first 0.22 s, ready again
##     after 1.5 s; no words, no mana.
##   A SWIPE+HOLD (the thumb swiped, then kept down and still) is what the swipe was: each class's own swipe move (the Warrior's Lunge,
##     the Ranger's Trap, the Mage's Warp, the Warlock's Smoke Step, the Tinkerer's Blast Jump, the Brawler's Jump), opening at level 5
##     as before, its words where they were.
##   On a CONTROLLER, A and on the KEYS, Space, by how long it is held: let go within PRESS_HOLD a roll, held as long the move.
##   ONE HAND (touch.gd, one thumb that is the stick when kept down): a swipe the roll; a tap within ONE_HAND_TAP of it the move.
##   ONE TALENT IN EACH TREE TURNS THE ROLL INTO ANOTHER MOVE (talents.gd ROLL_TWIGS; roll.gd): the Warrior's Running Thrust (the
##     lunge), the Ranger's Tumble Shot, the Mage's Blink, the Warlock's Shadow Roll, the Tinkerer's Parting Gift, the Brawler's
##     Shoulder Roll.
## OFF until he has tried it on his phone and seen its pictures (pictures first): `--swipehold=1` on for a run, `=0` off. Off, nothing
## changes: a swipe, A and Space are the swipe move as they were.
extends RefCounted

static var on := false

## THE THRESHOLDS, in game pixels (two screen pixels each, touch.gd) and milliseconds or seconds.
## (touch.gd's own, kept: a tap is lifted within 300 ms having moved under 10; a hold is kept down 250 ms having moved under 18)
## A SWIPE: the thumb has gone 18 game pixels (touch.gd FLICK_MOVE) within 300 ms (FLICK_MS) of touching. Once swiped it is never a
## hold or a tap.
## THE HOLD AFTER IT: the swiped thumb still down and RESTING for REST_MS: the swipe+hold. Resting is having gone no more than REST_PX
## in the last REST_WINDOW ms (a tremble of a pixel or two rests; the slow tail of a swipe does not).
const REST_PX := 1.5
const REST_WINDOW := 50
const REST_MS := 150
## ONE HAND: a tap this soon after a swipe's lift is the swipe+hold's move, the way that swipe went.
const ONE_HAND_TAP := 350.0
## A CONTROLLER'S A, THE SPACE KEY: let go within this a roll (as it is let go); held this long the move (as it reaches it).
const PRESS_HOLD := 0.2


## A BUTTON TOLD APART: a short press a roll, a held one the move. step() once a frame with whether it is down; it says "roll" the
## frame a short press is let go, "move" the frame a held one reaches PRESS_HOLD, else "".
class Press:
	var down := false
	var held := 0.0
	var fired := false

	func step(is_down: bool, dt: float) -> String:
		var out := ""
		if is_down:
			if not down:
				held = 0.0
				fired = false
			else:
				held += dt
			if not fired and held >= PRESS_HOLD - 0.0001:
				fired = true
				out = "move"
		elif down and not fired:
			out = "roll"
		down = is_down
		return out

	func reset() -> void:
		down = false
		held = 0.0
		fired = false
