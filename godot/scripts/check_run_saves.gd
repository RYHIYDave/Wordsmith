## THE RUN'S RULES AND THE SAVES (one_run.gd): each kind of save opened with RUN on, then what RUN left of it opened with RUN off.
## tools/run_saves_check.py makes them and starts the app for each: `--only=runsaves --row=<name> --half=on|off --old=<the file>`.
## Rows of a hero on a floor leave him in the middle of one, the app put away. A line a thing, RUNSAVES; last, DONE.
extends "res://scripts/check_one_run.gd"

var row := ""


func _line(ok: bool, what: String) -> bool:
	n += 1
	if not ok:
		bad.append(n)
	print("RUNSAVES %s %s: %s" % [row, "OK" if ok else "WRONG", what])
	return ok


## Nothing of him lost or changed but what is named.
func _same(now: Dictionary, had: Dictionary, but: Array) -> void:
	var other: Array = []
	for q in had:
		# (`caved`: his stairs count as fallen once floor 2 is reached: save.gd restore_run)
		if q in but or q in ["visit", "keep"] or (q == "caved" and int(had["way"]) >= 2):
			continue
		if JSON.stringify(JSON.parse_string(JSON.stringify(now.get(q)))) != JSON.stringify(had[q]):
			other.append("%s: %s, was %s" % [q, str(now.get(q)).left(60), str(had[q]).left(60)])
	_line(other.is_empty(), "nothing of him lost or changed%s" % ("" if other.is_empty() else ": " + str(other)))


func go(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	R = M._revive
	row = "%s/%s" % [M._arg("row"), M._arg("half")]
	if M._touch != null:
		M._touch.on = false
	var file: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(M._arg("old")))
	if M._arg("half") == "on":
		await _on(M._arg("row"), file)
	else:
		await _off(M._arg("row"), file)
	print("RUNSAVES %s DONE: %d things, %d WRONG" % [row, n, bad.size()])
	M.get_tree().quit()


func _told() -> void:
	_line(await _go(2.0, func() -> bool: return M._mini.open == "onelife"), "told in %s" % M.place)
	await _go(1.2)
	M._mini._press("onelife")
	await _go(0.5)


func _on(what: String, file: Dictionary) -> void:
	var had = file.get("run")
	var ts = M._title.get_child(0) if M._title != null else null
	_line(str(M.loot.stash.filter(func(x): return x != null).size()) == str(file["meta"]["stash"].filter(func(x): return x != null).size()), "the stash whole")
	if not (had is Dictionary):
		_line(ts != null and ts.resume == "", "no hero to carry on; the others: %s" % str(ts.saves))
		_line(not str(ts.saves).contains("Hardcore") and ts.saves.size() == file.get("heroes", {}).size(), "every other hero kept, no word of how he is played")
		M._title_picked("warrior", "normal", "town")
		await _go(1.0)
		_line(M.is_home(M.place) and M.way_down() == 1 and M.one_told and M._mini.open == "", "a new hero in %s, floor 1 before him, told nothing" % M.place)
		M.save_now()
		return
	_line(ts != null and not str(ts.resume).contains("Hardcore"), "CONTINUE: \"%s\"" % str(ts.resume))
	var below: bool = had.get("caved", false) and int(had["way"]) < 2
	if file.has("heroes"):
		_line(ts.saves.size() == file["heroes"].size() + 1 and not str(ts.saves).contains("Hardcore"), "the cards: %s" % str(ts.saves))
	M._resume()
	await _go(0.6)
	print("RUNSAVES %s welcomed: \"%s\"" % [row, M.welcome_line()])
	if below:
		_line(M.place == "floor1" and M._mini.open == "" and not M.one_told, "opens on floor 1, told nothing yet")
		var hard: bool = had["mode"] == "hardcore"
		_line(M.will_wake() != hard and M.one_life_now() == hard, "a fall there %s" % ("asks, like anyone's" if hard else "wakes him, as the floor was begun"))
		if not _line(await _falls(), "he falls"):
			var m = _near(200.0)
			print("  he at %s, life %s, alive %s, shut %s, unhurt %s; %s" % [h.world, h.life, h.alive, M.get_tree().paused, h.unhurt, "%s at %s, %s" % [m.kind, m.world, m.state] if m != null else "no foe"])
		if hard:
			_line(await _asked(), "the question")
			R._asked_for = 9.0
			R.press("yes")
			await _go(0.5)
		else:
			_line(await _go(4.0, func() -> bool: return M._mini.open == "death") and M.death_info()["title"] == "YOU FELL", "YOU FELL, no question; \"%s\"" % M.death_info()["line"])
			_line(_run_kept().get("cls") == had["cls"] and not _run_kept().get("oneLife", false), "kept as he will wake")
			M._mini._press("")
			M._mini.show_panel("")
			M.get_tree().paused = false
			h.revive(4.0)
			M._fell_for = -1.0
		h.unhurt = true
		_line(await _beat_boss() and await _walk_home(), "its boss down, home: %s" % M.place)
		await _told()
		_line(M.way_down() == 2, "the way down leads to floor 2")
		M.save_now()
		return
	if what == "bottom_again":
		_line(M.place == "final" and M.in_endless and M.final_open and M.risen_on == "final", "opens in the landing at the bottom of the shaft, risen there already")
		_line(M._mini.open == "" and M._mini.held_in() and not R.can_offer(), "no way out, no second rise")
		# (with his new entrance he comes after a while)
		var up := func(): return M._monsters.list.any(func(m): return is_instance_valid(m) and m.kind == "wsboss" and not m.dead and m.state != "sleep")
		var secs := 0.0
		while secs < 40.0 and not up.call():
			await _go(1.0)
			secs += 1.0
		_line(up.call(), "the boss awake before him, after %.0f s" % secs)
		await _close()
		return
	_line(M.is_home(M.place), "opens in %s" % M.place)
	await _told()
	# (QUESTS_ONE_FLOOR: a quest whose floor is behind him is closed as he is brought back: quests_one_floor.gd from_old)
	_same(Save.run_of(M), had, ["feather", "roll", "jar", "bird", "captainJar", "pieces", "rollPages"] if M.QuestsOneFloor.on() else [])
	_line(Save.run_of(M).get("mode") == had["mode"] and Save.run_of(M).get("oneLife") == true, "his old way kept in the save (%s), and that he was told" % had["mode"])
	var e := int(had.get("endless", 0))
	if e > 0:
		var D := maxi(1, int(had.get("delve", 1)))
		_line(M.OneRun.step(M) == 3 * (D - 1) + 1 and absf(M.endless_tough() / pow(4.0 / 3.0, D - 1) - 1.0) < 0.02 and M.endless_power() == 21 + 3 * (D - 1),
			"level %d at depth %d is floor %d, as hard as it was: x%.2f, finds of %d" % [e, D, 20 + e, M.endless_tough(), M.endless_power()])
		_line(not M.delve_on() and M.town.data["stations"].filter(func(s): return str(s["kind"]) == "record").is_empty(), "nothing to delve with; the stone says %s" % M.town.rim_node.record_line())
	print("RUNSAVES %s the way down: %s; the names: %s" % [row, str(M.OneRun.way_name(M)), str(M.town.names_now().filter(func(l): return str(l["text"]).contains(M.OneRun.way_name(M).to_upper())).map(func(l): return l["text"]))])
	if had.get("finalOpen", false):
		M.enter_final()
		await _go(3.0, func() -> bool: return M.place == "final" and not M._going)
		await _go(1.0)
		_line(M.place == "final" and R.can_offer(), "at the bottom of the shaft he may rise")
		M.risen_on = "final"
		_line(not R.can_offer(), "once")
		M.go_to(M.home_place(), "start")
		await _go(3.0, func() -> bool: return M.is_home(M.place) and not M._going)
		_line(M.risen_on == "final", "and not again by going up and down")
	if what == "at_bottom":
		M.enter_final()
		await _go(3.0, func() -> bool: return M.place == "final" and not M._going)
		await _go(1.0)
		await _close()
		_line(_run_kept().get("atBottom", false) == true, "closed at the bottom of the shaft: written")
		return
	var to: int = int(M.endless_floor) if e > 0 else M.way_down()
	h.world = M._way.at
	h._place()
	await _go(0.4)
	print("RUNSAVES %s prompt: %s" % [row, M._way.prompt()[0]])
	M._way.warp()
	_line(await _go(6.0, func() -> bool: return M.place == "floor%d" % to and not M._going), "down to floor %d" % to)
	print("RUNSAVES %s its card: %s" % [row, str(M._hud.floor_card)])
	await _go(1.5)
	_line(M._mini.open == "" and M._way == null and M._mini.held_in(), "not told again; no way home, no giving up")
	if what == "bird_lost":
		_line(to == 20, "a piece of the songbird behind him for good: the tower is not shut to him")
		_line(str(M.guide.quest_log()).find("SONGBIRD") < 0, "and no line of it")
	if what in ["town_normal", "endless"]:
		_line(await _falls() and await _asked(), "he falls: the question")
		if what == "endless":
			R._asked_for = 9.0
			R.press("yes")
			await _go(0.5)
			_line(h.alive and absf(h.life / h.max_life - 0.5) < 0.2 and M.risen_on == M.place, "risen, half his life, on floor %d" % (20 + e))
			_line(not R.can_offer(), "once there")
	h.unhurt = true
	await _go(1.0)
	await _close()
	if what == "endless":
		_line(await _beat_boss() and await _walk_home(), "its boss down, home: %s" % M.place)
		_line(int(M.endless) == e + 1 and M.OneRun.step(M) == 2 and absf(M.endless_tough() - 1.1) < 0.001, "the next, floor %d, a step harder (x%.2f, finds of %d)" % [20 + int(M.endless), M.endless_tough(), M.endless_power()])
		M.save_now()


func _off(what: String, file: Dictionary) -> void:
	var had = file.get("run")
	var ts = M._title.get_child(0)
	if not (had is Dictionary):
		_line(ts.resume == "", "no hero to carry on")
		return
	print("RUNSAVES %s CONTINUE: \"%s\"" % [row, str(ts.resume)])
	_line(R == null and not M.OneRun.on(), "the switch off")
	M._resume()
	await _go(1.0)
	_line(M.place == M.open_at()[0] and M._mini.open == "", "opens in %s, told nothing" % M.place)
	_same(Save.run_of(M), had, ["steps", "risenOn", "fallen", "atBottom", "citySeals", "oneFloorQuests", "wardHunt"])
	_line(not Save.run_of(M).has("steps") and M.delve == maxi(1, int(had.get("delve", 1))) and M.delve_on(), "nothing of the rule written; depth %d" % M.delve)
	if M.is_home(M.place) and M._way != null and M._way.awake:
		h.world = M._way.at
		h._place()
		await _go(0.4)
		print("RUNSAVES %s prompt: %s" % [row, M._way.prompt()[0]])
		M._way.warp()
		await _go(6.0, func() -> bool: return not M.is_home(M.place) and not M._going)
		await _go(1.0)
		_line(not M.is_home(M.place) and (M.in_endless or M._way != null), "down to %s, the waypoint at its start" % M.place)
		_line(M.will_wake() == (had["mode"] == "normal" and not M.in_endless), "a fall there: %s" % ("he wakes" if M.will_wake() else "his end"))
