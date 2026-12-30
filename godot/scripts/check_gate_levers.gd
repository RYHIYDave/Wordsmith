## GATE LEVERS NOBODY CAN MISS, THEIR CHECK (lever_names.gd, plain_map.gd, doors.gd): `--only=gatelevers --part=<part> --shots=<dir> --phone=1278x589 --safe=89,0,89,32 --touch=1`
##   look   `--at=floor3v4,floor3v4_n2,...`: each laying: where its gate and its lever are, a picture of the lever as he comes up to it, and how many dots of it the camera sees move as it is pulled
##          (SAVE AND EXIT itself: check_portal_run.gd, `--only=portalsave --what=lever`)
##   chests `--at=floor4v4,...`: beside every chest of the laying in turn, its own monsters about: CHEST over each closed one on the screen that he has seen and over none he has not, or what holds it shut; for a while no label on
##          another, on a monster's name or life, or under the glass; one opened, its label gone; in town none. A picture of the two that stand nearest each other
##   way    one level by touch (`--at=floor5v4_n2`): the gate seen, the mark on both maps, the label on the screen, the lever pulled, all gone, the gate up;
##          and kept halfway with the gate seen, laid again: the mark still there. `--from=10`: how far off he stands as the label's picture is taken
extends "res://scripts/check_menus_anew.gd"

const Doors := preload("res://scripts/doors.gd")
const Iso := preload("res://scripts/iso.gd")
const Keep := preload("res://scripts/floor_keep.gd")
const NewFloor := preload("res://scripts/new_floor.gd")
const CARD := {1: "prison", 2: "yard", 3: "furnace", 4: "ossuary", 5: "lair", 6: "quarry", 7: "ledge", 8: "canyon", 9: "pinewood", 10: "fen", 11: "gate", 12: "sewers", 14: "ward", 16: "garden", 18: "gallery", 19: "keep"}


func _say(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("GATELEVERS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	L = M.loot
	inv = M._inv
	dir = d
	_finger = Control.new()
	M.add_child(_finger)
	h.unhurt = true
	h.walked = 500.0
	L.taught = true
	M.one_told = true
	M._touch.on = true
	NewFloor.on = true
	for at in M._arg("at").split(","):
		await _go_to(at)
		if M._arg("part") == "way":
			await _way_of(at)
		elif M._arg("part") == "chests":
			await _chests_of(at)
		else:
			await _look_at(at)
	if M._arg("part") == "chests":
		await M.go_to("town", "gate")
		await M._wait(0.5)
		var t = M._place.get_node_or_null("LeverNames") if M._place != null else null
		_say(t == null or (t.chests.is_empty() and t.shown.is_empty()), "in town: no label")
	print("GATELEVERS DONE: %d checks, WRONG: %s" % [n, str(bad)])


## The laying `lay` as a level of the portal's, nobody in it (`--foes=1`: its own monsters left in it).
func _go_to(lay: String, kept := {}) -> void:
	if lay == "trollcity":
		await M.go_to(lay, "down")
		await M._wait(0.8)
		return
	var card: String = "mooring" if lay == "mooring" else CARD[int(lay.trim_prefix("floor"))] if lay.trim_prefix("floor").is_valid_int() else CARD[int(lay.trim_prefix("floor").split("v")[0])]
	var f: int = M.PortalRun.card(card)["floor"]
	M.portal = {"level": maxi(f, 6) if card == "mooring" else f, "card": card, "deck": M.PortalRun.in_deck().filter(func(q): return q != card), "last": card}
	M.visit_keep = {"place": "floor%d" % f, "seed": 4242, "layout": lay}
	await M.go_to("floor%d" % f, "down")
	await M._wait(0.6)
	if M._arg("part") != "chests":
		_nobody()


func _nobody() -> void:
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss:
			m.queue_free()
	M._monsters.list = M._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss)


## The way his feet go, a tile at a time (doors open as he comes; a gate that is down is in the way).
func _path(from: Vector2, to: Vector2) -> Array:
	var map = M.map
	var a := int(from.y) * int(map.w) + int(from.x)
	var b := int(to.y) * int(map.w) + int(to.x)
	var came := {a: a}
	var q := [a]
	var i := 0
	while i < q.size() and not came.has(b):
		var c: int = q[i]
		i += 1
		for k in 4:
			var t: int = c + [1, -1, map.w, -map.w][k]
			# (a ledge is gone round by its stairs: floor_map.gd `step`)
			if not map.step.is_empty() and not int(map.step[c]) & (1 << k):
				continue
			if t >= 0 and t < map.walk.size() and not came.has(t) and (map.walkable(t % int(map.w), t / int(map.w)) or t == b):
				came[t] = c
				q.append(t)
	if not came.has(b):
		return []
	var out: Array = []
	var c := b
	while c != a:
		out.push_front(Vector2(c % int(map.w) + 0.5, c / int(map.w) + 0.5))
		c = came[c]
	return out


func _look_at(lay: String) -> void:
	var ls: Array = Doors.levers_waiting(M.map)
	var gates: Array = M.map.doors.filter(func(d): return d["kind"] == "gate")
	if ls.is_empty():
		print("GATELEVERS %s: no lever to pull (%d gates, open %s)" % [lay, gates.size(), gates.map(func(d): return int(d["want"]))])
		return
	for p in ls:
		var at := Vector2(p["x"], p["y"])
		var g: Dictionary = Doors.gates_of(M.map, p)[0]
		var way := _path(M.map.start, at)
		var near: Vector2 = way[maxi(0, way.size() - 5)] if not way.is_empty() else M._free_near(at)
		h.world = near
		h._place()
		h.face = (at - near).normalized()
		await M._wait(0.8)
		M._hud.visible = false
		M._mini.visible = false
		await _shot("look_" + lay)
		var names = M._place.get_node("LeverNames")
		names.visible = false
		await M._wait(0.1)
		var on: Vector2 = names.get_global_transform_with_canvas() * (Vector2(M.fx.gx(at.x, at.y), M.fx.gy(at.x, at.y)) * 2.0)
		var had := await _part(on)
		var still := await _part(on)
		M.look.prop_opened(int(p["i"]))
		await M._wait(0.1)
		var then := await _part(on)
		var moved := 0
		var noise := 0
		for y in had.get_height():
			for x in had.get_width():
				noise += 1 if had.get_pixel(x, y) != still.get_pixel(x, y) else 0
				moved += 1 if had.get_pixel(x, y) != then.get_pixel(x, y) else 0
		M._hud.visible = true
		M._mini.visible = true
		var room := -1
		for i in M.map.rooms.size():
			var r: Dictionary = M.map.rooms[i]
			if Rect2(r["x"], r["y"], r["w"], r["h"]).has_point(at):
				room = i
		print("GATELEVERS %s: gate %.0f, %.0f of room %d; lever %.1f, %.1f in room %d %s; %d steps from the start; %d dots of it move as it is pulled (%d of themselves)" % [lay, g["middle"]["x"], g["middle"]["y"], g["room"], at.x, at.y, room, str(M.map.rooms[room]) .left(120) if room >= 0 else "", way.size(), moved, noise])


func _part(on: Vector2) -> Image:
	await M.get_tree().process_frame
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	return img.get_region(Rect2i(Vector2i(on) - Vector2i(40, 90), Vector2i(80, 110)).intersection(Rect2i(Vector2i.ZERO, img.get_size())))


# --- one level by touch ---

## The thumb on its stick, on along the way to `to`; till he is there, or so many seconds. True: he came there.
func _walk(to: Vector2, within: float, secs := 60.0) -> bool:
	var o: Vector2 = M.get_viewport().get_visible_rect().size * Vector2(0.2, 0.6)
	_touch(o, true)
	var t := 0.0
	var way: Array = []
	var again := 0.0
	while t < secs and h.world.distance_to(to) > within:
		again -= 1.0 / 30.0
		if again <= 0.0 or way.is_empty():
			way = _path(h.world, to)
			again = 1.0
			# (the crowds that come up round him are put away: they would hold him where he is)
			_nobody()
			if way.is_empty():
				break
		while way.size() > 1 and h.world.distance_to(way[0]) < 0.6:
			way.pop_front()
		var step: Vector2 = way[0] - h.world
		_touch(o + Iso.to_screen(step.x, step.y).normalized() * 60.0, true, true)
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	_touch(o, false)
	await M.get_tree().process_frame
	return h.world.distance_to(to) <= within


func _marked() -> bool:
	return M._mini.plain._marks().any(func(q): return q[0] == "lever")


func _on_screen() -> Array:
	return M._place.get_node("LeverNames").shown


func _way_of(lay: String) -> void:
	var p: Dictionary = Doors.levers_waiting(M.map)[0]
	var g: Dictionary = Doors.gates_of(M.map, p)[0]
	var gate := Vector2(g["middle"]["x"], g["middle"]["y"])
	var lever := Vector2(p["x"], p["y"])
	_say(not _marked() and _on_screen().is_empty(), "%s, at the start: no mark, no label" % lay)
	# (set down on the way, eighteen steps before the gate; from there on his own feet, by the thumb)
	var to_lever := _path(M.map.start, lever)
	var before: Vector2 = Vector2.INF
	var bd := INF
	for dy in range(-3, 4):
		for dx in range(-3, 4):
			var q := gate + Vector2(dx, dy)
			var w := _path(M.map.start, q) if M.map.walkable(int(q.x), int(q.y)) else []
			if not w.is_empty() and q.distance_to(gate) < bd and q.distance_to(gate) >= 1.0:
				bd = q.distance_to(gate)
				before = q
	var way := _path(M.map.start, before)
	h.world = way[maxi(0, way.size() - 18)]
	h._place()
	await M._wait(0.3)
	var came: bool = await _walk(before, 1.0)
	await M._wait(0.3)
	var line: String = str(L.log.back()["text"]) if "log" in L and not L.log.is_empty() else ""
	_say(came and g.get("told", false) and _marked(), "by the thumb up to the gate: it is told (%s), the lever marked, %.0f tiles off, seen %s" % [line, h.world.distance_to(lever), M.sight.seen_at(lever)])
	await _shot("way_gate")
	_nobody()
	M._mini.plain.large = true
	await M._wait(0.6)
	_say(M._mini.plain.over.visible and _marked(), "the large map, the lever on it")
	await _shot("large_map")
	M._mini.plain.large = false
	# kept halfway, laid again
	var run: Dictionary = JSON.parse_string(JSON.stringify({"keep": Keep.of(M)}))
	await M.go_to("town", "gate")
	await M._wait(0.3)
	await _go_to(lay)
	_say(not _marked(), "laid anew without what was kept: no mark")
	Keep.put_back(M, run["keep"])
	await M._wait(0.5)
	_nobody()
	p = Doors.levers_waiting(M.map)[0]
	g = Doors.gates_of(M.map, p)[0]
	_say(g.get("told", false) and _marked() and h.world.distance_to(gate) < 4.0, "saved and come back to: he stands at the gate, the lever is marked")
	# to the lever, by the thumb
	var near: Array = _path(h.world, lever)
	if near.size() > 40:
		h.world = near[near.size() - 40]
		h._place()
		await M._wait(0.3)
	var seen_from := [INF]
	var first := func() -> void:
		if not _on_screen().is_empty() and seen_from[0] == INF:
			seen_from[0] = h.world.distance_to(lever)
	M.get_tree().process_frame.connect(first)
	came = await _walk(lever, float(M._arg("from")) if M._arg("from") != "" else 7.0)
	_nobody()
	await M._wait(0.6)
	M.get_tree().process_frame.disconnect(first)
	_say(came and _on_screen().size() == 1 and seen_from[0] > 4.0, "GATE LEVER over it from %.1f tiles off, at %s" % [seen_from[0], str(_on_screen())])
	await _shot("lever_on_screen")
	_nobody()
	await _walk(lever, 1.4)
	await M._wait(1.6)
	_say(int(p["state"]) == 1 and _on_screen().is_empty() and not _marked() and int(g["want"]) == 1 and float(g["open"]) == 1.0, "pulled: the label gone, the mark gone, the gate up")
	await _shot("way_pulled")
	var steps := _path(h.world, gate).size()
	came = await _walk(gate, 0.7, 90.0)
	_say(came, "and he walks through the gate (%d steps to it; %.1f tiles from it, %d steps left, a way %s, alive %s, foes near %d)" % [steps, h.world.distance_to(gate), _path(h.world, gate).size(), not _path(h.world, gate).is_empty(), h.alive,
			M._monsters.list.filter(func(m): return is_instance_valid(m) and m.world.distance_to(h.world) < 3.0).size()])
	if not came:
		await _shot("way_stuck")


# --- the chests ---

func _chests_of(lay: String) -> void:
	var names = M._place.get_node("LeverNames")
	var all: Array = M.map.props.filter(func(p): return p["kind"] == "chest")
	var closed: Array = all.filter(func(p): return int(p["state"]) == 0)
	var held: Array = all.filter(func(p): return int(p["state"]) == 2)
	# (the two nearest each other first: theirs is the picture)
	var near := func(p) -> float: return all.filter(func(q): return not is_same(p, q)).map(func(q): return Vector2(q["x"], q["y"]).distance_to(Vector2(p["x"], p["y"]))).reduce(func(a, b): return minf(a, b), 99.0)
	all.sort_custom(func(a, b): return near.call(a) < near.call(b))
	var early := 0
	var unseen := 0
	var missing := 0
	var over := 0
	var most := 0
	var frames := 0
	var foes := 0
	var what := {}
	# (the level's name gone from the middle of the screen)
	await M._wait(3.5)
	for i in all.size():
		var p: Dictionary = all[i]
		var at := Vector2(p["x"], p["y"])
		h.world = _beside(at)
		h._place()
		h.face = (at - h.world).normalized()
		await M._wait(0.6)
		if i < 2:
			await _shot("chests_%s_%d" % [lay, i])
		for k in 40:
			await M.get_tree().process_frame
			frames += 1
			var ls: Array = names.chests.map(func(q): return q[1]) + names.shown
			for q in names.chests:
				what[q[0]] = int(what.get(q[0], 0)) + 1
			most = maxi(most, names.chests.size())
			var view: Rect2 = M.get_viewport().get_visible_rect()
			var g: Transform2D = names.get_global_transform_with_canvas()
			var on: int = all.filter(func(q): return int(q["state"]) == 0 and M._mini.plain._seen_at(Vector2(q["tx"], q["ty"])) and view.grow(-2.0).has_point(g * (Vector2(M.fx.gx(q["x"], q["y"]), M.fx.gy(q["x"], q["y"])) * 2.0))).size()
			missing += maxi(0, on - names.chests.filter(func(q): return q[0] == "CHEST").size())
			# (one not seen yet has no label, on the screen or off it)
			for q in all:
				if int(q["state"]) != 1 and not M._mini.plain._seen_at(Vector2(q["tx"], q["ty"])):
					unseen += 1
					early += 1 if names._things().any(func(t): return t[0] == "chest" and t[2].distance_to(Vector2(q["x"], q["y"])) < 0.1) else 0
			var others: Array = names._glass().map(func(r): return r.grow(-names.CLEAR))
			others.append(h.get_global_transform_with_canvas() * Rect2(-23.0, -106.0 - h._lift, 46.0, 10.0))
			for m in M._monsters.list:
				if is_instance_valid(m) and not m.dead:
					for r in [m.name_view_box(), m._bar_view_box()]:
						if r.has_area():
							others.append(r)
							foes += 1
			for a in ls.size():
				for b in a:
					over += 1 if ls[a].intersects(ls[b]) else 0
				over += 1 if others.any(func(r): return r.intersects(ls[a])) else 0
	_say(missing == 0 and over == 0, "%s: %d chests (%d closed, %d held shut), %d frames beside them: %d without its label, %d labels lying on something; at most %d at once; %d names and lives of monsters about; what they say: %s" % [lay, all.size(), closed.size(), held.size(), frames, missing, over, most, foes, what])
	_say(early == 0 and unseen > 0, "not seen yet, no label: %d of %d times one had it" % [early, unseen])
	if not closed.is_empty():
		var p: Dictionary = closed[0]
		h.world = _beside(Vector2(p["x"], p["y"]))
		h._place()
		await M._wait(0.3)
		var was: int = names.chests.size()
		h.world = Vector2(p["x"], p["y"]) + (h.world - Vector2(p["x"], p["y"])).normalized() * 1.2
		h._place()
		await M._wait(0.4)
		var still: bool = names._things().any(func(t): return t[0] == "chest" and t[2].distance_to(Vector2(p["x"], p["y"])) < 0.1)
		_say(int(p["state"]) == 1 and not still, "opened: its label gone (%d on the screen, then %d)" % [was, names.chests.size()])
	if lay == "trollcity":
		return
	# kept halfway, laid again
	var named := func() -> Array:
		var out: Array = M._place.get_node("LeverNames")._things().filter(func(t): return t[0] == "chest").map(func(t): return str(t[2]))
		out.sort()
		return out
	var before: Array = named.call()
	var run: Dictionary = JSON.parse_string(JSON.stringify({"keep": Keep.of(M)}))
	await M.go_to("town", "gate")
	await M._wait(0.3)
	await _go_to(lay)
	var anew: Array = named.call()
	Keep.put_back(M, run["keep"])
	await M._wait(0.1)
	var now: Array = named.call()
	_say(not before.is_empty() and anew.size() < before.size() and before.all(func(q): return now.has(q)), "saved and come back to: the %d he had seen are named again (laid anew without what was kept: %d)" % [before.size(), anew.size()])


## A free place some three tiles from a chest.
func _beside(at: Vector2) -> Vector2:
	var best := at
	var bd := INF
	for dy in range(-4, 5):
		for dx in range(-4, 5):
			var q := Vector2(floorf(at.x) + dx + 0.5, floorf(at.y) + dy + 0.5)
			var d := absf(q.distance_to(at) - 3.0)
			if d < bd and M.map.walkable(int(q.x), int(q.y)) and M.map.props.all(func(p): return p["kind"] != "chest" or Vector2(p["x"], p["y"]).distance_to(q) > 1.8):
				bd = d
				best = q
	return best
