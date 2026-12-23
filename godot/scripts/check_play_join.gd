## THE NEW WAY TO PLAY, ONE BUILD, ITS CHECK (tools/play_join_check.py; `--only=playjoin --run=1 --step=<name>`, all switches on): what only shows
## with the run and the heroes together. Real saves, real starts; each step's lines OK or WRONG; last, PLAYJOIN <step> DONE.
##   days    the daily list with the heroes' switches as they are: each day's hero, his talents still allowed, each word a word, his moves named
##   life    one hero (`--hero=`): floor 4, what he has set down there; a fall, the rise; its boss; home; floor 5, a rift opened, fought in, shut;
##           its boss, home; floor 6, a fall, LET GO; what is lost and what is not; the cards; the same hero begun again
##   left    a floor left halfway (its switches as given), the app closed; `fell`: closed on the question
##   back    the same save opened, the switches turned: his floor, his points, the question; or, the Demon's switch off, nobody else harmed
extends "res://scripts/check_one_run.gd"

const Talents := preload("res://scripts/talents.gd")
const RiftPlay := preload("res://scripts/rift_play.gd")
const Words2 := preload("res://scripts/words.gd")
static var stage := 0
static var was := {}
var who := ""


func _line(ok: bool, what: String) -> bool:
	n += 1
	if not ok:
		bad.append(n)
	print("PLAYJOIN %s %s %02d %s: %s" % [M._arg("step"), who, n, "OK" if ok else "WRONG", what])
	return ok


func go(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	R = M._revive
	who = M._arg("hero")
	if M._touch != null:
		M._touch.on = false
	if stage == 1:
		await _life_after()
	else:
		await call("_" + M._arg("step"))
	if is_instance_valid(M) and M.is_inside_tree():
		print("PLAYJOIN %s %s DONE: %d things, %d WRONG %s" % [M._arg("step"), who, n, bad.size(), bad])
		M.get_tree().quit()


func _days() -> void:
	var D = M.Daily
	var wrong: Array = []
	var heroes := {}
	for i in range(1, D.list().size() + 1):
		var e: Dictionary = D.entry(i)
		var c := str(e["cls"])
		heroes[c] = int(heroes.get(c, 0)) + 1
		var got: Array = Talents.clean(c, int(e["level"]), e["talents"])
		# (the same ones: the order he took them in may differ where one hangs on another)
		if got.size() != e["talents"].size() or not got.all(func(x): return e["talents"].has(x)):
			wrong.append("day %d, %s: %s of %s" % [i, c, got, e["talents"]])
		if not Words2.data()["classes"].has(c) or D.hero_name(e) == "":
			wrong.append("day %d: no hero %s" % [i, c])
		for s in ["front", "behind"]:
			for g in e[s]:
				for w in g:
					if w != null and Words2.word(w).is_empty():
						wrong.append("day %d: no word %s" % [i, w])
		var next: Dictionary = D.entry(i + 1)
		if next["cls"] == c or next["floor"] == e["floor"]:
			wrong.append("day %d and the next: the same hero or floor" % i)
	_line(wrong.is_empty(), "%d days, %s, each hero's talents still his %s" % [D.list().size(), heroes, wrong])


## What of his stands or burns on the floor now.
func _things() -> Dictionary:
	var k = h.kit
	var out := {}
	if k == null:
		return out
	if k.get("contraptions") != null:
		out["turrets"] = (k.contraptions as Array).filter(func(c): return float(c["broke"]) < 0.0).size()
		out["golems"] = (k.golems as Array).filter(func(g): return g["act"] != "down").size()
	if k.get("grounds") != null:
		out["fires"] = k.grounds.size()
	if h.cls == "demon":
		out["blaze"] = snappedf(k.blaze, 0.01)
	return out


func _none(t: Dictionary) -> bool:
	# (THE TINKERER without her turrets: her Golem walks with her wherever she goes, into town too, as it always has)
	if not preload("res://scripts/heroes/tinkerer_turrets.gd").TINK_TURRETS:
		t.erase("golems")
	return t.values().all(func(v): return float(v) < 0.02)


## His three moves, till each has been used or it is plain that one will not be.
func _moves() -> Array:
	var u: Array = h.uses.duplicate()
	h.unhurt = true
	var t := 0.0
	while t < 12.0 and range(3).any(func(i): return h.uses[i] == u[i] and h.move_open(i)):
		var m = _near(60.0)
		if m != null and m.world.distance_to(h.world) > 3.0:
			h.world = M._free_near(m.world + Vector2(1.6, 0.4))
		if m != null:
			h._turn((m.world - h.world).normalized())
			m.life = m.max_life
		h.auto_attack = fmod(t, 2.0) < 0.7
		h.auto_whirl = fmod(t, 2.0) >= 0.7 and fmod(t, 2.0) < 1.4
		if fmod(t, 2.0) >= 1.6 and h.uses[2] == u[2]:
			h.auto_lunge = h.world + h.face * 3.0
		_tidy()
		await _frame()
		t += 1.0 / 30.0
	h.auto_attack = false
	h.auto_whirl = false
	return range(3).map(func(i): return h.uses[i] - u[i])


func _all_used(a: Array) -> bool:
	return range(3).all(func(i): return a[i] > 0 or not h.move_open(i))


func _life() -> void:
	var c := who
	_line(str(M._restored.get("cls")) == c, "his save opens: %s, \"%s\"" % [h.cls, M.OneRun.line_of(M, M._restored)])
	var own := FileAccess.get_file_as_string("user://owned.cfg")
	M._resume()
	await _go(0.6)
	if M._mini.open == "onelife":
		await _go(1.2)
		M._mini._press("onelife")
		await _go(0.4)
	_line(h.kit == null or _none(_things()), "in town nothing of his stands: %s" % _things())
	_line(await _down(4), "floor 4")
	var used := await _moves()
	_line(_all_used(used), "his moves used %s; there now: %s" % [used, _things()])
	_line(await _falls() and await _asked(), "he falls: \"%s\", the question; there now: %s" % [OneLife.killed_line(h), _things()])
	await _go(1.2)
	R.press("yes")
	await _go(6.0, func() -> bool: return h.alive)
	h.unhurt = true
	await _go(1.0)
	_line(h.alive and h.life > 0.0 and M.risen_on == "floor4" and _none(_things()) or c == "demon" and h.alive, "he rises, %d%% of his life; there now: %s" % [roundi(100.0 * h.life / h.max_life), _things()])
	if DisplayServer.get_name() != "headless":
		await M._snap("%s/%s_risen.png" % [dir, c])
	used = await _moves()
	_line(_all_used(used), "risen, his moves again %s; there now: %s" % [used, _things()])
	_line(await _beat_boss(), "its boss; there now: %s" % _things())
	_line(await _walk_home() and _none(_things()) and h.visible and h.scene_pace == 0.0, "home by the waypoint: %s; nothing of his came along %s" % [M.place, _things()])
	RiftPlay.sure = true
	_line(await _down(5), "floor 5")
	RiftPlay.sure = false
	await _rift()
	_line(await _beat_boss() and await _walk_home() and _none(_things()), "its boss, home: %s %s" % [M.place, _things()])
	_line(await _down(6), "floor 6")
	await _moves()
	h.unhurt = false
	_line(await _falls() and await _asked(), "he falls: \"%s\", the question" % OneLife.killed_line(h))
	await _go(1.2)
	R.press("no")
	_line(await _lost(), "LET GO: %s" % ", ".join(M.death_info()["rows"]))
	var f: Dictionary = Save.read()
	_line(f.get("run") == null and (f.get("heroes", {}) as Dictionary).size() == 1, "he is out of the save; the other hero is still in it: %s" % [f.get("heroes", {}).keys()])
	_line(FileAccess.get_file_as_string("user://owned.cfg") == own, "what is bought: the same file, %d letters" % own.length())
	was = {"n": n, "bad": bad, "own": own}
	stage = 1
	print("PLAYJOIN life %s, the first part DONE: %d things, %d WRONG %s" % [c, n, bad.size(), bad])
	M._mini._press("death")
	await M.tree_exited


func _rift() -> void:
	var r = M.rift
	if not preload("res://scripts/rift.gd").RIFT:
		_line(r == null, "its switch off: no rift")
		return
	if r == null:
		_line(false, "no rift was laid on floor 5")
		return
	h.unhurt = true
	h.world = M._free_near(r.at + Vector2(0.8, 0.0))
	await _go(4.0, func() -> bool: return r.phase == "open")
	_line(r.phase == "open", "the rift opened")
	# (what he sets down, set down out at the rim, where the ice will be gone)
	var t := 0.0
	while t < 5.0:
		var way: Vector2 = Vector2.from_angle(t * 1.3)
		h.world = r._in(r.at + way * maxf(0.5, r.R() - 1.3), 0.3)
		h._turn(way)
		h.auto_attack = fmod(t, 1.4) < 0.6
		h.auto_whirl = fmod(t, 1.4) >= 0.9
		await _frame()
		t += 1.0 / 30.0
	h.auto_attack = false
	h.auto_whirl = false
	var stood := _things()
	r._snap()
	await _go(4.0, func() -> bool: return r.phase in ["done", "chest"])
	await _go(0.3)
	var off: Array = []
	if h.kit != null and h.kit.get("contraptions") != null:
		for q in (h.kit.contraptions as Array) + (h.kit.golems as Array):
			if not M.map.walkable(floori(q["x"]), floori(q["y"])):
				off.append([q["x"], q["y"]])
	_line(r.phase in ["done", "chest"] and off.is_empty() and M.map.walkable(floori(h.world.x), floori(h.world.y)), "shut: he and what is his stand on the floor (there as it shut: %s) %s" % [stood, off])
	h.unhurt = true
	var used := await _moves()
	_line(_all_used(used), "after it his moves %s" % [used])


func _life_after() -> void:
	n = was["n"]
	bad = was["bad"]
	stage = 2
	await _go(0.5)
	var ts = M._title.get_child(0) if M._title != null else null
	var cc = ts.cards if ts != null else null
	if not _line(cc != null, "\"Next hero\": the hero cards"):
		return
	_line(cc.K["order"].has(who) and not cc._locked(who) and not cc.saves.has(who), "he is on them, his to pick, no longer saved; the cards: %s" % [cc.K["order"]])
	if DisplayServer.get_name() != "headless":
		await _go(1.0)
		await M._snap("%s/%s_cards.png" % [dir, who])
	M._title_picked(who, "normal", "town")
	await _go(1.0)
	_line(h.cls == who and M.loot.level == 1 and M.is_home(M.place), "begun again: %s, level %d, in %s" % [h.cls, M.loot.level, M.place])
	_line(await _down(1), "floor 1")
	await _fight(5.0)
	M.save_now()
	_line(str(_run_kept().get("cls")) == who, "and saved")


func _left() -> void:
	M._resume()
	await _go(0.6)
	if M._mini.open == "onelife":
		await _go(1.2)
		M._mini._press("onelife")
		await _go(0.4)
	_line(await _down(4), "floor 4")
	await _fight(5.0)
	if M._arg("fell") == "1":
		_line(await _falls() and await _asked(), "he falls, the question")
	else:
		h.unhurt = false
	await _close()
	var r := _run_kept()
	_line(r.get("keep", {}).get("place") == "floor4" and r.has("fallen") == (M._arg("fell") == "1"), "THE APP CLOSED: the floor kept, %d dead; his talents %s" % [_dead_in(r.get("keep", {})), r.get("talents")])


## (--step=look: pictures: the cards, one chosen after another, and the day's panel, `--now=` the day)
func _look() -> void:
	var ts = M._title.get_child(0)
	await _go(0.5)
	ts.open_cards()
	await _go(1.5)
	for c in M._arg("cards").split(",", false):
		ts.cards.chosen = c
		await _go(1.5)
		await M._snap("%s/card_%s.png" % [dir, c])
	M._resume()
	await _go(1.0)
	var P2 := preload("res://scripts/daily/daily_panel.gd")
	P2.open(M, M.Daily.today())
	await _go(1.0)
	await M._snap("%s/day_%d.png" % [dir, M.Daily.today()])


## (--step=taken: watched frame by frame: floor 4 won, what is his set down round the waypoint, and it takes him: way_<n>.jpg)
func _taken() -> void:
	M._resume()
	await _go(0.6)
	_line(await _down(4) and await _beat_boss(), "floor 4, its boss")
	await _go(14.0, func() -> bool: _tidy(); return M.home_way != null and M.home_way.open())
	var w = M.home_way
	h.unhurt = true
	h.world = M._free_near(w.at + Vector2(2.4, 0.6))
	h._place()
	for i in 4:
		h._turn((w.at - h.world).normalized().rotated(0.7 * (i - 1.5)))
		h.auto_attack = true
		await _go(0.9)
	h.auto_whirl = true
	await _go(0.4)
	if h.cls == "demon":
		h.kit.blaze = 0.8
		h.kit.grounds.append({"x": w.at.x + 1.2, "y": w.at.y + 0.4, "r": 2.0, "t": 0.0, "dur": 9.0, "dps": 1.0})
	print("PLAYJOIN taken there: %s" % _things())
	var k := [0, 0]
	var keep := func() -> void:
		k[0] += 1
		if k[0] % 2 == 0 and is_instance_valid(M):
			M.get_viewport().get_texture().get_image().save_jpg("%s/way_%s_%04d.jpg" % [dir, h.cls, k[0]], 0.9)
	RenderingServer.frame_post_draw.connect(keep)
	_line(await _walk_home(), "home: %s" % M.place)
	RenderingServer.frame_post_draw.disconnect(keep)


func _back() -> void:
	var had: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(M._arg("old")))
	var run: Dictionary = had["run"]
	if who == "demon" and not M.DemonHero.on():
		var f: Dictionary = Save.read()
		_line(M._restored.is_empty() and JSON.stringify(Save.others.get("demon")) == JSON.stringify(run), "his switch off: he is not opened, he lies in the save as he was, his floor with him")
		M._title_picked("ranger", "normal", "town")
		await _go(1.5)
		if is_instance_valid(M) and M.is_inside_tree():
			M.save_now()
			f = Save.read()
			_line(str(f["run"]["cls"]) == "ranger" and JSON.stringify(f["heroes"].get("demon")) == JSON.stringify(run) and f["heroes"].size() == 1 + (had.get("heroes", {}) as Dictionary).size(), "another hero begun and saved: nobody else touched: %s" % [f["heroes"].keys()])
		return
	# (written at once where his tree had changed: what he fell of must still be in it)
	var at_once: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(Save.PATH))["run"]
	_line(at_once.has("fallen") == run.has("fallen") and at_once.has("keep"), "opened with the switches turned: the save on the disk still has his floor%s" % (" and the question" if run.has("fallen") else ""))
	_line(_dead_in(Keep.of(M)) == _dead_in(run["keep"]) or run.has("fallen"), "the %d dead still dead" % _dead_in(run["keep"]))
	var gone: Array = (run["talents"] as Array).filter(func(x): return not h.talents.has(x))
	var told: Array = M.loot.msgs.map(func(q): return q["text"]).filter(func(x): return str(x).contains("talent"))
	_line(gone.is_empty() == told.is_empty() and (told.is_empty() or str(told).contains("%d talent point" % gone.size())), "his talents %s, gone %s; told %s" % [h.talents, gone, told])
	M._resume()
	await _go(0.3)
	if run.has("fallen"):
		_line(await _asked() and not h.alive, "the question again")
		return
	_line(M.place == "floor4" and h.alive, "on floor 4 where he stood")
	var used := await _moves()
	_line(_all_used(used), "his moves %s; there now: %s" % [used, _things()])
	_line(await _beat_boss() and await _walk_home(), "its boss, home: %s" % M.place)
