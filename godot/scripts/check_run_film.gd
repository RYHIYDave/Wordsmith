## THE RUN'S RULES, FILMED (one_run.gd; tools/one_run_film.py joins the cuts, as check_one_run.gd's film).
##   `--only=runfilm --run=1 --part=1 --cavein=1 --write-movie a.avi`: a new hero, town, down, floor 1, its boss, home, the next floor named
##   `--part=2` (a Normal hero's save in the app's folder): told; down; the fall, the question, let go; the next hero and the stash
##   `--part=3`: every new or changed screen, a picture each (no film)
## WHERE HE IS HELPED: set down beside the packs and before the boss; the boss brought low; worn down for his fall; the stash filled.
extends "res://scripts/check_one_run.gd"

static var again := false


func go(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	R = M._revive
	if M._touch != null:
		M._touch.set_process(false)
		M._touch.set_physics_process(false)
	if again:
		await _next_hero()
	else:
		await call("_part%s" % M._arg("part"))
		if not is_instance_valid(M) or not M.is_inside_tree():
			return
	print("RUNFILM DONE %d pictures" % pics)
	M.get_tree().quit()


func _still(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/s_%s.png" % [dir, name])


## On his feet to a place, as a thumb would walk him.
func _walk_to(at: Vector2, secs: float, near := 0.5) -> void:
	_path = []
	h.scene_pace = 0.0
	var t := 0.0
	while t < secs and is_instance_valid(h) and h.world.distance_to(at) > near and not M._going:
		_to(at)
		_tidy()
		await _frame()
		t += 1.0 / 30.0
	h.auto_dir = Vector2.ZERO


func _part1() -> void:
	var ts = M._title.get_child(0)
	await _go(1.5)
	_cut_on("title")
	await _go(1.2)
	M.sfx.play("click")
	ts.open_cards()
	await _go(1.6)
	ts.cards.chosen = "warrior"
	M.sfx.play("click")
	await _go(2.0)
	_cut_off()
	M._title_picked("warrior", "normal", "town")
	_plain()
	await _go(0.4)
	_cut_on("town")
	await _go(1.4)
	var st = M.town.data["stair"]
	var top := Vector2(float(st["x"]) + 0.4, float(st["y"]) + float(st["wide"]) / 2.0)
	# (from the far side of the ring he walks up to it; the last steps are filmed)
	_cut_off()
	h.world = M._free_near(top + Vector2(-4.5, 1.0))
	h._place()
	await _go(0.3)
	_cut_on("stairs")
	await _go(0.6)
	await _walk_to(top, 5.0, 0.1)
	await _go(3.0, func() -> bool: return M.place == "floor1")
	await _go(5.5)
	_cut_off()
	_at_pack()
	await _go(0.3)
	_cut_on("horde")
	await _fight(4.5)
	_cut_off()
	var b = _boss()
	h.unhurt = true
	h.world = M._free_near(b.world + b.face * 5.0)
	h._place()
	await _go(9.0, func() -> bool: return not b.waits and b.state != "sleep" and h.scene_pace == 0.0)
	await _go(2.0)
	b.life = b.max_life * 0.2
	_cut_on("boss")
	var t := 0.0
	while t < 10.0 and is_instance_valid(b) and not b.dead:
		if t > 2.0:
			b.life = minf(b.life, b.max_life * 0.01)
		_at(b)
		_tidy()
		await _frame()
		t += 1.0 / 30.0
	h.auto_attack = false
	h.auto_whirl = false
	h.auto_dir = Vector2.ZERO
	await _go(7.5, func() -> bool: _tidy(); return M.home_way.open())
	await _go(0.6)
	_cut_off()
	var w = M.home_way
	_path = []
	h.scene_pace = 1.0
	t = 0.0
	while t < 14.0 and is_instance_valid(w) and w.state == "open":
		if _cut == "" and h.world.distance_to(w.at) < 3.0:
			_cut_on("home")
		_walk(w)
		_tidy()
		await _frame()
		t += 1.0 / 30.0
	await _go(5.0, func() -> bool: return M.is_home(M.place))
	await _go(3.2)
	_cut_off()
	h.world = M._way.at
	h._place()
	await _go(0.3)
	_cut_on("next")
	await _go(2.2)
	M._way.warp()
	await _go(4.0, func() -> bool: return M.place == "floor2")
	await _go(2.4)
	_cut_off()


func _part2() -> void:
	if M.loot.stash.filter(func(x): return x is Dictionary).size() < 4:
		var at := 0
		for it in M.trial_run("ranger", 8)["gear"].values():
			if it is Dictionary and at < 7:
				M.loot.stash[at] = it.duplicate(true)
				at += 1
	await _go(1.5)
	_cut_on("continue")
	await _go(1.8)
	_plain()
	M.sfx.play("click")
	M._resume()
	await _go(2.0, func() -> bool: return M._mini.open == "onelife")
	await _go(6.5)
	M._mini._press("onelife")
	M.sfx.play("click")
	await _go(1.2)
	_cut_off()
	h.world = M._way.at
	h._place()
	await _go(0.3)
	_cut_on("down")
	await _go(1.8)
	M._way.warp()
	await _go(4.0, func() -> bool: return M.place.begins_with("floor"))
	await _go(1.6)
	_cut_off()
	h.life = h.max_life
	_at_pack()
	await _go(0.4)
	_cut_on("fall")
	await _fight(2.0)
	await _film_fall()
	await _go(1.5, func() -> bool: return R.state == "asking")
	await _go(4.2)
	R.press("no")
	await _go(3.5, func() -> bool: return M._mini.open == "death")
	await _go(3.8)
	_cut_off()
	again = true
	M._mini._press("death")
	await M.tree_exited


func _next_hero() -> void:
	var ts = M._title.get_child(0)
	await _go(0.4)
	_cut_on("cards")
	await _go(1.0)
	ts.cards.chosen = "ranger"
	M.sfx.play("click")
	await _go(1.2)
	_cut_off()
	M._title_picked("ranger", "normal", "town")
	_plain()
	await _go(1.5)
	_tidy()
	for st in M.town.data["stations"]:
		if str(st["kind"]) == "stash":
			h.world = M._free_near(Vector2(float(st["x"]), float(st["y"])) + Vector2(0.6, 1.0))
			h._place()
	await _go(0.5)
	_cut_on("stash")
	await _go(0.8)
	M._inv.open_service("stash")
	M.sfx.play("click")
	await _go(1.4)
	for i in 3:
		M.loot.unstash_item(i)
		M.sfx.play("click")
		await _go(0.5)
	await _go(1.8)
	_cut_off()


# --- the screens ---

func _home_as(r: Dictionary) -> void:
	Save.restore_run(M, r)
	M.loot.derive()
	_plain()
	M.one_told = true
	M._build(M.home_place(), "start")
	M._arrived()
	await _go(1.0)
	_tidy()


func _on_way() -> void:
	h.world = M._way.at
	h._place()
	await _go(0.6)


func _part3() -> void:
	var ts = M._title.get_child(0)
	await _go(2.0)
	await _still("01_continue")
	ts.open_cards()
	await _go(1.0)
	ts.cards.chosen = "mage"
	await _go(1.0)
	await _still("02_cards")
	# (a saved hero in the middle of a floor: START OVER pressed once only warns; its box beside his words, the longest name)
	M._restored["keep"] = {"place": "floor14"}
	ts.saves["warrior"] = M.OneRun.line_of(M, M._restored)
	ts.cards.saves = ts.saves
	ts.cards.chosen = "warrior"
	await _go(0.4)
	var over: Rect2 = ts.cards._layout()["over"]
	ts.cards.press_at(over.get_center())
	await _go(0.4)
	print("RUNFILM start over pressed once: nothing begun %s, \"%s\"" % [M._title != null and ts.cards.entering.is_empty(), ts.cards.note])
	await _still("16_start_over")
	M._restored.erase("keep")
	M._resume()
	await _go(2.0, func() -> bool: return M._mini.open == "onelife")
	await _go(1.5)
	await _still("03_told")
	M._mini._press("onelife")
	await _go(0.5)
	await _home_as({"cls": "warrior", "mode": "normal", "level": 1, "way": 1, "cleared": 0, "oneLife": true})
	var st = M.town.data["stair"]
	h.world = M._free_near(Vector2(float(st["x"]) - 1.6, float(st["y"]) + 0.6))
	h._place()
	await _go(0.8)
	await _still("04_stairs")
	var r: Dictionary = M.trial_run("warrior", 4)
	r["caved"] = true
	await _home_as(r)
	await _on_way()
	await _still("05_waypoint")
	M._mini.show_panel("pause")
	await _go(0.4)
	await _still("06_pause_town")
	M._mini._press("quit")
	await _go(0.3)
	await _still("07_give_up")
	M._mini.show_panel("")
	r = M.trial_run("warrior", 12)
	r["gateDropped"] = true
	r["cityCarts"] = true
	r["meld"] = "open"
	await _home_as(r)
	var o = M.town.data["onward"]
	h.world = M._free_near(Vector2(o["x"], o["y"]) + Vector2(-2.6, 1.2))
	h._place()
	await _go(0.8)
	await _still("08_camp_way_on")
	r = M.trial_run("warrior", 20)
	r["cleared"] = 22
	r["endless"] = 3
	r["endlessFloor"] = 7
	r["rimSeen"] = 3
	r["words"] = {"fire": 2, "power": 1}
	r["bird"] = "mended"
	r["birdParts"] = 7
	await _home_as(r)
	await _on_way()
	await _still("09_rim_waypoint")
	var rec: Vector2 = M.town.rim_node.names()[0]["at"]
	h.world = M._free_near(rec + Vector2(1.4, 1.4))
	h._place()
	await _go(0.8)
	await _still("10_rim_stone")
	M.gate_taught = true
	M._inv.open_service("gate")
	await _go(0.6)
	await _still("11_rim_gate")
	M._inv.toggle()
	await _on_way()
	M._way.warp()
	await _go(4.0, func() -> bool: return M.place.begins_with("floor") and not M._going)
	await _go(1.3)
	await _still("12_floor23")
	h.unhurt = true
	await _go(2.0)
	M._mini.show_panel("pause")
	await _go(0.4)
	await _still("13_pause_floor")
	M._mini.show_panel("")
	M.saving = false
	await _falls()
	await _go(3.0, func() -> bool: return R.state == "asking")
	await _go(1.4)
	await _still("14_question")
	R.press("no")
	await _go(4.0, func() -> bool: return M._mini.open == "death")
	await _go(1.4)
	await _still("15_lost")
