## A SET OF PAINTED FIGURES OR THINGS BESIDE A NEW HERO'S OWN PICTURES (`assets/heroes/<name>.json`, laid out as a hero's: her dead, his kegs, a wheel, a
## blast): its lists by name, a picture of one at a moment, and drawn either as a sprite that stands among everybody or by hand.
extends "res://scripts/heroes/six_art.gd"

static var _all := {}


## The set of that name, taken in once; null where it is not there.
static func get_set(name: String):
	var at := dir_of(name)
	if not _all.has(at + name):
		_all[at + name] = new(at, name) if preload("res://scripts/ink.gd").words_here("%s/%s.json" % [at, name]) else null
	return _all[at + name]


func _named(L, _at_place: String) -> void:
	for n in L:
		var d: Dictionary = L[n]
		lists[n] = {"at": int(d["at"]), "n": int(d["n"]), "fps": float(d.get("fps", 30.0)), "hit": d.get("hit"), "loop": d.get("loop"), "times": d.get("times"), "tip": d.get("tip")}


func named(what: String) -> int:
	return int(lists[what]["at"]) if lists.has(what) else -1


## How long a list is, seconds.
func secs(n: String) -> float:
	var L = lists.get(n)
	if L == null:
		return 0.0
	return float(L["times"][-1]) if L["times"] != null else float(L["n"]) / maxf(0.01, float(L["fps"]))


## The picture of list `n` at `t` seconds, seen from `side`: hero.gd's kind of frame ({tex, offset, scale}); {} past its end, unless it goes round.
func pic(n: String, t: float, side := 0) -> Dictionary:
	var L = lists.get(n)
	if L == null or t < 0.0:
		return {}
	var many: int = L["n"]
	var i := 0
	if L["times"] != null:
		i = -1
		for q in L["times"]:
			if t >= float(q):
				i += 1
		if i >= many:
			return {}
		i = maxi(0, i)
	else:
		i = int(t * float(L["fps"]) + 0.001)
		if i >= many:
			if L["loop"] == null:
				return {}
			var from := clampi(roundi(float(L["loop"]) * float(L["fps"])), 0, many - 1)
			i = from + (i - from) % (many - from)
	side = side if side < sides() and count(side, int(L["at"])) > 0 else 0
	return frame(side, int(L["at"]), i) if count(side, int(L["at"])) > i else {}
