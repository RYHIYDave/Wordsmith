## THE CITY TOWN'S OTHER FOUR MOMENTS, CHECKED (--only=citymore; main.gd CITY_MOMENTS_MORE, off: on for the run here, as
## `--citymore=1` would have it). His words, 3 Dec 2026: “I'd like to get some ideas for the city town and, like the prison town,
## have moments that interact with the town to move the story and the levels around.  Like the stairs crumbling, the cage coming
## up, the gate opening, all that stuff.  We don't have it for the city town.” A line a step (OK or WRONG), and the sum, CITYMORE:
##   THE SWITCH: CITY_MOMENTS_MORE on, at his yes to the film (10 Dec 2026).
##   OFF: the camp as it was (the look's own carts aside up the street, the way on lit, nothing of city_more.gd); the flags kept
##   (a boss beaten with it off: seen, no film late).
##   ON, BEFORE FLOOR 11: the carts lashed across the street's mouth (their tiles shut), the look's own not drawn, the way on asleep
##   (dimmed, no motes, no light), the spout dry, the oven cold, the nine windows shuttered; the ways two tiles wide still reach
##   every service, the waypoint, the way on; walked toward the way on on the stick: the carts hauled open (his hands off him, the
##   eye drawn in, he does not move), the ropes cut, the carts aside, their tiles, the way on lit, the line, the save; home again: no
##   film; walked onto the way on: down into floor 11.
##   FLOOR 12 BEATEN (ways.gd's own flag, on floor 12 as its boss falls), HOME: the spout's film; running from then on.
##   FLOORS 13 AND 14 BEATEN, HOME AT ONCE: the oven's film, then the shutters' (the story's order, one after the other).
##   ONCE; THE SAVE read back as the app opens again; A SAVE FROM BEFORE THEM read by what it holds; the lanes still two tiles wide.
## `--film=1`: each moment as it happens (film_carts, film_water, film_oven, film_shutters: jpg, 1266 wide, 30 a second), and
## pictures of the town before and after each (cm_<moment>_before.png, cm_<moment>_after.png), to <shots>.
extends RefCounted

const Save := preload("res://scripts/save.gd")
const CityMore := preload("res://scripts/city_more.gd")
const Talents := preload("res://scripts/talents.gd")

var M
var h
var dir := ""
var n := 0
var bad: Array = []
var ct
var _film := ""
var _film_n := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("CITYMORE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


## Into the camp as a hero whose way is `way` deep, the flags as given (`flags`: city_water, city_oven, city_shutters, city_carts),
## the switch on or off for the run.
func _into_camp(way: int, cleared: int, on: bool, flags: Dictionary, filmed := false) -> void:
	M.city_town_clear_arg = true
	M.city_moments_more_arg = on
	M.city_moments_more_off = not on
	var loot = M.loot
	loot.ring_lit = true
	loot.quest = ""
	loot.taught = true
	loot.furnace = "done"
	loot.meld_ask = true
	loot.meld = "open"
	loot.level = 30
	loot.gate_dropped = true
	loot.banner = "down"
	loot.words_home = false
	loot.hill_stair = false
	loot.derive()
	for k in flags:
		loot.set(k, flags[k])
	M.way_depth = way
	M.endless = 0
	loot.cleared = cleared
	_seasoned()
	await M._w_until(func(): return not M._going, 3.0)
	if filmed:
		M.go_to("camp", "start")
		while M.place != "camp":
			await M.get_tree().process_frame
		while M._going:
			await _frame()
		return
	await M.go_to("camp", "start")
	await M._wait(0.6)


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	ct = load("res://scripts/check_city_town.gd").new()
	ct.M = M
	ct.h = h
	ct.dir = d
	if M._arg("film") == "1":
		await _films()
		return
	if M._arg("survey") == "1":
		await _survey()
		return
	# --- THE SWITCH: off until his yes to the pictures
	_line(M.CITY_MOMENTS_MORE, "the switch CITY_MOMENTS_MORE is on, at his yes to the film (10 Dec 2026)")
	# --- OFF
	await _into_camp(13, 12, false, {"city_water": "due", "city_oven": "", "city_shutters": "", "city_carts": false})
	_line(M.place == "camp" and M.town.city_more == null and (_look_carts() == 1 or (_anew() != null and _anew()._cart_now[0].distance_to(Vector2(39.0, 25.58)) < 0.01)) and M.loot.city_water == "on" and M.loot.city_carts,
		"OFF: the camp as it was (%s): nothing of city_more.gd, the look's own carts up the street (%d); floor 12's boss beaten with it off: the spout's flag kept as seen (%s), the carts hauled open for a hero past floor 11 (%s)" % [M.look.place, _look_carts(), M.loot.city_water, M.loot.city_carts])
	# --- ON, BEFORE FLOOR 11
	await _into_camp(11, 9, true, {"city_water": "", "city_oven": "", "city_shutters": "", "city_carts": false})
	var c = M.town.city_more
	var shut_tiles := _tiles_shut(c.J["carts"], "tilesFrom")
	_line(c != null and c.carts == "shut" and shut_tiles and _look_carts() == 0 and c._carts.size() == 2 and (_step("cart0") < 3 and _step("cart1") < 3 and _anew()._cart_now[0].distance_to(_v(c.J["carts"][0]["from"])) < 0.01 if _anew() != null else c._carts[0].visible and c._carts[1].visible),
		"ON, floor 10 beaten: the two carts lashed across the street's mouth (%s), their tiles shut (%s), the look's own carts not drawn (%d)" % [c.carts if c != null else "none", shut_tiles, _look_carts()])
	_line(c._wake == 0.0 and _step("onward0") == 1 and not _anew()._onward.visible if _anew() != null else c._dais != null and c._wake == 0.0 and (c._motes == null or not c._motes.visible) and (c._way_glow == null or not c._way_glow.visible) and c._dais.modulate.r < 0.6,
		"the way on asleep: its dais dimmed (%.2f), its motes and its light gone (found: dais %s, motes %s, light %s)" % [c._dais.modulate.r if c._dais != null else -1.0, c._dais != null, c._motes != null, c._way_glow != null])
	_line(c.water == "dry" and c.oven == "cold" and c.shutters == "shut" and c._windows.size() == 9 and c._windows.all(func(w): return int(w["f"]) == 0) and (_step("water0") == 99 and _step("heat0") == 99 and _step("loaf0") == 99 and range(9).all(func(i): return _anew().grounds.piece("window%d" % i) == 0) if _anew() != null else c._spout.visible and c._oven.visible and c._board.visible) and c.queue.is_empty() and c.film == "",
		"the spout dry, the oven cold, the board bare, the %d windows shuttered; nothing due, no film" % c._windows.size())
	_lanes_line("before")
	# (walked toward the way on, on the stick: the carts hauled open as he comes near)
	h.world = Vector2(29.0, 26.5)
	h.position = M.Iso.to_screen(h.world.x, h.world.y)
	await M._wait(0.3)
	var r := await _walk_until(Vector2(33.5, 23.0), func(): return c.film != "")
	var at0: Vector2 = h.world
	var hands := true
	var lean := 0.0
	var t0 := Time.get_ticks_msec()
	while c.film != "" and Time.get_ticks_msec() - t0 < 15000:
		await M.get_tree().process_frame
		if c.film != "" and c.film_t > 0.1:
			hands = hands and h.scene_pace > 0.0
			lean = maxf(lean, h.lean.length())
	var s: Dictionary = JSON.parse_string(JSON.stringify(Save.run_of(M)))
	_line(r and c.carts == "open" and hands and h.world.distance_to(at0) < 0.05 and lean > 60.0 and h.scene_pace <= 0.0,
		"walked toward the way on: %.1f tiles from it the carts' film played, his hands off him throughout (%s), he did not move (%.3f), the eye drawn in (%.0f units), his hands back" % [at0.distance_to(Vector2(33.5, 23.0)), hands, h.world.distance_to(at0), lean])
	var to_shut := _tiles_shut(c.J["carts"], "tilesTo")
	var from_open := not _tiles_shut_any(c.J["carts"], "tilesFrom")
	_line(c._cart_at[0].distance_to(_v(c.J["carts"][0]["to"])) < 0.01 and c._cart_at[1].distance_to(_v(c.J["carts"][1]["to"])) < 0.01 and to_shut and from_open and c._wake == 1.0 and (_step("onward0") == 0 and _anew()._onward.visible if _anew() != null else c._dais.modulate.r > 0.99 and (c._way_glow == null or c._way_glow.visible)),
		"the ropes cut, the carts rolled aside against the street's house fronts, the street's mouth open (%s), where they stand shut (%s); the way on lit" % [from_open, to_shut])
	_line(_said(CityMore.LINES["carts"]) == 1 and M.loot.city_carts and s.get("cityCarts") == true and c.played.has("carts bleed_cut 0.35") and c.played.has("carts f4_cart 1.25"),
		"the line said once (\"%s\"); the sounds (the cuts, the carts); saved: cityCarts %s" % [CityMore.LINES["carts"], s.get("cityCarts")])
	_lanes_line("the carts aside")
	# (home again: no film; onto the way on: down into floor 11)
	await _into_camp(11, 9, true, {})
	c = M.town.city_more
	_line(c.carts == "open" and c.film == "" and c.queue.is_empty() and _tiles_shut(c.J["carts"], "tilesTo") and c._wake == 1.0, "home again: the carts aside at once, the way on lit, no film")
	h.world = Vector2(31.0, 25.5)
	h.position = M.Iso.to_screen(h.world.x, h.world.y)
	await M._wait(0.2)
	await ct._walk_to(Vector2(33.5, 23.0), 0.5)
	await M._w_until(func(): return M.place != "camp" and not M._going, 5.0)
	_line(M.place == "floor11", "walked onto the way on: down into %s" % M.place)
	# --- FLOOR 12 BEATEN: ways.gd's own flag, as its boss falls
	var on12 := false
	if M.has_floor(12):
		M.city_moments_more_arg = true
		M.loot.city_water = ""
		M.way_depth = 12
		M.loot.cleared = 11
		await M.go_to("floor12", "down")
		await M._wait(0.4)
		if M.ways != null:
			M.ways._next_is_his()
			on12 = M.loot.city_water == "due"
	_line(on12, "floor 12's boss beaten (ways.gd, on %s): the spout's flag \"%s\"" % [M.place, M.loot.city_water])
	await _into_camp(13, 12, true, {"city_water": "due", "city_oven": "", "city_shutters": "", "city_carts": true})
	c = M.town.city_more
	var q0: Array = c.queue.duplicate()
	if c.film == "" and not c.queue.is_empty():
		q0 = c.queue.duplicate()
	var w := await _watch(c, "water")
	s = JSON.parse_string(JSON.stringify(Save.run_of(M)))
	_line((q0.has("water") or w["seen"]) and w["seen"] and w["hands"] and w["still"] and c.water == "running" and _said(CityMore.LINES["water"]) == 1 and s.get("cityWater") == "on" and c.played.has("water pitch_pour 1.30"),
		"home after floor 12: the spout's film (%.1f s; his hands off %s, he did not move %s, the eye drawn in %.0f units): it coughs, spits brown, runs clear; running from then on (%s); the line; saved: cityWater %s" % [w["secs"], w["hands"], w["still"], w["lean"], c.water, s.get("cityWater")])
	# --- FLOORS 13 AND 14 BEATEN, HOME AT ONCE
	await _into_camp(15, 14, true, {"city_water": "on", "city_oven": "due", "city_shutters": "due", "city_carts": true})
	c = M.town.city_more
	var order: Array = c.queue.duplicate()
	var o := await _watch(c, "oven")
	var sh := await _watch(c, "shutters")
	s = JSON.parse_string(JSON.stringify(Save.run_of(M)))
	_line(order == ["oven", "shutters"] and o["seen"] and sh["seen"] and o["hands"] and sh["hands"] and o["still"] and sh["still"],
		"home after floors 13 and 14 at once: the oven's film, then the shutters' (in order: %s), his hands off him through each (%s %s, still %s %s)" % [", ".join(order), o["hands"], sh["hands"], o["still"], sh["still"]])
	_line(c.oven == "lit" and c._loaves == 4 and c._heat == 1.0 and _said(CityMore.LINES["oven"]) == 1 and s.get("cityOven") == "on",
		"the oven lit, the four loaves set out on the board, smoke from its flue (%d puffs in the air); the line; saved: cityOven %s" % [c._puffs.size(), s.get("cityOven")])
	_line(c.shutters == "open" and c._windows.all(func(ww): return int(ww["f"]) == int(c.W["lit"]) and float(ww["lamp"]) >= 1.0) and _said(CityMore.LINES["shutters"]) == 1 and s.get("cityShutters") == "on",
		"the nine windows' shutters thrown open one after another and the lamps lit behind them; the line; saved: cityShutters %s" % s.get("cityShutters"))
	# --- ONCE
	await _into_camp(15, 14, true, {})
	c = M.town.city_more
	_line(c.queue.is_empty() and c.film == "" and c.water == "running" and c.oven == "lit" and c.carts == "open" and c.shutters == "open",
		"home again: no film; the spout running, the oven lit, the carts aside, the windows open and lit")
	# --- THE SAVE, read back as the app opens again
	M.loot.city_water = ""
	M.loot.city_oven = ""
	M.loot.city_shutters = ""
	M.loot.city_carts = false
	M.way_depth = 1
	Save.restore_run(M, s)
	var at: Array = M.open_at()
	M.city_moments_more_arg = true
	await M.go_to(at[0], at[1])
	await M._wait(0.6)
	c = M.town.city_more if M.town != null else null
	_line(M.place == "camp" and c != null and c.queue.is_empty() and c.water == "running" and c.oven == "lit" and c.carts == "open" and c.shutters == "open",
		"the save read back as the app opens again: in %s, all four as after, no film again" % M.place)
	# --- A SAVE FROM BEFORE THEM: read by what it holds
	var old := s.duplicate(true)
	for k in ["cityWater", "cityOven", "cityShutters", "cityCarts"]:
		old.erase(k)
	Save.restore_run(M, old)
	var past := [M.loot.city_water, M.loot.city_oven, M.loot.city_shutters, M.loot.city_carts]
	old["cleared"] = 9
	old["way"] = 11
	Save.restore_run(M, old)
	var early := [M.loot.city_water, M.loot.city_oven, M.loot.city_shutters, M.loot.city_carts]
	_line(past == ["on", "on", "on", true] and early == ["", "", "", false],
		"a save from before them: past floor 14, all seen (%s); not yet into floor 11, none (%s)" % [str(past), str(early)])
	print("CITYMORE: %d of %d as they should be%s" % [n - bad.size(), n, ("; not: " + ", ".join(bad.map(func(i): return str(i)))) if not bad.is_empty() else ""])


## Waits for the moment `which` to play through (it, or the one before it, under way): whether it was seen, his hands off him
## throughout, he did not move, the eye's lean at its most, its seconds.
func _watch(c, which: String) -> Dictionary:
	var t0 := Time.get_ticks_msec()
	while c.film != which and Time.get_ticks_msec() - t0 < 15000:
		await _frame()
	var seen: bool = c.film == which
	var at0: Vector2 = h.world
	var hands := true
	var lean := 0.0
	var secs := 0.0
	while c.film == which and Time.get_ticks_msec() - t0 < 30000:
		await _frame()
		if c.film == which and c.film_t > 0.1:
			hands = hands and h.scene_pace > 0.0
			lean = maxf(lean, h.lean.length())
			secs = c.film_t
	print("CITYMORE watched %s: moved %.3f, from %s" % [which, h.world.distance_to(at0), str(at0)])
	return {"seen": seen, "hands": hands, "still": h.world.distance_to(at0) < 0.05, "lean": lean, "secs": secs}


## Walked on the stick toward `to` until `until` holds (true) or he is there (false).
func _walk_until(to: Vector2, until: Callable) -> bool:
	var path: Array = ct._path(h.world, to)
	var t := 0.0
	for p in path + [to]:
		while h.world.distance_to(p) > 0.35 and t < 12.0:
			if until.call():
				ct._stick(Vector2.ZERO)
				return true
			var wv: Vector2 = p - h.world
			ct._stick(Vector2(wv.x - wv.y, (wv.x + wv.y) * 0.5).normalized())
			await _frame()
			t += 1.0 / 30.0
	ct._stick(Vector2.ZERO)
	return until.call()


func _v(a: Array) -> Vector2:
	return Vector2(float(a[0]), float(a[1]))


func _tiles_shut(carts: Array, key: String) -> bool:
	for cc in carts:
		for t in cc[key]:
			if M.map.walkable(int(t[0]), int(t[1])):
				return false
	return true


func _tiles_shut_any(carts: Array, key: String) -> bool:
	for cc in carts:
		for t in cc[key]:
			if not M.map.walkable(int(t[0]), int(t[1])):
				return true
	return false


## (THE CAMP PAINTED ANEW, camp_anew.gd, `--townanew=1`: it shows what the look's own pictures and layers show in today's; null in today's)
func _anew():
	return M.prison_anew


## (the new camp: which step of a mover it shows, 99 none)
func _step(key: String) -> int:
	return int(_anew()._movers[key]["shown"])


## How many of the look's pictures are its own carts hauled aside up the street (at (38.6, 25.4)).
func _look_carts() -> int:
	var k := 0
	for it in M.look.data["items"]:
		if absf(float(it.get("x", 0)) - 212.0) <= 2.0 and absf(float(it.get("y", 0)) - 512.0) <= 2.0 and absf(float(it.get("d", 0)) - 63.95) <= 0.2:
			k += 1
	return k


func _lanes_line(tag: String) -> void:
	var L: Dictionary = ct._lanes()
	var ok := true
	for k in L["to"]:
		ok = ok and L["to"][k]["ok"]
	_line(ok, "%s: a way two tiles wide from where he comes in to %s" % [tag, L["summary"]])


func _said(text: String) -> int:
	return M.loot.msgs.filter(func(m): return str(m["text"]) == text).size()


func _seasoned() -> void:
	h.walked = 50.0
	M.loot.meld_taught = true
	M.loot.points = 0
	var guard := 0
	while Talents.spent(h.cls, h.talents) < Talents.points(M.loot.talent_level()) and guard < 40:
		guard += 1
		var took := false
		for tl in Talents.tree(h.cls)["talents"]:
			var id: String = tl["id"]
			if Talents.ported(h.cls, id) and not h.talents.has(id) and Talents.take_problem(h.cls, M.loot.talent_level(), h.talents, id) == "":
				h.talents.append(id)
				took = true
				break
		if not took:
			break
	h.talents_changed()


# --- PICTURES (`--survey=1`, the hero at `--at=x,y;x,y`, `--state=before|after`) AND THE FILMS (`--film=1`) ---

func _survey() -> void:
	var after: bool = M._arg("state") == "after"
	var f := "on" if after else ""
	await _into_camp(15 if after else 11, 14 if after else 9, true, {"city_water": f, "city_oven": f, "city_shutters": f, "city_carts": after})
	var z := float(M._arg("zoom")) if M._arg("zoom") != "" else 1.0
	for sp in M._arg("at").split(";", false):
		var xy: PackedStringArray = sp.split(",")
		await _stand(Vector2(float(xy[0]), float(xy[1])), z)
		await M._snap("%s/sv_%s_%s_%s.png" % [dir, M._arg("state"), xy[0], xy[1]])


func _stand(at: Vector2, z := 1.0) -> void:
	h.world = at
	h.position = M.Iso.to_screen(at.x, at.y)
	h.face = Vector2(0.7071, -0.7071)
	if h._cam != null:
		h._cam.zoom = Vector2(z, z)
	await M._wait(0.8)


func _films() -> void:
	# THE CARTS: before floor 11, walked toward the way on
	await _into_camp(11, 9, true, {"city_water": "", "city_oven": "", "city_shutters": "", "city_carts": false})
	await _stand(Vector2(30.4, 27.6))
	await M._snap(dir + "/cm_carts_before.png")
	_begin_film("film_carts")
	var c = M.town.city_more
	await _walk_until(Vector2(33.5, 23.0), func(): return c.film != "")
	while c.film != "":
		await _frame()
	for i in 30:
		await _frame()
	_end_film()
	await _stand(Vector2(30.4, 27.6))
	await M._snap(dir + "/cm_carts_after.png")
	# THE OTHER THREE: home after their floors, each in turn
	var steps := [["water", 12, Vector2(18.6, 19.2)], ["oven", 13, Vector2(21.6, 17.0)], ["shutters", 14, Vector2(19.6, 18.6)]]
	var flags := {"city_water": "", "city_oven": "", "city_shutters": "", "city_carts": true}
	for st in steps:
		var which: String = st[0]
		var fl: int = st[1]
		# (before: home with that floor's boss not yet beaten)
		await _into_camp(fl, fl - 1, true, flags)
		await _stand(st[2])
		await M._snap("%s/cm_%s_before.png" % [dir, which])
		flags["city_" + which] = "due"
		_begin_film("film_" + which)
		await _into_camp(fl + 1, fl, true, flags, true)
		c = M.town.city_more
		while c.film == "" and not c.queue.is_empty():
			await _frame()
		while c.film != "":
			await _frame()
		for i in 30:
			await _frame()
		_end_film()
		flags["city_" + which] = "on"
		await _stand(st[2])
		await M._snap("%s/cm_%s_after.png" % [dir, which])


func _begin_film(name: String) -> void:
	# (the lines of the film before off the screen)
	M.loot.msgs.clear()
	_film = name
	_film_n = 0
	DirAccess.make_dir_recursive_absolute(dir + "/" + _film)


func _end_film() -> void:
	print("CITYMORE film %s: %d frames" % [_film, _film_n])
	_film = ""


func _frame() -> void:
	await M.get_tree().process_frame
	if _film == "":
		return
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	img.resize(1266, int(round(1266.0 * img.get_height() / img.get_width())) & ~1, Image.INTERPOLATE_BILINEAR)
	img.save_jpg("%s/%s/f_%04d.jpg" % [dir, _film, _film_n], 0.92)
	_film_n += 1
