## SHOTS OVER FLAT GROUND (floor_map.gd `low`; tools/flat_ground.ts), and the Gunslinger's Dance that pushes nobody. His words, 27 Dec 2026: “I should be able to shoot over
## floors and hit enemies.  If it's flat and nothing is blocking my eye line I should be able to shoot over it.  Enemies should be able to as well.”
##   `--only=flatshots --part=count`   every laying there is, by its map alone: how many low tiles beside the way stopped a shot or the eye before, and now; shots across
##                                     them (`--laying=floor1,floor2`: only those); and hundreds of shots at what stands higher and at shut doors: how many came through. A line a laying: FLATSHOTS
##   `--part=grave --cls=ranger`       level 1, two spots with an open grave between them: he taps, his arrow hits across it; an archer's hits him; one who strikes close
##                                     up comes round it (`--floor=N`: another floor)
##   `--part=dance --cls=spellslinger` the Dance among ten skeletons, no word on it: how far they were pushed, how often held or broken off, whether they came on
extends "res://scripts/check_shoot_over.gd"

const Packed := preload("res://scripts/packed.gd")


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("FLATSHOTS %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	match M._arg("part"):
		"count": _count()
		"dance": await _dance()
		"look": await _look()
		_: await _grave()
	print("FLATSHOTS DONE %d/%d%s" % [n - bad.size(), n, "" if bad.is_empty() else " (wrong: %s)" % str(bad)])


# --- by the maps alone ---

## Whether something flying goes from `a` to `b`, by the eye and by the shot both.
func _goes(map, a: Vector2, b: Vector2) -> bool:
	var way := b - a
	var k := int(ceil(way.length() * 5.0))
	for i in range(1, k + 1):
		var p := a + way * (float(i) / k)
		if not map.sight_at(floori(p.x), floori(p.y)) or not map.flies(p.x, p.y, h.RADIUS):
			return false
	return true


func _count() -> void:
	seed(4242)
	var names: Array = Array(DirAccess.get_directories_at("res://assets")).filter(func(x): return Packed.has("res://assets/%s/flat.json" % x))
	# (`--laying=floor1,floor2`: only those that begin so)
	var want := Array(str(M._arg("laying")).split(",", false))
	for nm: String in names:
		if not want.is_empty() and not want.any(func(q): return nm == q or nm.begins_with(q + "v") or nm.begins_with(q + "_")):
			continue
		var map = FloorMap.new("res://assets/%s/layout.json" % nm)
		var low: PackedByteArray = map.low
		var none := PackedByteArray()
		var beside: Array = []
		var high: Array = []
		var kept := {}
		for p in map.props:
			kept[Vector2i(int(p["tx"]), int(p["ty"]))] = true
		for ty in range(1, map.h - 1):
			for tx in range(1, map.w - 1):
				if map.walkable(tx, ty) or kept.has(Vector2i(tx, ty)):
					continue
				if not (map.walkable(tx - 1, ty) or map.walkable(tx + 1, ty) or map.walkable(tx, ty - 1) or map.walkable(tx, ty + 1)):
					continue
				if map.low_at(tx, ty):
					beside.append(Vector2i(tx, ty))
				elif not map.drop_at(tx, ty) and (map.cut.is_empty() or map.cut[ty * map.w + tx] == 0):
					high.append(Vector2i(tx, ty))
		var was := [0, 0]
		for turn in 2:
			map.low = none if turn == 0 else low
			for t in beside:
				if not map.sight_at(t.x, t.y) or not map.over_at(t.x, t.y) and map.walk[t.y * map.w + t.x] == 0:
					was[turn] += 1
		# (across: from ground on one side to ground on the other, nothing but low tiles between)
		var over := 0
		var got := 0
		for t: Vector2i in beside:
			for u: Vector2i in [Vector2i(1, 0), Vector2i(0, 1), Vector2i(1, 1), Vector2i(1, -1)]:
				var ends: Array = []
				for s in [-1, 1]:
					for k in range(1, 7):
						var q: Vector2i = t + u * k * s
						if map.walkable(q.x, q.y):
							ends.append(q)
							break
						if not map.over_at(q.x, q.y):
							break
				if ends.size() == 2:
					over += 1
					if _goes(map, Vector2(ends[0]) + Vector2(0.5, 0.5), Vector2(ends[1]) + Vector2(0.5, 0.5)):
						got += 1
		# (at what stands: whole walls, columns, solid things, from ground that sees them)
		var shot := 0
		var through := 0
		high.shuffle()
		for t in high:
			if shot >= 400:
				break
			for try in 3:
				var a := Vector2(t) + Vector2(0.5, 0.5) + Vector2.from_angle(randf() * TAU) * randf_range(1.2, 6.0)
				if not map.walkable(floori(a.x), floori(a.y)) or not map.fits(a.x, a.y, h.RADIUS):
					continue
				shot += 1
				if _goes(map, a, Vector2(t) + Vector2(0.5, 0.5)):
					through += 1
					if through < 4:
						print("FLATSHOTS   through %s at %s from %s" % [nm, t, a])
		# (every door shut)
		var doors := 0
		var past := 0
		for door in map.doors:
			for i in door["way"]:
				map.shut[int(i)] = 1
				map.walk[int(i)] = 0
			for i in door["way"]:
				var c := Vector2(int(i) % map.w + 0.5, int(i) / map.w + 0.5)
				for u: Vector2 in [Vector2(1, 0), Vector2(0, 1)]:
					doors += 1
					if _goes(map, c - u * 2.0, c + u * 2.0):
						past += 1
		_line(was[1] == 0 and through == 0 and past == 0, "%s: low tiles beside the way %d, stopped a shot or the eye before %d, now %d; shots across low ground %d, over it %d; at what stands %d, through %d; at shut doors %d, through %d" % [nm, beside.size(), was[0], was[1], over, got, shot, through, doors, past])


# --- in the game ---

## Two spots he may stand on with only low ground that is no water and no drop between them, 3 to 6 tiles apart; the most room round them first.
func _over_low(not_by: Array = []) -> Array:
	var map = M.map
	var best: Array = []
	var most := -1
	for ty in range(2, map.h - 2):
		for tx in range(2, map.w - 2):
			if not map.low_at(tx, ty) or map.drop_at(tx, ty) or not_by.any(func(q): return q.distance_to(Vector2(tx, ty)) < 9.0):
				continue
			for u: Vector2i in [Vector2i(1, 0), Vector2i(0, 1)]:
				var ends: Array = []
				for s in [-1, 1]:
					var k := 1
					while k < 5 and map.low_at(tx + u.x * k * s, ty + u.y * k * s):
						k += 1
					var e: Vector2 = Vector2(tx + 0.5, ty + 0.5) + Vector2(u) * (k + 1.0) * s
					if map.fits(e.x, e.y, h.RADIUS):
						ends.append(e)
				if ends.size() < 2 or not _goes(map, ends[0], ends[1]):
					continue
				var r: int = _room(ends[0]) + _room(ends[1]) + (30 if map.tile(tx, ty) != FloorMap.VOID else 0)
				if r > most:
					most = r
					best = ends
	return best


func _grave() -> void:
	h.first_levels = false
	h.unhurt = false
	var f := maxi(1, int(M._arg("floor")))
	if M._arg("laying") != "":
		M.visit_keep = {"place": "floor%d" % f, "seed": 4242, "layout": M._arg("laying")}
	await _go(f)
	kind = "archer" if M._monsters._plain.has("archer") else kind
	# (not in a room whose door is still shut: nothing there can be struck, by the rule of the doors)
	var p: Array = []
	var not_by: Array = []
	for go in 8:
		p = _over_low(not_by)
		if p.is_empty():
			break
		var probe = _foe(p[1], p[0] - p[1])
		_stand(p[0], p[1] - p[0])
		var behind: bool = probe != null and M._monsters.shut_in(probe)
		_gone(probe)
		if not behind:
			break
		not_by.append((p[0] + p[1]) / 2.0)
	_line(not p.is_empty(), "%s: low ground between two spots: %s" % [M.look.place, _pair(p)])
	if p.is_empty():
		return
	var a: Vector2 = p[0]
	var b: Vector2 = p[1]
	await _across_test("%s, over it" % M.look.place, p, true, true, true, true, "over")
	# (by touch: a thumb's tap on the attack's half of the screen, nothing said of where)
	_stand(a, b - a)
	var m = _foe(b, a - b)
	M._touch.on = true
	await M._wait(0.4)
	await M._snap("%s/flat_over.png" % dir)
	print("FLATSHOTS   there: %s, life %.0f, state %s at %s, shut in %s" % [m.kind, m.life, m.state, m.world, M._monsters.shut_in(m)])
	var was: float = m.life
	var at: Vector2 = M.get_viewport().get_visible_rect().size * Vector2(0.8, 0.55)
	for go in 6:
		if m.life < was:
			break
		var e := InputEventScreenTouch.new()
		e.index = 0
		e.position = at
		e.pressed = true
		M.get_viewport().push_input(e, true)
		await M._wait(0.1)
		var u := InputEventScreenTouch.new()
		u.index = 0
		u.position = at
		u.pressed = false
		M.get_viewport().push_input(u, true)
		await _run(1.2, "", func() -> bool: return m.life < was)
	_line(m.life < was, "%s: by touch, a tap: his shot over it hits (%.0f of its life)" % [M.look.place, was - m.life])
	_gone(m)
	# (one who strikes close up, awake, across from him: it comes round)
	_stand(a, b - a)
	h.unhurt = true
	kind = "skeleton" if M._monsters._plain.has("skeleton") else kind
	var g = M._monsters.call_up(kind, b, 901, a - b)
	g.max_life = 50000.0
	g.life = g.max_life
	g.state = "chase"
	var t := 0.0
	var still := 0.0
	var long := 0.0
	var before: Vector2 = g.world
	while t < 12.0 and g.world.distance_to(h.world) > 1.7:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		still = still + dt if g.world.distance_to(before) < 0.002 and g.state == "chase" else 0.0
		long = maxf(long, still)
		before = g.world
	_line(g.world.distance_to(h.world) <= 1.7 and long < 0.7, "%s: a %s across it comes round to him in %.1f s, stood still %.2f s at most" % [M.look.place, kind, t, long])
	_gone(g)


## (`--part=look --floor=N --laying=..`: pictures with the low tiles beside the way tinted, to see with one's own eyes that nothing tall stands there)
func _look() -> void:
	var f := maxi(1, int(M._arg("floor")))
	if M._arg("laying") != "":
		M.visit_keep = {"place": "floor%d" % f, "seed": 4242, "layout": M._arg("laying")}
	await _go(f)
	h.unhurt = true
	var map = M.map
	var all: Array = []
	for ty in range(2, map.h - 2):
		for tx in range(2, map.w - 2):
			if map.low_at(tx, ty) and (map.walkable(tx - 1, ty) or map.walkable(tx + 1, ty) or map.walkable(tx, ty - 1) or map.walkable(tx, ty + 1)):
				all.append(Vector2i(tx, ty))
	# (those the grid calls floor first; then wherever is farthest from the ones shown)
	var firm := all.filter(func(t): return map.tile(t.x, t.y) == FloorMap.FLOOR)
	var from: Array = firm if firm.size() > 0 else all
	var at: Array = []
	while at.size() < 8 and not from.is_empty():
		var best: Vector2i = from[0]
		var far := -1.0
		for t: Vector2i in from:
			var d := 1e9
			for q: Vector2i in at:
				d = minf(d, Vector2(t).distance_to(Vector2(q)))
			if d > far:
				far = d
				best = t
		if far < 6.0:
			break
		at.append(best)
	# (`--at=x:y,x:y`: those tiles)
	if M._arg("at") != "":
		at = Array(str(M._arg("at")).split(",")).map(func(q): return Vector2i(int(q.get_slice(":", 0)), int(q.get_slice(":", 1))))
	for k in at.size():
		var t: Vector2i = at[k]
		for r in 4:
			for u in [Vector2i(1, 0), Vector2i(0, 1), Vector2i(-1, 0), Vector2i(0, -1)]:
				var q: Vector2i = t + u * (r + 1)
				if map.fits(q.x + 0.5, q.y + 0.5, h.RADIUS):
					_stand(Vector2(q) + Vector2(0.5, 0.5), Vector2(1, 0))
		var marks := Node2D.new()
		marks.z_index = 4000
		h.get_parent().add_child(marks)
		for q: Vector2i in all:
			if Vector2(q - t).length() < 14.0 and (M._arg("at") == "" or q == t):
				var d := Polygon2D.new()
				var c: Vector2 = Iso.to_screen(q.x + 0.5, q.y + 0.5)
				var ex: Vector2 = (Iso.to_screen(q.x + 1.0, q.y) - Iso.to_screen(q.x, q.y + 1.0)) / 2.0
				var ey: Vector2 = (Iso.to_screen(q.x + 1.0, q.y + 1.0) - Iso.to_screen(q.x, q.y)) / 2.0
				d.polygon = PackedVector2Array([c - ex, c - ey, c + ex, c + ey])
				d.color = Color(1, 0.1, 0.1, 0.3) if map.tile(q.x, q.y) == FloorMap.FLOOR else Color(1, 0.9, 0.1, 0.25)
				marks.add_child(d)
		await M._wait(0.7)
		await M._snap("%s/look_%s_%d.png" % [dir, M.look.place, k])
		marks.queue_free()
	_line(true, "%s: %d low tiles beside the way, %d of them floor in the grid; pictures at %s" % [M.look.place, all.size(), firm.size(), at])


func _dance() -> void:
	h.first_levels = false
	await _go(1)
	kind = "skeleton"
	h.unhurt = true
	var at: Vector2 = M.map.start
	var most := -1
	for ty in range(6, M.map.h - 6, 2):
		for tx in range(6, M.map.w - 6, 2):
			if not M.map.walkable(tx, ty):
				continue
			var r := 0
			for y in range(-5, 6):
				for x in range(-5, 6):
					r += 1 if M.map.walkable(tx + x, ty + y) else 0
			if r > most:
				most = r
				at = Vector2(tx + 0.5, ty + 0.5)
	_stand(at, Vector2(1, 0))
	var all: Array = []
	for i in 10:
		var q := at + Vector2.from_angle(i * TAU / 10.0) * 4.2
		if not M.map.fits(q.x, q.y, 0.4):
			q = at + Vector2.from_angle(i * TAU / 10.0) * 3.0
		var m = M._monsters.call_up(kind, q, 910 + i, at - q)
		m.max_life = 50000.0
		m.life = m.max_life
		m.state = "chase"
		all.append(m)
	await M._wait(0.2)
	var life := all.map(func(m): return m.life)
	var first := all.map(func(m): return m.world.distance_to(h.world))
	var was := all.map(func(m): return m.world)
	var pushed := 0.0
	var held := 0
	var broken := 0
	var doing := all.map(func(m): return m.state)
	h.kit.cd[2] = 0.0
	h.kit.charges = h.kit.max_charges.duplicate()
	h.mana = 1e6
	h.aim_hold.start(at + Vector2(3, 0), "test", 5.0)
	var t := 0.0
	var shots := 0
	while t < 3.0:
		h.mana = 1e6
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		shots = maxi(shots, int(h.kit.danced))
		for i in all.size():
			var m = all[i]
			# (away from him against its own will: more than its feet take it, or thrown)
			var out: float = m.world.distance_to(h.world) - was[i].distance_to(h.world)
			if m.get("thrown") is Dictionary and not (m.thrown as Dictionary).is_empty():
				pushed += maxf(0.0, out)
			held += 1 if m.stun_t > 0.0 or m.stagger_t > 0.0 or m.frozen_t > 0.0 else 0
			if doing[i] == "windup" and m.state == "chase":
				broken += 1
			doing[i] = m.state
			was[i] = m.world
	h.aim_hold.let_go()
	var hurt := 0
	var nearer := 0
	for i in all.size():
		hurt += 1 if all[i].life < life[i] else 0
		nearer += 1 if all[i].world.distance_to(h.world) < float(first[i]) - 0.5 or all[i].world.distance_to(h.world) < 1.8 else 0
	await M._snap("%s/dance.png" % dir)
	_line(shots > 0 and hurt == 10 and pushed == 0.0 and held == 0 and broken == 0 and nearer >= 9, "the Dance among ten skeletons, no word on it: %d shots, %d of 10 hurt; pushed back %.1f dots, held or staggered %d times, broken off %d times; %d of 10 came on to him" % [shots, hurt, pushed * 45.0, held, broken, nearer])
