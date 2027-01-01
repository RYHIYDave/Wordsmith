## THE DAILY FLOOR'S CHECKS (daily.gd), each a run of the app with `--run=1 --daily=1 --now=<seconds since 1970>`:
##   dailydeal   the day's floor as it is dealt, written to <shots>/deal_<tag>.txt.list: every monster and every chest (tools/daily_check.sh
##               holds two runs' files against each other)
##   dailywalk   the day walked to its end (check_daily_walk.gd): one line, DAILYWALK
##   daily       the long chain, `--step=N` (tools/daily_check.sh)
##   dailyshots, dailyfilm   the pictures and the film
## A try is begun as a player begins it, from the start screen or the stone: the game begins again, and the check goes on in it.
extends "res://scripts/check_one_run.gd"

const Daily := preload("res://scripts/daily/daily.gd")
const DailyRun := preload("res://scripts/daily/daily_run.gd")
const DayPanel := preload("res://scripts/daily/daily_panel.gd")

## (kept while the game begins again)
static var stage := 0
static var kept := {}


func go(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	R = M._revive
	step = int(M._arg("step"))
	if M._touch != null and M._arg("only") in ["daily", "dailydeal", "dailywalk"]:
		M._touch.on = false
	match M._arg("only"):
		"dailydeal":
			if M.daily == null:
				DailyRun.go(M, Daily.shown())
				return
			_deal()
			M.get_tree().quit()
		"dailywalk":
			if M.daily == null:
				DailyRun.go(M, Daily.shown())
				return
			var W = load("res://scripts/daily/check_daily_walk.gd").new()
			W.dir = dir
			var n0: int = M.daily.n
			var e: Dictionary = M.daily.e
			var r: Dictionary = await W.race(M, h)
			if not (h.talents.size() == e["talents"].size() and h.talents.all(func(x): return e["talents"].has(x))):
				print("DAILYWALK day %d TALENTS NOT AS THE LIST HAS THEM: %s, not %s" % [n0, h.talents, e["talents"]])
			print("DAILYWALK day %d floor %d %s %s level %d: %s %s, falls %d%s, lowest %d%%, flasks %d, %d of %d down, boss %.0f s, no nearer %d" % [n0, int(e["floor"]), e["laying"], e["cls"], int(e["level"]),
				"HOME" if r["done"] else "NOT HOME at %s" % r["at"], Daily.told(r["clock"]), r["falls"].size(), " (%s)" % ", ".join(r["falls"].map(func(f): return "%s %s" % [f[0], Daily.told(f[1])])) if not r["falls"].is_empty() else "", roundi(r["low"] * 100), r["flasks"], r["dead"], r["all"], r["boss_t"], r["stalls"]])
			M.get_tree().quit()
		_:
			await call("_" + M._arg("only"))


## The floor as it lies, a line to each: its kind, its place to the hundredth, its life, its words; its chests; its hero.
func _deal() -> void:
	var out: Array = []
	for m in M._monsters.list:
		out.append("%s %.2f %.2f life %.2f shield %.2f words %s%s%s" % [m.kind, m.world.x, m.world.y, m.max_life, float(m.get("max_shield") if m.get("max_shield") != null else 0.0), ",".join(m.words), " BOSS" if m.boss else "", " CHAINED" if m.get("chained") == 1 else ""])
	for p in M.map.props:
		if p["kind"] == "chest":
			out.append("chest %.2f %.2f" % [p["x"], p["y"]])
	# (THE HORDE: which kind, where, what shape, how many: horde.gd)
	if M._monsters.horde != null:
		out.append_array(M._monsters.horde.lines())
	for i in 40:
		out.append("the Hush %d %.6f" % [i, M.daily.die("the Hush", i)])
	out.append("he: %s level %d life %.1f barrier %.1f at %.2f %.2f front %s behind %s talents %s" % [h.cls, M.loot.level, h.max_life, h.max_barrier, h.world.x, h.world.y, h.loadout.front, h.loadout.behind, h.talents])
	var f := FileAccess.open("%s/deal_%s.txt.list" % [dir, M._arg("tag")], FileAccess.WRITE)
	f.store_string("\n".join(out) + "\n")
	f.close()
	var e: Dictionary = M.daily.e
	print("DAILYDEAL day %d %s: %d lines; talents %s, words held %s" % [M.daily.n, e["laying"], out.size(), "as the list has them" if h.talents == e["talents"] else "NOT AS THE LIST HAS THEM %s" % [e["talents"]], M.loot.words])


# --- the hands ---

## To the waypoint at the end, and into its light: the try over, the end's panel up.
func _finish() -> bool:
	if not await _go(16.0, func() -> bool: _tidy(); return M.home_way != null and M.home_way.open()):
		return false
	var w = M.home_way
	h.scene_pace = 0.0
	_path = []
	var t := 0.0
	while t < 20.0 and is_instance_valid(w) and w.state == "open":
		_walk(w)
		_tidy()
		await _frame()
		t += 1.0 / 30.0
	return await _go(6.0, func() -> bool: return M.daily.panel != null)


func _pic(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])
	print("DAILYSHOT %s" % name)


func _daystone():
	for s in M.town.data["stations"]:
		if s["kind"] == "daystone":
			return Vector2(s["x"], s["y"])
	return null


func _panel():
	var l = M.get_node_or_null("DailyPanel")
	return l.get_child(0) if l != null and not l.is_queued_for_deletion() else null


## The stone used: its page (record_page.gd), and from that the day's panel, while there is a try to be had.
func _use_stone() -> void:
	M.town._do("daystone")
	_panel().do("daily")
	if M.Daily.state(M.Daily.shown()) != "done":
		_panel().do("play")


## He stands before the stone.
func _at_stone(off := Vector2(0.15, 1.4)) -> void:
	h.world = M._free_near(_daystone() + off)
	h.face = Vector2(-0.3, -1).normalized()
	h._place()
	await _go(1.2)


# --- THE PICTURES: --only=dailyshots --part=<first|clean|fall> -----------------------------------------------------------------

func _dailyshots() -> void:
	M._touch.set_process(false)
	M._touch.set_physics_process(false)
	var part: String = M._arg("part")
	stage += 1
	if stage == 1:
		await _go(4.0)
		if part == "first":
			await _pic("1_start_screen")
		M._resume()
		await _go(1.0)
		_plain()
		M.loot.msgs = []
		await _at_stone()
		if part == "first":
			await _pic("2_stone_open")
			_use_stone()
			await _go(0.8)
			await _pic("3_the_day")
			var p = _panel()
			for i in 3:
				if p.w["front"][i][0] != null:
					p.do("slot", ["front", i, 0])
					break
			await _go(0.4)
			await _pic("4_a_word_in_hand")
			for i in 3:
				if p.w["behind"][i][0] == null:
					p.do("slot", ["behind", i, 0])
					break
			await _go(0.4)
			await _pic("5_moved")
			p.do("go")
		else:
			_use_stone()
			await _go(0.3)
			_panel().do("go")
		return
	if stage == 2:
		await _go(1.0)
		if part == "first":
			h.unhurt = true
			_at_pack()
			M._hud.floor_card = {}
			for i in 130:
				var on = _near(9.0)
				if on != null and i > 40:
					h._turn((on.world - h.world).normalized())
					h.auto_attack = true
				h.unhurt = true
				await _frame()
				if i in [60, 90, 120]:
					await _pic("6_horde_%d" % i)
			M._mini.show_panel("pause")
			await _go(0.4)
			await _pic("7_paused_covered")
			M._mini.show_panel("")
			await _go(0.3)
			await _falls()
			await _asked()
			await _go(1.3)
			await _pic("8_the_question")
			R.press("yes")
			await _go(1.0)
			await _pic("9_risen")
		if part == "fall":
			await _fight(3.0)
			M.daily.clock += 448.0
			h.unhurt = true
			var b = _boss()
			h.world = M._free_near(b.world + b.face * 1.8)
			h._place()
			await _go(1.0)
			for k in 2:
				await _falls(true)
				if k == 0:
					await _asked()
					await _go(1.2)
					R.press("no" if M._arg("rise") == "" else "yes")
				if M.daily.done or k == 1:
					break
				await _go(3.0, func() -> bool: return M.daily.panel != null)
				if M.daily.panel != null:
					break
			await _go(4.0, func() -> bool: return M.daily.panel != null)
		else:
			# (staged: the clock put on as if he had walked there)
			M.daily.clock += 317.0
			print("boss ", await _beat_boss(), " home ", await _finish())
		await _go(1.2)
		await _pic({"first": "10_end_risen", "clean": "11_end_clean", "fall": "12_fell"}[part])
		M.daily.panel.do("town")
		return
	await _go(1.0)
	print("DAILYSHOT back in %s, hero %s level %d, title %s" % [M.place, h.cls, M.loot.level, M._title != null])
	M.loot.msgs = []
	await _at_stone()
	await _pic("13_stone_dark_after_%s" % part)
	_use_stone()
	await _go(0.6)
	await _pic("14_closed_after_%s" % part)
	M.get_tree().quit()


# --- THE CHAIN: --only=daily --step=N, tools/daily_check.sh ---

func _line(ok: bool, what: String) -> bool:
	n += 1
	if not ok:
		bad.append(n)
	print("DAILY %s.%02d %s: %s" % [M._arg("step"), n, "OK" if ok else "WRONG", what])
	return ok


func _end() -> void:
	print("DAILY STEP %s DONE: %d things, %d WRONG %s" % [M._arg("step"), n, bad.size(), bad])
	M.get_tree().quit()


func _bytes() -> String:
	return FileAccess.get_file_as_bytes(Save.PATH).hex_encode().md5_text() if FileAccess.file_exists(Save.PATH) else "none"


func _daily() -> void:
	stage += 1
	if kept.has("n"):
		n = kept["n"]
		bad = kept["bad"]
	await call("_chain_%s_%d" % [M._arg("step"), stage])


## (the game about to begin again: what has been counted goes with it)
func _on() -> void:
	kept["n"] = n
	kept["bad"] = bad


## A finger on the panel's button, as the phone gives it (touch.gd makes a press of it).
func _finger(what: String) -> void:
	var p = _panel()
	var at := Vector2.INF
	for q in p._hits:
		if q[1] == what:
			at = (q[0] as Rect2).get_center() * 2.0 + p.global_position
	for down in [true, false]:
		var ev := InputEventScreenTouch.new()
		ev.position = at
		ev.pressed = down
		Input.parse_input_event(ev)
	if what == "go":
		# (the game begins again with it: what follows is the next stage's)
		await M.tree_exited
	else:
		await _go(0.6)


# 1: from the stone; the clock; the app closed in the middle
func _chain_1_1() -> void:
	await _go(1.0)
	var ts = M._title.get_child(0)
	_line(ts._items().any(func(i): return i[0] == "daily"), "the start screen has TODAY'S FLOOR")
	M._resume()
	_plain()
	await _go(1.0)
	_line(_daystone() != null and not M.map.fits(_daystone().x, _daystone().y, 0.1), "the Record Stone stands in %s" % M.place)
	await _at_stone()
	_line(M.prompt()[1] == "daystone", "before it: \"%s\"" % M.prompt()[0])
	_use_stone()
	await _go(0.3)
	var p = _panel()
	_line(p != null and M.get_tree().paused and p.state == "open", "the day's panel, the game held")
	# (a word taken off its place and laid on an empty one)
	var from: Array = []
	var to: Array = []
	for i in 3:
		for s in ["front", "behind"]:
			for k in p.w[s][i].size():
				if p.w[s][i][k] != null and from.is_empty():
					from = [s, i, k]
				elif p.w[s][i][k] == null and to.is_empty() and s == "behind":
					to = [s, i, k]
	var word: String = p.w[from[0]][from[1]][from[2]]
	p.do("slot", from)
	p.do("slot", to)
	_line(p.w[to[0]][to[1]][to[2]] == word and p.w[from[0]][from[1]][from[2]] == null, "%s moved from %s to %s" % [word, from, to])
	p.do("slot", to)
	p.do("pouch")
	_line(int(p.w["words"].get(word, 0)) == 1, "and laid aside")
	p.do("word", word)
	p.do("slot", to)
	_line(p.w["words"].is_empty() and p.w[to[0]][to[1]][to[2]] == word, "and set again")
	kept["to"] = to
	kept["word"] = word
	p.do("go")
	kept["save"] = _bytes()
	_on()


func _chain_1_2() -> void:
	var D = M.daily
	var e: Dictionary = D.e
	_line(M.place == "floor%d" % int(e["floor"]) and h.cls == e["cls"] and M.loot.level == int(e["level"]) and h.talents == e["talents"], "the day's %s, level %d, on %s" % [h.cls, M.loot.level, M.place])
	_line(h.loadout.slots(kept["to"][1], kept["to"][0])[kept["to"][2]] == kept["word"], "his words as they were laid")
	_line(M.loot.words.is_empty() and M.loot.known.size() <= 5 and M.loot.stash.all(func(x): return x == null) and M.loot.gold == 0, "nothing of his own heroes' read in: no stash, no gold")
	await _go(2.0)
	_line(D.clock == 0.0 and not D.begun, "he stands: the clock has not begun")
	h.unhurt = true
	h.auto_dir = Vector2(0.7, 0.7)
	await _go(0.6)
	h.auto_dir = Vector2.ZERO
	await _go(1.0)
	_line(D.begun and D.clock > 1.4 and D.clock < 1.7, "his first step: it runs, %.2f s" % D.clock)
	var c: float = D.clock
	M._mini.show_panel("pause")
	await _go(2.0)
	_line(D.clock == c and D._cover.visible, "paused two seconds: it stands, the floor is covered")
	M._mini.show_panel("")
	await _go(0.2)
	c = D.clock
	M._inv.toggle()
	await _go(1.0)
	_line(D.clock - c < 0.05 and D._cover.visible, "the gear screen open: the same")
	M._inv.toggle()
	await _go(0.2)
	c = D.clock
	h.scene_pace = 0.0001
	await _go(1.0)
	h.scene_pace = 0.0
	_line(D.clock - c < 0.05, "a scene holds him a second: it stands")
	var orbs := func() -> Array: return M.loot._drops.filter(func(d): return d["kind"] != "orb")
	var killed := await _fight(FIGHT)
	for p in M.map.props:
		if p["kind"] == "chest":
			M.loot.from_chest(h.world, true)
			break
	_line(killed > 0 and orbs.call().is_empty() and M.loot.gold == 0 and M.loot.xp == 0.0 and M.loot.level == int(e["level"]), "%d slain and a chest opened: no gear, no gold, no word, no experience" % killed)
	h.unhurt = false
	await _close()
	_line(_bytes() == kept["save"], "THE APP CLOSED in the middle: the save the same to the byte")
	var r: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(Daily.FILE))["run"]
	# (the app is seen closing for a tenth of a second after it is written: three pictures at 30 a second, and the clock runs in them)
	_line(absf(float(r["clock"]) - D.clock) < 0.15 and r["keep"]["place"] == M.place, "kept in the day's own file: %s, the clock %.2f (it stands at %.3f now)" % [r["keep"]["place"], r["clock"], D.clock])
	_end()


# 2: opened again; a boss's entrance; the fall; closed on the question
func _chain_2_1() -> void:
	await _go(1.0)
	kept["r"] = Daily.held().duplicate(true)
	_line(Daily.state(Daily.shown()) == "half", "opened again: in the middle of day %d" % Daily.shown())
	M._title.get_child(0)._pressed("daily")
	await _go(0.3)
	kept["save"] = _bytes()
	_on()
	await _finger("go")


func _chain_2_2() -> void:
	var D = M.daily
	var k: Dictionary = kept["r"]["keep"]
	_line(true, "a finger on CARRY ON goes on with it")
	_line(h.world.distance_to(Vector2(float(k["x"]), float(k["y"]))) < 0.6 and absf(D.clock - float(kept["r"]["clock"])) < 0.05, "where he stood, the clock where it stood: %.2f" % D.clock)
	_line(int(M.get_meta("keep_lost", 0)) == 0, "every foe of it found again")
	h.unhurt = true
	var b = _boss()
	h.world = M._free_near(b.world + b.face * 1.8)
	h._place()
	var held := 0.0
	var ran := 0.0
	var t := 0.0
	while t < 16.0:
		var c: float = D.clock
		var was: bool = D.in_scene()
		await _frame()
		t += 1.0 / 30.0
		if was and D.in_scene():
			held += 1.0 / 30.0
			ran += D.clock - c
	_line(ran == 0.0, "its boss's entrance held him %.1f s: the clock ran %.2f s of them" % [held, ran])
	_line(await _falls(true) and await _asked(), "he falls %s: the question" % D.fell_at())
	_line(R.can_offer() and D.clock < 1800.0, "he may rise")
	var c2: float = D.clock
	await _go(2.0)
	_line(D.clock == c2, "the clock stands while he is asked")
	await _close()
	_line(_bytes() == kept["save"] and Daily.held().get("fallen") is Dictionary, "THE APP CLOSED on the question: kept with the try, the save the same")
	_end()


# 3: half an hour after the day has turned: the question; he rises; the end; his own town
func _chain_3_1() -> void:
	await _go(1.0)
	kept["day"] = Daily.today()
	_line(Daily.shown() == Daily.today() - 1 and Daily.state(Daily.shown()) == "half", "the day has turned: yesterday's try still his")
	kept["save"] = _bytes()
	M._title.get_child(0)._pressed("daily")
	await _go(0.3)
	_panel().do("go")
	_on()


func _chain_3_2() -> void:
	var D = M.daily
	_line(await _asked() and not h.alive, "the question again, where he fell")
	await _go(1.2)
	R.press("yes")
	await _go(1.0)
	_line(h.alive and D.risen() and D.time() >= 1800.0, "he rises: %s" % Daily.told(D.time()))
	_line(await _beat_boss(), "its boss down")
	_line(await _finish(), "the waypoint: %s" % Daily.told(D.time()))
	var r := Daily.result(D.n)
	_line(r.get("home") == true and r.get("clean") == false and absf(float(r["ms"]) / 1000.0 - D.time()) < 0.01, "his time kept, not clean: %s" % [r])
	var s = JSON.parse_string(FileAccess.get_file_as_string(Daily.SEND))
	_line(s is Dictionary and s.keys() == ["clean", "data", "day", "ms", "who"], "what a board would be sent: %s" % [s])
	_line(_bytes() == kept["save"], "the save before and after a day's run: the same to the byte")
	await _go(1.2)
	D.panel.do("town")
	_on()


func _chain_3_3() -> void:
	await _go(0.5)
	var f: Dictionary = Save.read()
	_line(M._title == null and M.is_home(M.place) and M.daily == null and h.cls == str(f["run"]["cls"]) and M.loot.level == int(f["run"]["level"]), "TOWN: his own %s, level %d, in %s" % [h.cls, M.loot.level, M.place])
	_line(Daily.state(Daily.shown()) == "open" and Daily.shown() == kept["day"], "today's floor open on the stone")
	_line(Daily.seals(10)[8] == 1, "yesterday's seal on it")
	_line(preload("res://scripts/class_words.gd").forced == null, "the shop's heroes counted again")
	_end()


# 4: the same try, an hour and a minute after the day has turned (from a copy of step 2's files)
func _chain_4_1() -> void:
	await _go(0.5)
	_line(Daily.held().is_empty() and Daily.state(Daily.shown()) == "open" and Daily.shown() == Daily.today(), "the hour after gone by: the old try over, today's open")
	_line(Daily.result(Daily.today() - 1).get("late") == true and Daily.seals(10)[8] == 0, "no time and no seal for it")
	_end()


# 5: LET GO; closed till tomorrow
func _chain_5_1() -> void:
	await _go(0.5)
	kept["save"] = _bytes()
	DailyRun.go(M, Daily.shown())
	_on()


func _chain_5_2() -> void:
	await _go(1.0)
	_line(await _falls() and await _asked(), "he falls")
	await _go(1.2)
	R.press("no")
	_line(await _go(5.0, func() -> bool: return M.daily.panel != null), "LET GO: \"%s\"" % M.daily.panel.end_line(Daily.result(M.daily.n)))
	_line(_bytes() == kept["save"], "the save the same to the byte")
	await _go(1.0)
	M.daily.panel.do("town")
	_on()


func _chain_5_3() -> void:
	await _go(0.5)
	_use_stone()
	await _go(0.3)
	_line(M.Daily.state(M.Daily.shown()) == "done" and not _panel()._hits.any(func(q): return q[1] in ["go", "play"]), "closed till tomorrow: no way down")
	await _finger("close")
	_line(_panel() == null and not M.get_tree().paused, "a finger on CLOSE: the town goes on")
	_end()


# off: nothing of it anywhere
func _chain_off_1() -> void:
	await _go(0.5)
	_line(not M._title.get_child(0)._items().any(func(i): return i[0] == "daily"), "off: no button")
	M._resume()
	await _go(0.5)
	_line(_daystone() == null, "off: no stone")
	_line(not FileAccess.file_exists(Daily.FILE), "off: no file")
	_end()


# clock: the same steps at 20 and at 60 pictures a second: twelve tiles walked back and forth
func _chain_clock_1() -> void:
	DailyRun.go(M, Daily.shown())


func _chain_clock_2() -> void:
	h.unhurt = true
	for m in M._monsters.list.duplicate():
		m.queue_free()
	M._monsters.list.clear()
	await _go(0.5)
	var a: Vector2 = h.world
	var way := Vector2.ZERO
	for i in 16:
		var w := Vector2.RIGHT.rotated(TAU * i / 16.0)
		var ok := true
		for q in 14:
			ok = ok and M.map.fits(a.x + w.x * q * 0.25, a.y + w.y * q * 0.25, h.RADIUS)
		if ok:
			way = w
			break
	for k in 4:
		var to: Vector2 = a + (way * 3.0 if k % 2 == 0 else Vector2.ZERO)
		while (to - h.world).dot(way if k % 2 == 0 else -way) > 0.0:
			var g: Vector2 = way if k % 2 == 0 else -way
			h.auto_dir = Vector2((g.x - g.y) * 32.0, (g.x + g.y) * 16.0).normalized()
			await M.get_tree().process_frame
	print("DAILY CLOCK %.3f s for twelve tiles, %d pictures a second" % [M.daily.clock, roundi(1.0 / M.get_process_delta_time())])
	M.get_tree().quit()


# --- THE FILM: --only=dailyfilm, with --write-movie; its cuts joined by tools/one_run_film.py ------------------------------------
# Staged: nothing harms him, he is set down beside a pack, beside the boss; the clock is put on between the cuts as if the floor
# between them had been walked.

## (walked there by hand: the shortest way)
func _walk_to(at: Vector2, near := 0.25, most := 6.0) -> void:
	_path = []
	var t := 0.0
	while t < most and h.world.distance_to(at) > near:
		_to(at)
		await _frame()
		t += 1.0 / 30.0
	h.auto_dir = Vector2.ZERO


func _brawl(secs: float) -> void:
	var t := 0.0
	var on = null
	while t < secs:
		if on == null or not is_instance_valid(on) or on.dead or fmod(t, 0.7) < 0.034:
			on = _near(30.0)
			_path = []
		if on != null:
			if on.state == "sleep":
				on.wake_up()
			var far: float = on.world.distance_to(h.world)
			if far < (1.7 if h.cls in ["warrior", "brawler"] else 4.5) + on.r:
				h.auto_dir = Vector2.ZERO
				h._turn((on.world - h.world).normalized())
				h.auto_attack = true
				h.auto_whirl = true
			else:
				_to(on.world)
		h.unhurt = true
		_tidy()
		await _frame()
		t += 1.0 / 30.0
	h.auto_dir = Vector2.ZERO


func _dailyfilm() -> void:
	M._touch.set_process(false)
	M._touch.set_physics_process(false)
	stage += 1
	if stage == 1:
		await _go(1.0)
		M._resume()
		_plain()
		M.loot.msgs = []
		h.world = M._free_near(_daystone() + Vector2(2.2, 4.2))
		h._place()
		await _go(1.5)
		M.loot.msgs = []
		_cut_on("stone")
		await _go(0.8)
		await _walk_to(_daystone() + Vector2(0.15, 1.4))
		h.face = Vector2(-0.3, -1).normalized()
		await _go(1.2)
		_use_stone()
		await _go(2.4)
		var p = _panel()
		var from: Array = []
		var to: Array = []
		for i in 3:
			for s in ["front", "behind"]:
				if p.w[s][i][0] != null and s == "front" and from.is_empty():
					from = [s, i, 0]
				if p.w[s][i][0] == null and s == "behind" and to.is_empty():
					to = [s, i, 0]
		p.do("slot", from)
		await _go(1.4)
		p.do("slot", to)
		await _go(1.4)
		p.do("slot", to)
		await _go(0.5)
		p.do("slot", from)
		await _go(1.2)
		_cut_off()
		p.do("go")
		return
	if stage == 2:
		h.unhurt = true
		await _go(0.4)
		_cut_on("first_step")
		await _go(1.4)
		var a: Vector2 = h.world
		await _walk_to(M._free_near(a + h.face * 6.0), 0.3, 2.4)
		_cut_off()
		M._hud.floor_card = {}
		M.daily.clock = 47.0
		_at_pack()
		await _go(0.3)
		_cut_on("horde")
		await _brawl(8.0)
		_cut_off()
		M.daily.clock = 171.0
		_at_pack()
		await _go(0.3)
		_cut_on("horde2")
		await _brawl(5.0)
		_cut_off()
		M.daily.clock = 262.0
		var b = _boss()
		h.world = M._free_near(b.world + b.face * 1.8)
		h._place()
		await _go(1.0)
		var t := 0.0
		while t < 20.0 and (b.waits or b.state == "sleep"):
			await _frame()
			t += 1.0 / 30.0
		b.life = b.max_life * 0.04
		M._hud.card = {}
		h.world = M._free_near(b.world + Vector2(2.4, 2.4))
		_cut_on("boss")
		t = 0.0
		while t < 9.0 and is_instance_valid(b) and not b.dead:
			h.unhurt = true
			if t > 3.0:
				b.life = minf(b.life, b.max_life * 0.005)
			h._turn((b.world - h.world).normalized())
			if h.world.distance_to(b.world) > (1.6 if h.cls in ["warrior", "brawler"] else 4.5) + b.r:
				_to(b.world)
			else:
				h.auto_dir = Vector2.ZERO
				h.auto_attack = true
				h.auto_whirl = true
			await _frame()
			t += 1.0 / 30.0
		h.auto_dir = Vector2.ZERO
		await _go(1.6)
		_cut_off()
		await _go(12.0, func() -> bool: return M.home_way != null and M.home_way.open())
		_cut_on("home")
		await _finish()
		await _go(4.0)
		_cut_off()
		M.daily.panel.do("town")
		return
	_plain()
	M.loot.msgs = []
	h.world = M._free_near(_daystone() + Vector2(0.15, 1.4))
	h.face = Vector2(-0.3, -1).normalized()
	h._place()
	await _go(0.5)
	M.loot.msgs = []
	_cut_on("dark")
	await _go(3.2)
	_cut_off()
	M.get_tree().quit()
