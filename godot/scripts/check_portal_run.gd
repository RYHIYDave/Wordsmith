## THE PORTAL RUN, ITS CHECK (portal_run.gd): `--only=portalrun --portalrun=1 --what=<one of these> --shots=<dir>`; a line each, OK or WRONG.
##   deal    two hundred heroes dealt sixty levels each: 1 the first floor, every fifth the right big boss, 25 the last hall, no place again
##           before all sixteen have been seen, no new shuffle beginning with the last place, none of LATE before LATE_FROM
##   saves   a run written and read back at levels 1 to 45, dealt nothing anew; a run saved before the portal, from floors 1, 7, 12, 20 and
##           past it, in town and halfway; the switch off again: where the old way has him
##   chain   one hero through levels 1 to 27 by the game's own ways: out of his town, the place laid as strong as its number, home
extends RefCounted

const Save := preload("res://scripts/save.gd")
const PR := preload("res://scripts/portal_run.gd")
var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> bool:
	n += 1
	if not ok:
		bad.append(n)
	print("PORTALRUN %02d %s: %s" % [n, "OK" if ok else "WRONG", what])
	return ok


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	for w in (M._arg("what") if M._arg("what") != "" else "deal,saves,chain").split(","):
		await call("_" + w)
	print("PORTALRUN DONE %d lines, %d wrong %s" % [n, bad.size(), bad])


func _deal() -> void:
	var wrong := {"first": 0, "fifth": 0, "again": 0, "shuffle": 0, "late": 0, "whole": 0}
	var at2 := {}
	for one in 200:
		var p: Dictionary = PR.fresh()
		if p["level"] != 1 or p["floor"] != 1:
			wrong["first"] += 1
		var seen: Array = [1]
		var last := 1
		for lv in range(2, 61):
			PR.deal(p, lv)
			var f := int(p["floor"])
			if lv == 2:
				at2[f] = int(at2.get(f, 0)) + 1
			if lv % 5 == 0:
				if f != [5, 10, 15, 20, PR.LAST_HALL][(lv / 5 - 1) % 5]:
					wrong["fifth"] += 1
				continue
			if not PR.PLACES.has(f):
				wrong["whole"] += 1
			if seen.size() == PR.PLACES.size():
				seen = []
				if f == last:
					wrong["shuffle"] += 1
			if seen.has(f):
				wrong["again"] += 1
			if lv < PR.LATE_FROM and PR.LATE.has(f):
				wrong["late"] += 1
			seen.append(f)
			last = f
		if one == 0:
			print("PORTALRUN    one hero's places: %s" % str(range(1, 41).map(func(l): return l)))
	for k in wrong:
		_line(wrong[k] == 0, "the deal, %s: %d wrong in 200 heroes of 60 levels" % [k, wrong[k]])
	_line(at2.size() == PR.PLACES.size() - 1 - PR.LATE.size(), "level 2 may be any of %d places: %s" % [at2.size(), at2])
	var q: Dictionary = PR.fresh()
	var row: Array = ["1:1"]
	for lv in range(2, 41):
		PR.deal(q, lv)
		row.append("%d:%s" % [lv, "last hall" if q["floor"] == PR.LAST_HALL else str(q["floor"])])
	print("PORTALRUN    one hero's forty levels (level:place) %s" % " ".join(PackedStringArray(row)))


## A run as the file holds it: written, read back.
func _file(run: Dictionary) -> Dictionary:
	return JSON.parse_string(JSON.stringify(run))


func _put(run: Dictionary) -> void:
	M.set_class(str(run["cls"]), true)
	Save.restore_run(M, run)


func _saves() -> void:
	# (his own, at every level: nothing dealt anew)
	_put({"cls": "warrior", "level": 1, "way": 1, "cleared": 0, "depth": 1})
	M.portal = PR.fresh()
	var wrong: Array = []
	for lv in range(1, 46):
		var was: Dictionary = M.portal.duplicate(true)
		if lv <= 20:
			M.way_depth = lv
			M.loot.cleared = lv - 1
			M.endless = 0
		else:
			M.endless = lv - 20
			M.endless_floor = PR.floor_of(M)
			M.loot.cleared = lv - 1
		_put(_file(Save.run_of(M)))
		if M.portal != was or (lv > 20 and M.endless_floor != int(was["floor"])):
			wrong.append([lv, was, M.portal.duplicate(true)])
		# (its boss down, the game closed before he was home, his floor not to be opened: the next level is his)
		if lv < 20:
			M.loot.cleared = lv
			M.way_depth = lv + 1
			_put(_file(Save.run_of(M)))
			if PR.level(M) != lv + 1:
				wrong.append(["won", lv, M.portal.duplicate(true)])
		else:
			PR.home(M, lv)
	_line(wrong.is_empty(), "written and read back at levels 1 to 45, the same level, place and deck: %s" % str(wrong.slice(0, 2)))
	# (saved before there was a portal)
	for q in [[1, 0], [7, 0], [12, 0], [20, 0], [20, 1], [20, 9]]:
		var run := {"cls": "ranger", "level": 9, "way": q[0], "cleared": q[0] - 1, "depth": maxi(1, q[0] - 1), "oneLife": true, "gold": 77}
		if q[1] > 0:
			run.merge({"endless": q[1], "endlessFloor": 8, "cleared": 20 + q[1], "steps": [1, 1]}, true)
		_put(_file(run))
		var want: int = q[0] + q[1]
		var deck: Array = M.portal["deck"].duplicate()
		deck.sort()
		var f := PR.floor_of(M)
		var ok: bool = PR.level(M) == want and (PR.is_big(want) or PR.PLACES.has(f)) and not deck.has(f) and (q[1] > 0 or deck.all(func(x): return x >= q[0]))
		var town: String = M.home_place()
		ok = ok and town == ("rim" if q[1] > 0 else ("camp" if q[0] >= 11 else "town")) and M.loot.gold == 77
		_line(ok, "an old save on floor %s: level %d, place %d, town %s, still to come %s" % [str(q[0]) if q[1] == 0 else "20 + %d" % q[1], PR.level(M), f, town, deck])
	# (left halfway on floor 7, and on a floor past the last built)
	for q in [[7, 6, 0, 7], [8, 7, 0, 7], [20, 23, 3, 14]]:
		var keep := {"place": "floor%d" % q[3], "x": 1.0, "y": 1.0, "foes": []}
		if q[2] > 0:
			keep["endless"] = true
		var run := {"cls": "ranger", "level": 9, "way": q[0], "cleared": q[1], "depth": 6, "oneLife": true, "keep": keep}
		if q[2] > 0:
			run.merge({"endless": q[2], "endlessFloor": q[3], "steps": [1, 1]}, true)
		_put(_file(run))
		var k: Dictionary = preload("res://scripts/floor_keep.gd").begin(M, _file(run))
		_line(PR.floor_of(M) == q[3] and not k.is_empty() and PR.level(M) == (20 + q[2] if q[2] > 0 else q[3]), "an old save halfway on floor %d (%s): level %d, his place %d, opened there: %s" % [q[3],
			"its boss down" if q[0] == 8 else ("past 20" if q[2] > 0 else "his deepest"), PR.level(M), PR.floor_of(M), not k.is_empty()])
		M.in_endless = false
	# (switched off again: level 9 at place 17, halfway)
	M.endless = 0
	_put({"cls": "ranger", "level": 9, "way": 9, "cleared": 8, "depth": 8})
	M.portal = {"level": 9, "floor": 17, "deck": [3, 4], "last": 17}
	var file := _file(Save.run_of(M))
	file["keep"] = {"place": "floor17", "x": 1.0, "y": 1.0, "foes": [], "level": 9}
	var K := preload("res://scripts/floor_keep.gd")
	_put(file)
	var on_way: bool = not K.begin(M, file).is_empty()
	PR.PORTAL_RUN = false
	_put(file)
	var off_way: bool = K.begin(M, file).is_empty() and M.way_down() == 9 and M.portal.is_empty() and not Save.run_of(M).has("portal")
	PR.PORTAL_RUN = true
	_line(on_way and off_way, "level 9 at place 17, left halfway: with the portal opened there (%s); switched off, in his town, his way down to floor 9, nothing of it written (%s)" % [on_way, off_way])


func _chain() -> void:
	_put({"cls": "warrior", "level": 1, "way": 1, "cleared": 0, "depth": 1, "oneLife": true, "ring": true})
	M.portal = PR.fresh()
	M.loot.taught = true
	M._build("town", "start")
	M._arrived()
	h.unhurt = true
	var seen: Array = []
	for lv in range(1, 28):
		var nx: Dictionary = PR.next(M)
		var f := int(nx["floor"])
		if lv == 1:
			M.go_to("floor%d" % M.way_down(), "stairs")
		else:
			M._way.awake = true
			h.world = M._way.at
			M._way.warp()
		var t0 := Time.get_ticks_msec()
		var want: String = "final" if f == PR.LAST_HALL else "floor%d" % f
		while (M.place != want or M._going) and Time.get_ticks_msec() - t0 < 60000:
			await M.get_tree().process_frame
		await M._wait(0.3)
		var S: Dictionary = M._monsters.strength
		var boss = null
		for m in M._monsters.list:
			if is_instance_valid(m) and m.boss:
				boss = m
		var ws := 0
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.boss:
				ws = maxi(ws, m.words.size())
		var pw: int = M.loot.power()
		var ok: bool = M.place == want and nx["level"] == lv and boss != null and pw == lv and int(PR.level(M)) == lv
		_line(ok, "level %d, %s (%s%s): there at %s, found as at %d, foes %d, strength %s, most words %d, %s %d life" % [lv, nx["name"], want, ", BIG: " + nx["boss"] if nx["big"] else "", M.place, pw, M._monsters.list.size(),
			"its own" if S.is_empty() else "life x%.2f blows x%.2f boss x%.2f" % [S["life"], S["dmg"], S["boss"]], ws, boss.kind if boss != null else "NO BOSS", boss.max_life if boss != null else 0])
		if f != PR.LAST_HALL:
			# (written and read as the game does it, on the floor)
			var kept: Dictionary = preload("res://scripts/floor_keep.gd").of(M)
			if int(kept.get("level", lv)) != lv:
				_line(false, "kept as level %s" % kept.get("level"))
		seen.append(f)
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m):
				M._monsters.take_off(m)
		M.floor_won()
		M.go_home()
		t0 = Time.get_ticks_msec()
		while (not M.is_home(M.place) or M._going) and Time.get_ticks_msec() - t0 < 60000:
			await M.get_tree().process_frame
		await M._wait(0.2)
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		M.get_tree().paused = false
		var town: String = "rim" if lv >= 20 else ("camp" if lv >= 10 else "town")
		if M.place != town or PR.level(M) != lv + 1:
			_line(false, "home from level %d: in %s, not %s; the next level %d" % [lv, M.place, town, PR.level(M)])
	_line(seen.slice(0, 20).filter(func(f): return f % 5 != 0).size() == 16, "the places as they came: %s" % str(seen))
