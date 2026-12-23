## THE WARDEN DRAWN ANEW (art/warden2_sculpt.ts; tools/godot_bake_warden2.ts): the boss of floor 1 sculpted, painted truly from all
## eight sides, baked into assets/monsters/warden2.*; the old one stays as it is beside him. BEHIND HIS SWITCH, OFF:
## `--wardenredraw=1` sets it on for a run (main.gd). Drawn so only once he has every list his fight plays (`ready`); so far he has
## his looks only, so with the switch on the old one is still drawn, but for a check that asks (`PARTIAL_OK`).
extends RefCounted

static var WARDEN_REDRAW := false
## (for a check only: drawn so though he has not every list yet)
static var PARTIAL_OK := false
const DRAWN := "warden2"
## (the old Warden's lists: godot/assets/monsters/lists.json "warden")
const NEEDS := ["idle", "walk", "attack", "heavy", "die", "swing", "summon", "lockdown"]

static var _lists = null


## His lists as baked (warden2_lists.json): {sides, lists: [{name, fps}]}; null if he has not been baked.
static func lists_of() -> Variant:
	var path := "res://assets/monsters/%s_lists.json" % DRAWN
	if _lists == null and FileAccess.file_exists(path):
		_lists = JSON.parse_string(FileAccess.get_file_as_string(path))
	return _lists


## What of the old Warden's lists he has not yet.
static func missing() -> Array:
	var d = lists_of()
	var have := {}
	if d is Dictionary:
		for l in d["lists"]:
			have[l["name"]] = true
	return NEEDS.filter(func(n): return not have.has(n))


static func ready() -> bool:
	return lists_of() is Dictionary and FileAccess.file_exists("res://assets/monsters/%s.json" % DRAWN) and missing().is_empty()


## The figure a monster is drawn from, the switch as it is (monsters.gd redrawn).
static func figure_of(figure: String) -> String:
	return DRAWN if WARDEN_REDRAW and figure == "warden" and (ready() or (PARTIAL_OK and lists_of() is Dictionary)) else figure
