## A SWITCH THAT WAITS FOR ITS SCRIPT (memory, 2 Jan 2027). The new fights are on for everybody, and to say so at the start took every fight's scripts in: some 2 MB of them, all held for as
## long as the app runs. Said here instead (`put`), and read by the script itself as it is taken in (`of`, where it declares its switch): the same answer, whenever it comes.
## A SCRIPT IN HAND already is told at once. `said`: what a switch stands at, its script left alone if it is not in hand.
## A new switch that anew.gd turns on: declared `static var X: bool = preload("res://scripts/late_flags.gd").of("<its path>", "X", false)`. One declared plainly stands in PLAIN, and its script is taken in to be told.
extends RefCounted

const PLAIN := ["amalgam"]
static var _said := {}


static func _at(path: String) -> String:
	return "res://scripts/%s.gd" % path


static func put(path: String, what: String, to: bool) -> void:
	if PLAIN.has(path) or ResourceLoader.has_cached(_at(path)):
		load(_at(path)).set(what, to)
		return
	if not _said.has(path):
		_said[path] = {}
	_said[path][what] = to


static func of(path: String, what: String, was: bool) -> bool:
	return _said.get(path, {}).get(what, was)


static func said(path: String, what: String) -> bool:
	if _said.has(path) and _said[path].has(what) and not ResourceLoader.has_cached(_at(path)):
		return _said[path][what]
	return load(_at(path)).get(what) == true


## Something a script in hand should do as a place is left (main.gd _leave_nothing); one not in hand has nothing to let go of.
static func tell(path: String, what: String) -> void:
	if ResourceLoader.has_cached(_at(path)):
		load(_at(path)).call(what)


## WHAT ONLY ONE FLOOR NEEDS, LET GO AS HE LEAVES IT (main.gd _leave_nothing): the pictures and long tables a fight reads at its first need and keeps in a shared place of its script. Each was kept for as long as
## the app ran: some 25 MB after eight floors. Only such as are read again by themselves when they are not there.
const LEFT := {
	"cult_anew": {"_arts": {}, "_want": {}}, "headsman_fight": {"_points": null}, "stoker_anew_fx": {"_tex": null}, "amalgam_ink": {"_data": {}},
	"flesh_onearm": {"_moves": null}, "flesh_workshop": {"_data": null, "_tex": null, "_own": null, "_own_tex": null},
	"act1/mountain_two": {"_marks": {}}, "act1/unfinished_floor": {"_beam": null, "_beam_of": null}, "act1/unfinished_fight_fx": {"_tex": null, "_tex_shade": null},
	"act1/cantor_fight_fx": {"_tex": null}, "act2/ratking_heap": {"_j": {}, "_tex": null}, "act2/crier_fight_fx": {"_hush_tex": null},
	# (11 MB in hand after the Censor: each stroke still wet on the floor holds his whole figure)
	"act2/censor_anew_marks": {"_wet": []}, "shore/shore_fight": {"_air": null},
}


static func leave() -> void:
	for path in LEFT:
		if not ResourceLoader.has_cached(_at(path)):
			continue
		var s = load(_at(path))
		for v in LEFT[path]:
			# (an empty list of its own each time: a const's cannot be written in)
			s.set(v, {} if LEFT[path][v] is Dictionary else [] if LEFT[path][v] is Array else null)
