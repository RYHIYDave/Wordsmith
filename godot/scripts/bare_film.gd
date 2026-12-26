## A FILM WITH NOTHING ON THE GLASS (`--barefilm=1`; the game itself never sets it): of all that is written and drawn over the play only a boss's own lines stay,
## and his name's card in his entrance. Away are his name and life at the top, the globe, the flask, the buttons, the attacks, the map, the place's and the floor's names, the quests, what has just
## happened, the thumb's marks and the gold ring, the numbers and words that rise off a blow, the names and badges over heads, the hero's own bar and what he says; and nothing falls
## to be picked up. THE LITTLE RED BARS over whoever is hurt stay (26 Dec 2026: the owner missed them in a film; monster.gd RED_BARS, crowd_bars.gd). A boss of the film carries no words (`wordless`): his name is his plain name.
extends RefCounted

static var ON := false


## Every boss there without the words he carries, told once a picture by the film (a floor is laid anew when one goes in).
static func wordless(main) -> void:
	for b in main._monsters.list:
		if is_instance_valid(b) and b.boss and not (b.words.is_empty() and b.carries.is_empty()):
			b.words = []
			b.carries = []
			b.title = str(b.def.get("name", b.title)).trim_prefix("The ")


## The film's hero: a plain weapon, no word in it or on what he does (nothing burns, nothing freezes over the boss); no talent (most of them burn or call), no lesson, no level waiting.
## `words`: what a player that far on would have in his slots, so far as they hold it, of the kind that shows only in the blow (no fire, frost, poison, lightning).
## `talents`: his own that stay (none that burns, calls or lays anything): true all he has, else a list.
static func plain(h, words := [], talents = [], behind := []) -> void:
	for i in 3:
		for side in ["front", "behind"]:
			for j in h.loadout.slots(i, side).size():
				h.loadout.take(i, side, j)
		var put := []
		for w in words:
			if h.loadout.problem(i, "front", w) == "":
				h.loadout.put(i, "front", w)
				put.append(w)
		for w in behind:
			if h.loadout.problem(i, "behind", w) == "":
				h.loadout.put(i, "behind", w)
				put.append("of " + w)
		if not words.is_empty():
			print("BAREFILM move %d: %s" % [i, put])
	for a in preload("res://scripts/test_switches.gd").args():
		if a == "--weigh=1":
			_weigh(h)
	if talents is Array:
		h.talents = talents.duplicate()
	print("BAREFILM talents %s" % [h.talents])
	h.talents_changed()
	h.arm()


## (`--weigh=1`: what each word would do for his tap and his hold, on the log)
static func _weigh(h) -> void:
	print("WEIGH level %s weapon %s talents %s" % [h.loadout.level if "level" in h.loadout else "?", h.gear_name() if h.has_method("gear_name") else "?", h.talents])
	for i in 2:
		print("WEIGH move %d %s: front %s behind %s" % [i, h.loadout.id(i), h.loadout.slots(i, "front"), h.loadout.slots(i, "behind")])
		for side in ["front", "behind"]:
			for w in ["power", "swift", "twin", "precise", "heavy", "vast", "leech", "volatile", "bleeding"]:
				var was: Array = h.loadout.slots(i, side).duplicate()
				for j in was.size():
					h.loadout.take(i, side, j)
				var why: String = h.loadout.problem(i, side, w)
				if why == "":
					h.loadout.put(i, side, w)
					h.arm()
					var r: Dictionary = h.loadout.r(i)
					print("WEIGH   %s %s: dmg %.2f count %s cooldown %.2f lines %s" % [side, w, float(r.get("dmg_mult", 0)), r.get("count"), float(r.get("cooldown", 0)), r["lines"].slice(-1)])
					h.loadout.take(i, side, h.loadout.slots(i, side).find(w))
				for j in was.size():
					if was[j] != null:
						h.loadout.put(i, side, was[j])


## Every sound written down and the music kept by itself, from here on (sfx_log.gd); `heard`: put beside the raw film.
static var _log = null

static func hears(main, boss) -> void:
	_log = load("res://scripts/sfx_log.gd").put_on(main, func() -> float: return Engine.get_frames_drawn() / 30.0)
	_log.boss = boss
	mark("music")


static func heard(dir: String) -> void:
	if _log != null:
		_log.write(dir + "/sounds.json")


## For the cutting (tools/clean_film.sh): `what` and which picture of Godot's own film it is.
static func mark(what: String) -> void:
	print("FILM %d %s" % [Engine.get_frames_drawn(), what])


## The name across the screen as he comes: the plain name, no word before it.
static func card(name: String) -> String:
	if name.to_lower() == "the quill and the scraper":
		return "SCRAPER AND QUILL"
	return name.to_upper().trim_prefix("THE ")
