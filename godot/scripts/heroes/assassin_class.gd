## THE ASSASSIN (the Dexterity hero of the six new ones; his picks, docs/design/heroes6_briefs.md on the branch rules/hero-bodies:
## Nature, "Playful killer"; Movement, "Still, then sudden"; known by "The twin daggers"; fighting, "Fast stabs, build to a finisher":
## rapid twin-dagger taps stack marks on a target, a HOLD cashes them in for a huge execute, SWIPE a dash through enemies). His kit is
## heroes/assassin.gd, his look heroes/assassin_look.gd.
##
## OFF until he has seen him (pictures first). OFF, nothing of him is anywhere: not in the game's classes nor its moves (so not on the
## title's class cards, not in the shop, not in a save: main.gd set_class makes a class it does not know the Warrior). `--assassin=1`
## turns him on for a run (main.gd), and `--cls=assassin` plays him. His body is the Brawler's pictures, a stand-in that never goes live
## (BODY); his talent tree, his place in the shop, his word and his daggers (a weapon kind) are not made yet.
##
## Every number is taken from the nearest move there is; where it came from is written by it. Where nothing was near, the plainest
## number, and it is listed for him to settle (the report of the branch build/assassin-kit).
extends RefCounted

static var on := false

## (a stand-in: the Brawler's pictures, the fastest hero who fights up close; it never goes live)
const BODY := "brawler"

## THE CLASS (words.json classes): Dexterity his own, alone (the Ranger's way: his attributes the Ranger's); the Brawler's wraps in his
## hands till his daggers are made (the nearest weapon to twin daggers: fast, close, one in each hand).
const CLASS := {"name": "Assassin", "blurb": "Twin daggers. Mark them, then finish them.", "primary": "dex", "two": null,
	"attrs": {"str": 8, "dex": 14, "int": 6}, "starts": "wraps", "moves": ["stab", "execute", "dash"]}

## HIS THREE MOVES (words.json skills):
##   STAB (tap): the Brawler's Punch, the fastest blow up close there is (dmg 1, no wind-up, reach 2.5); one dagger, then the other.
##   EXECUTE (hold): the Brawler's Kick's timing (no wait, no mana, no wind-up, reach 2.5); its blow 60% for each mark on the one in
##     front (the Brawler's Jumping Uppercut, 180% at the end of a row of three: 60% a hit of the row).
##   DASH (swipe): the Warhammer's Shoulder Charge (6 tiles, wait 4 s, 60% to each enemy passed, a 0.2 s crouch, 0.5 s across,
##     nothing reaching him).
const SKILLS := {
	"stab": {"id": "stab", "name": "Stab", "kind": "melee", "icon": "rake", "dmg": 1, "cooldown": 0, "mana": 0, "range": 2.5, "radius": 0,
		"speed": 0, "sockets": true, "verb": "STAB", "windup": 0, "follow": 0,
		"desc": "Stab with one dagger, then the other, for 100% damage. Each stab that lands marks the enemy (up to 8 marks, for 4 seconds)."},
	"execute": {"id": "execute", "name": "Execute", "kind": "execute", "icon": "leap", "dmg": 0.6, "cooldown": 0, "mana": 0, "range": 2.5,
		"radius": 0, "speed": 0, "sockets": true, "verb": "EXECUTE", "windup": 0, "follow": 0,
		"desc": "Strike the marked enemy in front for 60% damage for each mark on it, and clear its marks. Nothing without a mark."},
	"dash": {"id": "dash", "name": "Dash", "kind": "dash", "icon": "leap", "dmg": 0.6, "cooldown": 4, "mana": 0, "range": 6, "radius": 0.7,
		"speed": 0, "sockets": true, "verb": "DASH", "windup": 0, "follow": 0, "crouch": 0.2, "secs": 0.5,
		"desc": "Crouch, then dash up to 6 tiles through enemies, striking each one you pass for 60% damage. You cannot be hurt while dashing."},
}

## THE MARKS (his kit's own numbers): 8 at most on one enemy, gone 4 s after the last stab that marked it (poison's doses: 8 at most,
## 4 s: words.json poison); a mark a stab that lands (Twin's second stab a mark of its own). The dash's reach to what it passes: the
## Shoulder Charge's (talents.json tune.drilledLunge.reach, read there). The daggers' sideways offset: none (a look only).
const TUNE := {"most": 8, "last": 4.0}


## His class and moves put in the game's data (words.gd data), while he is on; nothing while he is off. Done once.
static func add_to(d: Dictionary) -> void:
	if not on or d.is_empty() or (d["classes"] as Dictionary).has("assassin"):
		return
	d["classes"]["assassin"] = CLASS.duplicate(true)
	for k in SKILLS:
		d["skills"][k] = (SKILLS[k] as Dictionary).duplicate(true)


## The class whose pictures and first weapon he borrows: his stand-in's, the Brawler's; any other hero's own.
static func body(c: String) -> String:
	return BODY if c == "assassin" else c
