## THE NEW SWIPE+HOLD MOVES, AIMED BY HAND, CHARGED OR CHANNELLED (his card "Build the six new swipe+hold moves"; his words, 13 Dec
## 2026: “I’d like you to propose the swipe+hold moves for all the current classes.  It really needs to be something that you would
## manually aim and has some sort of a charge or channeling effect.”; the design, the doc "Swipe+hold moves: a proposal"; his yes to
## build them behind the try switch, the Warrior's Lunge first: “Yes, start building (Recommended)”).
## With swipe+hold on (swipe_hold.gd, his try switch) and THIS SWITCH on, a swipe kept down begins the class's own new move, at once,
## the way swiped, and THE THUMB KEPT DOWN AIMS IT: slid any way from where it came to rest, the aim turns that way (past AIM_DEAD);
## lifted, a charge is let go and a channel stops. A controller: A held begins it, the right stick aims, A let go lets go. The keys:
## Space held, the mouse aims, Space let go. AUTO AIM: it begins on the enemy locked onto. A class with no new move yet makes its
## swipe move as before (hero.gd). OFF until he has seen the films (pictures first): `--aimed=1` on for a run.
##   THE WARRIOR (the greatsword): THE LUNGE (heroes/warrior_lunge.gd).
##   THE MAGE: THE BEAM (heroes/mage_beam.gd).
##   THE RANGER: THE POWER DRAW (heroes/ranger_draw.gd).
extends RefCounted

static var ON := false

## How far the thumb must be slid from where it rested before the aim follows it (game pixels).
const AIM_DEAD := 5.0
## A charge's three steps (seconds held), and how long it may be held before it lets go by itself. (His words of the Lunge's first
## film, 13 Dec 2026: “I think it charges too fast”; asked how long a full charge should take, “2.4 seconds (Recommended)”.)
const STEPS := [0.8, 1.6, 2.4]
const LONGEST := 4.0
const CYAN := Color("#7af8f0")


## THE HOLD AS THE HANDS GIVE IT (hero.gd `aim_hold`): begun this frame; still held; the way it aims on the floor; from what.
class Hold:
	var began := false
	var held := false
	var dir := Vector2(1, 0)
	var src := ""

	func start(d: Vector2, from: String) -> void:
		began = true
		held = true
		src = from
		if d.length() > 0.001:
			dir = d.normalized()

	func aim(d: Vector2) -> void:
		if d.length() > 0.001:
			dir = d.normalized()

	func let_go() -> void:
		held = false

	func clear() -> void:
		began = false
		held = false
		src = ""


## How many of a charge's steps `held` seconds have reached (0 to 3).
static func step_of(held: float) -> int:
	var n := 0
	for s in STEPS:
		if held >= float(s) - 0.0001:
			n += 1
	return n


## What a share of his TAP is, as a share of his swipe move's blow (the doc gives every new move's damage "of his tap"; struck with
## the swipe move's slot, whose words and blow they keep, hero.gd hit_monster): his tap's own blow over his swipe move's own.
static func of_tap(h) -> float:
	var Words := preload("res://scripts/words.gd")
	var tap: float = float(Words.skill(h.loadout.id(0)).get("dmg", 1.0))
	var swipe: float = float(Words.skill(h.loadout.id(2)).get("dmg", 1.0))
	return tap / maxf(0.0001, swipe)


## Its word in the guide's lesson ("SWIPE + HOLD to LUNGE"), or "" for a hero with no new move (his swipe move's own, guide.gd).
static func verb(h) -> String:
	if not has_move(h):
		return ""
	return {"warrior": "LUNGE", "mage": "FIRE A BEAM", "ranger": "POWER DRAW"}.get(h.cls, "")


## Whether a hero has a new move of his own (else his swipe+hold makes his swipe move as before).
static func has_move(h) -> bool:
	return ON and ((h.cls == "warrior" and h.kit == null) or h.cls == "mage" or h.cls == "ranger")
