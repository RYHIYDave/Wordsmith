## THE GLADIATOR (one of the six new heroes; docs/design/heroes6_briefs.md on the branch rules/hero-bodies: Nature, "Proud crowd-
## pleaser"; Movement, "Showman's footwork"; known by "The crested helm"; fighting, his words: “Crowds favor sounds awesome, I want him
## to be built around picking sword and shield, single sword, or dual wield swords.  Speccing into one gives bonuses, etc you know the
## drill”, crowd's favour offered to him as: stylish hits fill a crowd meter; a full meter unlocks a huge finishing move). THE BASE
## ONLY, with sword and shield (the three picks are not built): TAP a gladius thrust; the CROWD'S FAVOUR meter, and its finisher on
## HOLD when it is full; SWIPE a sidestep. His kit is heroes/gladiator.gd, his look heroes/gladiator_look.gd.
##
## OFF until he has seen him in play (his look approved today; these moves not). OFF, nothing of him is anywhere: not in the game's
## classes nor its moves (not on the title's class cards, not in the shop, not in a save). `--gladiator=1` turns him on for a run
## (main.gd), and `--cls=gladiator` plays him. His body is the Warrior's pictures, a stand-in that never goes live; his tree (the three
## picks), his word, his place in the shop and his gladius and shield are not made yet.
##
## Every number is taken from the nearest thing there is; where it came from is written by it. Where nothing was near, the plainest
## number, and it is listed for him to settle; what "stylish" means is a question for him (the report).
extends RefCounted

static var on := false

## (a stand-in: the Warrior's pictures, the hero with a sword; it never goes live)
const BODY := "warrior"

## THE CLASS: Strength his own, his first attributes the Warrior's (none were asked: for him to settle); the Warrior's greatsword till
## his gladius and shield are made.
const CLASS := {"name": "Gladiator", "blurb": "Sword, shield, and the crowd's favour.", "primary": "str", "two": null,
	"attrs": {"str": 14, "dex": 8, "int": 6}, "starts": "greatsword", "moves": ["thrust", "favour", "sidestep"]}

## HIS THREE MOVES (words.json skills):
##   GLADIUS THRUST (tap): the Warrior's Strike (dmg 1, reach 1.7, wind-up 0.333, follow 0.3), narrower: only what is nearly straight
##     before him (arcCos 0.7: none near, plainest).
##   THE CROWD'S FINISHER (hold, the meter full): every enemy within 2 tiles struck for 180% (the Warhammer's Quake's reach, wind-up
##     0.633 and follow 0.4; the Brawler's Jumping Uppercut's 180%, his hardest blow), the meter emptied. No wait, no mana: the meter
##     is its price. Not full: nothing, nothing paid, "Not yet" told in cyan.
##   SIDESTEP (swipe): the plain roll (roll.gd ROLL): 3 tiles in 0.3 s, nothing touching him its first 0.22 s, 1.5 s wait, one charge.
const SKILLS := {
	"thrust": {"id": "thrust", "name": "Gladius Thrust", "kind": "melee", "icon": "strike", "dmg": 1, "cooldown": 0, "mana": 0, "range": 1.7,
		"radius": 0, "speed": 0, "sockets": true, "verb": "THRUST", "windup": 0.333, "follow": 0.3, "arcCos": 0.7,
		"desc": "Thrust the gladius at the enemy before you for 100% damage. Each hit wins the crowd's favour; a hit just after a sidestep wins three times as much."},
	"favour": {"id": "favour", "name": "The Crowd's Finisher", "kind": "favour", "icon": "leap", "dmg": 1.8, "cooldown": 0, "mana": 0, "range": 0,
		"radius": 2, "speed": 0, "sockets": true, "verb": "FINISH", "windup": 0.633, "follow": 0.4,
		"desc": "With the crowd's favour full: strike every enemy within 2 tiles for 180% damage. The favour is spent."},
	"sidestep": {"id": "sidestep", "name": "Sidestep", "kind": "sidestep", "icon": "leap", "dmg": 0, "cooldown": 1.5, "mana": 0, "range": 3, "radius": 0,
		"speed": 0, "sockets": true, "verb": "SIDESTEP", "windup": 0, "follow": 0,
		"desc": "Step 3 tiles aside. Nothing touches you for the first moment of it."},
}

## THE CROWD'S FAVOUR (his kit's own numbers): full at 30, each hit of his thrust 1 (the Warlock's pact: full 30, a hit 1); a STYLISH
## hit, for now one landed within 1 s after a sidestep, 3 (none near: plainest, a question for him); it does not drain (the pact
## drains only in the demon). The sidestep's time and safe part (roll.gd ROLL).
const TUNE := {"full": 30.0, "hit": 1.0, "stylish": 3.0, "after": 1.0, "secs": 0.3, "safe": 0.22}


static func add_to(d: Dictionary) -> void:
	if not on or d.is_empty() or (d["classes"] as Dictionary).has("gladiator"):
		return
	d["classes"]["gladiator"] = CLASS.duplicate(true)
	for k in SKILLS:
		d["skills"][k] = (SKILLS[k] as Dictionary).duplicate(true)


static func body(c: String) -> String:
	return BODY if c == "gladiator" else c
