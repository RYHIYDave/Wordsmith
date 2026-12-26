## A SAVE FROM BEFORE EVERYTHING WAS ON, TAKEN OVER (everything_on.gd; save.gd read): once, the first time it is read with the new way to play on.
##   A COPY OF IT, as it was, dot for dot, is laid beside it first (BEFORE), and never written over: till that copy is there nothing of the save is written (`waits`).
##   WHO STOOD ON A FLOOR OF THE OLD WAY wakes in his town, unhurt, with what lay there for him: the floor half gone (`keep`, without a level of the portal's) and the question after a fall are let go
##     of; so his level is the deepest he has reached (portal_run.gd restore), and what a quest had put in his hand is paid (portal_gifts.gd paid). Nothing else is touched.
##   THE HEROES OF THE TEST PAGE (user://test/, a save of its own) come over beside his own, by class; where he has one of that class already his own stays, and the tester's
##     stays where it is: that file is only ever read. Its stash and its words are not taken: it began as a copy of his.
##   `done` goes into the save's meta (DONE), so that none of this is done twice.
extends RefCounted

const PortalRun := preload("res://scripts/portal_run.gd")
const DONE := "everythingOn"
const TEST := "user://test/wordsmith_save.json"
static var done := false
## (the copy could not be laid: a full phone; the save is left alone till it can)
static var waits := ""
## (for the check: what came over)
static var told: Array = []


static func before(path: String) -> String:
	return path.get_basename() + "_before." + path.get_extension()


## The save `d` as it was read, its own `text`, at `path`; {} there is none. What the game goes on with.
static func take(d: Dictionary, text: String, path: String) -> Dictionary:
	told = []
	if not PortalRun.on():
		return d
	if d.get("meta") is Dictionary and d["meta"].get(DONE) == true:
		done = true
		return d
	if not d.is_empty() and not _copy(text, before(path)):
		waits = text
	for c in _runs(d):
		_wakes(c)
	d = _testers(d)
	done = true
	return d


## (save.gd write_text) Whether the save may be written: the copy of the old one is there, or is laid now.
static func may_write(path: String) -> bool:
	if waits != "" and _copy(waits, before(path)):
		waits = ""
	return waits == ""


static func _copy(text: String, to: String) -> bool:
	if FileAccess.file_exists(to):
		return true
	var f := FileAccess.open(to + ".new", FileAccess.WRITE)
	if f == null:
		return false
	f.store_string(text)
	f.close()
	return FileAccess.get_file_as_string(to + ".new") == text and DirAccess.rename_absolute(to + ".new", to) == OK


static func _runs(d: Dictionary) -> Array:
	var out: Array = []
	if d.get("run") is Dictionary:
		out.append(d["run"])
	if d.get("heroes") is Dictionary:
		for c in d["heroes"]:
			if d["heroes"][c] is Dictionary:
				out.append(d["heroes"][c])
	return out


static func _wakes(run: Dictionary) -> void:
	var k = run.get("keep")
	if k is Dictionary and not k.has("level"):
		_gathers(run, k)
		run.erase("keep")
		told.append("%s wakes in town" % run.get("cls", ""))
	if run.get("fallen") is Dictionary and not run.get("portal") is Dictionary:
		run.erase("fallen")
		told.append("%s is up again" % run.get("cls", ""))
	run["way"] = maxi(int(run.get("way", 1)), maxi(int(run.get("depth", 1)), 1))


## What lay on that floor for him comes with him: the gold, the words, the gear (as much as his bag holds); of things to choose one from, the first.
static func _gathers(run: Dictionary, k: Dictionary) -> void:
	var chosen := {}
	for e in k.get("drops", []):
		if e.has("choice"):
			if chosen.has(str(e["choice"])):
				continue
			chosen[str(e["choice"])] = true
		match str(e.get("k", "")):
			"gold":
				run["gold"] = int(run.get("gold", 0)) + int(e.get("amount", 0))
			"word":
				if run.get("words") is Dictionary:
					run["words"][str(e["word"])] = int(run["words"].get(str(e["word"]), 0)) + 1
			"gear":
				if run.get("bag") is Array and e.get("item") is Dictionary and run["bag"].size() < 24:
					run["bag"].append(e["item"])


static func _testers(d: Dictionary) -> Dictionary:
	if not FileAccess.file_exists(TEST):
		return d
	var t = JSON.parse_string(FileAccess.get_file_as_string(TEST))
	if not t is Dictionary or int(t.get("v", 0)) != 1:
		return d
	if d.is_empty():
		told.append("the test save, there is no other")
		return (t as Dictionary).duplicate(true)
	var mine := {}
	for r in _runs(d):
		mine[str(r.get("cls", "warrior"))] = true
	var more: Dictionary = d["heroes"] if d.get("heroes") is Dictionary else {}
	mine.merge(more)
	for r in _runs(t):
		var c := str(r.get("cls", "warrior"))
		if not mine.has(c):
			more[c] = r.duplicate(true)
			told.append("%s from the test page" % c)
	if not more.is_empty():
		d["heroes"] = more
	return d
