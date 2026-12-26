## THE TEST PAGE, ITS CHECK (test_page.gd): one chain of real starts, tools/test_page_check.py, the files alone carried over:
## `--only=testpage --testpage=1 --step=<name>`; what is on is on by the page's own file, never by a flag. A line a thing, OK or WRONG.
##   gate      the page's switch off: a file with everything on lies there, and nothing is on; no button, no board
##   find      a real hero, everything off: the hidden page's NEW THINGS, the practice room, the board, the page; every row on, one off and
##             on again; a hero brought over; START WITH THESE: written down (the check opens the game again itself)
##   test      everything on: every flag as the table has it; TEST on the start screen; the copy of the hero there; he is taken down, falls, is
##             LET GO and is lost; the Demon begun; the page again: every row off, START
##   real      everything off: the real hero there, as he was
##   again     (a computer) START WITH THESE closes the game and opens it again by itself, and it plays with them
##   broken    twice it did not get to the start screen: everything off at the third start
extends "res://scripts/check_one_run.gd"

const TP := preload("res://scripts/test_page.gd")
const DP := preload("res://scripts/diag_page.gd")
const Daily := preload("res://scripts/daily/daily.gd")
static var stage := 0
static var was := [0, []]


## Down from town; with the portal on (it comes with THE NEW WAY TO PLAY) the wordsmith heard first, then through the wheel.
func _down(f: int) -> bool:
	if not M.PortalRun.on():
		return await super(f)
	return await (await _heard())._through() and M.place == "floor%d" % f


## The first talk, which opens by itself and holds the game, tapped through. The portal's own check, its hand.
func _heard():
	var C = preload("res://scripts/check_portal_run.gd").new()
	C.M = M
	C.h = h
	await C._hear_first()
	return C


func _line(ok: bool, what: String) -> bool:
	n += 1
	if not ok:
		bad.append(n)
	print("TESTPAGE %s %02d %s: %s" % [M._arg("step"), n, "OK" if ok else "WRONG", what])
	return ok


func _shot(name: String) -> void:
	if DisplayServer.get_name() != "headless":
		await _go(0.4)
		await M._snap("%s/%s.png" % [dir, name])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	R = M._revive
	n = was[0]
	bad = was[1]
	if M._touch != null and M._arg("step") != "gate":
		M._touch.on = M.practice
	await call("_s_" + M._arg("step"))
	if is_instance_valid(M) and M.is_inside_tree():
		print("TESTPAGE %s DONE: %d things, %d WRONG %s" % [M._arg("step"), n, bad.size(), bad])
		M.get_tree().quit()


func _title():
	return M._title.get_child(0) if M._title != null else null


func _flags_on() -> Array:
	return [M.OneRun.on(), M.DemonHero.on(), preload("res://scripts/heroes/tinkerer_turrets.gd").TINK_TURRETS, preload("res://scripts/cards_true.gd").CARDS_TRUE,
		preload("res://scripts/talents_true.gd").TALENTS_TRUE, preload("res://scripts/warrior_anew.gd").ON, M.Hero.RANGER_ANEW, preload("res://scripts/companions.gd").COMPANIONS_ANEW, M.BakedHero.MAGE_ANEW, M.Hero.HERO_GLOW_BEHIND, M.Horde.HORDES,
		preload("res://scripts/warrior_moves.gd").ON, preload("res://scripts/painted_moves.gd").ON, M.BakedHero.BRAWLER_ANEW, preload("res://scripts/heroes/tinkerer_anew.gd").ON, preload("res://scripts/swipe_true.gd").ON,
		preload("res://scripts/attack_kit.gd").ON, preload("res://scripts/aimed.gd").SWIPE_HOLD_ALL, preload("res://scripts/hero_edge.gd").ON, preload("res://scripts/sfx.gd").CROWD_BLOWS, preload("res://scripts/heroes/six.gd").HEROES6,
		preload("res://scripts/places_anew.gd").ON.size() == 21, preload("res://scripts/town_anew.gd").TOWN_ANEW, preload("res://scripts/things_anew.gd").THINGS_ANEW, preload("res://scripts/anew.gd").NEW_FIGHTS, preload("res://scripts/city_small.gd").CITY_SMALL_ANEW, preload("res://scripts/items_anew.gd").ON, preload("res://scripts/slate.gd").ON]


func _all(v: bool) -> bool:
	return _flags_on().all(func(q): return q == v)


func _s_gate() -> void:
	_line(FileAccess.file_exists("user://test/on.json") and FileAccess.file_exists("user://test/tester"), "the page's files lie there, everything on in them")
	_line(not TP.gate() and not TP.on() and _all(false) and Save.PATH == "user://wordsmith_save.json", "without the gate nothing of it is on: %s, saves at %s" % [_flags_on(), Save.PATH])
	_line(str(M._restored.get("cls")) == "warrior" and not DP.layout(_title()).has("nt"), "the real hero; no NEW THINGS on the hidden page")
	stage = 9
	was = [n, bad]


## The page up by the board, as a thumb does it.
func _at_board():
	var b = M.practice_board
	if not _line(b != null and is_instance_valid(b), "the practice room, the board in it"):
		return null
	h.world = b.spot()
	h._place()
	await _go(0.4)
	_line(M.prompt()[1] == "testboard", "at it: \"%s\"" % M.prompt()[0])
	if DisplayServer.get_name() != "headless":
		# (beside it for its picture, so that it is seen whole; the lines said as he comes in gone)
		h.world = b.spot() + Vector2(1.2, -0.7)
		h._place()
		await _go(1.0)
		M.loot.msgs = []
		await _go(3.5)
	await _shot("board_%s" % M._arg("step"))
	return b.open_page()


func _press(p, what: String, id := "") -> void:
	# (scrolled to it first, as a finger would)
	for b in p.layout()["buttons"]:
		if b["do"] == what and b.get("id", "") == id and what == "row":
			p.scroll += b["r"].position.y - p.layout()["list"].position.y - 20.0
	await _go(0.1)
	for b in p.layout()["buttons"]:
		if b["do"] == what and b.get("id", "") == id:
			p.press_at((b["r"] as Rect2).get_center())
	await _go(0.2)


func _s_find() -> void:
	if stage == 0:
		_line(TP.gate() and not TP.on() and _all(false), "the gate open, nothing on")
		var ts = _title()
		ts.page = "diag"
		await _go(0.3)
		_line(DP.layout(ts).has("nt"), "the hidden page has NEW THINGS")
		await _shot("hidden_page")
		stage = 1
		was = [n, bad]
		DP.press(ts, (DP.layout(ts)["nt"] as Rect2).get_center())
		await M.tree_exited
		return
	await _go(1.0)
	var p = await _at_board()
	if p == null:
		return
	await _go(0.3)
	_line(p.layout()["buttons"].filter(func(b): return b["do"] == "row").size() == TP.ROWS.size(), "%d rows, all on the glass" % TP.ROWS.size())
	for b in p.layout()["buttons"]:
		var r: Rect2 = b["r"]
		if (b["do"] != "row" and not (p.layout()["panel"] as Rect2).encloses(r)) or r.size.y < 24.0:
			_line(false, "a button off the page or too low: %s" % [b])
	_line(M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead).is_empty() and M._place.get_children().filter(func(q): return q.get_script() == preload("res://scripts/practice.gd"))[0]._wave_n == 0, "no pack has come")
	await _press(p, "row", "run")
	await _press(p, "row", "paint")
	p.scroll = 0.0
	await _go(0.1)
	_line(p.rows == ["run", "crowds", "paint"], "two rows pressed, the crowds on with the first: %s" % [p.rows])
	await _press(p, "row", "crowds")
	_line(p.rows == ["run", "paint"], "the crowds off by their own row, the new way to play still on: %s" % [p.rows])
	await _shot("page_two_on")
	await _press(p, "row", "menus")
	_line(p.rows == ["run", "paint", "menus", "items"] and p.say != "", "the new menus bring the item pictures with them: %s, \"%s\"" % [p.rows, p.say])
	await _press(p, "row", "items")
	_line(p.rows == ["run", "paint"], "and go with them: %s, \"%s\"" % [p.rows, p.say])
	await _press(p, "row", "fights")
	_line(p.rows == ["run", "paint", "fights"], "the new boss fights by their row, as long as he asked: %s, \"%s\"" % [p.rows, p.say])
	await _press(p, "row", "fights")
	_line(p.rows == ["run", "paint"], "and off again by it: %s, \"%s\"" % [p.rows, p.say])
	await _press(p, "bosses")
	_line(M.door_list != null and p.say.begins_with("START"), "FIGHT A BOSS with rows only just pressed: \"%s\"" % p.say)
	await _press(p, "row", "all")
	_line(p.rows.size() == TP.ROWS.size(), "all on: %s" % [p.rows])
	await _many(p)
	await _press(p, "heroes")
	await _shot("page_heroes")
	await _press(p, "bring", "warrior")
	_line(p.say.contains("copy") and TP._save_in(TP.FOLDER)["run"]["cls"] == "warrior", "\"%s\"" % p.say)
	await _press(p, "back")
	p._start_only_writes = true
	await _press(p, "start")
	_line(TP.kept().size() == TP.ROWS.size() and p.saved, "START WITH THESE: written down %s; on a phone it says \"%s\"" % [TP.kept(), p.say])
	await _shot("page_saved")


## FOURTEEN ROWS (filler, only here): dragged by a finger, its buttons at the foot where they were; what lies under them is not pressed.
func _many(p) -> void:
	var had: Array = TP.rows()
	var foot: Rect2 = p.layout()["buttons"].filter(func(b): return b["do"] == "start")[0]["r"]
	var many: Array = had.duplicate()
	while many.size() < 14:
		many.append(["filler%d" % many.size(), "Filler row %d" % (many.size() + 1), "Only to see how a longer list looks and moves.", [], had[0][4]])
	var whole := many.size()
	many.append(["none", "A row of another build", "It must not be seen.", [], ["no_such.gd", "ON"]])
	TP._rows = many.filter(func(r): return TP._is_here(r))
	_line(TP.rows().size() == whole, "a row whose switch is not in the build does not appear")
	await _go(0.2)
	await _shot("page_fourteen_top")
	var on: Array = p.rows.duplicate()
	var v: Rect2 = p.layout()["list"]
	var a := (v.get_center() + Vector2(0, v.size.y * 0.35)) * 2.0
	var ev := InputEventMouseButton.new()
	ev.button_index = MOUSE_BUTTON_LEFT
	ev.pressed = true
	ev.position = a
	p._gui_input(ev)
	for i in 12:
		var mv := InputEventMouseMotion.new()
		mv.position = a - Vector2(0, (i + 1) * 22.0)
		p._gui_input(mv)
		await M.get_tree().process_frame
	ev = ev.duplicate()
	ev.pressed = false
	ev.position = a - Vector2(0, 264)
	p._gui_input(ev)
	await _go(0.2)
	var foot2: Rect2 = p.layout()["buttons"].filter(func(b): return b["do"] == "start")[0]["r"]
	_line(p.scroll > 60.0 and p.rows == on and foot2 == foot, "fourteen rows dragged up by %d: none pressed by it, the buttons at the foot where they were" % p.scroll)
	await _shot("page_fourteen")
	TP._rows = had
	p.scroll = 0.0


func _s_test() -> void:
	if stage == 0:
		_line(TP.on() and _all(true) and M.Daily.on() and OneLife.on(), "everything on by the file alone: %s" % [_flags_on()])
		_line(Save.PATH == "user://test/wordsmith_save.json" and Daily.FILE == "user://test/daily.json", "its saves at %s, its days at %s" % [Save.PATH, Daily.FILE])
		_line(str(M._restored.get("cls")) == "warrior" and _title() != null, "the copy of the hero there: %s" % M.OneRun.line_of(M, M._restored))
		await _shot("title_test")
		M._resume()
		await _go(0.6)
		if M._mini.open == "onelife":
			await _go(1.2)
			M._mini._press("onelife")
			await _go(0.4)
		var f: int = M.way_down()
		_line(await _down(f), "down to floor %d%s" % [f, ": Level %d, through the wheel" % M.PortalRun.level(M) if M.PortalRun.on() else ""])
		await _fight(3.0)
		_line(await _falls() and await _asked(), "he falls, the question")
		await _go(1.2)
		R.press("no")
		_line(await _lost(), "LET GO: lost")
		_line(Save.read().get("run") == null, "gone from the test saves")
		stage = 1
		was = [n, bad]
		M._mini._press("death")
		await M.tree_exited
		return
	if stage == 1:
		stage = 2
		await _go(0.5)
		M._title_picked("demon", "normal", "town")
		await _go(1.0)
		M.save_now()
		_line(str(_run_kept().get("cls")) == "demon", "the Demon begun, saved in the test saves")
		if M.PortalRun.on():
			await _heard()
		was = [n, bad]
		M.new_hero = {"cls": "demon", "practice": true}
		M._begin_again()
		await M.tree_exited
		return
	await _go(1.0)
	var p = await _at_board()
	if p == null:
		return
	_line(p.rows.size() == TP.ROWS.size(), "the page shows what is on: %s" % [p.rows])
	await _press(p, "row", "all")
	p._start_only_writes = true
	await _press(p, "start")
	_line(TP.kept().is_empty(), "every row off, START: written down")
	p.close()
	h.world = M._free_near(Vector2(16, 17))
	h._place()
	_line(await _go(6.0, func() -> bool: return M._place.get_children().filter(func(q): return q.get_script() == preload("res://scripts/practice.gd"))[0]._wave_n > 0), "gone from the board, the packs come")


func _s_real() -> void:
	_line(not TP.on() and _all(false) and Save.PATH == "user://wordsmith_save.json", "everything off: %s, saves at %s" % [_flags_on(), Save.PATH])
	_line(str(M._restored.get("cls")) == "warrior" and _title() != null, "his real hero: %s" % Save.line_of(M._restored))
	await _shot("title_real")


func _s_broken() -> void:
	_line(not TP.on() and TP.kept().is_empty() and _all(false) and Save.PATH == "user://wordsmith_save.json", "two starts that never came up: everything off, his real heroes there")


func _s_again() -> void:
	if TP.on():
		# (opened again by itself: nobody reads its lines, so it leaves a word)
		var f := FileAccess.open("user://test/again", FileAccess.WRITE)
		f.store_string("on %s, saves at %s" % [TP.chosen(), Save.PATH])
		f.close()
		return
	TP.keep(["paint"])
	_line(TP.can_restart(), "a computer: it can open itself again")
	TP.restart(M)
