## THE BRUTE REDRAWN (his card “Upgrade the ten dumbest-looking enemies to the new art rules”, the first of them; his words, 11 Dec
## 2026: “Find the 10 dumbest looking enemies and upgrade them using our new art ruleset”): the green troll sculpted as one body
## (art/brute2_sculpt.ts), the club over his shoulder and held in a real fist (his pick, 11 Dec 2026, “Over his shoulder
## (Recommended)”), painted truly from four sides (baked_figure.gd frame: a figure baked from four, never mirrored); his moves
## (art/brute2_moves.ts) on the game's own moments, his rampage's blows at 0.6 s and 35/30 s and its slam at 71/30 s
## (monster_moves.gd RAMPAGE). Baked by tools/godot_bake_brute2.ts into assets/monsters/brute4.* and its lists' names and paces into
## assets/monsters/brute4_lists.json. ON at his word (asked, 11 Dec 2026, whether to switch him on in his next phone build once he
## was in the game and checked there: “Yes, switch him on (Recommended)”); off, every brute drawn exactly as he had been. On, every brute that is no
## champion (the green troll; the red troll, a champion, is figure "guardian" and is not touched) is drawn as he is redrawn; nothing
## of what he does changes. He is drawn so only once he has every list the old brute has (`ready`): a list he lacks would leave
## him standing through his walk, or never falling.
extends RefCounted

static var BRUTE_REDRAW := true
## (for a check only: drawn so though he has not every list yet; what he lacks is shown as his stand)
static var PARTIAL_OK := false
## (the figure he is drawn from with the switch on)
const DRAWN := "brute4"
const LISTS_PATH := "res://assets/monsters/brute4_lists.json"
## (the old brute's lists: godot/assets/monsters/lists.json "brute")
const NEEDS := ["idle", "walk", "attack", "die", "chargeWind", "charge", "chargeStop"]

static var _lists = null


## His lists as baked (brute4_lists.json): {sides, lists: [{name, fps}]}; null if he has not been baked.
static func lists_of() -> Variant:
	if _lists == null and FileAccess.file_exists(LISTS_PATH):
		_lists = JSON.parse_string(FileAccess.get_file_as_string(LISTS_PATH))
	return _lists


## Whether he has every list the old brute has.
static func ready() -> bool:
	var d = lists_of()
	if not (d is Dictionary) or not FileAccess.file_exists("res://assets/monsters/%s.json" % DRAWN):
		return false
	var have := {}
	for l in d["lists"]:
		have[l["name"]] = true
	for n in NEEDS:
		if not have.has(n):
			return false
	return true


## What of the old brute's lists he has not yet (for the check).
static func missing() -> Array:
	var d = lists_of()
	var have := {}
	if d is Dictionary:
		for l in d["lists"]:
			have[l["name"]] = true
	return NEEDS.filter(func(n): return not have.has(n))


## The figure a monster is drawn from, the switch as it is (monsters.gd load_floor).
static func figure_of(figure: String) -> String:
	return DRAWN if BRUTE_REDRAW and figure == "brute" and (ready() or (PARTIAL_OK and lists_of() is Dictionary)) else figure
