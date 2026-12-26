## THE PORTAL RUN, ITS CHECK (portal_run.gd): `--only=portalrun --portalrun=1 --what=<one of these> --shots=<dir>`; a line each, OK or WRONG.
##   deal    two hundred heroes dealt sixty levels each: 1 the first floor, every fifth the right big boss, 25 the last hall, no place again
##           before all cards have been seen, no new shuffle beginning with the last one, none marked late before LATE_FROM
##   saves   a run written and read back at levels 1 to 45, dealt nothing anew; a run saved before the portal, from floors 1, 7, 12, 20 and
##           past it, in town and halfway; the switch off again: where the old way has him
##   quiet   no quests: every place come into (`--deck=`: these), what is said there, that nothing of a quest is; its boss down: what he leaves in place
##           of the quest, once; a stronghold and the bells won: no roll, no clapper; an old save with things in his hand: paid, nobody in town asks
##   leave, back   (`--only=portalsave`, the app closed between them, the save kept in XDG_DATA_HOME: tools/portal_save_check.sh) a floor left halfway
##           by the way before (`--floor=3 --down=stoker`: that one fallen), opened with the portal on: he is on it or in his town, and can go on
##   way     (with a screen) a place as he walks it, its foes put away: `--card=furnace --lv=3 --every=30`: a picture every so many tiles of the way
##           from where he comes out to the boss, as much of it seen as he would see: way_<card>_<n>.png; WS_LAYING for one laying
##   chain   one hero through levels 1 to 27 by the game's own ways: out of his town, the place laid as strong as its number, home
extends RefCounted

const Save := preload("res://scripts/save.gd")
const PR := preload("res://scripts/portal_run.gd")
const Stoker := preload("res://scripts/stoker.gd")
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
	var cards: Array = PR.CARDS.keys()
	for one in 200:
		var p: Dictionary = PR.fresh()
		if p["level"] != 1 or PR.card(p["card"])["floor"] != 1:
			wrong["first"] += 1
		var seen: Array = [p["card"]]
		var last: String = p["card"]
		for lv in range(2, 61):
			PR.deal(p, lv)
			var c: String = p["card"]
			if lv == 2:
				at2[c] = int(at2.get(c, 0)) + 1
			if lv % 5 == 0:
				if PR.card(c)["floor"] != [5, 10, 15, 20, PR.LAST_HALL][(lv / 5 - 1) % 5]:
					wrong["fifth"] += 1
				continue
			if not cards.has(c):
				wrong["whole"] += 1
			if seen.size() == cards.size():
				seen = []
				if c == last:
					wrong["shuffle"] += 1
			if seen.has(c):
				wrong["again"] += 1
			if lv < PR.LATE_FROM and PR.CARDS[c].get("late", false):
				wrong["late"] += 1
			seen.append(c)
			last = c
	for k in wrong:
		_line(wrong[k] == 0, "the deal, %s: %d wrong in 200 heroes of 60 levels" % [k, wrong[k]])
	var late: int = cards.filter(func(c): return PR.CARDS[c].get("late", false)).size()
	_line(at2.size() == cards.size() - 1 - late, "%d cards; level 2 may be any of %d: %s" % [cards.size(), at2.size(), at2])
	var q: Dictionary = PR.fresh()
	var row: Array = ["1:prison"]
	for lv in range(2, 41):
		PR.deal(q, lv)
		row.append("%d:%s" % [lv, q["card"]])
	print("PORTALRUN    one hero's forty levels %s" % " ".join(PackedStringArray(row)))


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
		if M.portal != was or (lv > 20 and M.endless_floor != PR.card(was["card"])["floor"]):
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
		var ok: bool = PR.level(M) == want and (PR.is_big(want) or PR.CARDS.has(M.portal["card"])) and not deck.has(M.portal["card"]) and (q[1] > 0 or deck.all(func(x): return PR.CARDS[x]["floor"] >= q[0]))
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
	M.portal = {"level": 9, "card": "masque", "deck": ["furnace", "ossuary"], "last": "masque"}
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
	var to := int(M._arg("to")) if M._arg("to") != "" else 27
	# (`--deck=pit,furnace`: these come first)
	if M._arg("deck") != "":
		var first: Array = Array(M._arg("deck").split(","))
		M.portal["deck"] = first + (M.portal["deck"] as Array).filter(func(c): return not first.has(c))
	for lv in range(1, to + 1):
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
		var bosses := 0
		var side: Array = []
		for m in M._monsters.list:
			if is_instance_valid(m) and m.boss:
				boss = m
				bosses += 1
			elif is_instance_valid(m) and (PR.SIDE.has(str(m.kind)) or str(m.title) == "THE TURNKEY"):
				side.append(m.kind)
		var card: String = M.portal["card"]
		var ws := 0
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.boss:
				ws = maxi(ws, m.words.size())
		var pw: int = M.loot.power()
		var ok: bool = M.place == want and nx["level"] == lv and boss != null and pw == lv and int(PR.level(M)) == lv and side.is_empty() and bosses == (2 if card == "millrace" else 1) and (boss.kind == PR.card(card)["boss"] or card == "millrace") and str(M.map.title.get("name", "")).to_upper() == nx["name"]
		_line(ok, "level %d, %s (%s%s): there at %s, found as at %d, foes %d, strength %s, most words %d, %s %d life" % [lv, nx["name"], want, ", BIG: " + nx["boss"] if nx["big"] else "", M.place, pw, M._monsters.list.size(),
			"its own" if S.is_empty() else "life x%.2f blows x%.2f boss x%.2f" % [S["life"], S["dmg"], S["boss"]], ws, boss.kind if boss != null else "NO BOSS", boss.max_life if boss != null else 0])
		if f != PR.LAST_HALL:
			# (written and read as the game does it, on the floor)
			var kept: Dictionary = preload("res://scripts/floor_keep.gd").of(M)
			if int(kept.get("level", lv)) != lv:
				_line(false, "kept as level %s" % kept.get("level"))
		# (nothing between him and the boss: from his first step he can walk to him, but for doors, a room's bars, a lever's gate)
		var way := _reach(boss)
		if way != "":
			_line(false, "level %d, %s: %s" % [lv, nx["name"], way])
		if M.cell_row != null:
			var R: Rect2i = M.cell_row.rooms["turnkey"]
			var g: bool = range(M.cell_row.gate_x, M.cell_row.gate_x + 3).all(func(x): return M.map.walk[M.cell_row.gate_wall_y * M.map.w + x] == 1)
			var v: Dictionary = M.cell_row.vault
			_line(g and not v.is_empty() and v["way"].all(func(i): return M.map.walk[int(i)] == 1 and M.map.shut[int(i)] == 0), "the Turnkey's gate up (%s), the vault open (word %s); %d warders in his room" % [g, v.get("word"),
				M._monsters.list.filter(func(m): return is_instance_valid(m) and R.has_point(Vector2i(m.world))).size()])
		seen.append(card)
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
		if M.place != town or PR.level(M) != lv + 1 or int(M.loot.cleared) != lv or (lv < 20 and M.last_floor != lv) or (lv >= 6 and lv < 20 and M.loot.power() != lv):
			_line(false, "home from level %d: in %s, not %s; the next level %d; cleared %d, the town sells as after level %d" % [lv, M.place, town, PR.level(M), M.loot.cleared, M.last_floor])
	print("PORTALRUN    the levels as they came: %s" % str(seen))


## "" if the boss's hall can be come to by foot, doors, bars and gates counted open; else what is wrong.
func _reach(boss) -> String:
	if M.place == "final" or boss == null or M.map.landing is Dictionary or (M.map.land is Dictionary and M.map.land.get("tower") is Dictionary):
		return ""
	var map = M.map
	var open := {}
	for d in map.doors:
		if d["kind"] != "worddoor":
			for i in d.get("way", []) + d.get("tiles", []):
				open[int(i)] = true
	var fire: Array = map.doors[int(map.furnace["gate"])]["tiles"].map(func(i): return int(i)) if map.furnace is Dictionary and int(map.furnace.get("gate", -1)) >= 0 else []
	if M.furnace != null and M.furnace.his:
		for i in fire:
			open.erase(i)
			if map.walk[i] != 0:
				return "the fire does not bar the other hall"
	elif not fire.is_empty() and fire.any(func(i): return map.walk[i] == 0 or map.shut[i] != 0):
		return "the way into the hall is not open"
	var w: int = map.w
	var seen := {}
	var q: Array = [int(h.world.y) * w + int(h.world.x)]
	seen[q[0]] = true
	var end := int(boss.world.y) * w + int(boss.world.x)
	while not q.is_empty():
		var i: int = q.pop_back()
		if Vector2(i % w, i / w).distance_to(Vector2(end % w, end / w)) < 2.5:
			return ""
		for o in [i - 1, i + 1, i - w, i + w]:
			if o >= 0 and o < map.walk.size() and not seen.has(o) and (map.walk[o] != 0 or open.has(o)):
				seen[o] = true
				q.append(o)
	return "no way to %s on foot" % boss.kind


## `--what=look --card=pinewood --lv=2`: what the card changed, as the phone shows it, a picture a place: <shots>/look_<card>_<place>.png
## (with a screen: xvfb-run, --rendering-driver opengl3)
func _look() -> void:
	var card: String = M._arg("card")
	var lv := int(M._arg("lv")) if M._arg("lv") != "" else 2
	_put({"cls": "warrior", "level": 2, "way": lv, "cleared": lv - 1, "depth": lv, "oneLife": true, "ring": true, "asked": true})
	M.portal = {"level": lv, "card": card, "deck": [], "last": card}
	M.loot.taught = true
	h.walked = 1000.0
	M._build("town", "start")
	M._arrived()
	await M._wait(0.3)
	M.go_warp("floor%d" % PR.floor_of(M))
	h.unhurt = true
	await M._wait(1.2)
	await M._snap("%s/look_%s_in.png" % [M._arg("shots"), card])
	var map = M.map
	var spots := {}
	var boss = null
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	if map.land is Dictionary:
		for a in map.land["areas"]:
			if card == "pinewood" and a["role"] in ["side", "lair"]:
				spots[{"side": "glade", "lair": "camp"}[a["role"]]] = Vector2(a["blob"]["x"], a["blob"]["y"]) + Vector2(2, 2)
	if M.cell_row != null:
		spots["row_gate"] = Vector2(M.cell_row.gate_x + 1.5, M.cell_row.gate_wall_y + 4.0)
		spots["warders"] = Vector2(M.cell_row.gate_x + 1.5, M.cell_row.gate_wall_y - 2.5)
		if not M.cell_row.vault.is_empty():
			var v: Dictionary = M.cell_row.vault
			spots["vault"] = Vector2(v["middle"]["x"], v["middle"]["y"]) + (Vector2(0, 1) if v["alongX"] else Vector2(1, 0)) * float(v["out"]) * 2.5
	if map.furnace is Dictionary:
		var d: Dictionary = map.doors[int(map.furnace["gate"])]
		spots["hall_gate"] = Vector2(d["middle"]["x"], d["middle"]["y"]) + (Vector2(0, 1) if d["alongX"] else Vector2(1, 0)) * float(d["out"]) * 3.0
		spots["crank"] = Vector2(map.arena["crank"]["x"], map.arena["crank"]["y"]) + Vector2(2.5, 1.0)
	if PR.chest_at != Vector2.INF and card == "pinewood":
		spots["camp"] = PR.chest_at + Vector2(0.0, 2.2)
		spots["opened"] = PR.chest_at + Vector2(0.0, 1.3)
		if M._arg("alone") == "1":
			for m in M._monsters.list.duplicate():
				if is_instance_valid(m) and not m.boss and m.world.distance_to(PR.chest_at) < 14.0:
					M._monsters.take_off(m)
	if boss != null:
		spots["boss"] = boss.world + Vector2(3.5, 3.5)
	if M._arg("spot") != "":
		for k in spots.keys():
			if k != M._arg("spot"):
				spots.erase(k)
	for k in spots:
		M.sight.see_all()
		h.world = M._free_near(spots[k])
		h._place()
		h.life = h.max_life
		await M._wait(0.5)
		M.sight.see_all()
		await M._wait(2.0 if k != "boss" else 9.0)
		await M._snap("%s/look_%s_%s.png" % [M._arg("shots"), card, k])
		var cc = M._place.get_node_or_null("CampChest")
		print("PORTALRUN    %s: he at %s, sent to %s%s" % [k, h.world, spots[k], "" if cc == null else "; the camp's chest at %s, %d and %d pictures" % [PR.chest_at, cc._shut.size(), cc._open.size()]])
	if card == "furnace" and boss != null:
		var C = load("res://scripts/check_one_run.gd").new()
		C.M = M
		C.h = h
		await C._beat_boss()
		for k in [0.4, 0.8, 1.2, 1.6]:
			await M._wait(k)
			await M._snap("%s/look_%s_fallen_%.1f.png" % [M._arg("shots"), card, k])
		h.world = M._free_near(PR.Furnace.fire["at"] + PR.Furnace.fire["way"] * 7.0)
		h._place()
		M.sight.see_all()
		await M._wait(1.0)
		await M._snap("%s/look_%s_gate_after.png" % [M._arg("shots"), card])


## `--what=trip --deck=furnace,pinewood,pit,yard`: each a level from its boss's last blow to town: he falls by the hero's own blows, the way
## home rises where he fell, he walks onto it, he is home, the next level dealt.
func _trip() -> void:
	_put({"cls": "warrior", "level": 6, "way": 2, "cleared": 1, "depth": 1, "oneLife": true, "ring": true, "asked": true})
	M.loot.taught = true
	h.walked = 1000.0
	var C = load("res://scripts/check_one_run.gd").new()
	C.M = M
	C.h = h
	var lv := 2
	for card in M._arg("deck").split(","):
		M.portal = {"level": lv, "card": card, "deck": ["ward", "gate"], "last": card}
		M.way_depth = lv
		M.loot.cleared = lv - 1
		M._build(M.home_place(), "start")
		M._arrived()
		await M._wait(0.3)
		M.go_warp("floor%d" % PR.floor_of(M))
		await M._wait(1.0)
		var b = C._boss()
		var at: Vector2 = b.world
		var had: int = M._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss).size()
		var down: bool = await C._beat_boss()
		if card == "millrace" and down:
			down = await C._beat_boss()
		var up: bool = await C._go(14.0, func() -> bool: C._tidy(); return M.home_way != null and M.home_way.open())
		var way: Vector2 = M.home_way.at if M.home_way != null else Vector2.INF
		var gear := 0
		for g in M._monsters.perils.get_children():
			if g is Stoker.Gear:
				gear += 1
		if M.furnace != null:
			await M._wait(3.5)
			var gate: Dictionary = M.map.doors[int(M.map.furnace["gate"])]
			_line(M.furnace.gone and gate["tiles"].all(func(i): return M.map.walk[int(i)] == 1), "the furnace out, and the wall of fire with it (%s)" % M.furnace.gone)
		var home: bool = await C._walk_home()
		_line(down and up and home and gear == 0 and PR.level(M) == lv + 1 and int(M.loot.cleared) == lv, "level %d, %s: its %d boss down (%s), the way home %.1f tiles from where he stood (%s), no gear (%d), home (%s, %s), next level %d, %s; cleared %d" % [
			lv, card, had, down, way.distance_to(at), up, gear, home, M.place, PR.level(M), M.portal["card"], M.loot.cleared])
		lv = PR.level(M)


const Gifts := preload("res://scripts/portal_gifts.gd")
const QOF := preload("res://scripts/quests_one_floor.gd")


## What of a quest is on the floor now, or on the screen.
func _of_quests() -> Array:
	var out: Array = []
	for t in M.quest610._things:
		if t["what"] != "dust":
			out.append("lying: %s" % t["what"])
	for t in M.quest1115._things + M.quest1620._things:
		out.append("lying: %s" % t["what"])
	for q in [["the Crier's jar", M.quest1115._jar], ["the captain's jar", M.quest1620._jar], ["the bird", M.quest1620._bird_at], ["the captain", M.quest1620.captain]]:
		if q[1] != null:
			out.append(q[0])
	if not M.guide.quest_log().is_empty():
		out.append("log: %s" % str(M.guide.quest_log()))
	if M.furnace != null and M.furnace.floor_step() != "":
		out.append("furnace: " + M.furnace.floor_step())
	if not M.quest610.hunt.is_empty() or M.quest610.hunt_holds():
		out.append("the hunt")
	for w in M.quest610.givers():
		if w != "wordsmith":
			out.append("mark over the " + w)
	return out


func _quiet() -> void:
	var C = load("res://scripts/check_one_run.gd").new()
	C.M = M
	C.h = h
	var all: Array = Array(M._arg("deck").split(",")) if M._arg("deck") != "" else PR.CARDS.keys() + ["lair", "fen", "archive", "tower"]
	_put({"cls": "ranger", "level": 6, "way": 1, "cleared": 0, "depth": 1, "oneLife": true, "ring": true, "asked": true, "oneFloorQuests": true})
	M.loot.taught = true
	h.walked = 1000.0
	var lv := int(M._arg("lv")) if M._arg("lv") != "" else 2
	for card in all.filter(func(c): return c != "hold"):
		for time in 2:
			M.portal = {"level": lv, "card": card, "deck": ["ward", "gate"], "last": card}
			M.way_depth = lv
			M.loot.cleared = lv - 1
			M._build(M.home_place(), "start")
			M._arrived()
			await M._wait(0.3)
			M.loot.msgs = []
			M.go_warp("floor%d" % PR.floor_of(M))
			var said := {}
			var tops := {}
			var name := ""
			var odd := {}
			h.unhurt = true
			for i in 150:
				await M.get_tree().process_frame
				if M._hud.floor_card.has("name"):
					name = "%s / %s / %s" % [M._hud.floor_card["name"], M._hud.floor_card["level"], M._hud.floor_card.get("aim", "-")]
				for m in M.loot.msgs:
					said[str(m["text"])] = true
				var b: Dictionary = M.guide.banner()
				if not b.is_empty():
					tops[str(b["text"])] = str(b["caption"])
				for o in _of_quests():
					odd[o] = true
			Gifts.last = []
			var down: bool = await C._beat_boss()
			if card == "millrace" and down:
				down = await C._beat_boss()
			await M._wait(0.4)
			for o in _of_quests():
				odd[o] = true
			var want: Array = Gifts.GIFTS.get(PR.card(card)["boss"], []) if time == 0 else []
			var got: Array = Gifts.last.map(func(g): return g[0])
			var what: Array = Gifts.last.map(func(g): return g[1] if g[1] is String else "%s (%s, for level %d, %d mods)" % [g[1]["name"], g[1]["slot"], g[1]["req"], g[1]["affixes"]])
			_line(down and got == want and odd.is_empty() and not tops.values().has("QUEST"), "%s at level %d, time %d: %s; said: %s; at the top: %s; down %s, left for %s: %s%s" % [card, lv, time + 1, name, said.keys(), tops.keys(), down, got, what,
				"" if odd.is_empty() else "; OF A QUEST: %s" % str(odd.keys())])
			if want.is_empty():
				break
	# (a stronghold, the bells)
	if M._arg("deck") in ["", "hold"]:
		M.portal = {"level": lv, "card": "quarry", "deck": [], "last": "quarry"}
		M._build(M.home_place(), "start")
		M._arrived()
		await M._wait(0.3)
		M.go_warp("floor6")
		await M._wait(1.0)
		M.quest610.roll = ""
		M.quest610.holds.st[0]["words"] = ["fire"]
		M.quest610.holds._won(0)
		M.quest1115.clapper = ""
		M.quest1115.bells_won(h.world)
		await M._wait(0.2)
		var dust: int = M.quest610._things.filter(func(t): return t["what"] == "dust").size()
		_line(_of_quests().is_empty() and dust > 0, "a stronghold won: its runedust (%d), no roll; the bells won: no clapper; %s" % [dust, _of_quests()])
	# (an old save, everything in his hand)
	_put({"cls": "mage", "level": 12, "way": 12, "cleared": 11, "depth": 11, "oneLife": true, "ring": true, "asked": true, "furnace": "out", "rollPages": 1, "roll": "asked", "feather": "got", "pieces": 7,
		"jar": "got", "clapper": "got", "bird": "asked", "birdParts": 4, "captainJar": "got", "words": {}, "bag": []})
	var notes: Array = M.slot_note.duplicate()
	var owed: Array = ["furnace", "roll", "feather", "hunt", "jar", "clapper", "bird", "captain"].filter(func(q): return not Gifts.given(M, q))
	var words: int = M.loot.words.values().reduce(func(a, b): return a + int(b), 0)
	M._build("camp", "start")
	M._arrived()
	await M._wait(0.5)
	_line(owed.is_empty() and words == 4 and M.loot.bag.size() == 4 and _of_quests().is_empty(), "an old save with all of them in his hand: paid (still owed %s), %d words, %d pieces: %s; in town %s" % [owed, words, M.loot.bag.size(), notes, _of_quests()])
	var run: Dictionary = _file(Save.run_of(M))
	_put(run)
	_line(M.loot.bag.size() == 4 and not run.has("oneFloorQuests"), "written and read again: paid once (%d pieces); his old quests still to be brought over if they are asked for again (%s)" % [M.loot.bag.size(), not run.has("oneFloorQuests")])


func _leave() -> void:
	var C = load("res://scripts/check_one_run.gd").new()
	C.M = M
	C.h = h
	var f := int(M._arg("floor"))
	if M._touch != null:
		M._touch.on = false
	M._title_picked("warrior", "normal", "town")
	await C._go(1.0)
	_put({"cls": "warrior", "level": 6, "way": f, "cleared": f - 1, "depth": f, "oneLife": true, "ring": true, "asked": true, "word": true, "oneFloorQuests": true})
	M.loot.taught = true
	h.walked = 1000.0
	var there: bool = await C._down(f)
	h.unhurt = true
	for k in M._arg("down").split(",", false):
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m) and str(m.kind) == k and not m.dead:
				h.world = M._free_near(m.world + Vector2(1.5, 0.5))
				h._place()
				m.waits = false
				m.wake_up()
				await C._go(1.0)
				m._die()
				await C._go(6.0)
	await C._close()
	var k: Dictionary = C._run_kept().get("keep", {})
	var dead: Array = (k.get("foes", []) as Array).filter(func(q): return int(q[1]) == 0).map(func(q): return str(q[0]).get_slice("|", 0))
	_line(there and k.get("place") == "floor%d" % f and not k.has("level") and Array(M._arg("down").split(",", false)).all(func(q): return dead.has(q)), "left halfway on floor %d, %s fallen, the app closed: kept (%s)" % [f, M._arg("down") if M._arg("down") != "" else "nobody", k.get("place")])


func _back() -> void:
	var C = load("res://scripts/check_one_run.gd").new()
	C.M = M
	C.h = h
	if M._touch != null:
		M._touch.on = false
	var f := int(M._arg("floor"))
	M._resume()
	await C._go(0.6)
	h.unhurt = true
	var where: String = M.place
	var b = C._boss()
	var who: String = str(b.kind) if b != null else "nobody"
	var foes: int = M._monsters.list.size() if M._monsters != null else 0
	var way: bool = M.home_way != null and M.home_way.open()
	var ok := false
	var then := ""
	if M.is_home(where):
		var there: bool = await C._down(f)
		b = C._boss()
		ok = there and b != null and PR.level(M) == f
		then = "level %d, and out again: on floor %d, its boss %s" % [PR.level(M), f, b.kind if b != null else "NONE"]
	else:
		var down: bool = way or await C._beat_boss()
		var home: bool = await C._walk_home()
		ok = down and home and PR.level(M) == f + 1
		then = "its boss %s, %s; home (%s), level %d next" % [who, "down" if down else "NOT DOWN", home, PR.level(M)]
	_line(ok and _of_quests().is_empty(), "a floor %d left halfway by the way before, opened with the portal on: in %s, %d foes; %s; of quests: %s" % [f, where, foes, then, _of_quests()])


func _way() -> void:
	var card: String = M._arg("card")
	var lv := int(M._arg("lv")) if M._arg("lv") != "" else 3
	var every := int(M._arg("every")) if M._arg("every") != "" else 30
	_put({"cls": "warrior", "level": 3, "way": lv, "cleared": lv - 1, "depth": lv, "oneLife": true, "ring": true, "asked": true})
	M.portal = {"level": lv, "card": card, "deck": [], "last": card}
	M.loot.taught = true
	h.walked = 1000.0
	M._build("town", "start")
	M._arrived()
	await M._wait(0.3)
	M.go_warp("floor%d" % PR.floor_of(M))
	h.unhurt = true
	var t0 := Time.get_ticks_msec()
	while (M.place != "floor%d" % PR.floor_of(M) or M._going) and Time.get_ticks_msec() - t0 < 60000:
		await M.get_tree().process_frame
	# (the first seconds, as they come)
	for i in 9:
		await M._snap("%s/way_%s_in%d.png" % [M._arg("shots"), card, i])
		await M._wait(0.27)
	var road: PackedInt32Array = M._monsters.horde.road if M._monsters.horde != null else PackedInt32Array()
	print("PORTALRUN    %s: laid as %s, he comes out at %s, %d tiles to its boss; turned round: %s" % [card, M.files_of(M.place), M.map.start, road.size(), PR.Furnace.turned])
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss:
			M._monsters.take_off(m)
	if M._monsters.horde != null:
		M._monsters.horde.crowds = []
	if not PR.Furnace.fire.is_empty():
		h.world = M._free_near(PR.Furnace.fire["at"] + PR.Furnace.fire["way"] * (7.0 if PR.Furnace.turned else 11.0))
		h._place()
		await M._wait(1.2)
		await M._snap("%s/way_%s_fire.png" % [M._arg("shots"), card])
		var mc = M._place.get_node_or_null("MovedChest")
		if mc != null:
			print("PORTALRUN    a chest moved to %s" % Vector2(mc.p["x"], mc.p["y"]))
	var n0 := 0
	for k in range(0, road.size(), 4):
		h.world = Vector2(road[k] % M.map.w + 0.5, road[k] / M.map.w + 0.5)
		if k + 4 < road.size():
			h._turn((Vector2(road[k + 4] % M.map.w + 0.5, road[k + 4] / M.map.w + 0.5) - h.world).normalized())
		h._place()
		await M._wait(0.1)
		if k % every < 4 and k > 0:
			await M._wait(0.7)
			n0 += 1
			await M._snap("%s/way_%s_%02d.png" % [M._arg("shots"), card, n0])


## His stick held toward `g` (tiles; ZERO: let go).
func _stick(g: Vector2) -> void:
	var d := Vector2((g.x - g.y) * 32.0, (g.x + g.y) * 16.0).normalized()
	for q in [["move_right", d.x], ["move_left", -d.x], ["move_down", d.y], ["move_up", -d.y]]:
		if q[1] > 0.01:
			Input.action_press(q[0], q[1])
		else:
			Input.action_release(q[0])


## Walks him there as a thumb would, `most` seconds at the most.
func _walk(to: Vector2, near := 0.25, most := 6.0) -> bool:
	var t := 0.0
	while t < most and h.world.distance_to(to) > near:
		_stick(to - h.world)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if M._going or (M.town != null and M.town.way_out != null and M.town.way_out.going):
			break
	_stick(Vector2.ZERO)
	return h.world.distance_to(to) <= near


func _shot(name: String) -> void:
	if DisplayServer.get_name() != "headless":
		await M._snap("%s/%s.png" % [M._arg("shots"), name])


## `--what=wheel --lv=7 --card=pinewood`: up to the wheel, off again, up to it once more and through; its boss falls; the light; home.
func _wheel() -> void:
	var lv := int(M._arg("lv")) if M._arg("lv") != "" else 2
	var card: String = M._arg("card") if M._arg("card") != "" else "pinewood"
	_put({"cls": M._arg("cls") if M._arg("cls") != "" else "warrior", "level": 6, "way": lv, "cleared": lv - 1, "depth": lv, "oneLife": true, "ring": true, "asked": true})
	M.portal = {"level": lv, "card": card, "deck": ["ward", "gate", "yard"], "last": card}
	M.loot.taught = true
	h.walked = 1000.0
	h.unhurt = true
	M._build(M.home_place(), "start")
	M._arrived()
	await M._wait(0.6)
	var W = M.town.way_out
	var P = M.town.portal
	_line(W != null and P != null and M._way == null, "town %s: the wheel stands (%s), no pad (%s)" % [M.place, P != null, M._way == null])
	await _shot("w1_town")
	if P == null:
		return
	var front := Vector2(P.at.x - 0.2, P.at.y + 2.6)
	await _walk(front + Vector2(1.9, 3.0), 0.5, 8.0)
	var asleep: bool = P.state == "still"
	await _walk(front, 0.3)
	await M._wait(0.8)
	_line(asleep and P.state == "turning", "it wakes as he walks up to it: %s, then %s" % [asleep, P.state])
	await _shot("w2_turning")
	await _walk(front + Vector2(1.9, 3.2), 0.4)
	await M._wait(6.0)
	_line(P.state == "still" and M.is_home(M.place) and h.visible, "he walks off, it closes: %s" % P.state)
	await _walk(front, 0.3)
	while P.state == "turning" or P.state == "still":
		await M.get_tree().process_frame
	await M._wait(0.35)
	await _shot("w3_locked")
	while P.state == "open":
		await M.get_tree().process_frame
	await M._wait(0.2)
	await _shot("w4_taken")
	var t0 := Time.get_ticks_msec()
	while M.is_home(M.place) and Time.get_ticks_msec() - t0 < 60000:
		await M.get_tree().process_frame
	await _shot("w5_there")
	await M._wait(0.3)
	await _shot("w5_there_b")
	await M._wait(0.9)
	await _shot("w6_level")
	_line(not M.is_home(M.place) and h.visible and h.scene_pace <= 0.0 and h.scene_pace == 0.0, "through it: %s, level %d, he is seen and free" % [M.place, PR.level(M)])
	var C = load("res://scripts/check_one_run.gd").new()
	C.M = M
	C.h = h
	var down: bool = await C._beat_boss()
	var HW = M.home_way
	while HW.state == "":
		await M.get_tree().process_frame
	M.sight.see_all()
	h.world = M._free_near(HW.at + Vector2(2.6, 2.0))
	h._place()
	for q in [["w7_cracks", 1.9], ["w8_tears", 2.45], ["w9_open", 4.0]]:
		while HW.t < q[1]:
			await M.get_tree().process_frame
		await _shot(q[0])
	C._tidy()
	_line(down and HW.open(), "its boss down, the light stands open: %s" % HW.state)
	t0 = Time.get_ticks_msec()
	while HW != null and is_instance_valid(HW) and HW.state == "open" and Time.get_ticks_msec() - t0 < 30000:
		_stick(HW.at - h.world)
		await M.get_tree().process_frame
	_stick(Vector2.ZERO)
	await M._wait(0.45)
	await _shot("wa_taken")
	while not M.is_home(M.place) and Time.get_ticks_msec() - t0 < 60000:
		await M.get_tree().process_frame
	for q in [["wb_out", 0.5], ["wc_out", 0.35], ["wd_out", 0.6], ["we_out", 1.0], ["wf_out", 1.6]]:
		await M._wait(q[1])
		await _shot(q[0])
	var P2 = M.town.portal
	_line(M.is_home(M.place) and h.visible and h.scene_pace == 0.0 and P2 != null and P2._spoils.is_empty() and M.town.way_out.settled(),
		"home: %s at %s, seen, free, nothing fell out (%d), next level %d, %s" % [M.place, h.world.snapped(Vector2(0.1, 0.1)), P2._spoils.size() if P2 != null else -1, PR.level(M), M.portal["card"]])
	await M._wait(3.0)
	_line(P2.state == "still", "and it does not turn while he stands there: %s" % P2.state)
