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
##   burn    THE FIRST BURN (loot.gd burn_tut_offered): when the armourer has it for him and when not; used, the plain weapon and the lesson, by taps on the
##           screen; SKIP; once to whoever plays; his line when there is one; in all three towns nothing of it over the wheel
##   dust    every place as level 7, the big ones as their own, some lower and past 20: what its boss leaves of runedust, whether it has a stronghold; one of
##           them struck down and the dust walked to; a stronghold's own dust as before; the portal off; and what ten levels bring by 20,000 deals
##   music   (music.gd LENT) thirty levels of three deals, each with its song: none silent, none the one before; the towns and the last hall; and, with a
##           screen or without, the five places that lend one really come to: which file runs, where it is, walking and in a fight; the switch off: silent
##   names   everywhere a floor is named; alone in its run (after `saves` it meets the hero that one left)
##   rise    (`--card=archive --lv=15 --cls=warrior`) that level gone to, its boss met: his entrance; the hero falls in the fight, is asked, stands up where he lies,
##           walks off and back: the entrance once and no more, the fight goes on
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
	# (the save kept, the app closed and opened: `--only=portalsave --what=fire_first|fire_first_back|fire_hall|fire_hall_back`: check_no_fire_wall.gd)
	if str(main._arg("what")).begins_with("fire_") and not get_script().resource_path.ends_with("check_no_fire_wall.gd"):
		await load("res://scripts/check_no_fire_wall.gd").new().run(main, hero, "")
		return
	M = main
	h = hero
	for w in (M._arg("what") if M._arg("what") != "" else "deal,saves,chain").split(","):
		await call("_" + w)
	print("PORTALRUN DONE %d lines, %d wrong %s" % [n, bad.size(), bad])


func _deal() -> void:
	var wrong := {"first": 0, "fifth": 0, "again": 0, "shuffle": 0, "late": 0, "whole": 0}
	var at2 := {}
	var cards: Array = PR.cards()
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
	# (nor one that shares a kind of foe with the first: who_lives.gd)
	var W := preload("res://scripts/who_lives.gd")
	var kin: int = cards.filter(func(c): return c != "prison" and not PR.CARDS[c].get("late", false) and W.ON and W.share("prison", c)).size()
	_line(at2.size() == cards.size() - 1 - late - kin, "%d cards; level 2 may be any of %d: %s" % [cards.size(), at2.size(), at2])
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
		ok = ok and town == (PR.home_name() if PR.home_name() != "" else "rim" if q[1] > 0 else ("camp" if q[0] >= 11 else "town")) and M.loot.gold == 77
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
			M.go_portal()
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
		var town: String = PR.home_name() if PR.home_name() != "" else "rim" if lv >= 20 else ("camp" if lv >= 10 else "town")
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
		h.world = M._free_near(PR.Furnace.side["at"] + PR.Furnace.side["way"] * 7.0)
		h._place()
		M.sight.see_all()
		await M._wait(1.0)
		await M._snap("%s/look_%s_gate_after.png" % [M._arg("shots"), card])


## `--what=trip --deck=furnace,pinewood,pit,yard`: each a level from its boss's last blow to town: he falls by the hero's own blows, the way
## home rises where he fell, he walks onto it, he is home, the next level dealt. (`--lv=13`: from that level on; 2 without it)
func _trip() -> void:
	_put({"cls": "warrior", "level": 6, "way": 2, "cleared": 1, "depth": 1, "oneLife": true, "ring": true, "asked": true})
	M.loot.taught = true
	h.walked = 1000.0
	var C = load("res://scripts/check_one_run.gd").new()
	C.M = M
	C.h = h
	var lv := int(M._arg("lv")) if M._arg("lv") != "" else 2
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
		# (one that flies is out of this hand's reach for longer than it tries: once more, and what it was at)
		if not down and C._boss() != null:
			b = C._boss()
			print("PORTALRUN    %s not down yet: %s, life %d of %d, shield %d, waits %s, his words %s" % [b.kind, b.state, b.life, b.max_life, b.shield, b.waits, b.words])
			# (one blow is enough then: it is the way home that is asked after)
			b.life = 1.0
			down = await C._beat_boss()
			if card == "millrace" and down and C._boss() != null:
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


func _rise() -> void:
	var card: String = M._arg("card")
	var lv := int(M._arg("lv")) if M._arg("lv") != "" else 2
	_put({"cls": M._arg("cls") if M._arg("cls") != "" else "warrior", "level": lv, "way": lv, "cleared": lv - 1, "depth": lv, "oneLife": true, "ring": true, "asked": true})
	M.loot.taught = true
	h.walked = 1000.0
	var C = load("res://scripts/check_one_run.gd").new()
	C.M = M
	C.h = h
	M.portal = {"level": lv, "card": card, "deck": ["ward", "gate"], "last": card}
	M.way_depth = lv
	M._build(M.home_place(), "start")
	M._arrived()
	await M._wait(0.3)
	M.go_warp("floor%d" % PR.floor_of(M))
	await M._wait(1.5)
	var b = C._boss()
	h.unhurt = true
	h.world = M._spot_near(b.world, 9.2, b.world)
	h._place()
	# (each time his entrance begins, by the clock of this check)
	var came: Array = []
	var was := [false]
	var clock := [0.0]
	var look := func() -> void:
		clock[0] += M.get_process_delta_time()
		var on: bool = is_instance_valid(b) and b.cine != null and is_instance_valid(b.cine) and not b.cine.waiting
		if on and not was[0]:
			came.append(snappedf(clock[0], 0.1))
		was[0] = on
	M.get_tree().process_frame.connect(look)
	var toward := func() -> void:
		var g: Vector2 = b.world - h.world
		h.auto_dir = Vector2((g.x - g.y) * 32.0, (g.x + g.y) * 16.0).normalized()
	while clock[0] < 60.0 and (came.is_empty() or was[0] or b.waits):
		if came.is_empty():
			toward.call()
		else:
			h.auto_dir = Vector2.ZERO
		await M.get_tree().process_frame
	h.auto_dir = Vector2.ZERO
	var long: float = clock[0]
	await M._wait(4.0)
	var there: Vector2 = h.world
	# (he falls as in play, and is asked)
	h.stays_down = true
	h.unhurt = false
	h._invuln = 0.0
	h.life = 0.0
	h._fall()
	var t := 0.0
	while t < 6.0 and (M._revive == null or M._revive.state != "asking"):
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	var asked: bool = M._revive != null and M._revive.state == "asking"
	await M._wait(1.5)
	if asked:
		M._revive.press("yes")
	await M._wait(1.0)
	var up: bool = h.alive and h.world.distance_to(there) < 3.0
	h.unhurt = true
	await M._wait(5.0)
	h.world = M._spot_near(b.world, 9.2, b.world)
	h._place()
	await M._wait(2.0)
	for i in 180:
		toward.call()
		await M.get_tree().process_frame
	h.auto_dir = Vector2.ZERO
	await M._wait(6.0)
	M.get_tree().process_frame.disconnect(look)
	_line(came.size() == 1 and asked and up and not b.dead and not b.waits, "level %d, %s (%s): his entrance begun at %s, over at %.1f s; fallen: asked %s, up where he lay %s; the fight goes on %s" % [
		lv, card, b.kind, came, long, asked, up, not b.dead and not b.waits])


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
	var all: Array = Array(M._arg("deck").split(",")) if M._arg("deck") != "" else PR.in_deck() + ["lair", "fen", "archive", "tower"]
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
			# (the Drowned Eye lies out of the water for moments only, and this hand does not wait for them: his fight brought to its end, eye_feast_boss.gd)
			var eye = C._boss() if not down else null
			if eye != null and eye.h2 != null and eye.h2.has_method("to_the_end"):
				eye.h2.to_the_end(eye)
				down = await C._beat_boss()
			# (the Princess dances out of this hand's reach for longer than it tries: once more, and what she was at)
			if not down and C._boss() != null:
				var b = C._boss()
				print("PORTALRUN    %s not down yet: %s, life %d of %d, waits %s" % [b.kind, b.state, b.life, b.max_life, b.waits])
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
	# (his first burn, which the armourer offers whoever has words and a piece, is no quest: `burn`)
	M.loot.burn_tut = "done"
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
		M.go_portal()
		await C._go(8.0, func() -> bool: return not M.is_home(M.place) and not M._going)
		var there: bool = M.place == "floor%d" % f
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
	if not PR.Furnace.side.is_empty():
		h.world = M._free_near(PR.Furnace.side["at"] + PR.Furnace.side["way"] * (7.0 if PR.Furnace.turned else 11.0))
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
	_put({"cls": M._arg("cls") if M._arg("cls") != "" else "warrior", "level": 6, "way": mini(lv, 20), "cleared": lv - 1, "depth": mini(lv, 20), "oneLife": true, "ring": true, "asked": true,
		"endless": maxi(0, lv - 20)})
	M.portal = {"level": lv, "card": card, "deck": ["ward", "gate", "yard"], "last": card, "talk": {"met": true, "trip": true, "wheel": true, "big": lv}}
	if lv > 20:
		M.endless_floor = PR.floor_of(M)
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
	if HW == null:
		return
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
	_line(M.is_home(M.place) and h.visible and h.scene_pace == 0.0 and P2 != null and M.town.way_out.settled(),
		"home: %s at %s, seen, free, next level %d, %s" % [M.place, h.world.snapped(Vector2(0.1, 0.1)), PR.level(M), M.portal["card"]])
	await M._wait(3.0)
	_line(P2.state == "still", "and it does not turn while he stands there: %s" % P2.state)


const TownTalk := preload("res://scripts/town_talk.gd")
var _lines: Array = []       # (every line said: [who, the line, where])


## All of what is said that is not in town_talk.json; and what of a list came again before all of it had been said.
func _by_the_book(L: Array) -> Array:
	var out: Array = []
	var known := {}
	for who in TownTalk.D():
		for k in (TownTalk.D()[who] if TownTalk.D()[who] is Dictionary else {"": TownTalk.D()[who]}):
			for e in (TownTalk.D()[who][k] if k != "" else TownTalk.D()[who]):
				known[str(e["say"])] = str(e.get("who", who))
	for q in L:
		# (a line with a name filled in, {boss}, {place}, {word}: by what stands round the name)
		var fits := func(l: String) -> bool:
			return known[l] == str(q[0]) and str(q[1]).matchn(l.replace("{boss}", "*").replace("{place}", "*").replace("{word}", "*"))
		if not known.keys().any(fits):
			out.append(q)
	return out


## He walks up to the wordsmith (round the ring's stones) and uses him; the talk tapped through, line by line. What was said.
func _hear_him(shots := "") -> Array:
	var at: Vector2 = M.town.smith_at()
	var T = M.town
	var spot: Vector2 = at + (h.world - at).normalized() * 1.2
	if not await _walk(spot, 0.6, 5.0):
		h.world = M._free_near(at + Vector2(1.2, 1.0))
		h._place()
	await M._wait(0.3)
	var asked: String = str(T.prompt[1])
	if asked != "hear":
		return ["asked for: %s; he at %s, the wordsmith at %s, near %s; alive %s, pace %s, paused %s, open \"%s\", inventory %s, due %s" % [T.prompt, h.world, at, T.station_near(), h.alive, h.scene_pace, M.get_tree().paused, M._mini.open, M._inv.visible, T.talker.due()]]
	if shots != "":
		await _shot(shots + "_mark")
	await M.get_tree().process_frame
	Input.action_press("interact")
	await M.get_tree().process_frame
	Input.action_release("interact")
	return await _tap_through(shots)


## A hero's first talk, that opens by itself.
func _hear_first(shots := "") -> Array:
	var t := 0.0
	while not M.talk_up() and t < 5.0:
		# (a page the one before him left open)
		M.loot.offer = ""
		if M._inv.visible:
			M._inv.toggle()
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	return await _tap_through(shots)


## The talk that is up, tapped through, line by line. What was said.
func _tap_through(shots := "") -> Array:
	var out: Array = []
	var k := 0
	# (a question of his is answered by whoever asked for the talk)
	while M.talk_up() and k < 12 and not M.talk._asks():
		var P = M.talk
		out.append(str(P.lines[P.at]))
		_lines.append([P.who, str(P.lines[P.at]), "talk"])
		if shots != "":
			await _shot("%s_%d" % [shots, k])
		var t0 := Time.get_ticks_msec()
		while P.t < 0.4 and Time.get_ticks_msec() - t0 < 5000:
			await M.get_tree().process_frame
		P.on()
		await M.get_tree().process_frame
		k += 1
	return out


## What has been said over the heads since it was last asked.
func _overheard() -> Array:
	var L: Array = M._speech.heard.filter(func(q): return str(q[0]) in ["wordsmith", "armourer", "mystic", "stranger"])
	M._speech.heard.clear()
	for q in L:
		_lines.append([q[0], q[1], M.place])
	return L.map(func(q): return q[1])


## A lesson he is asked about: NOT NOW.
func _not_now() -> void:
	if M.talk_up() and not M.talk.choices.is_empty():
		M.talk._choose(M.talk.choices[-1])


## Through the wheel, as one goes: up to it, till the level is there. `slow`: he stops first where he is told of it.
func _through() -> bool:
	var P = M.town.portal
	var front := Vector2(P.at.x - 0.2, P.at.y + 2.6)
	h.world = M._free_near(Vector2(P.at.x + 1.7, P.at.y + 5.2))
	h._place()
	await M._wait(8.0)
	_not_now()
	await _walk(front, 0.3)
	# (he only stands there: the wheel stays still till it is asked)
	await M._wait(1.5)
	_line(M.town.portal.state == "still", "before the wheel, not touched: it is %s" % M.town.portal.state)
	M.town.way_out.ask()
	preload("res://scripts/check_warp_hand.gd").plain(M)
	var t0 := Time.get_ticks_msec()
	while M.is_home(M.place) and Time.get_ticks_msec() - t0 < 60000:
		await M.get_tree().process_frame
	await M._wait(1.0)
	if M.is_home(M.place):
		var W = M.town.way_out
		print("PORTALRUN    not through: the wheel %s, he %.1f from it at %s, pace %s, alive %s; armed %s, going %s, coming %s; the game %s, ahead %s; paused %s, page %s, inventory %s" % [M.town.portal.state, W.far(), h.world, h.scene_pace, h.alive, W._asked, W.going, W._coming,
			M._going, M.ahead.going if M.ahead != null else "-", M.get_tree().paused, M._mini.open, M._inv.visible])
	return not M.is_home(M.place)


## Its boss struck down, the light walked into, thrown home.
func _win(C) -> bool:
	var down: bool = await C._beat_boss()
	# (the pair of the Millrace; one who hides from the check's hand for a while)
	for i in 3:
		if C._boss() != null and not C._boss().dead:
			down = await C._beat_boss()
	var home: bool = await C._walk_home()
	# (a word taken up in the same step opens its page: put by, and on)
	if not home:
		await C._go(8.0, func() -> bool: C._tidy(); return M.is_home(M.place) and not M._going)
		home = M.is_home(M.place)
	await C._go(6.0, func() -> bool: return M.town != null and M.town.way_out != null and M.town.way_out.settled() and h.visible)
	if not (down and home):
		var b = C._boss() if not M.is_home(M.place) else null
		print("PORTALRUN    not won: down %s, home %s; %s; the light %s; hero %s alive %s pace %s; paused %s, inventory %s" % [down, home, "" if b == null else "%s life %.0f of %.0f, state %s, waits %s, at %s" % [b.kind, b.life, b.max_life, b.state, b.waits, b.world],
			M.home_way.state if M.home_way != null else "", h.world, h.alive, h.scene_pace, M.get_tree().paused, M._inv.visible])
	return down and home


## So many seconds, whatever page opens by itself put by.
func _rest(C, secs: float) -> void:
	await C._go(secs, func() -> bool: C._tidy(); return false)


## `--what=plays --to=6`: A NEW HERO, as he plays: level 1 with its stone, the town and the first talk, the word, the wheel, level 2, the talk after it,
## 3, 4, before the fifth, the Fleshmancer, the first meld, 6; then he falls for good, and the next hero's first words.
func _plays() -> void:
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	PR.dice = int(M._arg("seed")) if M._arg("seed") != "" else 7
	var to := int(M._arg("to")) if M._arg("to") != "" else 6
	var ask: Array = Array(M._arg("deck").split(",")) if M._arg("deck") != "" else []
	M.set_class(M._arg("cls") if M._arg("cls") != "" else "warrior", true)
	M.portal = {}
	M._one_life_new()
	M.loot.taught = true
	h.walked = 1000.0
	var C = load("res://scripts/check_one_run.gd").new()
	C.M = M
	C.h = h
	var o: Array = M.open_at()
	_line(o == ["town", "start"], "a new hero opens in town: %s" % [o])
	M.loot.ring_lit = false
	M._build(o[0], o[1])
	M._arrived()
	var L: Array = await _hear_first("p2_talk")
	_line(L.size() == 7 and L[0].begins_with("You're here about") and L[3].begins_with("You get one life"), "the first talk, by itself: %s" % [L])
	await M._wait(1.0)
	_line(_overheard().any(func(q): return str(q).begins_with("The portal is ready")), "and the way to the light")
	var gone: bool = await _through()
	_line(gone and M.place == "floor1" and PR.name_here(M) == "Floor 1, the Warden's Tomb", "through the wheel into level 1: %s, %s; %s" % [M._hud.floor_card.get("name"), M._hud.floor_card.get("level"), PR.name_here(M)])
	_line(M.loot._body == null, "no fallen wordsmith in level 1")
	# (`--deck=yard,furnace`: these come first)
	if not ask.is_empty():
		M.portal["deck"] = ask + (M.portal["deck"] as Array).filter(func(c): return not ask.has(c))
	var won: bool = await _win(C)
	_line(won and M.place == "town" and PR.level(M) == 2, "level 1 won, thrown home: %s, next level %d" % [M.place, PR.level(M)])
	await M._wait(4.0)
	var early := _overheard()
	_line(early.is_empty() and M.town.talker.due() == "trip", "nobody calls over before the talk (%s); it waits: %s" % [early, M.town.talker.due()])
	await _shot("p1_home")
	var early_burn: bool = M.loot.burn_tut_offered() or M.quest610.givers().has("armourer")
	L = await _hear_him("p5_trip")
	_line(L.size() == 1, "after the first trip: %s" % [L])
	await M._wait(1.2)
	await _shot("p3_gives")
	# (THE FIRST WORD'S LESSON, word_lesson.gd: he asks, SHOW ME, the word comes, and it is gone through)
	var word_why: String = await _smith_lesson("word")
	_line(M.loot.ring_lit, "the stone handed in after it, the ring lit")
	_line(word_why == "", "the word comes and he asks: shown it to the end%s" % ["" if word_why == "" else ": " + word_why])
	await M._wait(4.0)
	early_burn = early_burn or M.loot.burn_tut_offered() or M.quest610.givers().has("armourer")
	_line(true, "as he gives the word: %s" % [_overheard()])
	var burnt := 0
	for lv in range(2, to + 1):
		if M.loot.meld == "stone":
			# (the Meldstone, after the third: loot.gd _first_stone)
			_line(lv == 4 and M.quest610.givers() == ["wordsmith"] and M.quest610.dust == 1, "home from level %d with the Meldstone and runedust %d; the mark stands over %s" % [lv - 1, M.quest610.dust, M.quest610.givers()])
			var at: Vector2 = M.town.smith_at()
			h.world = M._free_near(at + Vector2(1.2, 1.0))
			h._place()
			await _rest(C, 0.4)
			var asked: String = M.town.prompt[1]
			M.town._do("meld")
			# (THE FIRST MELD'S LESSON, meld_lesson.gd)
			var meld_why: String = await _smith_lesson("meld")
			_line(asked == "meld" and M.loot.meld == "open" and meld_why == "", "the Meldstone given (%s), and he asks: shown it to the end%s" % [asked, "" if meld_why == "" else ": " + meld_why])
			await _rest(C, 4.0)
		if lv == 5:
			await _shot("p6_before")
		var nx: Dictionary = PR.next(M)
		var there: bool = await _through()
		_line(there and PR.level(M) == lv, "level %d, %s: through the wheel to %s; on the way: %s" % [lv, nx["name"], M.place, _overheard()])
		if not there:
			return
		won = await _win(C)
		var pushed: String = "" if M.town == null or M.town.talker == null else str(M.town.talker.due())
		_line(won and PR.level(M) == lv + 1, "level %d won, home in %s, the next %d; a talk waits: \"%s\"" % [lv, M.place, PR.level(M), pushed])
		if lv >= 2:
			var at: Vector2 = M.town.smith_at()
			h.world = M._free_near(at + Vector2(3.0, 0.5))
			h._place()
			await _rest(C, 3.0)
			await _shot("p7_home_%d" % lv)
			await _rest(C, 7.0)
			# (THE FIRST BURN: home from level 2, whatever runes he has; never after level 1)
			if burnt == 0 and M.loot.burn_tut_offered():
				var stands := [M.quest610.givers(), "the talk due: %s" % M.town.talker.due(), M.guide.banner(false), "level %d, %d attribute points, %d talents" % [M.loot.level, M.loot.points, h.talents.size()]]
				print("PORTALRUN    home from level %d stands: %s" % [lv, stands])
				var why: String = await _burn_lesson("p7_burn")
				burnt = lv
				_line(why == "", "home from level %d: the armourer shows him how a word is burned onto gear%s" % [lv, "" if why == "" else ": " + why])
			elif burnt == 0 and lv >= 3:
				print("PORTALRUN    he does not ask after level %d: %s" % [lv, M.loot.words])
			for who in ["armourer", "mystic", "stranger"]:
				h.world = M._free_near(M._speech._where(M.town, who) + Vector2(0.6, 1.8))
				h._place()
				await _rest(C, 3.5)
				if lv == 3:
					await _shot("p7_%s" % who)
				await _rest(C, 5.5)
			var o4 := _overheard()
			# (not each of them each time)
			# (the wordsmith alone: the others say nothing till they are chosen, town_talk.gd)
			_line(o4.size() >= 1, "in town: %s%s" % [o4, "" if o4.size() >= 1 else "; paused %s, open \"%s\", inventory %s, talk %s, settled %s, going %s, title %s, line %s" % [M.get_tree().paused, M._mini.open, M._inv.visible,
				M.talk_up(), M.town.way_out.settled(), M._going, M._title, M._speech.talk_line]])
	if to >= 2:
		_line(burnt == 2 and not early_burn and M.loot.burn_tut == "done" and not M.loot.burn_tut_offered(), "the first burn was shown once, after level %d: %s" % [burnt, M.loot.burn_tut])
	# HE FALLS FOR GOOD, and the next one's first words
	M.deaths += 1
	M.portal = {}
	M.set_class("mage", true)
	M._one_life_new()
	h.walked = 1000.0
	for k in ["ring_lit", "quest_given"]:
		M.loot.set(k, false)
	M.loot.quest = ""
	M.loot.cleared = 0
	M.way_depth = 1
	PR.of(M)
	M._build("town", "start")
	M._arrived()
	# (a new game begins with nobody in the middle of a sentence)
	M._speech.talk_line = {}
	M.loot.meld = ""
	L = await _hear_first("p9_next")
	_line(L.size() in [2, 7] and TownTalk.list_of("wordsmith.next").any(func(e): return e["say"] == L[0]), "the next hero's first talk: %s%s" % [L, "" if L.size() in [2, 7] else "; level %d, due \"%s\", newcomer %s, settled %s, still %.1f, going %s, inventory %s, open \"%s\", alive %s, line %s, curtain %.1f, given %.1f" % [PR.level(M), M.town.talker.due(),
		M.town.way_out.newcomer(), M.town.way_out.settled(), M.town.talker._still, M._going, M._inv.visible, M._mini.open, h.alive, M._speech.talk_line, M._curtain.color.a, M.town.given_at]])
	var off := _by_the_book(_lines)
	_line(off.is_empty(), "%d lines said, every one of them picked: %s" % [_lines.size(), off])
	var twice: Array = []
	for i in _lines.size():
		for j in range(maxi(0, i - 3), i):
			if _lines[i][1] == _lines[j][1]:
				twice.append(_lines[i][1])
	_line(twice.is_empty(), "none of them twice close by: %s" % [twice])


## `--what=first`: A NEW HERO'S FIRST MINUTE from the start screen's card on, as a thumb would play it, a picture of each step; `--next=1`: one who comes
## after a fallen one. In town between the ring and the wheel; the first talk by itself; only the thumb's ghost; the wheel; level 1; home; the wordsmith.
func _first() -> void:
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	var after: bool = M._arg("next") == "1"
	var C = load("res://scripts/check_one_run.gd").new()
	C.M = M
	C.h = h
	h.walked = 0.0
	M.portal = {}
	if after:
		M.deaths = maxi(1, M.deaths)
	M.loot.ring_lit = false
	M.loot.quest = ""
	M.loot.quest_given = false
	M._title_picked(M._arg("cls") if M._arg("cls") != "" else "warrior", "normal", "town")
	var W = M.town.portal
	var out = M.town.way_out
	var t := 0.0
	var opened := -1.0
	var over: Array = []
	while t < 6.0 and opened < 0.0:
		await M.get_tree().process_frame
		t += 1.0 / 30.0
		if M.talk_up():
			opened = t
		elif t > 0.3:
			over = _on_screen(over)
	await _shot("f1_town")
	_line(M.place == "town" and opened > 0.8 and opened < 2.5, "a new hero stands in town; the first talk opens by itself after %.1f s" % opened)
	var ring: Vector2 = _screen(M.town.smith_at())
	var wheel: Vector2 = W.get_global_transform_with_canvas() * W.middle()
	var view: Vector2 = h.get_viewport_rect().size
	_line(Rect2(Vector2.ZERO, view).grow(-60).has_point(ring) and Rect2(Vector2.ZERO, view).grow(-110).has_point(wheel) and ring.x < _screen(h.world).x and wheel.x > _screen(h.world).x,
		"he stands between the ring (%s) and the wheel (%s) on a screen of %s, %.1f tiles from it" % [ring.round(), wheel.round(), view, out.far()])
	_line(over.is_empty() if not after else true, "nothing on the screen before it: %s" % [over])
	var L: Array = []
	var k := 0
	var pos0: float = W.pos
	# (a question of his is answered by whoever asked for the talk)
	while M.talk_up() and k < 12 and not M.talk._asks():
		var P = M.talk
		L.append(str(P.lines[P.at]))
		for i in 21:
			await M.get_tree().process_frame
		await _shot("f2_talk_%d" % k)
		P.on()
		await M.get_tree().process_frame
		k += 1
	_line(L.size() in [2, 7] and (L[0].begins_with("You're here about") != after), "the first talk: %s; the wheel went round by %.1f stones" % [L, W.pos - pos0])
	over = []
	var ghost := false
	for i in 24:
		await M.get_tree().process_frame
		ghost = ghost or out.hint().contains("PORTAL" if M._touch.on else "MOVE")
		if i > 8:
			over = _on_screen(over)
	await M._wait(0.6)
	await _shot("f3_walk")
	for q in 3:
		await M._wait(0.4)
		await _shot("f3_walk_%d" % q)
	var fingers: bool = M._touch != null and M._touch.on
	if fingers:
		M._touch.on = false
	_line(str(M._speech.talk_line.get("text", "")).begins_with("The portal is ready"), "over his head: %s; the thumb's ghost: %s" % [M._speech.talk_line.get("text", "-"), ghost])
	_line(over.is_empty() if not after else true, "nothing else on the screen: %s" % [over])
	if after:
		# (the stash is his to open before he goes)
		var st: Array = M.town.data["stations"].filter(func(q): return str(q["kind"]) == "stash")
		h.world = M._free_near(Vector2(st[0]["x"], st[0]["y"]) + Vector2(0.4, 1.0))
		h._place()
		await M._wait(0.6)
		await _shot("f3_stash")
		_line(str(M.town.prompt[1]) == "stash" and M._hud.stage > 0.9 and M._hud.shown_banner.is_empty(), "the stash before level 1: %s" % [M.town.prompt])
		h.world = M._free_near(Vector2(W.at.x, W.at.y) + out.FIRST)
		h._place()
	var turned := -1.0
	var worst: Array = []
	t = 0.0
	var shot := {}
	while M.is_home(M.place) and t < 14.0:
		if is_instance_valid(W) and W.state == "still" and out.near():
			out.ask()
		_stick(Vector2(W.at.x - 0.2, W.at.y + 2.6) - h.world if is_instance_valid(W) and h.world.distance_to(Vector2(W.at.x - 0.2, W.at.y + 2.6)) > 0.3 and not out.going else Vector2.ZERO)
		await M.get_tree().process_frame
		t += 1.0 / 30.0
		if is_instance_valid(W) and W.state != "still" and turned < 0.0:
			turned = t
		if turned >= 0.0 and t - turned > 0.3 and M.is_home(M.place) and is_instance_valid(M.town) and not (M.ahead != null and M.ahead.going):
			worst = _on_screen(worst)
		for q in [0.5, 2.0, 3.1, 3.6]:
			if turned >= 0.0 and t - turned > q and not shot.has(q):
				shot[q] = true
				await _shot("f4_wheel_%.1f" % q)
	_stick(Vector2.ZERO)
	if fingers:
		M._touch.on = true
	_line(turned >= 0.0 and worst.is_empty(), "the wheel turns after %.1f s, and nothing but the place's name is on the screen: %s" % [turned, worst])
	await M._wait(1.2)
	await _shot("f5_level")
	_line(M.place == "floor1" and PR.level(M) == 1 and M._hud.stage > 0.9 and M._hud.shown_banner.get("text", "").find("MOVE") < 0, "level 1: %s; the screen's things are back; the line at the top: %s" % [PR.name_here(M), M._hud.shown_banner])
	await M._wait(3.5)
	await _shot("f5_level_2")
	_line(M._hud.shown_banner.get("text", "").find("MOVE") < 0, "and later: %s" % [M._hud.shown_banner])
	h.unhurt = true
	M.loot.taught = true
	var won: bool = await _win(C)
	_line(won and PR.level(M) == 2 and M.town.talker.due() == "trip" and M._speech.quip.is_empty(), "level 1 won, home; what waits: \"%s\"; nothing of his own said over the wheel (%s)" % [M.town.talker.due(), M._speech.quip])
	var early := 0.0
	t = 0.0
	while t < 3.0 and M._hud.shown_banner.is_empty():
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	early = t
	await _shot("f6_home")
	await M._wait(1.0)
	await _shot("f6_home_2")
	_line(early > 0.9 and early < 2.5 and str(M._hud.shown_banner.get("sub", "")) != "", "%.1f s after he stands: %s" % [early, M._hud.shown_banner])
	L = await _hear_him("f7_trip")
	_line(L.size() == 1 and str(L[0]).begins_with("You killed the boss"), "the talk after it: %s" % [L])
	await M._wait(1.4)
	await _shot("f8_gives")
	var t9 := 0.0
	while not M.talk_up() and t9 < 8.0:
		await M.get_tree().process_frame
		t9 += 1.0 / 30.0
	_line(M.loot.ring_lit and M.talk_up() and str(M.talk.lines[0]).begins_with("Your first power word is") and M.talk.choices == ["SHOW ME", "NOT NOW"], "the stone given, the ring lit, the first word; %s" % [M._speech.talk_line.get("text", "-")])


## `--what=rings`: where he comes in, each place, once the light has shut behind him: no ring of before in the ground (rings_<card>.png), and where the way went on.
func _rings() -> void:
	_put({"cls": "warrior", "level": 6, "way": 1, "cleared": 0, "depth": 1, "oneLife": true, "ring": true, "asked": true})
	M.loot.taught = true
	h.walked = 1000.0
	for card in (Array(M._arg("deck").split(",")) if M._arg("deck") != "" else PR.in_deck().filter(func(c): return c != "hold") + ["lair", "fen", "archive", "tower"]):
		M.portal = {"level": 7, "card": card, "deck": ["ward", "gate"], "last": card, "talk": {"met": true, "trip": true, "wheel": true}}
		M.way_depth = 7
		M.loot.cleared = 6
		M._build(M.home_place(), "start")
		M._arrived()
		await M._wait(0.3)
		M.go_warp("floor%d" % PR.floor_of(M))
		h.unhurt = true
		await M._wait(0.2)
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m) and not m.boss:
				M._monsters.list.erase(m)
				m.queue_free()
		await M._wait(5.0)
		M._hud.card_only = false
		await M.get_tree().process_frame
		await _shot("rings_%s" % card)
		var place = M.look.anew if M.look != null else null
		var lit: Array = []
		if place != null:
			for k in ["_way", "_dais", "_dais_at", "_ways"]:
				for q in (place.get(k) if place.get(k) is Array else [place.get(k)]):
					if q is Node2D and is_instance_valid(q) and q.modulate.a > 0.0 and q.is_visible_in_tree():
						lit.append(k)
		_line(lit.is_empty() and M._hud.self_modulate.a > 0.9, "%s: painted anew %s; rings still lit: %s; the screen's things there: %s (%.1f, a scene %s, boss ends %s, drawn %s)" % [card, place != null, lit, M._hud.visible, M._hud.self_modulate.a,
			preload("res://scripts/boss_cine.gd")._on, M._hud.boss_ends(), M._hud.is_visible_in_tree()])
		var on = M.map.ways.get("onward") if M.map.get("ways") is Dictionary else null
		if on is Dictionary:
			h.world = M._free_near(Vector2(float(on["x"]), float(on["y"])) + Vector2(1.0, 1.0))
			h._place()
			await M._wait(1.5)
			await _shot("rings_%s_on" % card)


func _screen(w: Vector2) -> Vector2:
	return M.town.get_global_transform_with_canvas() * preload("res://scripts/iso.gd").to_screen(w.x, w.y)


## What is on the screen beside the picture itself, added to `was`.
func _on_screen(was: Array) -> Array:
	var out := was.duplicate()
	for q in [["the screen's own things", M._hud.self_modulate.a], ["the map", M._mini.modulate.a], ["the names", M.town._names.modulate.a], ["a line", 1.0 if not M._speech.talk_line.is_empty() and M.town.portal.state != "still" else 0.0]]:
		if float(q[1]) > 0.05 and not out.has(q[0]):
			out.append(q[0])
	return out


## `--what=names --lv=7 --card=pinewood`: everywhere a floor is named, a picture and its words: on the level the pause panel and the fall; the start
## screen and the cards by a save on the level, in town, of another hero, from before the portal; the third town's record stone.
func _names() -> void:
	var lv := int(M._arg("lv")) if M._arg("lv") != "" else 7
	var card: String = M._arg("card") if M._arg("card") != "" else "pinewood"
	_put({"cls": "warrior", "level": 12, "way": lv, "cleared": lv - 1, "depth": lv, "oneLife": true, "ring": true, "asked": true})
	M.portal = {"level": lv, "card": card, "deck": ["ward", "gate", "yard"], "last": card, "talk": {"met": true, "trip": true, "wheel": true}}
	M.loot.taught = true
	h.walked = 1000.0
	h.unhurt = true
	M.go_warp("floor%d" % PR.floor_of(M))
	await M._wait(1.0)
	var want := "Floor %d, %s" % [lv, preload("res://scripts/phone_words.gd").running(PR.name_of(card))]
	_line(M._hud._place_name() == want and PR.name_here(M) == want, "where he is: %s" % M._hud._place_name())
	M._mini.show_panel("pause")
	await M._wait(0.3)
	await _shot("n1_pause")
	M._mini.set("open", "")
	M.get_tree().paused = false
	var run: Dictionary = _file(Save.run_of(M))
	run["keep"] = {"place": "floor%d" % PR.floor_of(M)}
	run["portal"] = _file(M.portal)
	var town_run: Dictionary = run.duplicate(true)
	town_run.erase("keep")
	var old := {"cls": "mage", "level": 9, "way": 12, "cleared": 11}
	var old_mid := {"cls": "ranger", "level": 9, "way": 12, "cleared": 11, "keep": {"place": "floor12"}}
	var far := {"cls": "ranger", "level": 40, "way": 20, "cleared": 22, "endless": 3}
	var R = M.OneRun
	_line(R.line_of(M, run) == "Hero level 12, " + want and R.line_of(M, town_run) == "Hero level 12, Floor %d" % lv, "his line: \"%s\"; in town \"%s\"" % [R.line_of(M, run), R.line_of(M, town_run)])
	_line(R.line_of(M, old) == "Hero level 9, Floor 12" and R.line_of(M, old_mid).begins_with("Hero level 9, Floor 12, ") and R.line_of(M, far) == "Hero level 40, Floor 23",
		"saved before the portal: \"%s\"; halfway \"%s\"; past 20 \"%s\"" % [R.line_of(M, old), R.line_of(M, old_mid), R.line_of(M, far)])
	_line(R.way_name(M) == "Floor %d" % lv and M.endless_name(3) == "Floor 23", "the way: %s; past 20: %s" % [R.way_name(M), M.endless_name(3)])
	# (the fall: what its screen says)
	M.fall_lost = {}
	var D: Dictionary = M.death_info()
	_line(str(D["rows"]).contains("Fell on " + want) and str(D["rows"]).contains("hero level 12"), "the fall: %s" % [D["rows"]])
	var OL := preload("res://scripts/one_life.gd")
	var said: Array = OL.told("normal") + [OL.once(), preload("res://scripts/pages_anew.gd")._no_word()]
	_line(said.all(func(l): return not str(l).to_lower().contains("level") and not str(l).contains("satchel")), "one life, the way up again, the Lexicon with nothing in it: %s" % [said])
	M._mini.show_panel("death")
	await M._wait(1.5)
	await _shot("n2_fall")
	M._mini.set("open", "")
	M.get_tree().paused = false
	# (the start screen, and the cards)
	M._restored = run
	M.Save.others = {"mage": old, "ranger": old_mid}
	M.title_up("town")
	await M._wait(1.5)
	await _shot("n3_start")
	var ts = M._title.get_child(0)
	print("PORTALRUN    the start screen: %s; the cards: %s" % [ts.resume, ts.saves])
	if ts.has_method("_new_hero"):
		ts._new_hero()
	else:
		ts._pressed("new")
	await M._wait(1.0)
	await _shot("n4_cards")
	M._title.queue_free()
	M._title = null
	M.get_tree().paused = false
	# (the third town: its record stone, its wheel's name)
	M.endless = 3
	M.endless_floor = 7
	M.best_endless = 4
	M.portal = {"level": 23, "card": "ledge", "deck": [], "last": "ledge", "talk": {"met": true, "trip": true, "wheel": true}}
	M._build("rim", "start")
	M._arrived()
	await M._wait(1.0)
	_line(M.town.rim_node.record_line().begins_with("FLOOR 23"), "the record stone: %s; the names in town: %s" % [M.town.rim_node.record_line(), M.town.names_now().map(func(q): return q["text"])])
	await _shot("n5_rim")
	M._build("camp", "start")
	M.endless = 0
	await M._wait(0.5)
	_line(true, "the names in the camp: %s" % [M.town.names_now().map(func(q): return q["text"])])
	await _shot("n6_camp")


## `--what=wakes --cls=mage --card=lair`: whether a card's boss wakes to one who fights from afar: the hero set `--far=8` tiles from him, striking.
func _wakes() -> void:
	var card: String = M._arg("card") if M._arg("card") != "" else "lair"
	_put({"cls": M._arg("cls") if M._arg("cls") != "" else "mage", "level": 6, "way": 5, "cleared": 4, "depth": 5, "oneLife": true, "ring": true, "asked": true})
	M.portal = {"level": 5, "card": card, "deck": ["ward"], "last": card, "talk": {"met": true, "trip": true}}
	M.loot.taught = true
	h.unhurt = true
	M.go_warp("floor%d" % PR.floor_of(M))
	await M._wait(1.0)
	var b = null
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			b = m
	h.world = M._free_near(b.world + b.face * float(M._arg("far") if M._arg("far") != "" else "8"))
	h._place()
	var was: float = b.life
	for k in 10:
		h._turn((b.world - h.world).normalized())
		h.auto_attack = true
		await M._wait(1.5)
		print("PORTALRUN    %.1f s: he %.1f tiles off, state %s, waits %s, life %.0f of %.0f, sees %s" % [k * 1.5 + 1.5, h.world.distance_to(b.world), b.state, b.waits, b.life, was, M.sees(h.world, b.world)])
	h.auto_attack = false


# --- THE APP TRULY CLOSED between (`--only=portalsave --what=app1` to `app6`, tools/portal_life_check.sh): the save alone goes from one to the next ---

func _hand():
	var C = load("res://scripts/check_one_run.gd").new()
	C.M = M
	C.h = h
	C.R = M._revive
	if M._touch != null:
		M._touch.on = false
	h.walked = 1000.0
	return C


func _title_says() -> String:
	return M._title.get_child(0).resume if M._title != null else "no start screen"


## A new hero from the start screen: in town, his first talk opens by itself; the app closed in the middle of it.
func _app1() -> void:
	var C = _hand()
	h.walked = 0.0
	M._title_picked("warrior", "normal", "town")
	await C._go(4.0, func() -> bool: return M.talk_up())
	_line(M.place == "town" and PR.level(M) == 1 and M.talk_up(), "a new hero picked: in town, the first talk opens by itself")
	if M.talk_up():
		M.talk.on()
	await C._close()
	var r: Dictionary = C._run_kept()
	_line(int(r["portal"]["level"]) == 1 and not r["portal"]["talk"].get("met", false), "THE APP CLOSED in the middle of it: kept")


## GATE LEVERS NOBODY CAN MISS (lever_names.gd): `--what=lever`: level 5 as floor5v4_n2, its gate seen, SAVE AND EXIT (the game's scene laid afresh, and this begun
## again by it), CONTINUE: the gate still told of, its lever on his map, and pulled, gone from it.
static var gate_at := Vector2.INF
func _lever() -> void:
	const D := preload("res://scripts/doors.gd")
	var C = _hand()
	var on_map := func() -> bool: return M._mini.plain._marks().any(func(q): return q[0] == "lever")
	if gate_at != Vector2.INF:
		var says := _title_says()
		await C._opened(5, "he stood")
		await C._go(1.0)
		h = M.hero
		h.unhurt = true
		var ps: Array = D.levers_waiting(M.map)
		_line(ps.size() == 1 and h.world.distance_to(gate_at) < 4.0 and on_map.call(), "CONTINUE (%s): %.1f tiles from the gate, the lever on his map" % [says, h.world.distance_to(gate_at)])
		if ps.is_empty():
			return
		h.world = Vector2(ps[0]["x"], ps[0]["y"]) + Vector2(1.0, 0.0)
		h._place()
		await C._go(2.0)
		_line(int(ps[0]["state"]) == 1 and not on_map.call() and M._place.get_node("LeverNames").shown.is_empty(), "pulled: its mark and its label gone")
		return
	M._title_picked("warrior", "normal", "town")
	await _hear_first()
	M.portal["level"] = 5
	M.portal["card"] = "lair"
	M.visit_keep = {"place": "floor5", "seed": 4242, "layout": "floor5v4_n2"}
	await M.go_to("floor5", "down")
	h = M.hero
	h.unhurt = true
	await C._go(0.5)
	var ls: Array = D.levers_waiting(M.map)
	var g: Dictionary = D.gates_of(M.map, ls[0])[0]
	gate_at = Vector2(g["middle"]["x"], g["middle"]["y"])
	_line(not on_map.call(), "level 5: its lever not yet on his map")
	h.world = M._free_near(gate_at + (Vector2(0.0, 1.8) if g.get("alongX", false) else Vector2(1.8, 0.0)))
	h._place()
	await C._go(1.0)
	_line(g.get("told", false) and on_map.call(), "%.1f tiles from the gate: told of it, the lever on his map" % h.world.distance_to(gate_at))
	_line(M.save_and_exit(), "SAVE AND EXIT")
	var loop = Engine.get_main_loop()
	for i in 900:
		await loop.process_frame
		if not is_instance_valid(M) or not M.is_inside_tree():
			return


## Opened again: the talk again; through the wheel; closed in the middle of level 1.
func _app2() -> void:
	var C = _hand()
	h.walked = 0.0
	var says := _title_says()
	M._resume()
	var L: Array = await _hear_first()
	_line(says.ends_with(", Floor 1") and M.place == "town" and L.size() in [2, 7], "the start screen: %s; the first talk comes again: %d lines" % [says, L.size()])
	var there: bool = await _through()
	_line(there and M.place == "floor1" and M._hud._place_name() == "Floor 1, the Warden's Tomb", "through the wheel: %s" % M._hud._place_name())
	var dead: int = await C._fight(12.0)
	await C._close()
	var r: Dictionary = C._run_kept()
	_line(dead > 0 and r["keep"]["place"] == "floor1" and int(r["portal"]["level"]) == 1, "THE APP CLOSED on it, %d slain: kept" % dead)


## Opened again there; its boss, its stone; home; the talk, the word; closed in town.
func _app3() -> void:
	var C = _hand()
	var says := _title_says()
	await C._opened(1, "he stood")
	_line(says.ends_with("Floor 1, the Warden's Tomb") and M.place == "floor1", "the start screen: %s" % says)
	h.unhurt = true
	var won: bool = await _win(C)
	_line(won and M.place == "town" and PR.level(M) == 2 and M.town.talker.due() == "trip" and M.loot.ring_due(), "level 1 won, thrown home; the talk after it waits, and the first word after that")
	var L: Array = await _hear_him()
	await C._go(9.0, func() -> bool: return M.talk_up() and not M.talk.choices.is_empty())
	_not_now()
	C._tidy()
	_line(L.size() == 1 and M.loot.ring_lit and M.talk_said.size() >= 7, "%d lines; the word given; what was said is remembered (%s)" % [L.size(), M.talk_said.keys()])
	await C._close()
	var r: Dictionary = C._run_kept()
	_line(int(r["portal"]["level"]) == 2 and str(r["portal"]["card"]) == str(M.portal["card"]), "THE APP CLOSED in town: level 2 is %s" % r["portal"]["card"])


## Opened in town: the same card; no talk twice; through; closed in the boss's fight.
func _app4() -> void:
	var C = _hand()
	var was: Dictionary = C._run_kept()["portal"]
	var says := _title_says()
	M._resume()
	await C._go(1.0)
	_line(M.place == "town" and PR.level(M) == 2 and M.portal["card"] == was["card"] and M.portal["deck"] == was["deck"], "opened in town (%s): level 2 is still %s, his deck as it was" % [says, M.portal["card"]])
	_line(says.ends_with(", Floor 2") and M.town.talker.due() == "" and not M.talk_up(), "where it leads the start screen does not say: %s; nothing told twice" % says)
	h.unhurt = true
	var there: bool = await _through()
	var b = C._boss()
	h.world = M._free_near(b.world + b.face * 3.0)
	h._place()
	b.waits = false
	b.wake_up()
	b.life = b.max_life * 0.6
	await C._go(2.0)
	await C._close()
	var r: Dictionary = C._run_kept()
	_line(there and int(r["portal"]["level"]) == 2 and r["keep"]["place"] == M.place and r["portal"]["talk"].get("met", false), "THE APP CLOSED in its boss's fight: %s, %s" % [r["keep"]["place"], PR.name_in(r)])


## Opened in it: he falls to him, rises, wins; level 3; falls and falls again: lost.
func _app5() -> void:
	var C = _hand()
	var says := _title_says()
	var f := int(str(C._run_kept()["keep"]["place"]).trim_prefix("floor"))
	await C._opened(f, "he stood")
	_line(C._boss() != null and PR.level(M) == 2, "opened in the boss's fight (%s): he is there" % says)
	_line(await C._falls(true) and await C._asked(), "he falls: the question")
	await C._go(1.2)
	C.R.press("yes")
	await C._go(6.0, func() -> bool: return h.alive)
	_line(h.alive and absf(h.life / h.max_life - 0.5) < 0.05, "he rises, %d%% of his life" % roundi(100.0 * h.life / h.max_life))
	h.unhurt = true
	var won: bool = await _win(C)
	_line(won and PR.level(M) == 3 and M.risen_on == "", "level 2 won all the same, home; the rise his again")
	C._tidy()
	# (a piece for the next one)
	if M.loot.bag.is_empty():
		M.loot.bag.append(null)
	for s in M.loot.gear:
		if M.loot.gear[s] is Dictionary:
			M.loot.bag[0] = M.loot.gear[s].duplicate(true)
	M.loot.stash_item(0)
	_line(await _through(), "level 3, %s" % PR.name_here(M))
	h.unhurt = false
	_line(await C._falls() and await C._asked(), "he falls")
	await C._go(1.2)
	C.R.press("yes")
	await C._go(6.0, func() -> bool: return h.alive)
	await C._go(2.4)
	_line(await C._falls() and await C._lost(), "he falls again, for good: %s" % [M.death_info()["rows"]])
	var file: Dictionary = Save.read()
	_line(file.get("run") == null and file["meta"].has("townTalk") and int(file["meta"]["deaths"]) == 1, "the save: no run, %d fallen, what was said in town kept" % int(file["meta"]["deaths"]))


## The next hero: in town, the first words to him by themselves, the stash with what was put by.
func _app6() -> void:
	var C = _hand()
	M._title_picked("mage", "normal", "town")
	var L: Array = await _hear_first()
	_line(M.place == "town" and PR.level(M) == 1 and M.portal["talk"].get("after", false) and L.size() in [2, 7] and TownTalk.list_of("wordsmith.next").any(func(e): return e["say"] == L[0]), "the next hero, in town, his first talk: %s" % [L])
	_line(M.loot.stash.any(func(it): return it != null) and M._hud.stage > 0.9, "the stash holds what was put by, and is his before level 1 (the screen's things are there)")
	h.unhurt = true
	_line(await _through() and M.place == "floor1", "through the wheel: %s" % PR.name_here(M))
	var won: bool = await _win(C)
	_line(won and M.town.talker.due() == "trip", "level 1 won; the talk after it waits")
	await C._close()


## The switch off, that save opened: he stands where the way before has him. (`--run=1` without `--portalrun=1`.)
func _app7() -> void:
	var C = _hand()
	var says := _title_says()
	M._resume()
	await C._go(1.0)
	_line(not PR.on() and M.is_home(M.place) and M.way_down() == 2 and M.town.way_out == null and M.town.portal == null and M._way != null, "the switch off: \"%s\"; in %s, the way down leads to floor %d, no wheel" % [says, M.place, M.way_down()])


## An old save (`--old=<file>`: docs/audit/2026-12-26/portal-run/old_saves), opened with the portal on: his level, his town, the talk, and through.
func _app8() -> void:
	var C = _hand()
	var r: Dictionary = C._run_kept()
	var says := _title_says()
	M._resume()
	await C._go(1.0)
	if M._mini.open != "":
		print("PORTALRUN    he is told: %s" % M._mini.open)
		M.one_life_told()
		M._mini.show_panel("")
	h.unhurt = true
	# (he wakes in the one town there is, whichever he had, what is his with him)
	var chest: Array = (Save.read().get("meta", {}).get("stash", []) as Array).filter(func(it): return it is Dictionary)
	_line(M.place == "town" and int(M.loot.gold) == int(r.get("gold", 0)) and M.loot.stash.filter(func(it): return it != null).size() == chest.size(), "he wakes in %s, %d gold, %d things in his chest" % [M.place, M.loot.gold, chest.size()])
	var n: int = 20 + int(r.get("endless", 0)) if int(r.get("endless", 0)) > 0 else clampi(maxi(int(r.get("way", 1)), int(r.get("cleared", 0)) + 1), 1, 20)
	var there := true
	var L: Array = []
	C._tidy()
	if n == 1:
		L = await _hear_first()
	else:
		L = await _hear_him()
	C._tidy()
	there = await _through()
	_line(PR.level(M) == n and there and L.size() in [2, 7], "an old save, way %s cleared %s endless %s (%s): level %d, %s; the first talk %d lines" % [r.get("way"), r.get("cleared"), r.get("endless", 0), says, PR.level(M), M.place, L.size()])


## `--what=home`: HOME IS ALWAYS THE FIRST TOWN: from level 11 on and past 20 as before; who stands there, what is sold, what is said, what is heard, what is not found
## any more; the flag for the other two.
func _home() -> void:
	var L = M.loot
	# (all that is said to him from here on)
	var said := {}
	M.get_tree().process_frame.connect(func() -> void:
		for t in L.msgs:
			said[str(t["text"])] = true)
	for q in [[10, "lair"], [11, "ward"], [15, "archive"], [16, "garden"], [21, "ledge"], [23, "yard"], [26, "keep"]]:
		var lv: int = q[0]
		if M._arg("lv") != "" and not M._arg("lv").split(",").has(str(lv)):
			continue
		M._build("town", "start")
		var run := {"cls": "warrior", "level": 14, "way": mini(lv, 20), "cleared": lv - 1, "depth": mini(lv - 1, 20), "oneLife": true, "ring": true, "asked": true, "gold": 4321}
		if lv > 20:
			run.merge({"endless": lv - 20, "endlessFloor": PR.card(q[1])["floor"], "steps": [1, 1], "plan": ["fire"] if lv == 23 else []}, true)
		_put(run)
		M.portal = {"level": lv, "card": q[1], "deck": ["sewers", "gate"], "last": "prison", "talk": {"met": true, "trip": true, "wheel": true, "big": lv}}
		L.taught = true
		L.burn_tut = "done"
		if lv > 20:
			M.endless_floor = PR.card(q[1])["floor"]
		h.walked = 1000.0
		var chest := {"slot": "ring", "icon": "ring", "name": "HIS RING", "rarity": 1, "value": 10}
		L.stash[0] = chest
		var o: Array = M.open_at()
		M._speech.heard.clear()
		M._build(o[0], o[1])
		M._arrived()
		h.unhurt = true
		await M._wait(2.5)
		var names: Array = M.town.names_now().map(func(e): return e["text"])
		_line(M.place == "town" and L.gold == 4321 and is_same(L.stash[0], chest), "level %d: he wakes in %s, his gold (%d) and his chest with him" % [lv, M.place, L.gold])
		_line(names.has("PORTAL: FLOOR %d" % lv) and ["wordsmith", "armourer", "mystic", "stranger"].all(func(w): return M._speech._where(M.town, w) != null) and names.any(func(t): return str(t).contains("STASH")), "level %d: over the wheel and over them: %s" % [lv, names])
		_line(L.power() == (lv - 1 if lv <= 20 else M.endless_power()) and not L.shops["armourer"].is_empty() and M.music._place == "town", "level %d: what is sold is as strong as %d; heard: %s" % [lv, L.power(), M.music._place])
		await _shot("h_%d" % lv)
		if lv in [10, 11, 23, 26]:
			# (through the wheel, and home again; a page that a word taken up before has opened put by)
			var C = load("res://scripts/check_one_run.gd").new()
			C.M = M
			C.h = h
			await _rest(C, 1.0)
			var there: bool = await _through()
			_line(there and PR.level(M) + maxi(0, int(M.endless) - (1 if M.endless > 0 else 0)) >= mini(lv, 20) and M.place == "floor%d" % PR.card(q[1])["floor"], "level %d: through the wheel to %s; burned into it: %s" % [lv, M.place, M.dungeon_words])
			if lv == 23:
				_line(M.dungeon_words == ["fire"] and M.plan.is_empty(), "what he had laid on the Rim's gate before is in this level, once")
				var got := {}
				for i in 4000:
					for w in L.drops_at(L.power()):
						got[w] = true
				_line(["chains", "siege", "toll", "crown"].all(func(w): return not got.has(w)) and got.has("greed"), "nobody finds a word that only the Rim's door takes; %d others" % got.size())
			for m in M._monsters.list.duplicate():
				if is_instance_valid(m) and not m.boss:
					M._monsters.take_off(m)
				elif is_instance_valid(m):
					# (whether he can beat him is not what is asked here)
					m.max_life = 200.0
					m.life = 200.0
			var won: bool = await _win(C)
			_line(won and M.place == "town", "level %d won: home in %s" % [lv, M.place])
			if lv == 10:
				_line(int(Save.meta_of(M)["quarters"]) == 1 and M.shards._things.is_empty() and M.shards._sheet == null, "the great boss's piece is his (%d), and nothing of it is seen" % int(M.quarters))
			await _shot("h_%d_home" % lv)
	# (a hero who holds one of the four from before)
	var W := preload("res://scripts/words.gd")
	L.words["chains"] = 1
	var texts: Array = said.keys() + [L.burn_problem("chains", "weapon"), W.socket_problem([null], "chains"), str(M._inv._hud["words"]["chains"]), JSON.stringify(W.word("chains")),
		JSON.stringify(W.data()["page"]), JSON.stringify(W.data()["words"]), M.welcome_line()]
	var re := RegEx.create_from_string("(?i)\\b(rim|rim's|camp|tablet|shard \\d)\\b")
	var bad: Array = texts.filter(func(t): return re.search(str(t)) != null).map(func(t): return re.search(str(t)).get_string() + " in: " + str(t).left(120))
	_line(bad.is_empty() and L.burn_problem("chains", "weapon") == "No use for now", "no text speaks of the camp, the Rim or the pieces: %d said to him, the words' pages; a door word he holds: %s, %s %s" % [said.size(), L.burn_problem("chains", "weapon"), W.word("chains")["frontText"], bad])
	print("PORTALRUN    said: %s" % [said.keys()])
	L.words.erase("chains")
	# (the last hall, from here and back)
	var pages: Array = preload("res://scripts/words.gd").data()["lexPages"].map(func(g): return str(g["name"]))
	_line(not pages.has("DOOR") and preload("res://scripts/door_words.gd").live().is_empty(), "nor does the Lexicon ask for one: %s" % [pages])
	_line(PR.home_name() == "town" and PR.HOME == 1, "one const: HOME %d" % PR.HOME)
	for t in [[2, "camp"], [3, "rim"], [0, "rim" if M.endless > 0 else "camp"], [1, "town"]]:
		PR.home_town = t[0]
		_line(M.home_place() == t[1], "--hometown=%d: %s" % [t[0], M.home_place()])
	PR.home_town = PR.HOME


## `--what=esc`: a talk left by Esc (a phone's back button), by SKIP, by a tap where the panel is not; nothing else of the screen answers under it.
func _esc() -> void:
	_put({"cls": "warrior", "level": 2, "way": 2, "cleared": 1, "depth": 2, "oneLife": true, "ring": true, "asked": true})
	M._one_life_new()
	M.loot.taught = true
	h.walked = 1000.0
	for how in ["esc", "skip", "tap"]:
		M._mini.show_panel("")
		M.portal = {"level": 2, "card": "yard", "deck": ["ward"], "last": "prison"}
		M._build("town", "start")
		M._arrived()
		h.world = M._free_near(M.town.smith_at() + Vector2(1.3, 0.4))
		h._place()
		await M._wait(0.6)
		await M.get_tree().process_frame
		Input.action_press("interact")
		await M.get_tree().process_frame
		Input.action_release("interact")
		await M._wait(0.6)
		var P = M.talk
		var up: bool = M.talk_up() and M.get_tree().paused and not M._hud.visible
		var at := 0
		if how == "esc":
			preload("res://scripts/back_button.gd").pressed(M)
		else:
			await _shot("esc_" + how)
			for k in (5 if how == "tap" else 1):
				var ev := InputEventMouseButton.new()
				ev.button_index = MOUSE_BUTTON_LEFT
				ev.pressed = true
				ev.position = P.position + (P._skip.get_center() if how == "skip" else Vector2(300, 120))
				M.get_viewport().push_input(ev, true)
				await M._wait(0.1)
				at = k + 1
		await M._wait(0.4)
		_line(up and not M.talk_up() and not M.get_tree().paused and M._hud.visible and M._mini.open == "" and not M._inv.visible and h.scene_pace == 0.0, "%s: it was up (%s); gone (%s) after %d; the game goes on (%s), nothing else open (\"%s\")" % [how, up, not M.talk_up(), at, not M.get_tree().paused, M._mini.open])
	# (a test hero's town)
	M.trial = 4
	M.portal = {}
	M._build("town", "start")
	await M._wait(0.4)
	_line(M.town.talker.due() == "" and int(PR.next(M)["level"]) == M.way_down(), "a test hero: no talk waits; the wheel leads him to floor %d, %s" % [M.way_down(), PR.next(M)["name"]])


## `--what=said`: the box over a head from wherever he stands, in the three towns: before the turning wheel, at the way in, by the mystic; with and without
## something said at the left. (Pictures.)
func _said() -> void:
	_put({"cls": "warrior", "level": 6, "way": 7, "cleared": 6, "depth": 7, "oneLife": true, "ring": true, "asked": true})
	M._one_life_new()
	M.loot.taught = true
	h.walked = 1000.0
	var long: String = TownTalk.list_of("mystic")[0]["say"]
	var short: String = TownTalk.list_of("wordsmith.portal")[1]["say"]
	for q in [["town", 7, "hall"], ["camp", 12, "camp"], ["rim", 23, "rim"]]:
		M.endless = maxi(0, int(q[1]) - 20)
		M.portal = {"level": q[1], "card": "pinewood", "deck": ["ward"], "last": "yard", "talk": {"met": true, "trip": true, "wheel": true, "big": q[1]}}
		M._build(q[0], "start")
		M._arrived()
		M.town.talker._said_now = {"wordsmith": true, "armourer": true, "mystic": true, "stranger": true}
		await M._wait(0.4)
		M._speech.talk("wordsmith", long)
		await M._wait(0.5)
		await _shot("s_%s_1" % q[2])
		var P = M.town.portal
		h.world = Vector2(P.at.x - 0.2, P.at.y + 2.6)
		h._place()
		M.town.way_out.ask()
		M._speech.talk("wordsmith", short)
		M.loot.say("The wordsmith gives you a word: POWER.")
		await M._wait(2.2)
		await _shot("s_%s_2" % q[2])
		M.town.portal.rest()
		h.world = M._free_near(M._speech._where(M.town, "mystic") + Vector2(0.4, 2.0))
		h._place()
		M._speech.talk("mystic", long)
		await M._wait(0.8)
		await _shot("s_%s_3" % q[2])
	_line(true, "nine pictures")


# --- THE FIRST BURN ---

## The lesson's own check, its hand on the gear screen (check_burn_tut.gd).
func _burner():
	var B = load("res://scripts/check_burn_tut.gd").new()
	B.M = M
	B.h = h
	B.loot = M.loot
	B.inv = M._inv
	B.B = M.burn_lesson
	return B


func _to_forge() -> void:
	h.world = M._spot_near(_burner()._forge(), 1.4, h.world)
	h._place()
	await M._wait(0.4)


## The button at the foot tapped, or the key.
func _use() -> void:
	await M.get_tree().process_frame
	if M._hud._use_button.has_area():
		await _burner()._hud_tap(M._hud._use_button)
	else:
		Input.action_press("interact")
		await M.get_tree().process_frame
		Input.action_release("interact")
	await M._wait(0.4)


## The wordsmith asks, SHOW ME, and his lesson gone through by taps (check_smith_lessons.gd): "word" or "meld". What went wrong, "" nothing.
func _smith_lesson(kind: String) -> String:
	var B = load("res://scripts/check_smith_lessons.gd").new()
	B.M = M
	B.h = h
	B.loot = M.loot
	B.inv = M._inv
	B.lesson = kind
	B.B = M.word_lesson if kind == "word" else M.meld_lesson
	if not await B._until(func(): return M.talk_up() and not M.talk.choices.is_empty(), 300):
		return "he does not ask (%s, runedust %d)" % [M.town.prompt, M.loot.dust()]
	await B._frames(14)
	await B._choice(0)
	# (what he hands over is on its way first)
	if not await B._until(func(): return B.B.up(), 600):
		return "the lesson does not begin"
	for k in range(1, 9):
		if k > B.B.seq.size():
			break
		if not await B._asked(k):
			return "step %d does not come" % k
		await B._touch_it()
	await M._wait(0.5)
	return "" if M.talk_said.has(B.B.DONE) and not M._inv.visible and not M.get_tree().paused else "not over"


## The armourer used, SHOW ME, and the lesson gone through, each step by a tap on what it shows; the rune kept. What went wrong, "" nothing.
func _burn_lesson(shots := "") -> String:
	var L = M.loot
	var B = _burner()
	await _to_forge()
	if not M.quest610.givers().has("armourer") or str(M.town.prompt[1]) != "firstburn":
		return "no mark, or he is asked for something else: %s, %s" % [M.quest610.givers(), M.town.prompt]
	if shots != "":
		await _shot(shots + "_1_mark")
	var had: int = L.spare()
	await _use()
	if not M.talk_up():
		return "he does not ask"
	await B._choice(0)
	var i: int = B._plain()
	if i < 0 or L.burn_tut != "due":
		return "no plain weapon: %s" % L.burn_tut
	for k in range(1, 7):
		if not await B._asked(k):
			return "step %d does not come" % k
		if shots != "":
			await _shot("%s_%d" % [shots, k + 1])
		await B._do("no" if k == 5 else "")
	await M._wait(0.5)
	if L.burn_tut != "done" or not M.talk_said.has("burnLesson") or L.spare() != had + 1 or M._inv.visible:
		return "%s; runes %d of %d" % [L.burn_tut, L.spare(), had + 1]
	return "" if not M.quest610.givers().has("armourer") else "his mark is still there"


func _burn() -> void:
	var L = M.loot
	var B = _burner()
	M._one_life_new()
	var at := func(town: String, lv: int, words: Dictionary) -> void:
		_put({"cls": M._arg("cls") if M._arg("cls") != "" else "warrior", "level": 6, "way": mini(lv, 20), "cleared": lv - 1, "depth": mini(lv, 20), "oneLife": true, "ring": true, "asked": true, "endless": maxi(0, lv - 20)})
		M.portal = {"level": lv, "card": "pinewood", "deck": ["ward"], "last": "yard", "talk": {"met": true, "trip": true, "wheel": true, "big": lv}}
		L.taught = true
		L.word_tried = true
		L.burn_tut = ""
		L.offer = ""
		h.walked = 1000.0
		h.unhurt = true
		for w in L.words.keys():
			L.words[w] = 0
		for w in words:
			L.words[w] = words[w]
		if h.loadout.fronts(0).is_empty() and h.loadout.behinds(0).is_empty():
			h.loadout.put(0, "front", "power")
		M._build(town, "start")
		M._arrived()
	# --- when he has it for him
	await at.call("town", 2, {"heavy": 1})
	await M._wait(1.0)
	var no: Array = [L.burn_tut_offered()]
	await at.call("town", 3, {})
	await M._wait(1.0)
	var none: bool = L.burn_tut_offered()
	# (a talk waits at the wordsmith: that first)
	M.portal["talk"]["trip"] = false
	M.portal["talk"]["back"] = true
	no.append(L.burn_tut_offered())
	await at.call("town", 3, {"heavy": 1})
	await M._wait(1.0)
	M.practice = true
	no.append(L.burn_tut_offered())
	M.practice = false
	PR.PORTAL_RUN = false
	no.append(L.burn_tut_offered())
	PR.PORTAL_RUN = true
	_line(not no.has(true) and none and L.burn_tut_offered() and M.quest610.givers() == ["armourer"], "he has it for him home from level 2, with a word to spare or none (%s); not after level 1, while a talk waits at the wordsmith, in the practice room, the portal off: %s" % [M.quest610.givers(), no])
	# --- nothing makes him
	await _to_forge()
	await M._wait(6.0)
	_line(L.burn_tut == "" and not M.burn_lesson.up() and not M.talk_up() and not M._inv.visible and B._plain() < 0, "nothing makes him: 6 s beside him, nothing given, nothing told")
	var why: String = await _burn_lesson("b")
	_line(why == "", "used: he asks, the plain weapon, the six steps, the rune kept%s" % ["" if why == "" else ": " + why])
	await _to_forge()
	await _use()
	_line(M._inv.visible and M._inv.shop == "armourer", "used again: his shelves")
	if M._inv.visible:
		M._inv.toggle()
	# --- once to whoever plays, kept with what was said in town
	Save.write(M)
	var file: Dictionary = Save.read()
	_line(str(file["run"].get("burnTut")) == "done" and file["meta"]["townTalk"].has("burnLesson"), "the save: %s, %s" % [file["run"].get("burnTut"), file["meta"]["townTalk"].get("burnLesson")])
	await at.call("town", 6, {"heavy": 1})
	await M._wait(0.6)
	_line(L.burn_tut == "" and not L.burn_tut_offered(), "the next hero has had it")
	# --- in all three towns he has it for him
	for q in [["town", 9], ["camp", 13], ["rim", 23]]:
		M.talk_said.erase("burnLesson")
		await at.call(q[0], q[1], {"heavy": 1})
		await M._wait(1.0)
		var there: bool = L.burn_tut_offered()
		await _to_forge()
		await _use()
		var asks: bool = M.talk_up()
		if asks:
			await B._choice(0)
		_line(there and asks and await B._asked(1), "%s, home from level %d: he asks and shows it" % [M.place, q[1] - 1])
		M.burn_lesson.touch("skip")
		await M._wait(0.3)


# --- NO LEVEL WITHOUT MUSIC ---

func _music() -> void:
	_put({"cls": "warrior", "level": 6, "way": 2, "cleared": 1, "depth": 2, "oneLife": true, "ring": true, "asked": true})
	h.unhurt = true
	var said := FileAccess.open("%s/music.txt" % M._arg("shots"), FileAccess.WRITE)
	for deal in [1, 2, 3]:
		PR.dice = 100 + deal
		PR._rng = null
		M.portal = {}
		var p: Dictionary = PR.of(M)
		var before := ""
		var silent: Array = []
		var twice: Array = []
		var lent := 0
		said.store_line("deal %d" % deal)
		for lv in range(1, 31):
			if lv > 1:
				# (the run closed and opened again between two levels)
				M.portal = JSON.parse_string(JSON.stringify(M.portal))
				p = PR.of(M)
				PR.home(M, lv - 1)
			var f: int = PR.floor_of(M)
			var at: String = "final" if f == PR.LAST_HALL else "f%d" % f
			var s: String = PR.song(M, at)
			if s != PR.song(M, at):
				silent.append("level %d: another at the second asking" % lv)
			if s == "" or not M.music._table.has(s):
				silent.append(lv)
			if s == before:
				twice.append(lv)
			lent += 1 if s != at else 0
			said.store_line("%3d  %-9s %-28s %s%s" % [lv, p["card"], PR.name_of(p["card"]), s, "" if s == at else "  (lent to %s)" % at])
			before = s
		_line(silent.is_empty() and twice.is_empty(), "deal %d, levels 1 to 30: silent %s; the song of the level before %s; lent %d times" % [deal, silent, twice, lent])
	said.close()
	_line(["town", "vellum", "final", "rim"].map(func(q): return PR.song(M, q)) == ["town", "vellum", "final", "town"], "the hall, the camp and the last hall their own; the Rim the hall's")
	PR.Music.LEND = false
	_line(["f16", "f17", "f18", "f19", "f20", "rim"].all(func(q): return PR.song(M, q) == "") and PR.song(M, "f9") == "f9", "the switch off: those as silent as they were, the others with their own")
	PR.Music.LEND = true
	# --- by the ear of the machine
	for q in [["garden", 3], ["masque", 4], ["gallery", 6], ["keep", 7], ["tower", 20], ["pinewood", 8]]:
		_put({"cls": "warrior", "level": 12, "way": q[1], "cleared": q[1] - 1, "depth": q[1], "oneLife": true, "ring": true, "asked": true})
		M.portal = {"level": q[1], "card": q[0], "deck": ["ward", "gate", "yard"], "last": q[0], "talk": {"met": true, "trip": true, "wheel": true, "big": q[1]}}
		M.loot.taught = true
		M._build(M.home_place(), "start")
		M._arrived()
		await M._wait(0.5)
		M.go_portal()
		var t0 := Time.get_ticks_msec()
		while (M.is_home(M.place) or M._going) and Time.get_ticks_msec() - t0 < 60000:
			await M.get_tree().process_frame
		h.unhurt = true
		var from: float = M.music._walk.get_playback_position() if M.music._walk != null else -1.0
		await M._wait(3.0)
		var w = M.music._walk
		var file: String = w.stream.resource_path.get_file() if w != null and w.stream != null else "none"
		var walks: bool = w != null and w.playing and (w.get_playback_position() > from or DisplayServer.get_name() == "headless" and AudioServer.get_driver_name() == "Dummy")
		var pos: float = w.get_playback_position() if w != null else -1.0
		# (a fight may be on as he comes in: then the walk goes on underneath it, silent)
		var loud: float = maxf(w.volume_db if w != null else -99.0, M.music._fight.volume_db if M.music._fight != null else -99.0)
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.boss and not m.dead and not M._monsters.shut_in(m):
				h.world = M._free_near(m.world + Vector2(2.0, 0.0))
				h._place()
				m.wake_up()
				break
		await M._wait(2.5)
		var g = M.music._fight
		var fights: String = g.stream.resource_path.get_file() if g != null and g.stream != null else "none"
		_line(walks and loud > -12.0 and M.music._place != "" and fights != "none" and g.playing and g.volume_db > -12.0 and file.begins_with("music_%s_walk" % M.music._place) and fights.begins_with("music_%s_fight" % M.music._place),
			"%s (%s): %s at %.1f s, %.1f dB; in a fight %s at %.1f s, %.1f dB" % [PR.name_here(M), M.place, file, pos, loud, fights, g.get_playback_position() if g != null else -1.0, g.volume_db if g != null else -99.0])


# --- RUNEDUST ---

func _lying_dust() -> Array:
	return M.quest610._things.filter(func(t): return t["what"] == "dust").map(func(t): return int(t["n"]))


func _dust() -> void:
	var one := int(M.Words.data()["melds"]["tune"]["fleshmancerDust"])
	var all: Array = PR.in_deck().map(func(c): return [c, 7]) + [["lair", 5], ["fen", 10], ["archive", 15], ["tower", 20], ["yard", 2], ["furnace", 4], ["keep", 5], ["gate", 6], ["quarry", 3], ["last", 25]]
	var with_hold: Array = []
	for q in all:
		var lv: int = q[1]
		_put({"cls": "warrior", "level": 9, "way": lv, "cleared": lv - 1, "depth": lv, "oneLife": true, "ring": true, "asked": true})
		M.portal = {"level": lv, "card": q[0], "deck": ["ward", "gate", "yard"], "last": "prison", "talk": {"met": true, "trip": true, "wheel": true, "big": lv}}
		M.loot.taught = true
		h.unhurt = true
		M._build("floor%d" % PR.floor_of(M) if q[0] != "last" else "final", "start")
		M._arrived()
		await M._wait(0.2)
		var holds: int = 0 if M.holds == null or not "st" in M.holds else M.holds.st.size()
		if holds > 0 and not with_hold.has(q[0]):
			with_hold.append(q[0])
		var bosses: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss)
		var left: Array = []
		for b in bosses:
			M.loot.on_kill(b)
			b.dead = true
			left.append(_lying_dust())
		var want: Array = [one] if q[0] == "lair" or lv >= 6 and holds == 0 else []
		_line(not bosses.is_empty() and left.back() == want and (left.size() < 2 or left[0].is_empty()), "%s as level %d: strongholds %d; its boss leaves %s%s" % [q[0], lv, holds, left.back() if not left.is_empty() else "NO BOSS", ", the first of the two %s" % [left[0]] if left.size() > 1 else ""])
	_line(with_hold == ["quarry", "ledge", "canyon", "pinewood", "fen"], "the places with a stronghold: %s" % [with_hold])
	# --- one of them struck down, the dust walked to
	var C = load("res://scripts/check_one_run.gd").new()
	C.M = M
	C.h = h
	for off in [false, true]:
		_put({"cls": "ranger", "level": 9, "way": 7, "cleared": 6, "depth": 7, "oneLife": true, "ring": true, "asked": true})
		M.portal = {"level": 7, "card": "yard", "deck": ["ward", "gate"], "last": "prison", "talk": {"met": true, "trip": true, "wheel": true}}
		M.quest610.dust = 0
		PR.PORTAL_RUN = not off
		M._build("floor2", "start")
		M._arrived()
		h.unhurt = true
		await M._wait(0.4)
		var down: bool = await C._beat_boss()
		await M._wait(4.0)
		var lay := _lying_dust()
		for t in M.quest610._things.duplicate():
			if t["what"] == "dust":
				h.world = M._free_near(t["at"] + Vector2(0.4, 0.4))
				h._place()
				await M._wait(1.0)
		_line(down and M.quest610.dust == (0 if off else one), "the Headsman struck down%s: lying %s, in his hand %d" % [", the portal off" if off else " as level 7", lay, M.quest610.dust])
	PR.PORTAL_RUN = true
	# --- what ten levels bring
	PR.dice = 5
	PR._rng = null
	var floors_with := {"quarry": 1, "ledge": 2, "canyon": 1, "pinewood": 1, "fen": 2}
	var sum := {"boss": 0, "holds": 0, "early": 0, "none": 0}
	var least := 1 << 30
	var most := 0
	for n_ in 20000:
		var p: Dictionary = PR.fresh()
		var b := 0
		var hs := 0
		var early := 0
		for lv in range(1, 11):
			if lv > 1:
				PR.deal(p, lv)
			var c := str(p["card"])
			if c == "lair":
				b += one
			elif lv >= PR.DUST_FROM and not floors_with.has(c):
				b += one
			if floors_with.has(c):
				if lv > 5:
					hs += int(floors_with[c])
				else:
					early += int(floors_with[c])
		sum["boss"] += b
		sum["holds"] += hs
		sum["early"] += early
		sum["none"] += 1 if hs == 2 else 0
		least = mini(least, b)
		most = maxi(most, b)
	print("PORTALRUN    20000 deals, levels 1 to 10: from bosses %.1f runedust (%d to %d); strongholds on levels 6 to 10 %.2f (3, 6 or 9 each), before 6 %.2f; none on 6 to 9 in %.0f%%" % [sum["boss"] / 20000.0, least, most, sum["holds"] / 20000.0, sum["early"] / 20000.0, sum["none"] / 200.0])
