## THE EYESPAWN REDRAWN (his card “Upgrade the ten dumbest-looking enemies to the new art rules”; his words, 11 Dec 2026: “Find the
## 10 dumbest looking enemies and upgrade them using our new art ruleset”): a pale veined eyeball as big as a barrel in a cup of drowned
## flesh, on short pale tentacles (art/eyespawn2_*.ts), painted truly from four sides; its moves on the game's moments (act1/spawn.gd:
## its lash at 16/30 s; its gold gaze's beam from 1.0 to 1.65 s along the way its picture faces, painted with it). Baked by
## tools/godot_bake_eyespawn2.ts into assets/monsters/spawn4.* and its lists into assets/monsters/spawn4_lists.json. ON at his word:
## shown its films, 12 Dec 2026, asked whether it should go into his build, “Yes, put it in (Recommended)”. Drawn so only once it has
## every list the old eyespawn has (`ready`).
extends RefCounted

static var SPAWN_REDRAW := true
## (for a check only: drawn so though it has not every list yet)
static var PARTIAL_OK := false
const DRAWN := "spawn4"
## (the old eyespawn's lists: godot/assets/monsters/lists.json "spawn")
const NEEDS := ["idle", "walk", "attack", "die", "reel", "gaze", "hatch"]

static var _lists = null


## Its lists as baked (spawn4_lists.json): {sides, lists: [{name, fps}]}; null if it has not been baked.
static func lists_of() -> Variant:
	var path := "res://assets/monsters/%s_lists.json" % DRAWN
	if _lists == null and preload("res://scripts/ink.gd").words_here(path):
		_lists = JSON.parse_string(preload("res://scripts/ink.gd").words(path))
	return _lists


## Whether it has every list the old eyespawn has.
static func ready() -> bool:
	var d = lists_of()
	if not (d is Dictionary) or not preload("res://scripts/ink.gd").words_here("res://assets/monsters/%s.json" % DRAWN):
		return false
	return missing().is_empty()


## What of the old eyespawn's lists it has not yet (for the check).
static func missing() -> Array:
	var d = lists_of()
	var have := {}
	if d is Dictionary:
		for l in d["lists"]:
			have[l["name"]] = true
	return NEEDS.filter(func(n): return not have.has(n))


## The figure a monster is drawn from, the switch as it is (monsters.gd load_floor).
static func figure_of(figure: String) -> String:
	return DRAWN if SPAWN_REDRAW and figure == "spawn" and (ready() or (PARTIAL_OK and lists_of() is Dictionary)) else figure
