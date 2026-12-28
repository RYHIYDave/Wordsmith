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
##   finger    everything on, no hero yet, and NOTHING BUT A FINGER on the glass (tools/test_page_finger.py, with a screen): NEW GAME; every hero's card
##             touched: he runs, his line stands whole over the foot; CONFIRM; the first talk touched through to its end (`--hero=`; `--skip=1` by
##             SKIP); the thumb walks him.
##             Then on: the light, level 1, home, the second talk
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


# --- nothing but a finger ---

func _finger(at: Vector2, kind: String, id := 0) -> void:
	var p: Vector2 = M.get_viewport().get_final_transform() * at
	var e: InputEvent = InputEventScreenDrag.new() if kind == "drag" else InputEventScreenTouch.new()
	e.index = id
	e.position = p
	if kind != "drag":
		e.pressed = kind == "down"
	Input.parse_input_event(e)


func _tap(at: Vector2) -> void:
	_finger(at, "down")
	await _go(0.1)
	_finger(at, "up")
	await _go(0.1)


## The middle of the button called `what` (touch_grow.gd targets), Vector2.INF: not there.
func _button(what: String) -> Vector2:
	for t in preload("res://scripts/touch_grow.gd").targets(M):
		if str(t[1]) == what:
			return (t[0] as Rect2).get_center()
	return Vector2.INF


## A picture; nothing is drawn between them (a machine without a graphics card draws a frame in half a second; it needs --fixed-fps).
func _look(name: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	RenderingServer.render_loop_enabled = true
	await _go(0.15)
	await M._snap("%s/%s.png" % [dir, name])
	RenderingServer.render_loop_enabled = false


func _s_finger() -> void:
	RenderingServer.render_loop_enabled = DisplayServer.get_name() == "headless"
	if not kept.is_empty():
		await _came_back()
		return
	var who: String = M._arg("hero") if M._arg("hero") != "" else "cannoneer"
	_line(TP.on() and _all(true) and M._restored.is_empty() and _title() != null, "everything on, no hero yet, the start screen up")
	await _go(1.0)
	if not _line(_button("title:new") != Vector2.INF, "NEW GAME there"):
		return
	await _tap(_button("title:new"))
	await _go(3.0, func() -> bool: return _title() != null and _title().get("cards") != null)
	var cc = _title().get("cards")
	if not _line(cc != null, "touched: the heroes"):
		return
	await _go(0.6)
	var ids: Array = cc.K["order"]
	var L: Dictionary = cc._layout()
	# (those who live by the same in one column, one over the other; six kinds, six colours)
	var K: Dictionary = cc.K
	var by := {}
	for i in ids.size():
		var m: String = cc.Mixes.of(K, ids[i])
		if not by.has(m):
			by[m] = []
		by[m].append([ids[i], (L["cards"][i] as Rect2).position])
	for m in by:
		var one: bool = by[m].slice(0, 2).all(func(q): return q[1].x == by[m][0][1].x) and (by[m].size() < 2 or by[m][0][1].y != by[m][1][1].y)
		_line(one, "%s: %s in one column, #%s" % [m, by[m].map(func(q): return K["classes"][q[0]]["name"]), cc.Mixes.color(K, by[m][0][0]).to_html(false)])
	for i in ids.size():
		await _tap((L["cards"][i] as Rect2).get_center() * 2.0 + cc.global_position)
		await _go(0.3)
		var seen := {}
		for k in 24:
			await _go(1.0 / 30.0)
			var tex: AtlasTexture = cc._fig[ids[i]]["shown"]["tex"]
			seen[[tex.atlas.get_rid(), tex.region]] = true
		var runs: bool = str(cc.D[ids[i]]["card"]["walk"]) != str(cc.D[ids[i]]["card"]["idle"]) or int(cc.D[ids[i]]["card"]["walk"]) < 20
		_line(cc.chosen == ids[i] and seen.size() >= 7 and runs, "%s touched: chosen, he runs (%d pictures of him in 0.8 s, his run has %d)" % [ids[i], seen.size(), int(cc.D[ids[i]]["card"]["walk"])])
		if cc._anew():
			var B: Dictionary = cc._nu.blurb(L, ids[i])
			_line(float(B["end"]) <= float(L["confirm"].position.y) * 2.0 - 4.0, "%s: his line whole over the foot: %s, down to %d, CONFIRM from %d" % [ids[i], B["lines"], B["end"], L["confirm"].position.y * 2.0])
		await _look("finger_card_%s" % ids[i])
	await _tap((L["cards"][ids.find(who)] as Rect2).get_center() * 2.0 + cc.global_position)
	await _tap((L["confirm"] as Rect2).get_center() * 2.0 + cc.global_position)
	var there: bool = await _go(25.0, func() -> bool: return M._title == null and str(M.hero.cls) == who and M.town != null)
	if not _line(there, "CONFIRM: %s in town%s" % [who, "" if there else ": the title %s, chosen %s, entering %s, the hero %s, in %s, town %s" % [M._title, cc.chosen if is_instance_valid(cc) else "-", cc.entering if is_instance_valid(cc) else "-", M.hero.cls, M.place, M.town]]):
		return
	h = M.hero
	if not _line(await _go(10.0, func() -> bool: return M.talk_up()), "the first talk opens by itself"):
		return
	await _go(0.5)
	await _look("finger_talk")
	var P = M.talk
	var many: int = P.lines.size()
	if M._arg("skip") == "1":
		await _tap((P._skip as Rect2).get_center() + P.position)
		_line(not M.talk_up(), "SKIP touched: the talk is over")
	else:
		var k := 0
		while M.talk_up() and k < 12:
			var was_at: int = M.talk.at
			# (NEXT touched, then anywhere at all, by turns)
			await _tap((P._on as Rect2).get_center() + P.position if k % 2 == 0 else M.get_viewport().get_visible_rect().size * Vector2(0.5, 0.35))
			if M.talk_up() and M.talk.at != was_at + 1:
				break
			k += 1
			await _go(0.2)
		_line(not M.talk_up() and k == many, "touched through: %d touches for %d lines, the talk is %s" % [k, many, "still up" if M.talk_up() else "over"])
	await _go(0.5)
	_line(not M.get_tree().paused and M._hud.visible, "the game goes on: held %s, the HUD there %s" % [M.get_tree().paused, M._hud.visible])
	if M._arg("hurry") != "":
		await _hurry(int(M._arg("hurry")))
		return
	var from: Vector2 = h.world
	var o: Vector2 = M.get_viewport().get_visible_rect().size * Vector2(0.2, 0.6)
	_finger(o, "down")
	await _go(0.1)
	for i in 6:
		_finger(o + Vector2(-10.0, 0) * (i + 1), "drag")
		await _go(1.0 / 30.0)
	await _go(0.8)
	_finger(o + Vector2(-60, 0), "up")
	_line(h.world.distance_to(from) > 0.8, "the thumb walks him: %.1f tiles" % h.world.distance_to(from))
	await _look("finger_walks")
	await _finger_on()


## The thumb held toward `at` till `until` says so, or so many seconds; it is lifted at the end, and before a place is laid.
func _thumb_to(at: Callable, secs: float, until: Callable) -> bool:
	var o: Vector2 = M.get_viewport().get_visible_rect().size * Vector2(0.2, 0.6)
	var t := 0.0
	var there := false
	_finger(o, "down")
	while t < secs and not there:
		var way: Vector2 = at.call() - h.world
		_finger(o + Iso.to_screen(way.x, way.y).normalized() * 60.0, "drag")
		await _frame()
		t += 1.0 / 30.0
		there = until.call()
	_finger(o, "up")
	await _frame()
	return there


## The talk that is up, touched through, a question at its end by its first button: how many touches; all its lines or not.
func _touched_through() -> Array:
	var P = M.talk
	var many: int = P.lines.size()
	var k := 0
	await _go(0.5)
	while M.talk_up() and k < many + 2:
		await _tap((P._on as Rect2).get_center() + P.position if k % 2 == 0 or P._asks() else M.get_viewport().get_visible_rect().size * Vector2(0.5, 0.35))
		k += 1
		await _go(0.3)
	return [not M.talk_up() and k == many, k, many]


## FROM THE FIRST TALK ON: the thumb walks him into the light; level 1: the thumb, a tap that strikes; its boss (a sick one: the game's own fight is checked elsewhere), the thumb into the light;
## home, the wordsmith touched, his second talk touched through.
func _finger_on() -> void:
	var gate = M.town.portal
	# (the ring's stones stand before him: set down before the wheel)
	h.world = M._free_near(Vector2(gate.at.x + 1.7, gate.at.y + 5.2))
	h._place()
	await _go(6.0)
	if M._arg("keepers") == "1":
		await _keepers()
		return
	# (walked right up to, it stays still; touched, it opens)
	await _look("finger_portal_hint")
	await _thumb_to(func(): return Vector2(gate.at.x - 0.2, gate.at.y + 2.4), 6.0, func(): return Vector2(gate.at.x - 0.2, gate.at.y + 2.4).distance_to(h.world) < 0.4)
	await _go(3.0)
	if not _line(gate.state == "still", "the thumb right up to the portal (%.1f tiles from it): it is %s" % [M.town.way_out.far(), gate.state]):
		return
	h.world = M._free_near(Vector2(gate.at.x + 1.7, gate.at.y + 5.2))
	h._place()
	await _go(1.0)
	await _tap(M.town.way_out.on_screen().get_center())
	var there: bool = await _go(40.0, func() -> bool: return not M.is_home(M.place) and not M._going and h.scene_pace == 0.0 and not (M.ahead != null and M.ahead.going))
	if not _line(there, "the portal touched: %s, %s" % [M.place, M._hud.floor_card.get("name")]):
		return
	await _go(2.0)
	await _look("finger_level")
	var from: Vector2 = h.world
	await _thumb_to(func(): return from + Vector2(3, 3), 1.0, func(): return false)
	if h.world.distance_to(from) < 0.8:
		await _thumb_to(func(): return from + Vector2(-3, -3), 1.0, func(): return false)
	_line(h.world.distance_to(from) > 0.8, "level 1: the thumb walks him, %.1f tiles" % h.world.distance_to(from))
	var last: float = h._last_swing
	# (a tap is told from a hold by the clock on the wall: on a busy machine one frame may last as long as a hold)
	var struck := func() -> bool: return h._last_swing != last or (h.kit != null and (h.kit.swing_t > 0.0 or ("mv" in h.kit and not h.kit.mv.is_empty())))
	for i in 5:
		if not struck.call():
			_finger(M.get_viewport().get_visible_rect().size * Vector2(0.75, 0.5), "down")
			await _frame()
			_finger(M.get_viewport().get_visible_rect().size * Vector2(0.75, 0.5), "up")
			await _go(1.0, struck)
	_line(struck.call(), "level 1: a tap strikes")
	_line(M.loot._body == null, "no fallen wordsmith in level 1")
	if M._arg("exit") == "1":
		await _exit_and_back()
		return
	var down: bool = await _beat_boss()
	var open: bool = await _go(14.0, func() -> bool: _tidy(); return M.home_way != null and M.home_way.open())
	if not _line(down and open, "its boss down, the light home open"):
		return
	h.world = M._free_near(M.home_way.at + Vector2(1.6, 1.6))
	h._place()
	await _go(1.0, func() -> bool: _tidy(); return false)
	await _thumb_to(func(): return M.home_way.at if M.home_way != null else h.world, 12.0, func(): return M.is_home(M.place) or M._going or M.home_way == null or M.home_way.state != "open")
	var home: bool = await _go(40.0, func() -> bool: return M.is_home(M.place) and M.town != null and M.town.way_out != null and M.town.way_out.settled() and h.visible and not M._going)
	if not _line(home, "the thumb into it: home, next level %s" % preload("res://scripts/portal_run.gd").level(M)):
		return
	await _go(2.0)
	await _look("finger_home")
	_line(M.town.talker.due() == "trip", "the second talk waits: %s" % M.town.talker.due())
	var at: Vector2 = M.town.smith_at()
	h.world = M._free_near(at + Vector2(2.4, 2.0))
	h._place()
	await _go(1.0)
	for i in 4:
		if not M.talk_up():
			await _tap(M._touch.to_view(at) * 2.0 - Vector2(0, 40))
			await _go(4.0, func() -> bool: return M.talk_up())
	if not _line(M.talk_up(), "the wordsmith touched: he talks"):
		return
	await _look("finger_talk2")
	var q: Array = await _touched_through()
	_line(q[0], "touched through: %d touches for %d lines" % [q[1], q[2]])
	await _go(1.0)
	_line(not M.get_tree().paused, "and the game goes on")


## SAVE AND EXIT in a level (main.gd save_and_exit): the pause panel's button touched, the start screen, CONTINUE: the same place. The game's scene is
## laid afresh between, so what was before is kept in `kept`, and check_test_page.gd is begun again by the new scene (main.gd: --only=testpage).
static var kept := {}
func _exit_and_back() -> void:
	# (and what his map knows, plain_map.gd: the boss as if he had been met)
	var b = M._mini.plain._boss()
	M._mini.plain.boss_at = b.world if b != null else null
	kept = {"at": h.world, "place": M.place, "cls": str(h.cls), "seen": M.sight.explored.duplicate(), "skull": M._mini.plain.boss_at}
	M._mini.show_panel("pause")
	await _go(0.6)
	await _look("finger_pause")
	var hit = null
	for q in M._mini._hits:
		if q[1] == "exit":
			hit = q[0]
	if not _line(hit != null, "the pause panel in a level has SAVE AND EXIT: %s" % [M._mini._hits.map(func(q): return q[1])]):
		return
	was = [n, bad]
	_tap((hit as Rect2).get_center() * 2.0)
	var loop = Engine.get_main_loop()
	for i in 900:
		await loop.process_frame
		if not is_instance_valid(M) or not M.is_inside_tree():
			return
	_line(false, "SAVE AND EXIT touched: nothing happened")


func _came_back() -> void:
	await _go(2.0)
	var ts = _title()
	if not _line(ts != null and _button("title:resume") != Vector2.INF, "touched: the start screen, with CONTINUE"):
		await _look("finger_exit_title")
		return
	await _look("finger_exit_title")
	await _tap(_button("title:resume"))
	var there: bool = await _go(40.0, func() -> bool: return M._title == null and str(M.place) == str(kept["place"]) and not M._going)
	# (in town he wakes where one wakes there)
	_line(there and (kept.has("town") or M.hero.world.distance_to(kept["at"]) < 1.5), "CONTINUE: %s, %.1f tiles from where he left it" % [M.place, M.hero.world.distance_to(kept["at"])])
	await _go(1.0)
	if kept.has("town"):
		return
	var lost := 0
	for i in (kept["seen"] as PackedByteArray).size():
		if kept["seen"][i] == 1 and M.sight.explored[i] == 0:
			lost += 1
	var on_it: Array = M._mini.plain.marks.map(func(q): return q[0])
	_line(lost == 0 and (kept["skull"] == null or on_it.has("boss")) and M._mini.plain.small.visible, "his map as he left it: %d of %d seen tiles forgotten, on it %s" % [lost, (kept["seen"] as PackedByteArray).count(1), on_it])
	await _look("finger_exit_back")


## THE OTHERS IN TOWN (`--keepers=1`): walked past, they say nothing; touched, each says one line, small, on his own page.
func _keepers() -> void:
	for who in ["mystic", "armourer", "stranger"]:
		var st: Dictionary = M.town.data["stations"].filter(func(q): return str(q["kind"]) == who)[0]
		var at := Vector2(float(st["x"]), float(st["y"]))
		h.world = M._free_near(at + Vector2(0.6, 1.4))
		h._place()
		M._speech.talk_line = {}
		await _go(4.0)
		_line(M._speech.talk_line.is_empty() and not M._inv.visible, "%s, %.1f tiles from him: he says nothing (%s)" % [who, h.world.distance_to(at), M._speech.talk_line.get("text", "-")])
		await _tap(M._touch.to_view(at) * 2.0 - Vector2(0, 30))
		var there: bool = await _go(5.0, func() -> bool: return M._inv.visible)
		await _go(0.4)
		_line(there and (M._inv.keeper_line == "" if TownTalkLines.list_of(who).is_empty() else TownTalkLines.list_of(who).any(func(e): return e["say"] == M._inv.keeper_line)), "%s touched: his page, and on it: %s" % [who, M._inv.keeper_line])
		await _look("finger_keeper_%s" % who)
		if M._inv.visible:
			M._inv.toggle()
		await _go(0.5)


const TownTalkLines := preload("res://scripts/town_talk.gd")


## OUT OF TOWN WHILE THE LEVEL AHEAD IS BEING READ (`--hurry=N`: as its Nth thing is made beside, portal_ahead.gd _work): SAVE AND EXIT, and the start screen comes up. A game that waits
## for that work with its own thread, which the work waits for to make a picture, stands still for good (26 Dec 2026, found as a playthrough never closed).
func _hurry(nth: int) -> void:
	var loop = Engine.get_main_loop()
	var had = -1
	var k := 0
	# (read already, as he was talked to: once more from the beginning)
	await _go(20.0, func() -> bool: return M.ahead._task < 0 and M.ahead._asked == "" and M.ahead._jobs.is_empty())
	M.ahead.forget()
	for i in 3000:
		await loop.process_frame
		# (`--hurry=-N`: as the Nth picture of it is being taken in)
		if nth < 0:
			if M.ahead._asked != "" and M.ahead._asked != str(had):
				had = M.ahead._asked
				k -= 1
				if k == nth:
					break
			continue
		if M.ahead._task >= 0 and M.ahead._task != had:
			had = M.ahead._task
			k += 1
			if k == nth:
				break
	if not _line(k == nth, "in town, the level ahead being read: its thing %d, done already: %s" % [k, str(had) if had is String else WorkerThreadPool.is_task_completed(had) if had >= 0 and M.ahead._task == had else "gone"]):
		return
	kept = {"at": h.world, "place": M.place, "cls": str(h.cls), "seen": PackedByteArray(), "skull": null, "town": true}
	was = [n, bad]
	print("HURRY leaves")
	_line(M.save_and_exit(), "SAVE AND EXIT")
	was = [n, bad]
	for i in 900:
		await loop.process_frame
		if not is_instance_valid(M) or not M.is_inside_tree():
			return
