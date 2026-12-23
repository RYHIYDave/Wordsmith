## A FLOOR LAID NEW ON EACH VISIT (the queue's card "Lay a floor's map new on each visit (later)"; his words, 3 Dec 2026: “If the
## monsters and chests can be done easily that would be nice, then add the floors changing to the list for later”; the plan:
## docs/design/floor_each_visit.md). Behind NewFloor.on (main.gd: the switch, and `--newfloor=1` or `=0` for a run). PICTURES FIRST:
## off until his yes.
##   EACH FLOOR HAS SEVERAL LAYINGS, made as the game is built by the game's own map-maker, each with its own seed, and each its own
##   files and its own recorded look (tools/godot_new_floors.mjs: assets/<name>/ and assets/looks/<name>*). The first is the floor as
##   it is today (floor1v4, ...); the others are named after it, floor1v4_n1, floor1v4_n2, ... The list: assets/newfloor/layouts.json.
##   EACH TIME HE COMES ONTO A FLOOR (as the packs are dealt anew: main.gd SHUFFLE_EACH_VISIT) one of its layings is picked by the
##   visit's own number, never the one he had last time on that floor while there is another; the floor stays that laying while he
##   is on it, and the save keeps its name with the visit's number (save.gd `visit`), so a game brought back onto that floor lays it
##   as before. Everything else of the floor goes by its files as ever (main.gd files_of: the name with the laying's on it).
##   With the switch off nothing here is asked: the floors' files and looks are today's, and no number is drawn for it.
extends RefCounted

const LIST := "res://assets/newfloor/layouts.json"

## THE SWITCH (main.gd sets it from NEW_FLOOR and `--newfloor`): off until his yes.
static var on := false
## (the laying of the floor he is on this visit: place ("floor1") -> its files' name ("floor1v4_n2"); empty off a floor)
static var pick := {}
## (the laying each floor had last, by place: the next visit to it is another while there is another)
static var last := {}
static var _list = null
## LAYINGS HELD BACK: never dealt to a new visit, but still laid for a saved game that is on one (choose: `kept` first), so that
## nothing a save keeps lands on another map. floor3v4_n1: its furnace's arena hangs from room 19, the treasure room sealed by a
## word door (door 8, SWIFT), and the furnace's crank opens the boss's gate (4): with no SWIFT in an attack the Stoker, the crank
## and the Chained One cannot be reached on that visit (the playthrough audit, 14 Dec 2026; check_seal_reach.gd finds no other).
## Its files stay, and assets/newfloor/layouts.json is left as the map-maker writes it.
const HELD_BACK := ["floor3v4_n1"]


## The list: {today's name: [names of its layings, today's first]}.
static func list() -> Dictionary:
	if _list == null:
		_list = {}
		if FileAccess.file_exists(LIST):
			var d = JSON.parse_string(FileAccess.get_file_as_string(LIST))
			if d is Dictionary:
				for k in d:
					var names: Array = []
					for e in (d[k] as Dictionary).get("layings", []):
						names.append(str(e["name"]))
					_list[k] = names
	return _list


## The layings of the floor whose files today go by `base` (floor1v4), whose files are there; today's first. Just today's where it
## has no others.
static func layings(base: String) -> Array:
	var out: Array = [base]
	for nm in list().get(base, []):
		if nm != base and preload("res://scripts/packed.gd").has("res://assets/%s/layout.json" % nm):
			out.append(nm)
	return out


## The name of today's floor a laying's name is of: "floor1v4_n2" -> "floor1v4".
static func base_of(name: String) -> String:
	var i := name.rfind("_n")
	if i > 0 and name.substr(i + 2).is_valid_int():
		return name.substr(0, i)
	return name


## The laying of place `where` (whose files today go by `base`) for a visit by number `seed`: the one kept (a game brought back onto
## this floor: `kept`, where it is still one of them); else by the number, of those not held back (HELD_BACK), never the one it had
## last while there is another.
static func choose(where: String, base: String, seed: int, kept: String = "") -> String:
	var all := layings(base)
	# (for the checks and films only: `WS_LAYING=<name>` lays that one where it is one of this floor's)
	if OS.has_environment("WS_LAYING") and all.has(OS.get_environment("WS_LAYING")):
		return OS.get_environment("WS_LAYING")
	if all.has(preload("res://scripts/desert.gd").laying):
		return preload("res://scripts/desert.gd").laying
	if kept != "" and all.has(kept):
		return kept
	# (none held back dealt anew: HELD_BACK)
	var from: Array = all.filter(func(nm): return not HELD_BACK.has(nm))
	if from.is_empty():
		return base
	if from.size() <= 1:
		return str(from[0])
	if last.has(where) and from.has(str(last[where])):
		from.erase(str(last[where]))
	# (the visit's number mixed, so that the packs' deal and the laying do not go together)
	var h := hash("newfloor %d %s" % [seed, where]) & 0x7fffffff
	return str(from[h % from.size()])


## As he comes onto place `where`: its laying for this visit set (pick), and remembered as the last it had. Off a floor, none.
static func enter(where: String, base: String, seed: int, kept: String = "") -> String:
	pick = {}
	# (the open dunes, desert.gd, are dealt as the numbered floors are)
	if not on or not (where.begins_with("floor") or preload("res://scripts/desert.gd").has(where)):
		return base
	var nm := choose(where, base, seed, kept)
	pick[where] = nm
	last[where] = nm
	return nm


## The name place `where`'s files go by this visit, from today's `base`: the laying picked for it, where one is and it is of `base`.
static func files(where: String, base: String) -> String:
	if not on or not pick.has(where):
		return base
	var nm := str(pick[where])
	return nm if base_of(nm) == base else base
