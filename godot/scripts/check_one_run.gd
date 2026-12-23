## ONE RUN, ONE LIFE, ITS CHECK (one_run.gd): one long chain, played through six runs of the app, the save alone carried from one to the
## next: `tools/one_run_check.sh <dir>` (`--only=onerun --run=1 --step=N`). Each step's line OK or WRONG; last, ONERUN STEP N DONE.
##   1  a new hero, town, floor 1, its boss, home; the stash; floor 2; the app closed in the middle of it
##   2  floor 2 as he left it, its boss, home; floor 3; he falls, the ad, he rises; the app closed
##   3  floor 3, still risen: its boss, home; floor 4; he falls; the app closed on the question
##   4  floor 4, the question there; no ad to be had, he rises for nothing; falls again: lost; the next hero, town, the stash; floor 1,
##      its boss dead, he falls; the app closed while the ad plays
##   5  floor 1, the question there; LET GO: lost, and his floor with him; no hero saved, the stash kept
##   6  an old save (`--old=<file>`, written by the game before this): opened, told once, on from his deepest floor
## HOW HE PLAYS: the packs near him fought by the autopilot's plain way (to the nearest, his quick attack and his hold) for FIGHT
## seconds, nothing harming him; its boss, brought to a hundredth of its life, struck down by his own blows; the waypoint walked onto;
## the falls by the monsters' own blows, he standing still at 1 life.
extends "res://scripts/check_one_floor.gd"

const OneLife := preload("res://scripts/one_life.gd")
const FIGHT := 8.0

var step := 0
var R


func _line(ok: bool, what: String) -> bool:
	n += 1
	if not ok:
		bad.append(n)
	print("ONERUN %d.%02d %s: %s" % [step, n, "OK" if ok else "WRONG", what])
	return ok


## (time gone by as it goes, nothing pressed for him: the panels stay as they come)
func _go(secs: float, until := Callable()) -> bool:
	var t := 0.0
	while t < secs:
		await _frame()
		t += 1.0 / 30.0
		if until.is_valid() and until.call():
			return true
	return false


## (the game's lessons and the gear screen put aside, as DONE does)
func _tidy() -> void:
	M.loot.offer = ""
	if M._inv != null and M._inv.visible:
		M._inv.toggle()


func _near(d: float):
	var out = null
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss and m.world.distance_to(h.world) < d:
			d = m.world.distance_to(h.world)
			out = m
	return out


func _to(at: Vector2) -> void:
	if _path.is_empty():
		_path = _find(h.world, at)
	while _path.size() > 1 and h.world.distance_to(_path[0]) < 0.45:
		_path.pop_front()
	if _path.is_empty():
		return
	var g: Vector2 = _path[0] - h.world
	h.auto_dir = Vector2((g.x - g.y) * 32.0, (g.x + g.y) * 16.0).normalized()


func _fight(secs: float) -> int:
	h.unhurt = true
	var alive0: int = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead).size()
	var t := 0.0
	var on = null
	while t < secs:
		if on == null or not is_instance_valid(on) or on.dead or fmod(t, 0.6) < 0.034:
			on = _near(60.0)
			_path = []
		if on == null:
			break
		if on.state == "sleep":
			on.wake_up()
		if on.world.distance_to(h.world) < 1.8 + on.r:
			h.auto_dir = Vector2.ZERO
			h._turn((on.world - h.world).normalized())
			h.auto_attack = true
			h.auto_whirl = true
		else:
			h.auto_attack = false
			h.auto_whirl = false
			_to(on.world)
		_tidy()
		await _frame()
		t += 1.0 / 30.0
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	return alive0 - M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead).size()


## Its boss, by his own blows.
func _beat_boss() -> bool:
	h.unhurt = true
	var b = _boss()
	if b == null:
		return false
	h.world = M._free_near(b.world + b.face * 1.8)
	h._place()
	await _go(1.0)
	var t := 0.0
	while t < 40.0 and is_instance_valid(b) and not b.dead:
		if not b.waits and b.state != "sleep":
			b.life = minf(b.life, b.max_life * 0.01)
		elif t > 8.0:
			b.waits = false
			b.wake_up()
		if b.world.distance_to(h.world) > 1.6 + b.r:
			h.world = M._free_near(b.world + (h.world - b.world).normalized() * (1.2 + b.r))
		h._turn((b.world - h.world).normalized())
		h.auto_attack = true
		_tidy()
		await _frame()
		t += 1.0 / 30.0
	h.auto_attack = false
	var down: bool = not is_instance_valid(b) or b.dead
	return down


## Home by the waypoint, on his feet.
func _walk_home() -> bool:
	if not await _go(14.0, func() -> bool: _tidy(); return M.home_way != null and M.home_way.open()):
		return false
	var w = M.home_way
	h.scene_pace = 1.0
	_path = []
	var t := 0.0
	while t < 20.0 and is_instance_valid(w) and w.state == "open":
		_walk(w)
		_tidy()
		await _frame()
		t += 1.0 / 30.0
	await _go(8.0, func() -> bool: return M.is_home(M.place) and not M._going and h.scene_pace == 0.0)
	await _go(1.0)
	return M.is_home(M.place)


## Down from town to the floor its way leads to: floor 1 by the stairs, the others by the waypoint.
func _down(f: int) -> bool:
	if M.way_down() != f:
		return false
	if f == 1:
		M.go_to("floor1", "stairs")
	else:
		h.world = M._way.at
		h._place()
		await _go(0.3)
		M._way.warp()
	await _go(6.0, func() -> bool: return M.place == "floor%d" % f and not M._going)
	await _go(1.5)
	_tidy()
	return M.place == "floor%d" % f


## He falls to the monsters near him, their own blow.
func _falls(at_boss := false) -> bool:
	h.shield_t = 0.0
	var m = _boss() if at_boss else _near(200.0)
	if m == null:
		return false
	h.unhurt = false
	h.world = M._free_near(m.world + Vector2(0.9, 0.0))
	h._place()
	m.wake_up()
	var t := 0.0
	while t < 40.0 and h.alive:
		h.life = 1.0
		h.barrier = 0.0
		h.stats["dodge"] = 0.0
		if not is_instance_valid(m) or m.dead or m.world.distance_to(h.world) > 5.0:
			m = _near(200.0)
			if m != null:
				h.world = M._free_near(m.world + Vector2(0.9, 0.0))
				m.wake_up()
		_tidy()
		await _frame()
		t += 1.0 / 30.0
	return not h.alive


func _asked() -> bool:
	return await _go(3.0, func() -> bool: return R.state == "asking")


## The app put away and closed.
func _close() -> void:
	M.notification(Node.NOTIFICATION_APPLICATION_PAUSED)
	await _go(0.1)


func _run_kept() -> Dictionary:
	var r = Save.read().get("run")
	return r if r is Dictionary else {}


func _opened(f: int, what: String) -> Dictionary:
	var k: Dictionary = _run_kept().get("keep", {})
	M._resume()
	await _go(0.2)
	_line(M.place == "floor%d" % f and h.world.distance_to(Vector2(float(k.get("x", 0)), float(k.get("y", 0)))) < 1.0, "opened again: on floor %d, where %s" % [f, what])
	return k


func _dead_in(k: Dictionary) -> int:
	return (k.get("foes", []) as Array).filter(func(q): return int(q[1]) == 0).size()


func _lost() -> bool:
	var up: bool = await _go(3.5, func() -> bool: return M._mini.open == "death")
	await _go(1.2)
	return up and M.death_info()["title"] == "YOU DIED"


func go(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	R = M._revive
	step = int(M._arg("step"))
	# (the touch stick, untouched, would hold him still: these hands are the check's)
	if M._touch != null:
		M._touch.on = false
	# (4 goes through the game begun again, "Next hero")
	if step == 4 and next:
		await _four_next()
	else:
		await call("_step%d" % step)
	if is_instance_valid(M) and M.is_inside_tree():
		print("ONERUN STEP %d DONE: %d things, %d WRONG %s" % [step, n, bad.size(), bad])
		M.get_tree().quit()


static var next := false


func _step1() -> void:
	_line(OF.ONE_FLOOR == 2 and OneLife.ONE_LIFE and R != null, "--run=1: one floor and one life, both on")
	M._title_picked("warrior", "normal", "town")
	await _go(1.0)
	_line(M.is_home(M.place) and M.way_down() == 1, "a new hero, in %s, the way down to floor 1" % M.place)
	_line(await _down(1), "floor 1")
	var killed := await _fight(FIGHT)
	_line(killed > 0 and M.home_way != null and not M.home_way.open(), "%d of its horde slain; no way home yet" % killed)
	_line(await _beat_boss(), "its boss struck down")
	_line(await _walk_home(), "home by the waypoint: %s" % M.place)
	# (a piece he found, or his own, into the stash)
	var i: int = -1
	for j in M.loot.bag.size():
		if M.loot.bag[j] is Dictionary:
			i = j
			break
	if i < 0:
		for s in M.loot.gear:
			if M.loot.gear[s] is Dictionary:
				for j in M.loot.bag.size():
					if M.loot.bag[j] == null:
						i = j
						break
				if i < 0:
					i = M.loot.bag.size()
					M.loot.bag.append(null)
				M.loot.bag[i] = M.loot.gear[s].duplicate(true)
				break
	var said: String = M.loot.stash_item(i) if i >= 0 else "nothing to put"
	_line(M.loot.stash.any(func(x): return x is Dictionary), "a piece into the stash %s" % said)
	_line(await _down(2), "down to floor 2")
	killed = await _fight(FIGHT)
	h.unhurt = false
	await _close()
	var k: Dictionary = _run_kept().get("keep", {})
	_line(k.get("place") == "floor2" and _dead_in(k) >= killed and killed > 0 and not _run_kept().has("fallen"), "THE APP CLOSED in the middle of floor 2: kept, %d of its foes dead, no fall" % _dead_in(k))


func _step2() -> void:
	var k: Dictionary = await _opened(2, "he stood")
	_line(h.alive and M._mini.open == "" and R.state == "" and _dead_in(Keep.of(M)) == _dead_in(k), "alive, nothing asked; the %d dead still dead" % _dead_in(k))
	_line(await _beat_boss() and await _walk_home(), "its boss, home: %s" % M.place)
	_line(await _down(3), "floor 3")
	await _fight(4.0)
	_line(await _falls() and await _asked(), "he falls: \"%s\", the question" % OneLife.killed_line(h))
	await _go(1.2)
	R.press("yes")
	await _go(6.0, func() -> bool: return h.alive)
	_line(h.alive and R.how == "ad" and absf(h.life / h.max_life - 0.5) < 0.05 and M.risen_on == "floor3", "the ad watched: he rises, %d%% of his life" % roundi(100.0 * h.life / h.max_life))
	h.unhurt = true
	await _close()
	var r := _run_kept()
	_line(r.get("risenOn") == "floor3" and r.get("keep", {}).get("place") == "floor3" and not r.has("fallen"), "THE APP CLOSED after it: the floor kept, and that he has risen")


func _step3() -> void:
	await _opened(3, "he stood")
	_line(h.alive and M.risen_on == "floor3" and not R.can_offer(), "risen once on this run: no second rise here, the app closed or not")
	_line(await _beat_boss() and await _walk_home(), "its boss, home: %s" % M.place)
	M.save_now()
	_line(M.risen_on == "" and not _run_kept().has("risenOn"), "home: the run over, the rise his again")
	_line(await _down(4), "floor 4")
	await _fight(4.0)
	_line(await _falls() and await _asked(), "he falls: \"%s\", the question" % OneLife.killed_line(h))
	await _close()
	var r := _run_kept()
	_line(r.get("fallen") is Dictionary and r.get("keep", {}).get("place") == "floor4", "THE APP CLOSED on the question: his run kept, the fall and the floor with it")


func _step4() -> void:
	var by := str(_run_kept().get("fallen", {}).get("by", ""))
	await _opened(4, "he fell")
	_line(await _asked() and not h.alive and OneLife.killed_line(h).contains(by), "the question again, there: \"%s\"" % OneLife.killed_line(h))
	_line(R.for_nothing(), "no ad to be had: RISE AGAIN, for nothing")
	await _go(1.2)
	R.press("yes")
	await _go(1.0)
	_line(h.alive and R.how == "free" and M.place == "floor4" and M.risen_on == "floor4", "he rises on floor 4")
	await _go(2.4)
	_line(await _falls() and await _lost() and R.state != "asking", "he falls again: no question; %s" % ", ".join(M.death_info()["rows"]))
	var f: Dictionary = Save.read()
	_line(f.get("run") == null and (f["meta"]["stash"] as Array).any(func(x): return x is Dictionary), "lost: the run and its floor gone from the save, the stash kept; \"%s\"" % M.death_info()["after"])
	next = true
	print("ONERUN STEP 4, the first hero DONE: %d things, %d WRONG %s" % [n, bad.size(), bad])
	M._mini._press("death")
	# (the game begins again; what follows is _four_next's)
	await M.tree_exited

func _four_next() -> void:
	var ts = M._title.get_child(0) if M._title != null else null
	_line(ts != null and ts.cards != null, "\"Next hero\": the hero cards")
	M._title_picked("ranger", "normal", "town")
	await _go(1.0)
	_line(M.is_home(M.place) and M.way_down() == 1 and M.loot.level == 1 and M.risen_on == "", "the next hero, level 1, in %s, the way down to floor 1" % M.place)
	var i := -1
	for j in M.loot.stash.size():
		if M.loot.stash[j] is Dictionary:
			i = j
	var said: String = M.loot.unstash_item(i) if i >= 0 else "nothing"
	_line(i >= 0 and M.loot.bag.any(func(x): return x is Dictionary), "the piece the last one left taken out of the stash %s" % said)
	_line(await _down(1), "floor 1")
	_line(await _beat_boss(), "its boss struck down: the floor his (cleared %d)" % M.loot.cleared)
	_line(M.loot.cleared == 1, "cleared before the waypoint is taken")
	_line(await _falls() and await _asked(), "he falls after it, before the waypoint: the same question, \"%s\"" % OneLife.killed_line(h))
	# (an ad to be had this time: the stand-in)
	R._ads = preload("res://scripts/fake_ad.gd").new()
	await _go(1.2)
	R.press("yes")
	await _go(1.0)
	_line(R.state == "watching" and R._ads.playing, "the ad plays")
	await _close()
	var r := _run_kept()
	_line(r.get("fallen") is Dictionary and r.get("keep", {}).get("place") == "floor1" and r.get("cleared") == 1, "THE APP CLOSED while it plays: he is not lost, the floor won")


func _step5() -> void:
	await _opened(1, "he fell")
	_line(await _asked() and M.home_way != null, "the question again, there")
	await _go(1.2)
	R.press("no")
	_line(await _lost(), "LET GO: %s" % ", ".join(M.death_info()["rows"]))
	var f: Dictionary = Save.read()
	_line(f.get("run") == null and int(f["meta"]["deaths"]) == 2, "no hero saved, his floor gone with him, two lost")


func _step6() -> void:
	var run: Dictionary = M._restored
	var hard: bool = run.get("mode") == "hardcore"
	var had: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(M._arg("old")))
	_line(M.is_home(M.place), "an old %s save opens in %s" % [run.get("mode"), M.place])
	M._resume()
	await _go(1.0)
	_line(M._mini.open == "onelife", "told, once")
	await _go(1.2)
	if DisplayServer.get_name() != "headless":
		await M._snap(dir + "/told_%s.png" % run.get("mode"))
	M._mini._press("onelife")
	await _go(1.0)
	var now: Dictionary = Save.run_of(M)
	var other: Array = []
	for q in had["run"]:
		# (the place he is in and its packs' deal: his town's now, as with any save opened)
		if q == "visit":
			continue
		if JSON.stringify(JSON.parse_string(JSON.stringify(now.get(q)))) != JSON.stringify(had["run"][q]):
			other.append("%s: %s, was %s" % [q, str(now.get(q)).left(80), str(had["run"][q]).left(80)])
	_line(other.is_empty(), "nothing of him lost or changed%s" % ("" if other.is_empty() else ": " + str(other)))
	var deep := maxi(int(had["run"]["way"]), int(had["run"]["cleared"]) + 1)
	_line(M.way_down() == deep and await _down(deep), "on from his deepest floor: %d" % deep)
	_line(M._mini.open == "" and _run_kept().get("oneLife") == true, "and not told again")
	h.life = 1.0
	_line(await _falls() and await _asked(), "%s, he falls: the question like anyone's" % ("Hardcore before" if hard else "Normal before"))
