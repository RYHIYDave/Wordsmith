## THE ALTAR'S WORDS IN ITS MONSTERS' NAMES (act1/holds.gd ALTAR_NAMES): `--only=altarnames --shots=<dir>` (with `--altarnames=1`
## or 0). On an endless level of floor 3 (its cult's gates: altar_rooms.gd, which is holds.gd), gate 0's altar given 1, 2 and then 3
## words (FLAME; FLAME and SWIFT; ERUPTION, a melded word, SWIFT and LEECHING), its door opened, its hall walked into, and waves 1 and 5
## brought: with the switch on, every one of each wave named with the words' fronts before its own name and that name drawn over it;
## with it off, every one named as the hall's list names it and no name drawn over a plain one (as before).
## `--cases=film`: the film instead, FLAME and SWIFT, wave 1 and wave 3 fighting him (<shots>/film/NNNN.jpg; ffmpeg makes the mp4),
## and stills (an_<on|off>_wave1.png, an_on_wave3.png).
extends RefCounted

const AltarRooms := preload("res://scripts/act1/altar_rooms.gd")
const Holds := preload("res://scripts/act1/holds.gd")
const Words := preload("res://scripts/words.gd")

var M
var h
var dir := ""
var n := 0
var bad: Array = []
var frame := 0


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("ALTARNAMES %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _wait(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _film_for(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await RenderingServer.frame_post_draw
		var img: Image = M.get_viewport().get_texture().get_image()
		DirAccess.make_dir_recursive_absolute(dir + "/film")
		img.save_jpg("%s/film/%04d.jpg" % [dir, frame], 0.9)
		frame += 1
		t += M.get_process_delta_time()


func _gates():
	var H = M.holds
	return H if H != null and is_instance_valid(H) and H.get_script() == AltarRooms else null


## A fresh endless level of floor 3, `words` laid on gate 0's altar, its door opened and its hall walked into; the gates, or null.
func _open_with(words: Array):
	M.endless = 6
	M.endless_floor = 3
	M.in_endless = true
	M.altar_seed = 3
	await M.go_to("floor3", "start")
	await _wait(0.8)
	var R = _gates()
	if R == null:
		return null
	for w in words:
		M.loot.words[w] = 1
		var no: String = R.lay(0, w)
		if no != "":
			print("ALTARNAMES: %s not laid: %s" % [w, no])
	var q0: Dictionary = R.data["holds"][0]
	# (what was near the gate gone, the rest asleep: only the hall's waves about him)
	var a := Vector2(q0["altar"]["x"], q0["altar"]["y"])
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not o.dead and o.world.distance_to(a) < 14.0:
			M._monsters.list.erase(o)
			o.queue_free()
		elif is_instance_valid(o):
			o.state = "sleep"
	R.open_door(0)
	await _wait(1.0)
	h.world = R._gw(bool(q0["turned"]), int(q0["gx"]), int(q0["gy"]), -0.5, 0.4)
	await _wait(1.6)
	return R


## The living of wave now in stronghold 0's hall, once all of it has come up out of its rifts (or `secs` gone).
func _risen(R, secs := 8.0) -> Array:
	var s: Dictionary = R.st[0]
	var want: int = (R.data["holds"][0]["waves"][int(s["wave"]) - 1]["monsters"] as Array).size()
	var t := 0.0
	var got: Array = []
	while t < secs:
		got = M._monsters.list.filter(func(o): return is_instance_valid(o) and not o.dead and (s["packs"] as Array).has(o.pack_id) and o.state != "rise")
		if got.size() >= want:
			break
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	if M.sight != null:
		M.sight.see_all()
	await _wait(0.4)
	return got


func _kill_wave(R) -> void:
	var s: Dictionary = R.st[0]
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not o.dead and (s["packs"] as Array).has(o.pack_id):
			o.damage(1e7, "phys")


## Bring wave `k` (each before it slain as it comes).
func _to_wave(R, k: int) -> void:
	var t := 0.0
	while int(R.st[0]["wave"]) < k and not R.st[0]["won"] and t < 40.0:
		_kill_wave(R)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _fronts(words: Array) -> String:
	var f: Array = []
	for w in words:
		var x := str(Words.data()["words"][w].get("front", ""))
		if x != "":
			f.append(x)
	return " ".join(f)


## Every one of the wave now: named as it should be, and its name drawn over it (on) or as before (off).
func _check_wave(R, words: Array, on: bool, k: int) -> void:
	var got: Array = await _risen(R)
	var fronts := _fronts(words) + " "
	var hall: Array = R.data["holds"][0]["waves"][k - 1]["monsters"]
	var names_ok := true
	var drawn_ok := true
	var shown: Array = []
	for o in got:
		# (its own name: one of the hall's list's of its kind, as named there or by its kind)
		var owns: Array = []
		for d in hall:
			if str(d["kind"]) == o.kind:
				owns.append(str(d.get("name", M._monsters._defs.get(o.kind, {}).get("name", o.kind))))
		if on:
			var want: Array = owns.map(func(x): return Holds.altar_name(words, x))
			if not want.has(str(o.title)) or not str(o.title).begins_with(fronts.split(" ")[0]) or o.altar_word == "":
				names_ok = false
				print("ALTARNAMES   named wrong: '%s' (its own one of %s)" % [o.title, str(owns)])
			# (a blue pack's name is drawn once, over the one of it that speaks: monster.gd named(); the rest of it as ever)
			var once: bool = o.rarity == "blue" and M._monsters.speaks.get(o.pack_id) != o
			if not once and (not o.name_shown() or not o._over.drawn):
				drawn_ok = false
				print("ALTARNAMES   not drawn: '%s' (shown %s, drawn %s, elite %s, rarity '%s', seen %s, visible %s)" % [o.title, o.name_shown(), o._over.drawn, o.elite, o.rarity, o.seen, o._sprite.visible])
		else:
			if not owns.has(str(o.title)) or o.altar_word != "":
				names_ok = false
				print("ALTARNAMES   named wrong: '%s' (its own one of %s)" % [o.title, str(owns)])
			if not o.named() and (o.name_shown() or o.altar_named()):
				drawn_ok = false
		if shown.size() < 4:
			shown.append(str(o.title))
	_line(got.size() > 0 and names_ok, "%s, wave %d, %d of it: %s (%s)" % ["/".join(PackedStringArray(words)), k, got.size(),
		("every one named '%s<its own>'" % fronts) if on else "every one named as before", ", ".join(PackedStringArray(shown))])
	_line(got.size() > 0 and drawn_ok, "%s, wave %d: %s" % ["/".join(PackedStringArray(words)), k, "every name drawn over it (a blue pack's once, over its speaker)" if on else "no name drawn over a plain one, as before"])


func run(main, hero, shots: String) -> void:
	M = main
	h = hero
	dir = shots
	var was: bool = AltarRooms.ON
	AltarRooms.ON = true
	h.unhurt = true
	M.loot.ring_lit = true
	M.loot.taught = true
	M.loot.level = 20
	M.loot.derive()
	var on: bool = Holds.ALTAR_NAMES
	print("ALTARNAMES: the switch %s" % ("ON" if on else "OFF"))
	# (the names themselves, as made)
	_line(Holds.altar_name(["fire", "poison"], "Cave Bat") == "Flame Poison Cave Bat" and Holds.altar_name(["eruption", "poison", "swift"], "Cave Bat") == "Eruption Poison Swift Cave Bat" and Holds.altar_name(["fire2"], "Cave Bat") == "Flame Cave Bat" and Holds.altar_name(["fire", "swift"], "Flame High Priest") == "Swift Flame High Priest",
		"the names: '%s', '%s', '%s'" % [Holds.altar_name(["fire", "poison"], "Cave Bat"), Holds.altar_name(["eruption", "poison", "swift"], "Cave Bat"), Holds.altar_name(["fire2"], "Cave Bat")])
	if M._arg("cases") == "film":
		await _film(on)
	else:
		for words in [["fire"], ["fire", "swift"], ["eruption", "swift", "leech"]]:
			var R = await _open_with(words)
			if R == null:
				_line(false, "no cult's gate on an endless level of floor 3")
				break
			_line(R.st[0]["words"] == words and R.st[0]["open"], "%s laid and burned, the door open (%s)" % [str(words), str(R.st[0]["words"])])
			await _check_wave(R, words, on, 1)
			await M._snap("%s/an_%s_%d_wave1.png" % [dir, "on" if on else "off", words.size()])
			await _to_wave(R, 5)
			await _check_wave(R, words, on, 5)
			await M._snap("%s/an_%s_%d_wave5.png" % [dir, "on" if on else "off", words.size()])
	M.altar_seed = -1
	M.in_endless = false
	AltarRooms.ON = was
	print("ALTARNAMES: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])


## The film: FLAME and SWIFT burned, wave 1 rising and fighting him, then wave 3.
func _film(on: bool) -> void:
	var R = await _open_with(["fire", "swift"])
	if R == null:
		_line(false, "no cult's gate on an endless level of floor 3")
		return
	h.auto_attack = true
	if on:
		await _film_for(7.0)
	else:
		await _wait(4.0)
	await M._snap("%s/an_%s_wave1.png" % [dir, "on" if on else "off"])
	if not on:
		return
	h.auto_attack = false
	await _to_wave(R, 3)
	h.auto_attack = true
	await _film_for(8.0)
	await M._snap("%s/an_on_wave3.png" % dir)
	h.auto_attack = false
