## THE QUARRY GOLEM REDRAWN (his card “Upgrade the ten dumbest-looking enemies to the new art rules”; his words, 11 Dec 2026: “Find the
## 10 dumbest looking enemies and upgrade them using our new art ruleset”): rough-hewn quarry stone sculpted as one body, its rune
## burning in its chest, real stone fists, painted truly from four sides (baked_figure.gd frame: a figure baked from four, never
## mirrored); its moves (art/qgolem2_moves.ts) on the game's own moments: its hammer landing at 29/30 s, its boulder torn up at 0.42 s
## and bowled at 1.6 s from 1.1 tiles out (act1/qgolem.gd ACTS, BOULDER), its boulder rolling down its lane its own list (`rolling`,
## act1/marks.gd). Baked by tools/godot_bake_qgolem2.ts into assets/monsters/qgolem4.* and its lists' names and paces into
## assets/monsters/qgolem4_lists.json. ON at his word: shown its films and its pictures in the game, 11 Dec 2026, asked whether it
## should go into his build, “Yes, put it in (Recommended)”; off, every quarry golem drawn as it had been. On, every golem of figure "qgolem" (the half-cut golems of the carvers' floor among them) is drawn as it is redrawn; nothing of what it
## does changes. Drawn so only once it has every list the old golem has (`ready`).
extends RefCounted

static var QG_REDRAW := true
## (for a check only: drawn so though it has not every list yet)
static var PARTIAL_OK := false
const DRAWN := "qgolem4"
## (the old golem's lists: godot/assets/monsters/lists.json "qgolem")
const NEEDS := ["idle", "walk", "attack", "die", "reel", "setOff", "halt", "throw", "rolling"]

static var _lists = null


## Its lists as baked (qgolem4_lists.json): {sides, lists: [{name, fps}]}; null if it has not been baked.
static func lists_of() -> Variant:
	var path := "res://assets/monsters/%s_lists.json" % DRAWN
	if _lists == null and preload("res://scripts/ink.gd").words_here(path):
		_lists = JSON.parse_string(preload("res://scripts/ink.gd").words(path))
	return _lists


## Whether it has every list the old golem has.
static func ready() -> bool:
	var d = lists_of()
	if not (d is Dictionary) or not preload("res://scripts/ink.gd").words_here("res://assets/monsters/%s.json" % DRAWN):
		return false
	return missing().is_empty()


## What of the old golem's lists it has not yet (for the check).
static func missing() -> Array:
	var d = lists_of()
	var have := {}
	if d is Dictionary:
		for l in d["lists"]:
			have[l["name"]] = true
	return NEEDS.filter(func(n): return not have.has(n))


## The figure a monster is drawn from, the switch as it is (monsters.gd load_floor).
static func figure_of(figure: String) -> String:
	return DRAWN if QG_REDRAW and figure == "qgolem" and (ready() or (PARTIAL_OK and lists_of() is Dictionary)) else figure
