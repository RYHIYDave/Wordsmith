## EVERY PLACE PAINTED ANEW, ONE SWITCH, PLACES_ANEW: which of them are, by number: floors 1 to 20, and 21 the bottom of the shaft (the last hall).
## Empty: the game as it is. For a run: `--placesanew=all`, or a list, `--placesanew=6,12,21`.
##   FLOORS 1 TO 5 are prison_whole.gd's (with their dead, their cult and their bosses painted anew, each off by a flag of its own); its old name
##     is still understood: `--prisonanew=1` is `--placesanew=1,2,3,4,5`, `--prisonanew=0` takes those five away again.
##   THE LAST HALL is last_hall.gd's; `--lastanew=1` or `0` adds it or takes it away.
##   ONE MORE PLACE is one more line in SCRIPTS (a script is loaded only when its floor is asked for).
extends RefCounted

static var ON: Array = []
const LAST := 21
## THE EYE AT THE GATEWAY OF FLOOR 10 (fen_anew.gd): 0 his own, the one of his entrance and his fight, at its own size; 1 the great one, wider than
## the gateway. `--eyeatgate=1` for a run.
static var EYE_AT_GATE := 0
## FLOOR 9 AS AN OLD WOOD IN AUTUMN (autumn_wood.gd), off: `--autumnwood=1` for a run.
static var AUTUMN_WOOD := false

const SCRIPTS := {
	6: "res://scripts/quarry_anew.gd",
	7: "res://scripts/ledge_anew.gd",
	8: "res://scripts/canyon_anew.gd",
	9: "res://scripts/pinewood_anew.gd",
	10: "res://scripts/fen_anew.gd",
	11: "res://scripts/ward_anew.gd",
	12: "res://scripts/undercity_anew.gd",
	13: "res://scripts/millrace_anew.gd",
	14: "res://scripts/house_anew.gd",
	15: "res://scripts/faces_anew.gd",
	16: "res://scripts/garden_anew.gd",
	17: "res://scripts/masque_anew.gd",
	18: "res://scripts/gallery_anew.gd",
	19: "res://scripts/keep_anew.gd",
	20: "res://scripts/quiet_anew.gd",
	21: "res://scripts/last_hall.gd",
}
## Each place's own check, by its word after `--only=`.
const CHECKS := {
	"ledgeanew": "res://scripts/check_ledge_anew.gd",
	"canyonanew": "res://scripts/check_canyon_anew.gd",
	"places": "res://scripts/check_places.gd",
	"houseanew": "res://scripts/check_house_anew.gd",
	"masqueanew": "res://scripts/check_masque_anew.gd",
	"lasthall": "res://scripts/check_last_hall.gd",
	"gallery": "res://scripts/check_gallery.gd",
	"keepanew": "res://scripts/check_keep_anew.gd",
	"quietanew": "res://scripts/check_quiet_anew.gd",
	"undercity": "res://scripts/check_undercity.gd",
	"ratkingdeadly": "res://scripts/check_ratking_deadly.gd",
	"fenanew": "res://scripts/check_fen_anew.gd",
	"faces": "res://scripts/check_faces.gd",
	"autumnwood": "res://scripts/check_autumn_wood.gd",
	"allplaces": "res://scripts/check_all_places.gd", "lightdeep": "res://scripts/check_light_deep.gd", "picked": "res://scripts/check_picked.gd",
	"lastthings": "res://scripts/check_last_things.gd",
	"flatshots": "res://scripts/check_flat_shots.gd",
	"nofirewall": "res://scripts/check_no_fire_wall.gd",
	"criersquare": "res://scripts/check_crier_square.gd",
}


## What the run's own flags say (main.gd, by way of prison_whole.gd turn_on, once).
static func read(main) -> void:
	var said: String = main._arg("placesanew")
	if said == "all":
		ON = range(1, LAST + 1)
	elif said != "":
		ON = Array(said.split(",", false)).map(func(n): return int(n))
	_also(main._arg("prisonanew"), [1, 2, 3, 4, 5])
	_also(main._arg("lastanew"), [LAST])
	AUTUMN_WOOD = main._arg("autumnwood") == "1"
	if main._arg("eyeatgate") != "":
		EYE_AT_GATE = int(main._arg("eyeatgate"))


static func _also(flag: String, numbers: Array) -> void:
	if flag == "":
		return
	ON = ON.filter(func(n): return not numbers.has(n))
	if flag == "1":
		ON.append_array(numbers)


## The number of a place by its name: floor12 is 12, the bottom of the shaft 21, anything else 0.
static func number(where: String) -> int:
	return LAST if where == "final" else int(where.trim_prefix("floor")) if where.begins_with("floor") else 0


## The solid place that stands in for laying `name` of `where` (floors 6 to 20), or null: today's look.
static func place(where: String, name: String):
	var n := number(where)
	if not ON.has(n) or not SCRIPTS.has(n):
		return null
	if n == 9 and AUTUMN_WOOD:
		var wood = load("res://scripts/autumn_wood.gd")
		if wood.made(wood.WOOD, name):
			return wood.new()
	var S = load(SCRIPTS[n])
	# (floor 7's lookouts are a look of their own over the same laying)
	return S.new() if S.made(S.HERE, name.trim_suffix("_lookouts") if n == 7 else name) else null
