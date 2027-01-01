## THE BRAWLER DRAWN NEW, what is his own beside first.gd (tools/first/brawler_lists.ts writes his file):
##   THE WAY IN: a blow is drawn from the end of the one it follows in a row. After another, or out of his guard, its first pictures are others (`more.from`).
##   FIST FLURRY AND KICK FLURRY: a round that beats by itself as long as they are held, and their end by the clock: everything stops, and the uppercut; or the axe kick.
extends "res://scripts/first/first.gd"

## (an old blow's way home is so far on that he stands in his guard again, pictures)
const GONE_HOME := 3

var _lead := ""
var _round := 0.0


## His big move is shown by its own clock, whatever pictures the old one has for it.
func pic(a, side: int, list: int, i: int) -> Dictionary:
	var B = h.big
	if B == null or not "end_t" in B or not ((B.st == "hold" or B.end_t >= 0.0) and B.has_method("kicks")):
		return super(a, side, list, i)
	var dt := clampf(h._clock - _clock, 0.0, 0.1)
	_clock = h._clock
	_t += dt
	if B.st == "hold":
		if B.t < float(lists["big_in"]["n"]) / 30.0 * 0.5:
			_round = 0.0
			return _shown("big_in", int(B.t * 60.0), side)
		_round += dt * 30.0
		var on := "kicks_on" if B.kicks() else "big_on"
		return _shown(on, int(_round) % int(lists[on]["n"]), side)
	var what := "kicks_end" if B.kicks() else "big_end"
	var j := int(B.end_t * 30.0 + 0.001)
	_t = j / 30.0
	return _shown(what, j, side)


func _shown(what: String, j: int, side: int) -> Dictionary:
	var more: Dictionary = file.d["more"]
	var was: String = now.get("name", "")
	if what != was and was != _lead or (what == was and j < int(now.get("i", 0))):
		_lead = ""
		var ways: Dictionary = more["from"].get(what, {})
		if not ways.is_empty():
			# (which blow he comes out of, and whether he still stands as it ended; the last one's own way in counts for it)
			var before := was.get_slice("_from_", 0) if was.contains("_from_") else was
			if before != "" and more["long"].has(before) and int(now["i"]) > int(more["long"][before]) + GONE_HOME:
				before = ""
			if before != str(ways["after"]):
				_lead = str(ways.get(before, ways.get("", "")))
	if _lead != "" and what != "" and more["from"].has(what) and j < int(lists[_lead]["n"]):
		return super(_lead, j, side)
	return super(what, j, side)


## (the picture a blow of his begins with is counted once, its way in with it)
func strikes() -> bool:
	return super() and not str(now["name"]).contains("_from_")
