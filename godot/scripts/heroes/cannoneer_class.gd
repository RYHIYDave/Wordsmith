## THE CANNONEER (one of the six new heroes; his picks, docs/design/heroes6_briefs.md on the branch rules/hero-bodies: Nature, "Gruff,
## loud dockhand"; Movement, "Heavy but quick"; known by "His sheer size"; fighting, his words: “I like all of this, obv tap is a
## slow cannon shot, that’s understood.  I like the idea of putting down powder kegs that explode after a few seconds.  The rest of
## the options are good tho.  Talent tree stuff for sure”): TAP a slow, heavy cannon shot; HOLD a powder keg put down, that goes off
## a few seconds after; SWIPE the plain dodge (the recoil dodge offered is for his tree, not made). His kit is heroes/cannoneer.gd,
## his look heroes/cannoneer_look.gd.
##
## OFF until he has seen him (pictures first). OFF, nothing of him is anywhere: not in the game's classes nor its moves (so not on the
## title's class cards, not in the shop, not in a save: main.gd set_class makes a class it does not know the Warrior). `--cannoneer=1`
## turns him on for a run (main.gd), and `--cls=cannoneer` plays him. His body is the Warrior's pictures, a stand-in that never goes
## live (BODY); his talent tree, his place in the shop, his word and his cannon (a weapon kind) are not made yet.
##
## Every number is taken from the nearest move there is; where it came from is written by it. Where nothing was near, the plainest
## number, and it is listed for him to settle (the report of the branch build/cannoneer-kit).
extends RefCounted

static var on := false

## (a stand-in: the Warrior's pictures, the biggest of the heroes; it never goes live)
const BODY := "warrior"

## THE CLASS (words.json classes): no attribute of his was asked; Strength, for his size, his first attributes the Warrior's (for him to
## settle); the Warrior's greatsword in his hands, as his stand-in body holds it, till his cannon is made.
const CLASS := {"name": "Cannoneer", "blurb": "A cannon on his shoulder. Kegs at his feet.", "primary": "str", "two": null,
	"attrs": {"str": 14, "dex": 8, "int": 6}, "starts": "greatsword", "moves": ["cannon", "keg", "dodge"]}

## HIS THREE MOVES (words.json skills):
##   CANNON SHOT (tap): the Mage's Ball, the slowest shot there is and one that bursts where it strikes (dmg 0.9, range 8, radius 0.35,
##     speed 10; its burst 1.6 tiles round for 60%: clips.json swap.ball), made slow by the heaviest blow's wind-up and
##     follow-through (the Warhammer's Smash: 0.433 s, 0.38 s).
##   POWDER KEG (hold): the Tinkerer's Golem's cost and timing, the hold that puts a thing down (cooldown 5, mana 16, wind-up 0.28,
##     follow 0.5); the keg at his feet, going off 3 s after (none near: for him to settle) 1.6 tiles round for 100% (the Tinkerer's
##     Parting Gift, the bomb left on the floor: roll.gd TURNED.rollbomb); 3 lying at most, the oldest taken up (the Ranger's traps).
##   DODGE (swipe): the plain roll (roll.gd ROLL): 3 tiles in 0.3 s, quick at first and slowing, nothing touching him its first
##     0.22 s, ready again 1.5 s after, one charge, no mana.
const SKILLS := {
	"cannon": {"id": "cannon", "name": "Cannon Shot", "kind": "projectile", "icon": "shot", "dmg": 0.9, "cooldown": 0, "mana": 0, "range": 8,
		"radius": 0.35, "speed": 10, "sockets": true, "verb": "FIRE", "windup": 0.433, "follow": 0.38,
		"desc": "Fire a slow cannonball for 90% damage. It bursts where it strikes, hitting enemies within 1.6 tiles for 60% of that."},
	"keg": {"id": "keg", "name": "Powder Keg", "kind": "keg", "icon": "trap", "dmg": 1, "cooldown": 5, "mana": 16, "range": 0, "radius": 1.6,
		"speed": 0, "sockets": true, "verb": "PUT DOWN A KEG", "windup": 0.28, "follow": 0.5,
		"desc": "Put down a powder keg. 3 seconds later it explodes, hitting enemies within 1.6 tiles for 100% damage. Up to 3 lie at once."},
	"dodge": {"id": "dodge", "name": "Dodge", "kind": "dodge", "icon": "leap", "dmg": 0, "cooldown": 1.5, "mana": 0, "range": 3, "radius": 0,
		"speed": 0, "sockets": true, "verb": "DODGE", "windup": 0, "follow": 0,
		"desc": "Roll 3 tiles. Nothing touches you for the first moment of it."},
}

## THE KEGS AND THE DODGE (his kit's own numbers): the fuse 3 s (for him to settle); 3 at most (the Ranger's trapMax); the dodge's time
## and its safe part (roll.gd ROLL secs 0.3, safe 0.22); a Twin keg's second 0.7 tiles beside the first (plainest).
const TUNE := {"fuse": 3.0, "most": 3, "secs": 0.3, "safe": 0.22, "twinApart": 0.7}


## His class and moves put in the game's data (words.gd data), while he is on; nothing while he is off. Done once.
static func add_to(d: Dictionary) -> void:
	if not on or d.is_empty() or (d["classes"] as Dictionary).has("cannoneer"):
		return
	d["classes"]["cannoneer"] = CLASS.duplicate(true)
	for k in SKILLS:
		d["skills"][k] = (SKILLS[k] as Dictionary).duplicate(true)


## The class whose pictures and first weapon he borrows: his stand-in's, the Warrior's; any other hero's own.
static func body(c: String) -> String:
	return BODY if c == "cannoneer" else c
