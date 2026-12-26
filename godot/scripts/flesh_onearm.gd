## THE FLESHMANCER WITH ONE GREAT ARM (as its stills have him: docs/audit/2026-12-25/flesh-one-arm-3/): THE SWITCH, his pictures, what is held of them.
## OFF; `--onearm=1` turns it on for a run (main.gd), with his new fight (flesh_fight.gd FLESH_FIGHT); off, that fight is as it was, to the dot.
## THE ARM IS THE HEAVIEST THING IN THE ROOM: it starts late, it cannot be stopped, it goes on after he wants it to stop. How he moves: src/art/fleshmancer_onearm_moves.ts (baked by
## tools/flesh_onearm_bake.ts); his rules: flesh_onearm_rules.gd; what his blows do to the floor, and his light on it: flesh_onearm_fx.gd.
extends RefCounted

const DRAWN := "flesh_onearm"
static var ONE_ARM := false

const DIR := "res://assets/monsters/"
## (over his top as he stands (bars_by_figure.gd FLESH), by how much each of his moves is higher, game pixels)
const HIGH := {"walk": 6.0, "off": 6.0, "swing": 6.0, "throw": 44.0, "rib": 40.0, "takes": 26.0, "burst": 60.0, "onback": 20.0, "puts": 44.0, "idle2": 23.0, "walk2": 23.0, "calls": 32.0, "shakes": 50.0, "slapL": 74.0, "slapR": 74.0, "idle1": 18.0, "walk1": 30.0, "leap": 70.0}
const KEEP_MS := 1500
static var _lists = null
static var _moves = null
static var _arm: Dictionary = {}


static func lists_of() -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(FileAccess.get_file_as_string(DIR + "flesh_onearm_lists.json"))[DRAWN]
	return _lists


## When each picture of a move is, how far his place has gone by then, where the great hand is, where the fire: {long, loop, on, times, root, hand, skull}.
static func move(list: String) -> Dictionary:
	return told()["moves"].get(list, {})


static func told() -> Dictionary:
	if _moves == null:
		_moves = JSON.parse_string(FileAccess.get_file_as_string(DIR + "flesh_onearm_moves.json"))
	return _moves


## The great arm's own list of colours, on a material of its own for each that shows it.
static func arm_ink() -> ShaderMaterial:
	return load("res://scripts/fleshmancer_anew.gd").ink(DIR + "flesh_onearm_arm.png")


## What he may show next, held while he is near: from the way he looks, and the two ways beside it.
static func hold(m) -> void:
	m.art.keep_ms = KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	var ai = m.h2
	var next: Array = ai.next_lists() if ai != null and ai.has_method("next_lists") else ["idle", "off", "walk", "halt", "swing", "throw"]
	for l in next:
		m.art.want(l, here)
	if ai != null and "phase" in ai and ai.phase >= 3:
		return
	var one: bool = ai == null or not ai.has_method("on_one") or ai.on_one()
	var second: bool = ai != null and "phase" in ai and ai.phase == 2
	for turn in [PI / 4.0, -PI / 4.0]:
		var f: Vector2 = m.face.rotated(turn)
		var side: int = m.art.side_of(f.x, f.y)[0]
		m.art.want(ai.stand_list() if ai != null and ai.has_method("stand_list") else "idle", side)
		if one:
			m.art.want(("turn1%s" if second else "turn%s") % ("L" if turn < 0.0 else "R"), side)
