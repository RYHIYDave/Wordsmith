## THE NECROMANCER (the Intelligence hero of the six new ones; docs/design/heroes6_briefs.md on the branch rules/hero-bodies: Nature,
## "Cold, regal queen"; Movement, "Glides, barely touching"; known by "The scythe"; fighting, his words: “So we want her to be the
## a-typical summoner class.  But if she has summons out doing all the damage, we need to have things for her to do with her attacks.
## So how do we get the summoner feel, raising the dead, with our tap playstyle.  I like bone magic and curses as those talent tree or
## item swaps in her possible move pool”, and his pick of the kit offered: “Let’s start with the recommended option, but keep all the
## others in mind for the talent tree”): TAP her scythe; what she kills rises as a skeleton for a short time, up to 5 at once; every
## skeleton strikes when she strikes. HOLD sends her dead charging at a spot, to burst into bone there. SWIPE a glide that swaps places
## with one of her dead. Her kit is heroes/necromancer.gd, her look heroes/necromancer_look.gd.
##
## OFF until he has seen her (pictures first). OFF, nothing of her is anywhere: not in the game's classes nor its moves (so not on the
## title's class cards, not in the shop, not in a save: main.gd set_class makes a class it does not know the Warrior).
## `--necromancer=1` turns her on for a run (main.gd), and `--cls=necromancer` plays her. Her body is the Mage's pictures, a stand-in
## that never goes live (BODY); her talent tree, her place in the shop, her word (Reaping: not touched) and her scythe (a weapon
## kind) are not made yet.
##
## Every number is taken from the nearest thing there is; where it came from is written by it. Where nothing was near, the plainest
## number, and it is listed for him to settle (the report of the branch build/necromancer-kit).
extends RefCounted

static var on := false

## (a stand-in: the Mage's pictures, a long haft in her hands; it never goes live)
const BODY := "mage"

## THE CLASS (words.json classes): Intelligence her own, her first attributes the Mage's; the Mage's staff in her hands till her
## scythe is made.
const CLASS := {"name": "Necromancer", "blurb": "A scythe, and the dead behind her.", "primary": "int", "two": null,
	"attrs": {"str": 6, "dex": 8, "int": 14}, "starts": "staff", "moves": ["scythe", "deadcharge", "glide"]}

## HER THREE MOVES (words.json skills):
##   SCYTHE (tap): the Battle Axe's Cleave, the blow that sweeps a wide arc (dmg 0.9, reach 1.7, its arc, wind-up 0.333, follow 0.32).
##   THE DEAD'S CHARGE (hold): the Curse's cost and timing, her other hold of curses (cooldown 5, mana 14, wind-up 0.3, follow 0.45);
##     as far as the Orb is set (6.5); each of her dead runs there at the Shoulder Charge's pace (6 tiles in 0.5 s: 12 a second) and
##     bursts into bone 1.6 tiles round for 90% (the Leaping Chop's landing).
##   GLIDE (swipe): the Mage's Warp's reach and wait (6 tiles, 5 s); across in 0.3 s (the plain roll's time), nothing reaching her.
const SKILLS := {
	"scythe": {"id": "scythe", "name": "Scythe", "kind": "melee", "icon": "strike", "dmg": 0.9, "cooldown": 0, "mana": 0, "range": 1.7, "radius": 0,
		"speed": 0, "sockets": true, "verb": "REAP", "windup": 0.333, "follow": 0.32, "arc": true, "arcCos": 0.259,
		"desc": "Sweep the scythe through every enemy in a wide arc for 90% damage. What you kill rises as a skeleton for 6 seconds (up to 5); each skeleton strikes when you strike, for 50% damage."},
	"deadcharge": {"id": "deadcharge", "name": "The Dead's Charge", "kind": "deadcharge", "icon": "curse", "dmg": 0.9, "cooldown": 5, "mana": 14,
		"range": 6.5, "radius": 1.6, "speed": 12, "sockets": true, "verb": "SEND THE DEAD", "windup": 0.3, "follow": 0.45,
		"desc": "Your skeletons charge at a spot up to 6.5 tiles away and burst into bone there, each hitting enemies within 1.6 tiles for 90% damage. Nothing without skeletons."},
	"glide": {"id": "glide", "name": "Glide", "kind": "glide", "icon": "warp", "dmg": 0, "cooldown": 5, "mana": 0, "range": 6, "radius": 0,
		"speed": 0, "sockets": true, "verb": "GLIDE", "windup": 0, "follow": 0,
		"desc": "Glide to one of your skeletons up to 6 tiles away and swap places with it. With none, glide up to 6 tiles. You cannot be hurt while gliding."},
}

## HER DEAD (her kit's own numbers): each stands 6 s and strikes for 50% of her hit (Reaping's Spirits: words.json last.reap,
## spiritSecs 6, spiritDmg 0.5); 5 at most (his pick), the oldest going; they walk at the Spirits' pace (6 a second) and keep within
## 2 tiles of her (none near: plainest); on her strike each strikes the nearest enemy within 3 tiles of it, stepping to it (none near:
## plainest, for him to settle); a boss does not rise (as Reaping on a monster: "Does not affect Bosses"). The glide's time 0.3 s.
const TUNE := {"most": 5, "life": 6.0, "share": 0.5, "pace": 6.0, "near": 2.0, "reach": 3.0, "glide": 0.3}


## Her class and moves put in the game's data (words.gd data), while she is on; nothing while she is off. Done once.
static func add_to(d: Dictionary) -> void:
	if not on or d.is_empty() or (d["classes"] as Dictionary).has("necromancer"):
		return
	d["classes"]["necromancer"] = CLASS.duplicate(true)
	for k in SKILLS:
		d["skills"][k] = (SKILLS[k] as Dictionary).duplicate(true)


## The class whose pictures and first weapon she borrows: her stand-in's, the Mage's; any other hero's own.
static func body(c: String) -> String:
	return BODY if c == "necromancer" else c
