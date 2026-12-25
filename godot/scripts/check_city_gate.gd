## THE CITY TOWN'S MOMENTS, THE GATEHOUSE'S TWO, CHECKED (--only=citygate; city_gate.gd CITY_MOMENTS_GATE). A line a step (OK or
## WRONG), and the sum, CITYGATE:
##   OFF (city_gate.gd `off`, for the run; the switch itself ON at his yes, 5 Dec 2026): into the camp from floor 10, the look's own picture of the gate, no layers of it; its flags kept all
##     the same (the gate dropped, the banner as the Crier stands).
##   ON (as the switch is; the cleared town too where `--citytownclear=1`): a new hero's first time in from floor 10: the
##     portcullis raised and the Order's banner up, the shard's light on; he walks in from the arch's mouth, his hands off him; the
##     portcullis drops (its jolts in order, the line), down and barred after, he his own again; the gate's tiles shut (he is walked
##     at it and stopped); the save keeps it, and coming in again from floor 10 plays nothing, the gate down.
##     The Crier beaten (ways.gd's flag, "due"): home by the waypoint, the Order's banner up until he is near; the banner's film plays
##     (its jolts, the line, the light out); the city's banner after, no light; the flag "down"; the save keeps it; home again, the
##     city's banner, no film.
##     A save from before the flags: read by what it holds (past floor 10: the gate down; past the Crier: the banner down).
## Pictures (`--shots`): cg_*.png, the stills before and after each moment; `--film=1`: every frame of each film at 30 a second
## (film_drop/, film_fall/ f_####.png), from the curtain lifting to past its end.
extends RefCounted

const CityGate := preload("res://scripts/city_gate.gd")
const Save := preload("res://scripts/save.gd")

var M
var h
var dir := ""
var n := 0
var bad: Array = []
var _film := ""
var _fn := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("CITYGATE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


## A hero as floor 10 leaves him: the Fen beaten, the camp his town; the gate not yet dropped, the Crier standing.
func _hero_at_ten() -> void:
	var loot = M.loot
	loot.ring_lit = true
	loot.quest = ""
	loot.taught = true
	loot.furnace = "done"
	loot.meld_ask = true
	loot.meld = "open"
	# (his first meld made, loot.gd FIRST_MELD: else its banner, “Meld at the WORDSMITH”, stands over the gate in the films)
	loot.meld_taught = true
	# (a hero come this far has walked, and brought the mystic her feather and roll: else their lines stand over the films)
	M.hero.walked = 99.0
	M.quest610.feather = "given"
	M.quest610.roll = "given"
	loot.level = 20
	loot.derive()
	loot.gate_dropped = false
	loot.banner = ""
	M.way_depth = 11
	loot.cleared = 10


func _secs(s: float) -> void:
	var t := 0.0
	while t < s:
		await M.get_tree().process_frame
		t += 1.0 / 30.0
		await _frame()


func _frame() -> void:
	if _film == "" or dir == "":
		return
	_fn += 1
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	img.save_png("%s/film_%s/f_%04d.png" % [dir, _film, _fn])


## (`--film=1` films both; `--film=drop` or `--film=fall` that one alone, each best on its own run, its line alone on screen)
func _film_on(name: String) -> void:
	var f: String = M._arg("film")
	if dir == "" or not (f == "1" or f == name):
		return
	_film = name
	_fn = 0
	DirAccess.make_dir_recursive_absolute("%s/film_%s" % [dir, _film])


## (THE CAMP PAINTED ANEW, camp_anew.gd, `--townanew=1`: it shows what the look's own pictures and layers show in today's; null in today's)
func _anew():
	return M.prison_anew


## The gate's sprite in the look, and the picture it shows.
func _gate_pic() -> String:
	if _anew() != null:
		return "anew port %d banner %d" % [_anew().grounds.piece("port"), _anew().grounds.piece("banner")]
	var lk = M.look
	var sx := (CityGate.GATE_AT.x - CityGate.GATE_AT.y) * 16.0
	var sy := (CityGate.GATE_AT.x + CityGate.GATE_AT.y) * 8.0
	for it in lk.data["items"]:
		if not it.has("g") and absf(float(it["x"]) - sx) <= 2.0 and absf(float(it["y"]) - sy) <= 2.0 and (it["f"] as Array).size() == 1:
			var k := str(it["f"][0])
			if k.begins_with("cg_") or (lk._pics.has(k) and (lk._pics[k]["rect"] as Rect2).size == Vector2(290, 380)):
				return k
	return ""


## While a moment plays: the most the view is drawn in, whether the buttons are gone and the bars across, the most of the houses'
## bits in front of the gate seen through (look.gd spot_window).
func _seen_framed(g, framed: Array) -> void:
	framed[0] = maxf(float(framed[0]), h._cam.zoom.x)
	if not M._hud.visible:
		framed[1] = true
	if g._bars != null and (g._bar_rects[0] as ColorRect).visible and (g._bar_rects[0] as ColorRect).size.y > 40.0:
		framed[2] = true
	var n := 0
	for e in M.look._wb:
		if float(e.get("a2", 0.0)) > 0.9:
			n += 1
	# (the camp painted anew has no house before its gate: nothing to see through)
	framed[3] = maxi(int(framed[3]), n if _anew() == null else 9)


func _shot(name: String) -> void:
	if dir != "":
		await M._snap("%s/%s.png" % [dir, name])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var clear: bool = M._arg("citytownclear") == "1"
	M.city_town_clear_arg = clear
	var J: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(CityGate.DIR + "/gate.json"))

	# --- THE SWITCH: on, at his yes to the pictures (5 Dec 2026)
	_line(CityGate.CITY_MOMENTS_GATE, "the switch CITY_MOMENTS_GATE is on (his yes, 5 Dec 2026)")
	# --- OFF (for the run)
	CityGate.arg = false
	CityGate.off = true
	_hero_at_ten()
	await M.go_to("camp", "in_gate")
	await M._wait(0.8)
	var k0 := _gate_pic()
	_line(M.town.city_gate == null and (k0 == "anew port -1 banner -1" if _anew() != null else k0 != "" and not k0.begins_with("cg_")) and not M.look.has_meta("city_gate_item") and M.loot.gate_dropped and M.loot.banner == "",
		"OFF: into the camp from floor 10 (its files %s): the look's own picture of the gate (%s), no layers; kept all the same: the gate dropped %s, the banner '%s'"
		% [M.files_of("camp"), k0, M.loot.gate_dropped, M.loot.banner])
	await _shot("cg_off")

	# --- ON: MOMENT 1, the first time in from floor 10
	CityGate.off = false
	_hero_at_ten()
	_film_on("drop")
	await M.go_to("camp", "in_gate")
	var g = M.town.city_gate
	_line(g != null and _gate_pic() == ("anew port 10 banner 0" if _anew() != null else "cg_%d" % int(J["base"])) and g.port == "raised" and g.banner == "order" and g._glow.visible and g.film == "walk"
		and absf(h.world.x - CityGate.WALK_FROM) < 0.05 and h.scene_pace > 0.0 and M.loot.gate_dropped,
		"ON: a new hero's first time in from floor 10: the look's gate laid as the layers' base (%s); the portcullis %s, the banner %s, the shard's light %s; set down in the arch's mouth (%.2f, %.2f), his hands off him (%s); the flag set as he comes (%s)"
		% [_gate_pic(), g.port if g != null else "-", g.banner if g != null else "-", g._glow.visible if g != null else "-", h.world.x, h.world.y, g.film if g != null else "-", M.loot.gate_dropped])
	await _shot("cg_1_before_raised")
	# (he walks in; it drops)
	var t := 0.0
	var saw_drop := false
	var kicked := false
	var framed := [0.0, false, false, 0]
	while t < 8.0 and g.film != "":
		await _secs(1.0 / 30.0)
		t += 1.0 / 30.0
		_seen_framed(g, framed)
		if g.film == "drop":
			if not saw_drop:
				saw_drop = true
				_line(h.world.x >= CityGate.WALK_TO - 0.05 and h.scene_pace < 0.01, "he walked in from the arch's mouth to (%.2f, %.2f) in %.1f s, and stands, his hands still off him, as it lets go" % [h.world.x, h.world.y, t])
			if g.frame == int(J["drop"]["beats"]["lands"]) and h._kick > 1.0:
				kicked = true
			if g.frame == int(J["drop"]["beats"]["lands"]) + 1 and dir != "" and not FileAccess.file_exists(dir + "/cg_1_landing.png"):
				await _shot("cg_1_landing")
	await _secs(0.5)
	var told: Array = g.told.filter(func(j): return j[0] == "drop").map(func(j): return [j[1], j[2]])
	var want: Array = (J["drop"]["jolts"] as Array).map(func(j): return [int(j[0]), str(j[1])])
	_line(told == want and kicked, "the drop played: its jolts in order %s, the screen kicked as it lands (%s)" % [told.map(func(j): return "%d %s" % j), kicked])
	_line(g.film == "" and g.port == "shut" and (_gate_pic() == "anew port 0 banner 0" if _anew() != null else g._port.region_rect == _rect(J, int(J["port"]["shut"]))) and h.scene_pace == 0.0 and g.said.has(CityGate.DROP_LINE),
		"after: the portcullis down and barred (%s), he his own again (pace %.1f), facing back at it (%s); the line: '%s'" % [g.port, h.scene_pace, h.face, " / ".join(g.said)])
	await _shot("cg_1_after_shut")
	# (the film's frame let go as it ends: his view, his buttons back)
	await _secs(2.0)
	_film = ""
	_line(framed[0] >= 1.25 and framed[1] and framed[2] and int(framed[3]) >= 4 and h._cam.zoom == Vector2.ONE and h.lean == Vector2.ZERO and M._hud.visible,
		"framed as a film while it played: the view drawn in on the gate (zoom %.2f), the buttons gone (%s) and the bars across (%s), the houses' bits in front of the gate seen through (%d); after, all let go (zoom %.2f, lean %s, buttons %s)"
		% [framed[0], framed[1], framed[2], framed[3], h._cam.zoom.x, h.lean, M._hud.visible])
	# (the gate's tiles shut: walked at it, he stops short of it)
	var gx := floori(CityGate.GATE_AT.x)
	var gy := floori(CityGate.GATE_AT.y)
	h.scene_pace = 1.0
	h.auto_dir = Vector2(-16, -8).normalized()
	await _secs(1.6)
	h.auto_dir = Vector2.ZERO
	h.scene_pace = 0.0
	_line(not M.map.walkable(gx, gy) and h.world.x > CityGate.GATE_AT.x + 0.3, "the gate shut: its tile (%d, %d) not to walk (%s); walked at it for 1.6 s he stands at (%.2f, %.2f), short of it" % [gx, gy, M.map.walkable(gx, gy), h.world.x, h.world.y])
	# (the save keeps it; in again from floor 10: nothing plays, it is down)
	var back = JSON.parse_string(JSON.stringify(Save.run_of(M)))
	_line(back is Dictionary and back.get("gateDropped") == true and back.get("banner") == "", "the save keeps it: gateDropped %s, banner '%s'" % [back.get("gateDropped"), back.get("banner")])
	await M.go_to("camp", "in_gate")
	await _secs(1.0)
	g = M.town.city_gate
	_line(g != null and g.film == "" and g.port == "shut" and g.banner == "order" and h.scene_pace == 0.0, "in again from floor 10: no film (%s), the portcullis %s, the Order's banner still up (%s)" % [g.film if g != null else "-", g.port if g != null else "-", g.banner if g != null else "-"])

	# --- MOMENT 3: the Crier beaten (ways.gd's flag), home by the waypoint
	M.loot.banner = "due"
	M.loot.cleared = 11
	M.way_depth = 12
	# (another visit: moment 1's line long gone from the top of the screen)
	M.loot.msgs.clear()
	_film_on("fall")
	await M.go_to("camp", "way")
	g = M.town.city_gate
	_line(g != null and g.banner == "order" and g._glow.visible and g.fall_due and M.loot.banner == "down" and g.film == "",
		"the Crier beaten, home by the waypoint (%.1f, %.1f): the Order's banner still up as he comes (%s), its light on (%s), its fall waiting to be seen (%s); the flag '%s'"
		% [h.world.x, h.world.y, g.banner if g != null else "-", g._glow.visible if g != null else "-", g.fall_due if g != null else "-", M.loot.banner])
	await _shot("cg_3_before_order")
	t = 0.0
	var began := -1.0
	framed = [0.0, false, false, 0]
	while t < 8.0 and (g.fall_due or g.film != ""):
		await _secs(1.0 / 30.0)
		t += 1.0 / 30.0
		if began < 0.0 and g.film == "fall":
			began = t
		_seen_framed(g, framed)
		if g.film == "fall" and g.frame == int(J["fall"]["beats"]["orderFrom"]) + 14 and dir != "" and not FileAccess.file_exists(dir + "/cg_3_falling.png"):
			await _shot("cg_3_falling")
	await _secs(0.5)
	told = g.told.filter(func(j): return j[0] == "fall").map(func(j): return [j[1], j[2]])
	want = (J["fall"]["jolts"] as Array).map(func(j): return [int(j[0]), str(j[1])])
	# (counted from the curtain lifted; its clock from the camp laid under it)
	began += M.CURTAIN
	_line(began >= CityGate.FALL_AFTER - 0.05 and began < CityGate.FALL_AFTER + 0.5 and told == want and g.said.has(CityGate.FALL_LINE),
		"seen from the waypoint, %.0f tiles from the gate: the banner's fall begun %.2f s after he came in; its jolts in order %s; the line: '%s'"
		% [h.world.distance_to(CityGate.GATE_AT), began, told.map(func(j): return "%d %s" % j), CityGate.FALL_LINE if g.said.has(CityGate.FALL_LINE) else "none"])
	_line(g.film == "" and g.banner == "city" and not g._glow.visible and (_gate_pic() == "anew port 0 banner 15" and _anew().grounds.piece("shard") == 1 if _anew() != null else g._banner.region_rect == _rect(J, int(J["fall"]["frames"][-1]))) and h.scene_pace == 0.0,
		"after: the city's banner (%s), the shard's light out (%s), what fell lying there this visit (the film's last picture); his hands his own throughout (pace %.1f)" % [g.banner, g._glow.visible, h.scene_pace])
	await _shot("cg_3_after_fallen")
	await _secs(2.0)
	_film = ""
	_line(framed[0] >= 1.1 and framed[1] and framed[2] and int(framed[3]) >= 4 and h._cam.zoom == Vector2.ONE and h.lean == Vector2.ZERO and M._hud.visible,
		"the fall framed as a film too: drawn in (zoom %.2f), the buttons gone (%s), the bars across (%s), the houses' bits in front of the gate seen through (%d); after, all let go (zoom %.2f, lean %s, buttons %s)"
		% [framed[0], framed[1], framed[2], framed[3], h._cam.zoom.x, h.lean, M._hud.visible])
	back = JSON.parse_string(JSON.stringify(Save.run_of(M)))
	_line(back is Dictionary and back.get("banner") == "down" and back.get("gateDropped") == true, "the save keeps it: banner '%s', gateDropped %s" % [back.get("banner"), back.get("gateDropped")])
	await M.go_to("camp", "way")
	await _secs(2.5)
	g = M.town.city_gate
	_line(g != null and g.film == "" and not g.fall_due and g.banner == "city" and not g._glow.visible and (_gate_pic() == "anew port 0 banner -1" and _anew().grounds.piece("shard") == -1 if _anew() != null else g._banner.region_rect == _rect(J, int(J["banner"]["city"]))) and g.port == "shut",
		"home again: the city's banner (%s), no film, no light, nothing lying under the tower; the gate down (%s)" % [g.banner if g != null else "-", g.port if g != null else "-"])
	await _shot("cg_3_after_city")

	# --- A SAVE FROM BEFORE THE FLAGS
	var s: Dictionary = Save.run_of(M)
	s.erase("gateDropped")
	s.erase("banner")
	var rows := []
	for c in [[10, 10, false, ""], [10, 11, true, ""], [11, 12, true, "down"], [12, 13, true, "down"]]:
		s["cleared"] = c[0]
		s["way"] = c[1]
		Save.restore_run(M, s)
		rows.append([c[0], c[1], M.loot.gate_dropped == c[2] and M.loot.banner == c[3], M.loot.gate_dropped, M.loot.banner])
	_line(rows.all(func(r): return r[2]), "a save from before them, read by what it holds (cleared, way: gate dropped, banner): %s" % [rows.map(func(r): return "%d,%d: %s '%s'" % [r[0], r[1], r[3], r[4]])])

	print("CITYGATE: %d of %d%s" % [n - bad.size(), n, "" if bad.is_empty() else "; WRONG: %s" % [bad]])


func _rect(J: Dictionary, i: int) -> Rect2:
	var p: Array = J["pics"][i]
	return Rect2(p[0], p[1], p[2], p[3])
