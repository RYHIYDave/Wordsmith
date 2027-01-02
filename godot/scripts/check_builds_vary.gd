## ONE THING AT A TIME (check_builds.gd, `--part=vary`; tools/builds_vary.sh): what a talent, a word, a meld or a unique is worth, in the same fights as check_builds_fight.gd's, at level 50.
##   --vary=talents  each build of `--cls`, whole, then without each of its ten talents in turn
##   --vary=front    a hero with no other word and the talents of `--build`: each word and meld alone in front of his tap; `behind`: behind it. none first, and again at the end: how far chance alone goes
##   --vary=uniques  the build as it is, and each unique he may wear in its place
##   --vary=named --things=a,b  the build as it is, and without each of those talents (`=`, `-a`, `-b`); with `+word` among them, a hero with no other word and that word alone in front of his tap; `+word/behind` behind it
##   --seeds=1,2,3   each thing tried once for each of these seeds
##   --slice=<i>/<n>  every n-th of them, from the i-th. A line as the fights' own (BUILD), its `name` the thing tried: "-sweepingcut", "+eruption", "u:tide", "=" nothing.
extends "res://scripts/check_builds_fight.gd"


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	hurts = true
	if M._touch != null:
		M._touch.on = false
		M._touch.set_process(false)
		M._touch.set_physics_process(false)
	spy = Spy.new()
	spy.M = M
	Ground.live = spy
	var all: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(M._arg("builds")))
	var c := str(M._arg("cls"))
	var what := str(M._arg("vary"))
	var lv := int(M._arg("levels")) if M._arg("levels") != "" else 50
	var cut: PackedStringArray = str(M._arg("slice") if M._arg("slice") != "" else "0/1").split("/")
	for bi in str(M._arg("build")).split(","):
		B = (all[c][int(bi)] as Dictionary).duplicate(true)
		await _set_up(c, lv)
		var list: Array = ["="]
		if what == "talents":
			list.append_array(h.talents.filter(func(t): return not Tal.is_weapon(c, str(t))).map(func(t): return "-" + str(t)))
		elif what == "uniques":
			for id in M.loot._uniques["defs"]:
				var q: Dictionary = M.loot._uniques["defs"][id]
				if q["from"] != "level" or float(q["level"] if q["level"] != null else 1) >= 16:
					if q["cls"] == null or q["cls"] == c:
						list.append("u:" + str(id))
		elif what == "named":
			for n in str(M._arg("things")).split(",", false):
				list.append(n if n[0] in ["+", "-"] else "-" + n)
		else:
			for w in W.data()["words"]:
				if W.is_rank(w) or preload("res://scripts/door_words.gd").is_door(w):
					continue
				list.append("+" + str(w))
		if what != "named":
			list.append("=")
		var was_t: Array = h.talents.duplicate()
		var was_g: Dictionary = M.loot.gear.duplicate()
		for i in list.size():
			if i % int(cut[1]) != int(cut[0]) and list[i] != "=":
				continue
			var q: String = list[i]
			h.talents = was_t.duplicate()
			M.loot.gear = was_g.duplicate()
			if q.begins_with("-") and what in ["talents", "named"]:
				h.talents.erase(q.substr(1))
			elif what == "uniques":
				if q != "=":
					_wear(c, q.substr(2))
			elif what in ["front", "behind"]:
				_bare()
				if q != "=":
					var why: String = h.loadout.put(0, what, q.substr(1))
					if why != "":
						print("VARY %s: %s" % [q, why])
						continue
			elif what == "named" and str(M._arg("things")).contains("+"):
				_bare()
				if q != "=":
					var side: String = q.get_slice("/", 1) if "/" in q else "front"
					print("VARY %s: %s" % [q, h.loadout.put(0, side, q.substr(1).get_slice("/", 0))])
			h.talents_changed()
			M.loot.derive()
			h.loadout.refresh()
			B["name"] = q
			for v in str(M._arg("vs") if M._arg("vs") != "" else "crowd,boss").split(","):
				for s in str(M._arg("seeds") if M._arg("seeds") != "" else (M._arg("seed") if M._arg("seed") != "" else "1")).split(","):
					await _meet(c, int(bi), lv, v, int(s))
	Ground.live = null
	print("BUILDS DONE")


func _bare() -> void:
	for i in 3:
		for side in ["front", "behind"]:
			for k in h.loadout.slots(i, side).size():
				h.loadout.take(i, side, k)


func _wear(c: String, id: String) -> void:
	var L = M.loot
	var all: Array = L.unique_pieces(id)
	if all.is_empty():
		return
	var it: Dictionary = all[all.size() - 1].duplicate(true)
	if Six.is_six(c):
		Arms.turn(it, c)
	var where: Array = L.slots_for(it)
	if not where.is_empty():
		L.gear[where[0]] = it
