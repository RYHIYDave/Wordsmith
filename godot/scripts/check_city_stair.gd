## THE CITY TOWN'S MOMENTS, CHECKED (--only=citystair; main.gd CITY_MOMENTS_STAIR): the hill stair unchained (city_stair.gd, moment
## 8) and the words flying home (words_home.gd, moment 7). His words, 3 Dec 2026: “I'd like to get some ideas for the city town and,
## like the prison town, have moments that interact with the town to move the story and the levels around.  Like the stairs
## crumbling, the cage coming up, the gate opening, all that stuff.  We don't have it for the city town.” A line a step (OK or WRONG),
## and the sum, CITYSTAIR:
##   THE SWITCH: CITY_MOMENTS_STAIR on (his yes, 5 Dec 2026).
##   OFF (main.gd city_moments_stair_off, for the run): the camp as it was: no stair, its two tiles shut.
##   ON (as the switch is; the camp cleared too, `--citytownclear=1`), BEFORE FLOOR 15: the archway and its chains laid
##   over the look (its wall lantern not drawn), its tiles shut; every service, the stash, the waypoint, the way on and the stair's
##   foot reached by a way two tiles wide (check_city_town.gd's lanes); walked up to it on a phone's stick: the line, once; pushed
##   into: he stays in the camp; no words fly home.
##   FLOOR 15 BEATEN (the way to floor 16 his), HOME: the moment, his hands off him, the eye drawn over the camp, the letters into the
##   houses and round the ring, the ring flaring, the bell ringing by itself (hung), the seal struck and broken, the chains fallen;
##   his hands back, the line, the save written with both flags; the stair's tiles open.
##   ONCE: home again, no moment, the stair open at once. THE SAVE: read back as the app opens again, the same. Every service still
##   reached two tiles wide. WALKED UP the stair on the stick: on floor 16, where it begins. The waypoint still goes to floor 16.
## Pictures (`--shots`): cs_before, cs_after (the stair, him before it), cs_overview (the whole camp from above, the lanes marked).
## `--film=1`: the frames for the films, to <shots>/film_home (the moment at game speed), film_slow (slowed to a third), film_up
## (walked up the stair to floor 16): jpg, 1266 wide, 30 a second.
extends RefCounted

const Save := preload("res://scripts/save.gd")
const CityStair := preload("res://scripts/city_stair.gd")
const WordsHome := preload("res://scripts/words_home.gd")

var M
var h
var dir := ""
var n := 0
var bad: Array = []
var ct
const Talents := preload("res://scripts/talents.gd")
var _film := ""
var _film_n := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("CITYSTAIR %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _into_camp(way: int, on: bool, arrive := "start") -> void:
	M.city_town_clear_arg = true
	M.city_moments_stair_arg = on
	M.city_moments_stair_off = not on
	var loot = M.loot
	loot.ring_lit = true
	loot.quest = ""
	loot.taught = true
	loot.furnace = "done"
	loot.meld_ask = true
	loot.meld = "open"
	loot.level = 30
	loot.derive()
	M.way_depth = way
	M.endless = 0
	loot.cleared = way - 1
	_seasoned()
	await M._w_until(func(): return not M._going, 3.0)
	await M.go_to("camp", arrive)
	await M._wait(0.6)


func run(main, hero, d: String) -> void:
	M = main
	# (the hill stair checked on its own: the city town's other four moments (CITY_MOMENTS_MORE) would play as he comes home
	# from floors 12 to 14 and hold his hands through the walk here; they are checked in check_city_more.gd)
	M.city_moments_more_off = true
	h = hero
	dir = d
	ct = load("res://scripts/check_city_town.gd").new()
	ct.M = M
	ct.h = h
	ct.dir = d
	if M._arg("film") == "1":
		await _films()
		return
	# (--survey=1: pictures only, the stair chained, or open with `--open=1`, the hero at `--at=x,y;x,y`)
	if M._arg("survey") == "1":
		M.loot.words_home = M._arg("open") == "1"
		M.loot.hill_stair = M._arg("open") == "1"
		await _into_camp(16 if M._arg("open") == "1" else 13, true)
		for sp in M._arg("at").split(";", false):
			var xy: PackedStringArray = sp.split(",")
			h.world = Vector2(float(xy[0]), float(xy[1]))
			h.position = M.Iso.to_screen(h.world.x, h.world.y)
			await M._wait(0.8)
			await M._snap("%s/sv_%s_%s_%s.png" % [dir, M._arg("open"), xy[0], xy[1]])
		return
	# --- THE SWITCH: on, at his yes to the pictures (5 Dec 2026)
	_line(M.CITY_MOMENTS_STAIR, "the switch CITY_MOMENTS_STAIR is on (his yes, 5 Dec 2026)")
	# --- OFF (for the run)
	M.loot.words_home = false
	M.loot.hill_stair = false
	await _into_camp(13, false)
	_line(M.place == "camp" and M.town.city_stair == null and M.town.words_home == null and not M.map.walkable(28, 13) and not M.map.walkable(29, 13),
		"OFF: the camp as it was (%s): no hill stair, its tiles (28, 13) and (29, 13) shut" % M.look.place)
	# --- ON, BEFORE FLOOR 15
	await _into_camp(13, true)
	var cs = M.town.city_stair
	var lantern_out := _lantern_items() == 0
	_line(cs != null and cs.state == "chained" and (cs.anew.grounds.piece("stair") == 0 if cs.anew != null else cs._chains.visible and cs._arch.visible) and M.town.words_home == null and not M.map.walkable(28, 13) and not M.map.walkable(29, 13) and lantern_out,
		"ON, floor 13 his: the archway and the Order's chains laid in the back row (%s), its tiles shut, the front's wall lantern not drawn (%s), no words flying home" % [cs.state if cs != null else "none", lantern_out])
	_lanes_line("before")
	if dir != "":
		await _overview("cs_overview_before")
	# (walked up to it on the stick: the line once; then on into it)
	h.world = Vector2(29.0, 19.5)
	h.position = M.Iso.to_screen(h.world.x, h.world.y)
	await M._wait(0.3)
	var r: Dictionary = await ct._walk_to(Vector2(28.7, 15.2), 0.4)
	await M._wait(0.3)
	var said := _said(CityStair.LINE)
	_line(r["ok"] and said == 1 and cs.told, "walked up to the stair on the stick (%.1f s): the line said %d time(s): \"%s\"" % [r["secs"], said, CityStair.LINE])
	if dir != "":
		h.world = Vector2(28.9, 17.6)
		h.position = M.Iso.to_screen(h.world.x, h.world.y)
		await M._wait(0.6)
		await M._snap(dir + "/cs_before.png")
	await _push_north(1.6)
	var stayed: bool = M.place == "camp" and h.world.y >= 14.2
	await ct._walk_to(Vector2(29.0, 18.0), 0.5)
	await ct._walk_to(Vector2(28.7, 15.4), 0.5)
	_line(stayed and _said(CityStair.LINE) == 1, "pushed on into the chained archway: he stays in the camp (%.2f, %.2f); walked away and back: the line still said once" % [h.world.x, h.world.y])
	# --- FLOOR 15 BEATEN: HOME
	var q = M.get("quest1115")
	if q != null:
		q.clapper = "given"
	await _into_camp(16, true)
	var wh = M.town.words_home
	cs = M.town.city_stair
	_line(wh != null and WordsHome.due(M) and cs.state == "chained", "floor 15 beaten, home (by %s): the words fly home (due %s), the stair still chained as it begins" % ["start", WordsHome.due(M)])
	var hands_off := true
	var lean_most := 0.0
	var at0: Vector2 = h.world
	var t0 := Time.get_ticks_msec()
	while wh != null and not wh.over and (Time.get_ticks_msec() - t0) < 20000:
		await M.get_tree().process_frame
		if wh.t > 0.2 and not wh.over:
			hands_off = hands_off and h.scene_pace > 0.0
			lean_most = maxf(lean_most, h.lean.length())
	var bell_hung: bool = q != null and q.on() and not q.bell.is_empty()
	print("CITYSTAIR the camp's bell hung at %s" % (str(q.bell.get("at")) if bell_hung else "-"))
	_line(wh != null and wh.over and hands_off and h.world.distance_to(at0) < 0.05 and lean_most > 150.0,
		"the moment played (%.1f s): his hands off him throughout, he did not move, the eye drawn over the camp (%.0f units) and home again (%.0f)" % [wh.t if wh != null else -1.0, lean_most, h.lean.length()])
	_line(wh.most >= 20 and wh.flared and (wh.rang or not bell_hung) and wh.struck_at > 0.0,
		"the letters (%d at once at most) into the houses and round the ring; the ring flared; the bell %s; the seal struck at %.2f s" % [wh.most, ("rang by itself" if wh.rang else "NOT rung") if bell_hung else "not hung, not rung", wh.struck_at])
	var s: Dictionary = JSON.parse_string(JSON.stringify(Save.run_of(M)))
	_line(cs.state == "open" and M.map.walkable(28, 13) and M.map.walkable(29, 13) and cs.frame == cs.frames() - 1 and h.scene_pace <= 0.0 and _said(WordsHome.LINE) == 1 and M.loot.words_home and M.loot.hill_stair and s.get("wordsHome") == true and s.get("hillStair") == true,
		"the seal broken, the chains fallen (frame %d of %d), the tiles open; his hands back; the line; saved: wordsHome %s, hillStair %s" % [cs.frame + 1, cs.frames(), s.get("wordsHome"), s.get("hillStair")])
	if dir != "":
		h.world = Vector2(28.9, 17.6)
		h.position = M.Iso.to_screen(h.world.x, h.world.y)
		await M._wait(0.8)
		await M._snap(dir + "/cs_after.png")
	# --- ONCE
	await _into_camp(16, true)
	_line(M.town.words_home == null and M.town.city_stair.state == "open" and M.map.walkable(28, 13), "home again: no moment, the stair open at once (%s)" % M.town.city_stair.state)
	# --- THE SAVE, read back as the app opens again
	M.loot.words_home = false
	M.loot.hill_stair = false
	M.way_depth = 1
	Save.restore_run(M, s)
	var at: Array = M.open_at()
	M.city_moments_stair_arg = true
	await M.go_to(at[0], at[1])
	await M._wait(0.6)
	_line(M.place == "camp" and M.loot.words_home and M.loot.hill_stair and M.town.words_home == null and M.town.city_stair.state == "open",
		"the save read back as the app opens again: in %s, the words home %s, the stair %s, no moment again" % [M.place, M.loot.words_home, M.town.city_stair.state if M.town != null and M.town.city_stair != null else "none"])
	_lanes_line("after")
	if dir != "":
		await _overview("cs_overview_after")
	# --- THE WAYPOINT, still to floor 16
	_line(M._way != null and M._way.target() == 16, "the waypoint still goes to floor %d" % (M._way.target() if M._way != null else -1))
	# --- WALKED UP THE STAIR
	h.world = Vector2(29.0, 18.5)
	h.position = M.Iso.to_screen(h.world.x, h.world.y)
	await M._wait(0.3)
	await ct._walk_to(Vector2(28.7, 15.0), 0.4)
	await _push_north(3.0, func(): return M.place != "camp")
	await M._w_until(func(): return M.place == "floor16" and not M._going, 5.0)
	await M._wait(0.4)
	var start_d: float = h.world.distance_to(M.map.start) if M.map != null else INF
	_line(M.place == "floor16" and start_d < 2.5, "walked up the stair on the stick: on %s (%s), %.1f tiles from where it begins" % [M.place, M.place_title(), start_d])
	print("CITYSTAIR: %d of %d as they should be%s" % [n - bad.size(), n, ("; not: " + ", ".join(bad.map(func(i): return str(i)))) if not bad.is_empty() else ""])


## The ways two tiles wide from where he comes in (check_city_town.gd _lanes) to every service, the stash, the waypoint, the way on,
## and the stair's foot.
func _lanes_line(tag: String) -> void:
	var L: Dictionary = ct._lanes()
	var bits: Array = []
	var ok := true
	for k in L["to"]:
		ok = ok and L["to"][k]["ok"]
		bits.append("%s %s" % [k, "yes" if L["to"][k]["ok"] else "NO"])
	# (the stair's foot: a 2 by 2 block of the lanes within a tile of its first step)
	var foot := Vector2(28.9, 15.0)
	var best := INF
	for c in L["seen"]:
		best = minf(best, Vector2(c.x + 1, c.y + 1).distance_to(foot))
	ok = ok and best <= 1.0
	bits.append("the hill stair's foot %s (%.2f)" % ["yes" if best <= 1.0 else "NO", best])
	_line(ok, "%s: a way two tiles wide from where he comes in to %s" % [tag, ", ".join(bits)])


## How many of the look's pictures stand where the front's wall lantern hung on the archway's stretch (29.4, 14): none, laid.
func _lantern_items() -> int:
	var c := Vector2((29.4 - 14.0) * 16.0, (29.4 + 14.0) * 8.0)
	var k := 0
	for it in M.look.data["items"]:
		if absf(float(it.get("x", 0)) - c.x) <= 2.0 and absf(float(it.get("y", 0)) - c.y) <= 2.0 and absf(float(it.get("d", 0)) - 43.4) <= 0.2:
			k += 1
	return k


## How many of the lines on the screen now say `text`.
func _said(text: String) -> int:
	return M.loot.msgs.filter(func(m): return str(m["text"]) == text).size()


## His thumb pushing the stick up the screen and to the right (the stair's way, -y), for `secs`, or until `until` holds.
func _push_north(secs: float, until = null) -> void:
	var t := 0.0
	while t < secs:
		if until != null and until.call():
			break
		ct._stick(Vector2(0.894, -0.447))
		await M.get_tree().process_frame
		t += 1.0 / 30.0
		if _film != "":
			await _frame()
	ct._stick(Vector2.ZERO)
	await M.get_tree().process_frame


func _overview(name: String) -> void:
	await ct._overview(name, ct._lanes(), true)


# --- THE FILMS (`--film=1`) ---

func _films() -> void:
	# THE MOMENT AT GAME SPEED, and SLOWED TO A THIRD: from the curtain going up to his hands back
	for run_of in [["film_home", 1.0], ["film_slow", 1.0 / 3.0]]:
		M.loot.words_home = false
		M.loot.hill_stair = false
		var q = M.get("quest1115")
		if q != null:
			q.clapper = "given"
		_film = str(run_of[0])
		_film_n = 0
		DirAccess.make_dir_recursive_absolute(dir + "/" + _film)
		Engine.time_scale = float(run_of[1])
		await _into_camp_filmed(16)
		var wh = M.town.words_home
		while wh != null and not wh.over:
			await _frame()
		for i in 30:
			await _frame()
		Engine.time_scale = 1.0
		print("CITYSTAIR film %s: %d frames" % [_film, _film_n])
	# WALKED UP THE STAIR TO FLOOR 16
	_film = "film_up"
	_film_n = 0
	DirAccess.make_dir_recursive_absolute(dir + "/" + _film)
	h.world = Vector2(29.4, 18.6)
	h.position = M.Iso.to_screen(h.world.x, h.world.y)
	for i in 20:
		await _frame()
	var path: Array = ct._path(h.world, Vector2(28.7, 15.2))
	for p in path + [Vector2(28.7, 15.2)]:
		var t := 0.0
		while h.world.distance_to(p) > 0.3 and t < 4.0:
			var wv: Vector2 = p - h.world
			ct._stick(Vector2(wv.x - wv.y, (wv.x + wv.y) * 0.5).normalized())
			await _frame()
			t += 1.0 / 30.0
	await _push_north(4.0, func(): return M.place == "floor16" and not M._going)
	for i in 45:
		await _frame()
	print("CITYSTAIR film %s: %d frames, on %s" % [_film, _film_n, M.place])
	_film = ""


## Into the camp as the moment begins, every frame filmed from the curtain's going down.
func _into_camp_filmed(way: int) -> void:
	M.city_town_clear_arg = true
	M.city_moments_stair_arg = true
	M.city_moments_stair_off = false
	M.loot.level = 30
	M.loot.ring_lit = true
	M.loot.taught = true
	M.loot.quest = ""
	M.loot.furnace = "done"
	M.loot.meld_ask = true
	M.loot.meld = "open"
	M.loot.derive()
	M.way_depth = way
	M.endless = 0
	M.loot.cleared = way - 1
	_seasoned()
	M.go_to("camp", "start")
	# (filmed from the camp's first frame: not the place he left)
	while M.place != "camp":
		await M.get_tree().process_frame
	while M._going:
		await _frame()


## As a player that far on: his walking lesson long done, his talent points spent (no lesson over the top, no NEW TALENT).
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


func _frame() -> void:
	await M.get_tree().process_frame
	if _film == "":
		return
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	img.resize(1266, int(round(1266.0 * img.get_height() / img.get_width())) & ~1, Image.INTERPOLATE_BILINEAR)
	img.save_jpg("%s/%s/f_%04d.jpg" % [dir, _film, _film_n], 0.92)
	_film_n += 1
