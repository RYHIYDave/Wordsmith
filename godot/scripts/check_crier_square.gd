## THE CRIER'S SQUARE, level 11, card `gate` (his notes while playing, 28 Dec 2026). `--only=criersquare --portalrun=1 --what=<one of these> --shots=<dir>`:
##   deal   two hundred levels dealt as the portal deals them: how many of each floor had the Muffled Bells
##   laid   floors 11 to 15 come to through the portal (`--floors=11,12`): the bells there, how far from his way, and whether its mark comes on the maps as he passes, and leads him to it; struck by his own blow
##   shown       two pictures: its mark come on the map on the way, and close by with its label; the label from eight sides
##   won, lost   the encounter on level 11 played to its end: its label, its lines, the clock, what it leaves (pictures)
##   walk   the whole of level 11 on foot, every room of it: pictures, where he is stopped, what trembles
extends "res://scripts/check_portal_run.gd"


func _line(ok: bool, what: String) -> bool:
	n += 1
	if not ok:
		bad.append(n)
	print("CRIERSQUARE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])
	return ok


func run(main, hero, _d: String) -> void:
	M = main
	h = hero
	match str(M._arg("what")):
		"deal": _count()
		"laid": await _laid()
		"won": await _ring_them(true)
		"lost": await _ring_them(false)
		"shown": await _shown()
		"walk": await _walk_all()
	print("CRIERSQUARE DONE %d/%d%s" % [n - bad.size(), n, "" if bad.is_empty() else " (wrong: %s)" % str(bad)])


## To floor `f` as the portal brings him there.
func _to(f: int) -> void:
	var card := ""
	for D in [PR.CARDS, PR.BIG]:
		for id in D:
			if int(D[id]["floor"]) == f and card == "":
				card = id
	_put({"cls": M._arg("cls") if M._arg("cls") != "" else "warrior", "level": f, "way": f, "cleared": f - 1, "depth": f, "oneLife": true, "ring": true, "asked": true})
	M.portal = {"level": f, "card": card, "deck": [], "last": card}
	M.loot.taught = true
	h.walked = 1000.0
	M._build("town", "start")
	M._arrived()
	await M._wait(0.3)
	M.go_warp("floor%d" % f)
	h.unhurt = true
	var t0 := Time.get_ticks_msec()
	while (M.place != "floor%d" % f or M._going) and Time.get_ticks_msec() - t0 < 90000:
		await M.get_tree().process_frame
	await M._wait(1.0)


func _count() -> void:
	var by := {}
	PR.dice = 77
	for k in 8:
		var p := PR.fresh()
		for lv in range(1, 26):
			p["level"] = lv
			if lv > 1:
				PR.deal(p, lv)
			var f := int(PR.card(str(p["card"]))["floor"])
			if not by.has(f):
				by[f] = [0, 0]
			by[f][0] += 1
			var path := "res://assets/floor%d/monsters.json" % f
			var P := preload("res://scripts/packed.gd")
			if f <= 20 and P.has(path) and (JSON.parse_string(P.text(path)) as Dictionary).has("bells"):
				by[f][1] += 1
	var ks: Array = by.keys()
	ks.sort()
	print("CRIERSQUARE    200 levels dealt: %s" % ", ".join(ks.map(func(f): return "floor %d %d times, the bells %d" % [f, by[f][0], by[f][1]])))
	_line(range(11, 16).all(func(f): return by.has(f) and by[f][0] == by[f][1]), "every level of the city's has the bells in its files")


func _laid() -> void:
	for q in (M._arg("floors") if M._arg("floors") != "" else "11,12,13,14,15").split(","):
		await _to(int(q))
		var B = M.bells
		var road: PackedInt32Array = M._monsters.horde.road if M._monsters.horde != null else PackedInt32Array()
		if B == null or not B.on():
			_line(false, "floor %s, laid by the portal as %s: no bells" % [q, M.files_of(M.place)])
			continue
		var m: Dictionary = B.D["plan"]["muffled"]
		var at := Vector2(m["x"], m["y"])
		var near := INF
		var where := 0
		for i in road.size():
			var p := Vector2(road[i] % M.map.w + 0.5, road[i] / M.map.w + 0.5)
			if p.distance_to(at) < near:
				near = p.distance_to(at)
				where = i
		for x in M._monsters.list.duplicate():
			if is_instance_valid(x) and not x.boss:
				M._monsters.take_off(x)
		if M._hud != null:
			M._hud.floor_card = {}
		if M._monsters.horde != null:
			M._monsters.horde.crowds = []
		M.loot.msgs.clear()
		var marks := func() -> Array: return M._mini.plain._marks().filter(func(k): return k[0] == "bell")
		var before: int = marks.call().size()
		var known := -1
		for i in range(0, road.size(), 3):
			h.world = Vector2(road[i] % M.map.w + 0.5, road[i] / M.map.w + 0.5)
			h._place()
			await M._wait(0.12)
			if B.known:
				known = i
				break
		await M._wait(0.8)
		await M._snap("%s/mark_%s.png" % [M._arg("shots"), q])
		var there: Array = marks.call()
		print("CRIERSQUARE    floor %s: %d bells, asleep; the Muffled Bell at %s, %.1f tiles from his way at its nearest (step %d of %d)" % [q, B.bells_n(), at, near, where, road.size()])
		_line(before == 0 and there.size() == 1 and there[0][1] == at and not B.marked() and M.loot.msgs.is_empty(), "floor %s: no mark as he comes in (%d); at step %d of %d it stands on the maps, at the bell, unseen yet (%s); nothing said (%s)" % [q, before, known, road.size(), there, M.loot.msgs.map(func(x): return x["text"])])
		if there.is_empty():
			continue
		# (and from there on his own feet to where the mark stands, by it alone; then his own blows)
		var A = load("res://scripts/check_all_places.gd").new()
		A._m = M
		A._h = h
		var from: Vector2 = h.world
		var way: Array = A._way(h.world, M._free_near(there[0][1] + Vector2(0.0, 1.4)))
		for i in range(mini(2, way.size() - 1), way.size(), 2) if not way.is_empty() else []:
			await A._to(way[i], false, 4.0)
		if not way.is_empty():
			await A._to(way[-1], false, 4.0)
		var off: float = h.world.distance_to(at)
		var said: Dictionary = B.label()
		h._turn(at - h.world)
		h.auto_attack = true
		var t := 0.0
		while B.phase == "asleep" and t < 6.0:
			await M._wait(0.1)
			t += 0.1
		h.auto_attack = false
		await M._wait(0.4)
		_line(not way.is_empty() and off < 3.0 and said.get("text", "") == "STRIKE THE BELL" and B.phase == "on" and marks.call().is_empty(), "floor %s: walked %d tiles from %s by the mark, %.1f from the bell; over it: %s; his own blow: %s; the mark gone (%s)" % [q, way.size(), from, off, said.get("text", ""), B.phase, marks.call().is_empty()])
		_say_all("struck")


## Two pictures of the bell on level 11, his lessons done and his points spent, nobody about: as its mark comes on the map on his way, and close by with its label; and that its label stays on the glass, clear of its stand
## and of all that is written, from every side of it.
func _shown() -> void:
	var F = load("res://scripts/check_city_stair.gd").new()
	F.M = M
	F.h = h
	F._seasoned()
	load("res://scripts/rift.gd").RIFT = false
	if M._arg("floors") != "":
		await _roofs()
		return
	await _to(11)
	F._seasoned()
	var B = M.bells
	var m: Dictionary = B.D["plan"]["muffled"]
	var at := Vector2(m["x"], m["y"])
	var road: PackedInt32Array = M._monsters.horde.road
	M._monsters.horde.crowds = []
	for x in M._monsters.list.duplicate():
		if is_instance_valid(x) and not x.boss:
			M._monsters.take_off(x)
	var w := 0.0
	while not M._hud.floor_card.is_empty() and w < 12.0:
		await M._wait(0.2)
		w += 0.2
	M.loot.msgs.clear()
	for i in range(0, road.size(), 2):
		h.world = Vector2(road[i] % M.map.w + 0.5, road[i] / M.map.w + 0.5)
		h._place()
		await M._wait(0.1)
		if B.known:
			break
	await M._wait(1.0)
	await M._snap("%s/shown_way.png" % M._arg("shots"))
	_line(B.known and M.loot.msgs.is_empty(), "its mark on the maps as he passes, nothing said")
	var names = M._place.get_node("LeverNames")
	var n := 0
	var bad := []
	for q in [Vector2(3.0, 1.5), Vector2(0, 2.5), Vector2(4, -3), Vector2(6, 6), Vector2(9, 0), Vector2(0, 8), Vector2(9, 9), Vector2(12, 4)]:
		var p: Vector2 = M._free_near(at + q)
		_stand(p, Vector2(-1, -1))
		await M._wait(1.2)
		if n == 0:
			await M._snap("%s/shown_near.png" % M._arg("shots"))
		if names.bell.is_empty():
			print("CRIERSQUARE    from %s: no label (off the screen: %s)" % [p, B.label()])
			continue
		n += 1
		var r: Rect2 = names.bell[0]
		var on: Transform2D = names.get_global_transform_with_canvas()
		var foot: Vector2 = on * (Vector2(M.fx.gx(at.x, at.y), M.fx.gy(at.x, at.y)) * 2.0)
		var up: float = B.label()["up"] * 2.0 * on.get_scale().x
		var ok: bool = M.get_viewport().get_visible_rect().encloses(r) and not r.intersects(Rect2(foot.x - 46.0 * on.get_scale().x, foot.y - up, 92.0 * on.get_scale().x, up)) and not names._glass().any(func(g): return g.intersects(r))
		print("CRIERSQUARE    from %s: %s" % [p, r])
		if not ok:
			bad.append(p)
			await M._snap("%s/shown_bad_%d.png" % [M._arg("shots"), n])
	_line(n >= 4 and bad.is_empty(), "its label from %d sides: whole on the screen, off its stand's roof and what is on the glass; wrong from %s" % [n, bad])
	# (the level left halfway and picked up again: floor_keep.gd)
	var FK := load("res://scripts/floor_keep.gd")
	var kept: Dictionary = FK.of(M)
	B.known = false
	FK._quests_back(M, {"bellKnown": kept["bellKnown"]} if kept.has("bellKnown") else {})
	_line(B.known, "the mark is kept with a level saved halfway")


## (`--floors=12,13`: a picture of each floor's Muffled Bell with its label, and where its foot is on the glass: whether the label hangs just over its roof.)
func _roofs() -> void:
	for q in M._arg("floors").split(","):
		await _to(int(q))
		var m: Dictionary = M.bells.D["plan"]["muffled"]
		var at := Vector2(m["x"], m["y"])
		for x in M._monsters.list.duplicate():
			if is_instance_valid(x) and not x.boss:
				M._monsters.take_off(x)
		M._monsters.horde.crowds = []
		M._hud.floor_card = {}
		_stand(M._free_near(at + Vector2(3, 0)), Vector2(-1, 0))
		await M._wait(1.5)
		await M._snap("%s/roof_%s.png" % [M._arg("shots"), q])
		var names = M._place.get_node("LeverNames")
		var foot: Vector2 = names.get_global_transform_with_canvas() * (Vector2(M.fx.gx(at.x, at.y), M.fx.gy(at.x, at.y)) * 2.0)
		print("CRIERSQUARE    floor %s: foot %s, label %s, its roof said to end %.0f over it" % [q, foot, names.bell, M.bells.label().get("up", -1.0)])


## The encounter on level 11 to its end, by the hero's own blows at the bells: he is set down by each (`_won`: all of them in time; else two, and the clock runs out).
func _ring_them(win: bool) -> void:
	var tag := "won" if win else "lost"
	await _to(int(M._arg("floors")) if M._arg("floors") != "" else 11)
	var B = M.bells
	if B == null or not B.on():
		_line(false, "no bells")
		return
	var plan: Dictionary = B.D["plan"]
	var at := Vector2(plan["muffled"]["x"], plan["muffled"]["y"])
	_stand(at + Vector2(0.0, 2.4), Vector2(0, -1))
	M.loot.msgs.clear()
	await M._wait(1.6)
	await M._snap("%s/%s_0_label.png" % [M._arg("shots"), tag])
	_say_all("before")
	B.struck(at, 0.5)
	await M._wait(1.5)
	await M._snap("%s/%s_1_struck.png" % [M._arg("shots"), tag])
	_say_all("struck")
	var n0: int = B.rung.size()
	var gear := 0
	for i in (n0 if win else 2):
		var b := Vector2(plan["bells"][i]["x"], plan["bells"][i]["y"])
		_stand(M._free_near(b + Vector2(0.0, 1.4)), Vector2(0, -1))
		await M._wait(3.0)
		if i == 1:
			await M._snap("%s/%s_2_ringing.png" % [M._arg("shots"), tag])
		if i == n0 - 1:
			gear = M.loot.drops.size() if "drops" in M.loot else 0
		B.struck(b, 0.5)
		await M._wait(0.6)
		_say_all("bell %d" % (i + 1))
	if win:
		await M._wait(1.0)
		await M._snap("%s/%s_3_end.png" % [M._arg("shots"), tag])
		_line(B.phase == "won" and B.t < B.limit, "all %d bells rung in %.0f of %.0f seconds: %s" % [n0, B.t, B.limit, B.phase])
	else:
		# (the clock is put on to ten seconds before its end: a whole one with the crowd about takes this machine many minutes)
		B.t = maxf(B.t, B.limit - 10.0)
		# (what falls and is trodden on may open a page, which stops the game)
		var t := 0.0
		while B.phase == "on" and t < 30.0:
			await M._wait(0.2)
			t += 0.2
			M.loot.offer = ""
			if M._inv != null and M._inv.visible:
				M._inv.toggle()
			M.get_tree().paused = false
		await M._wait(1.0)
		await M._snap("%s/%s_3_end.png" % [M._arg("shots"), tag])
		_say_all("the clock run out")
		_line(B.phase == "lost", "two of %d rung, the clock run out: %s" % [n0, B.phase])
	await M._wait(5.0)
	_line(B.states.all(func(q): return q != 1 and q != 2), "a while after, the bells hang still: %s" % [B.states])


func _stand(p: Vector2, face: Vector2) -> void:
	h.world = p
	h._turn(face)
	h._place()


func _say_all(when: String) -> void:
	for m in M.loot.msgs:
		if not m.has("told_here"):
			m["told_here"] = true
			print("CRIERSQUARE    (%s) \"%s\"" % [when, m["text"]])


## Every room of level 11 on his own feet, nobody about; each dozen tiles he stands a second: a picture, and what of it goes to and fro (a dot that turns back more than twice in that second).
func _walk_all() -> void:
	load("res://scripts/rift.gd").RIFT = false
	await _to(11)
	var A = load("res://scripts/check_all_places.gd").new()
	A._m = M
	A._h = h
	A._nobody()
	if M._monsters.horde != null:
		M._monsters.horde.crowds = []
	if M._hud != null:
		M._hud.floor_card = {}
	var left: Array = M.map.rooms.map(func(r): return M._free_near(Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)))
	var stuck := 0
	var tiles := 0
	var k := 0
	var since := 99
	var part := int(M._arg("half"))
	while not left.is_empty():
		left.sort_custom(func(a, b): return a.distance_to(h.world) < b.distance_to(h.world))
		var to: Vector2 = left.pop_front()
		var way: Array = A._way(h.world, to)
		if way.is_empty() and h.world.distance_to(to) < 1.5:
			continue
		if way.is_empty():
			_line(false, "no way on foot to %s" % to)
			continue
		var i := mini(3, way.size() - 1)
		while true:
			await A._to(way[i], false, 4.0)
			if h.world.distance_to(way[i]) > 1.6:
				for w in A._way(h.world, way[i]):
					await A._to(w, false, 1.0)
			if h.world.distance_to(way[i]) > 1.6:
				stuck += 1
				print("CRIERSQUARE    STUCK at %s, wanted %s" % [h.world, way[i]])
				h.world = way[i]
				h._place()
			tiles += 3
			since += 3
			if since >= 9:
				since = 0
				await _stop(k)
				k += 1
			if i == way.size() - 1:
				break
			i = mini(i + 3, way.size() - 1)
	_line(stuck == 0, "every room of level 11 on foot: %d tiles, stuck %d times, %d stops" % [tiles, stuck, k])


func _stop(k: int) -> void:
	h.auto_dir = Vector2.ZERO
	await M._wait(0.7)
	await M._snap("%s/walk_%02d.png" % [M._arg("shots"), k])
	var all: Array = []
	for f in 9:
		for q in 3:
			await RenderingServer.frame_post_draw
		var i: Image = M.get_viewport().get_texture().get_image()
		i.convert(Image.FORMAT_L8)
		all.append(i.get_data())
	var w: int = M.get_viewport().get_texture().get_width()
	var H: int = M.get_viewport().get_texture().get_height()
	var cells := {}
	for y in range(0, H, 2):
		for x in range(0, w, 2):
			var j := y * w + x
			var a: int = all[0][j]
			var turns := 0
			var was := 0
			for f in range(1, 9):
				var d: int = int(all[f][j]) - a
				if absi(d) > 24:
					var s := 1 if d > 0 else -1
					if was != 0 and s != was:
						turns += 1
					was = s
					a = all[f][j]
			if turns > 2:
				var c := Vector2i(x / 40, y / 40)
				cells[c] = int(cells.get(c, 0)) + 1
	var out: Array = []
	for c in cells:
		if cells[c] >= 6:
			out.append("%s:%d" % [Vector2i(c.x * 40, c.y * 40), cells[c]])
	print("CRIERSQUARE    stop %02d at %s: to and fro: %s" % [k, h.world.snapped(Vector2(0.1, 0.1)), ", ".join(out) if not out.is_empty() else "nothing"])
