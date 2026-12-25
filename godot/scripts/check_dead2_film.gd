## THE PRISON'S DEAD ANEW, THE FILM (check_dead2.gd --part=film, with --write-movie; tools/dead_film.sh cuts it): each move in its turn,
## then a pack's fight on floor 1, the hero at it by his own controls. `FILM <name> <frame>` marks where each part begins.
extends RefCounted

const Dead2 := preload("res://scripts/act1/dead2.gd")
const Iso := preload("res://scripts/iso.gd")
var C
var M
var h
var home := Vector2.ZERO
var dir := ""
var _on := false
## The stick's ring kept out of the picture.
var no_ring := false


func _mark(name: String) -> void:
	_on = name != "end"
	print("FILM %s %d" % [name, Engine.get_frames_drawn()])


func _go(d: Vector2) -> void:
	var t = M._touch
	if t != null and t.on:
		t.stick["active"] = d != Vector2.ZERO
		t.stick["ox"] = -900.0 if no_ring else 88.0
		t.stick["oy"] = 226.0
		t.stick["dx"] = d.normalized().x * 40.0
		t.stick["dy"] = d.normalized().y * 40.0
	h.auto_dir = d


func _stop() -> void:
	_go(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false


func _for(secs: float, each := Callable()) -> void:
	var t := 0.0
	while t < secs:
		await RenderingServer.frame_post_draw
		# (the picture as the phone shows it: Godot's own film is the project's size, cut off at the sides; its sound is used)
		if _on:
			M.get_viewport().get_texture().get_image().save_jpg("%s/f%06d.jpg" % [dir, Engine.get_frames_drawn()], 0.97)
		var dt: float = M.get_process_delta_time()
		t += dt
		h.life = maxf(h.life, h.max_life * 0.6)
		if each.is_valid():
			each.call(dt)


func _fresh() -> void:
	_stop()
	C.clear()
	h.world = home


func _fight(_dt: float) -> void:
	var best = null
	var bd := 1e9
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.state != "rise":
			# (one behind his shield is left till he opens)
			var d: float = m.world.distance_to(h.world) + (3.5 if m.has_method("wall_up") and m.wall_up() else 0.0)
			if d < bd:
				bd = d
				best = m
	_stop()
	if best == null:
		return
	var to: Vector2 = best.world - h.world
	bd = to.length()
	if bd > 1.6:
		_go(Iso.to_screen(to.x, to.y).normalized())
	if bd <= 2.0:
		h._turn(to.normalized())
		h.auto_attack = true


func film(c, to: String) -> void:
	C = c
	dir = to
	M = c.M
	h = c.h
	Dead2.DEAD_ANEW = true
	var big: bool = M._arg("scene") in ["champion", "boneward", "marksman", "big"]
	const THIRD := {"door": "floor3", "shade": "floor2", "golem": "floor4", "pack2": "floor2", "pack4": "floor4"}
	var sc: String = M._arg("scene")
	await C._floor(THIRD.get(sc, "floor3" if big else "floor1"))
	home = h.world
	h.max_life = 4000.0
	h.life = 4000.0
	h.unhurt = false
	# (the place's own words gone first)
	await _for(17.0)
	var mgr = M._monsters
	if THIRD.has(sc):
		await _third(sc)
		return
	if M._arg("scene") in ["champion", "boneward", "marksman", "big"]:
		await _big(M._arg("scene"))
		return
	if M._arg("scene") == "fight":
		await _pack_fight()
		return
	# HE SEES HIM: asleep on his feet, then the run, and the first blow of each kind
	_mark("run")
	var a = C.one("skeleton", home + Vector2(5.4, -1.2), Vector2(-1, 0.3).normalized(), "sleep", 21)
	var b = C.one("skeleton", home + Vector2(1.6, 5.0), Vector2(-0.3, -1).normalized(), "sleep", 24)
	for m in [a, b]:
		m.max_life = 900.0
		m.life = 900.0
	await _for(6.4)
	# STRUCK
	_mark("struck")
	await _for(2.6, _fight)
	_stop()
	_mark("held")
	for m in [a, b]:
		m.stun_for(1.3, "", true)
	await _for(2.2)
	# THE ARCHERS
	_fresh()
	_mark("archers")
	var ar := [C.one("archer", home + Vector2(3.6, 0.4), Vector2(-1, 0), "chase", 31), C.one("archer", home + Vector2(-0.6, 3.6), Vector2(0, -1), "chase", 32), C.one("archer", home + Vector2(-3.4, -1.0), Vector2(1, 0), "chase", 35)]
	for i in 3:
		ar[i]._cd = 0.2 + 0.45 * i
		ar[i]._move_cd.fill(0.0 if i == 2 else 99.0)
	await _for(4.6)
	# HOW THEY DIE
	_fresh()
	_on = false
	# (the last arrows out of the air first)
	await _for(2.6)
	_mark("die")
	var ds := []
	var at := [Vector2(2.4, -0.9), Vector2(1.2, 1.9), Vector2(-1.7, 1.7), Vector2(-2.3, -0.9)]
	for i in 4:
		var m = C.one("archer" if i == 3 else "skeleton", home + at[i], -(at[i] as Vector2).normalized(), "chase", 40 + i)
		m.dead2["die"] = ["die", "die2", "die", "die2"][i]
		m._cd = 9.0
		m._move_cd.fill(9.0)
		ds.append(m)
	await _for(0.6)
	for m in ds:
		m.life = 6.0
		m.hurt(9.0)
		await _for(0.55)
	await _for(2.4)
	# HOW THEY RISE
	_fresh()
	_on = false
	await _for(0.2)
	_mark("rise")
	for i in 3:
		var p: Vector2 = home + [Vector2(2.2, -0.4), Vector2(0.4, 2.3), Vector2(-2.0, 0.8)][i]
		var m = C.one("skeleton", p, (home - p).normalized(), "chase", 50 + i)
		m.rise(1.4 + 0.25 * i)
		m._cd = 3.0
	await _for(2.4)
	var wall := _by_wall()
	if wall != Vector2.INF:
		_fresh()
		_on = false
		h.world = M._free_near(wall + Vector2(3.0, 1.0))
		await _for(0.7)
		_mark("niche")
		var m = C.one("skeleton", wall, Vector2(1, 0), "chase", 61)
		m.rise(1.4)
		Dead2.lay(m)
		print("  (out of the wall at %s: %s)" % [wall, m.dead2])
		await _for(2.6)
	_mark("end")
	_stop()
	Dead2.DEAD_ANEW = false


func _pack_fight() -> void:
	_fresh()
	await _for(0.8)
	_mark("fight")
	for i in 9:
		var an := i * TAU / 9.0 + 0.3
		var p: Vector2 = M._free_near(home + Vector2.from_angle(an) * (5.0 if i % 3 else 6.0))
		C.one("archer" if i % 3 == 0 else "skeleton", p, (home - p).normalized(), "sleep", 70 + i)
	await _for(13.0, _fight)
	_stop()
	await _for(1.6)
	_mark("end")
	Dead2.DEAD_ANEW = false


## The middle of a floor tile near home with a wall at its back, up the screen.
func _by_wall() -> Vector2:
	var map = M._monsters.map
	var best := Vector2.INF
	for y in range(3, map.h - 3):
		for x in range(3, map.w - 3):
			var p := Vector2(x + 0.5, y + 0.5)
			if map.walkable(x, y) and map.walkable(x + 1, y) and map.walkable(x + 1, y + 1) and map.walkable(x + 2, y + 1) and map.walkable(x + 1, y + 2) and Dead2._wall(map, x - 1, y) and Dead2._wall(map, x - 1, y - 1) and Dead2._wall(map, x - 1, y + 1) and p.distance_to(h.world) < best.distance_to(h.world):
				best = p
	return best


## THE BIG ONES, on floor 3: each comes, does what he does, is struck, falls; then all of them with their pack at once.
func _big(who: String) -> void:
	_fresh()
	_mark("big_" + who)
	match who:
		"champion":
			var c = _one("champion", Vector2(-4.8, -0.2), 120.0, 201)
			c._move_cd.fill(99.0)
			await _for(4.3)
			for i in c._moves.size():
				if str(c._moves[i]["id"]) == "rally":
					c._cd = 0.0
					c._start(i, h, c.world.distance_to(h.world))
			await _for(1.75)
			await _for(1.3, _fight)
			_stop()
			c.life = 6.0
			c.hurt(9.0)
			await _for(2.3)
		"boneward":
			var b = _one("boneward", Vector2(-0.4, -5.4), 200.0, 202)
			b._cd = 0.3
			b._move_cd.fill(0.0)
			await _for(6.4)
			await _for(1.6, _fight)
			_stop()
			b.life = 6.0
			b._take(9.0, "phys", false, false, [], false, false)
			await _for(1.9)
		"marksman":
			var k = _one("marksman", Vector2(-4.2, 0.2), 120.0, 203)
			k._cd = 0.1
			k._move_cd.fill(99.0)
			await _for(1.7)
			k._cd = 0.0
			k._move_cd.fill(0.0)
			await _for(3.0)
			k.life = 6.0
			k.hurt(9.0)
			await _for(1.9)
		"big":
			var L := ["champion", "boneward", "skeleton", "marksman", "skeleton", "boneward", "archer", "skeleton", "skeleton"]
			for i in L.size():
				var p: Vector2 = M._free_near(home + Vector2.from_angle(i * TAU / L.size() + 0.2) * (6.0 if L[i] in ["marksman", "archer"] else 4.6)) - home
				var m = _one(L[i], p, 0.0, 210 + i)
				m.state = "sleep"
			await _for(13.0, _fight)
			_stop()
			await _for(0.8)
	_mark("end")
	_stop()
	Dead2.DEAD_ANEW = false


func _one(kind: String, at: Vector2, life: float, id: int):
	var m = C.one(kind, home + at, -at.normalized(), "chase", id)
	if life > 0.0:
		m.max_life = life
		m.life = life
	return m


## THE THIRD PART: the door, the shade, the golem, each alone; then a pack on floor 2 and one on floor 4, as the phone shows them.
func _third(who: String) -> void:
	_fresh()
	match who:
		"door":
			_mark("door")
			var b = _one("boneward", Vector2(-0.4, -5.2), 260.0, 202)
			b._cd = 0.3
			b._move_cd.fill(99.0)
			await _for(5.6)
			# (his spear thrown, and the door used for what it is)
			b.bare = true
			b._cd = 0.0
			for i in b._moves.size():
				if str(b._moves[i]["id"]) == "bash":
					b._start(i, h, b.world.distance_to(h.world))
			await _for(1.5)
			await _for(1.2, _fight)
			_stop()
			b.life = 6.0
			b._take(9.0, "phys", false, false, [], false, false)
			await _for(2.4)
		"shade":
			# (out of the foot of a wall)
			var wall := _by_wall()
			if wall != Vector2.INF:
				h.world = M._free_near(wall + Vector2(2.6, 0.8))
				await _for(0.8)
				_mark("wallshade")
				var w = C.one("shade", wall, (h.world - wall).normalized(), "chase", 64)
				w.max_life = 400.0
				w.life = 400.0
				w.rise(1.4)
				await _for(3.4)
			_on = false
			_fresh()
			await _for(0.8)
			_mark("shade")
			var a = _one("shade", Vector2(5.0, -0.8), 400.0, 21)
			var c = _one("shade", Vector2(-0.6, 5.0), 400.0, 22)
			c.dead2["n"] = int(a.dead2["n"]) + 1
			a._cd = 0.0
			c._cd = 0.5
			await _for(5.6)
			_mark("shadehit")
			await _for(1.8, _fight)
			_stop()
			for m in [a, c]:
				m.stun_for(1.0, "", true)
			await _for(1.7)
			# (two more, clear of him, so that the floor and the light can be seen at it)
			_on = false
			_fresh()
			await _for(4.2)
			_mark("shadedie")
			a = _one("shade", Vector2(2.6, -1.6), 0.0, 24)
			c = _one("shade", Vector2(-1.6, 2.6), 0.0, 25)
			for m in [a, c]:
				m._cd = 9.0
				m.stun_for(2.0, "", true)
			await _for(0.4)
			a.dead2["die"] = "die"
			c.dead2["die"] = "die2"
			for m in [a, c]:
				m.life = 6.0
				m.hurt(9.0)
				await _for(0.5)
			await _for(2.0)
		"golem":
			_mark("golem")
			var g = _one("golem", Vector2(-3.4, 1.6), 600.0, 201)
			g._cd = 0.0
			await _for(6.4)
			_mark("golemhit")
			await _for(1.6, _fight)
			_stop()
			await _for(0.3)
			g.life = 6.0
			g.hurt(9.0)
			await _for(3.0)
		"pack2", "pack4":
			_mark(who)
			var L := ["shade", "shade", "bat", "shade", "shade", "bat", "shade", "skeleton", "shade", "bat"] if who == "pack2" else ["golem", "shade", "boneward", "golem", "shade", "bat", "shade", "bat"]
			for i in L.size():
				var p: Vector2 = M._free_near(home + Vector2.from_angle(i * TAU / L.size() + 0.4) * (5.2 if i % 2 else 4.4)) - home
				var m = _one(L[i], p, 0.0, 310 + i)
				m.state = "sleep"
			await _for(8.6, _fight)
			_stop()
			await _for(0.6)
	_mark("end")
	_stop()
	Dead2.DEAD_ANEW = false
