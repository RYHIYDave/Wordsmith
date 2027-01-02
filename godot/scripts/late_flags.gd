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
