## THE QUARRY GOLEM DONE RIGHT, BEFORE HE IS BAKED: his stills stood in the running game (--only=golemright --stills=<dir of tools/golem_right_stills.ts>), in the
## quarry, beside the hero, a cultist and a firepot thrower. The monsters are the game's own; only the golem's picture is put on by hand here, a dot of
## his half a game pixel as every other's. Nothing of the game asks for this file.
##   --part=film (with --write-movie, --mountaintwo=1 --golemright=1 --placesanew=6): BAKED, as the game itself has him: one alone in the sun, asleep, waking,
##   his boulder, his fists, his end; then two of them in the quarry's shade. The hero is played: he comes in, steps out of the lane and from under the fists, strikes
##   when they are stuck. Every picture <dir>/f<number>.jpg; the lines CUT say which are the film's.
extends RefCounted

const POSES := [["stand", 0], ["stand", 3], ["stand", 7], ["rear", 0], ["rear", 3], ["holds", 3], ["heap", 0]]
const FACE := [Vector2(1, 0), Vector2(0, -1), Vector2(1, 1), Vector2(0, 1), Vector2(-1, 1), Vector2(-1, 0), Vector2(-1, -1), Vector2(1, -1)]
var M
var h


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	if M._arg("part") == "film":
		await _film(dir)
		return
	var stills := str(M._arg("stills"))
	var info: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(stills + "/stills.json"))
	var C = load("res://scripts/check_small_room.gd").new()
	C.M = M
	C.h = h
	await C._floor("floor6")
	C._d1.merge(JSON.parse_string(load("res://scripts/packed.gd").text("res://assets/floor6v3/monsters.json"))["defs"])
	await M._wait(17.0)
	# (--find=sun or shade: the widest open place this laying has, by the floor's own light; nothing underfoot four tiles round)
	if M._arg("find") != "":
		h.world = _open(M._arg("find") == "shade")
		h._place()
		await M._wait(1.0)
	var spots := {"open": h.world}
	if M._arg("at") != "":
		var o: PackedStringArray = str(M._arg("at")).split(",")
		spots["open"] = Vector2(float(o[0]), float(o[1]))
	if M._arg("at2") != "":
		var q: PackedStringArray = str(M._arg("at2")).split(",")
		spots["shade"] = Vector2(float(q[0]), float(q[1]))
	print("GOLEMRIGHT stands at %s" % h.world)
	for name in spots:
		for p in POSES:
			if M._arg("poses") != "" and not "%s_%d" % p in str(M._arg("poses")).split(","):
				continue
			M._monsters.set_process(true)
			C.clear()
			h.world = spots[name]
			h._place()
			# (where he looks, there the hero is: a little over two tiles off)
			var at: Vector2 = h.world - (FACE[p[1]] as Vector2).normalized() * 2.9
			var g = C.one("qgolem", at, FACE[p[1]], "chase", 7001)
			var some: Array = [g]
			for e in [["cultist", (FACE[p[1]] as Vector2).normalized().rotated(-1.5) * 2.2], ["firepot", (FACE[p[1]] as Vector2).normalized().rotated(1.3) * 2.0]]:
				if C._d1.has(e[0]) and M._arg("alone") == "":
					some.append(C.one(e[0], h.world + e[1], -(e[1] as Vector2).normalized(), "chase", 7010 + some.size()))
			for m in some:
				m.held_in = true
				m.art.fetch()
			await M._wait(1.0)
			for m in some:
				m.set_process(false)
				m._set_list("idle", true)
				m._show()
			g.world = at
			g._place()
			M._monsters.set_process(false)
			var k := "%s_%d" % p
			var S: Sprite2D = g._sprite
			var was := [S.scale, S.texture.get_size()]
			S.material = null
			S.texture = ImageTexture.create_from_image(Image.load_from_file(stills + "/" + k + ".png"))
			S.centered = false
			S.region_enabled = false
			S.offset = Vector2(info[k]["x"], info[k]["y"])
			S.modulate = Color.WHITE
			g._lights.visible = false
			g.set_physics_process(false)
			for i in 12:
				await M.get_tree().process_frame
			print("GOLEMRIGHT %s: his picture %s at %s, today's %s, shown %s" % [k, S.texture.get_size(), S.scale, was, S.is_visible_in_tree()])
			for n in M.find_children("*", "", true, false):
				if n.get("_shades") is Dictionary and n._shades.has(g.get_instance_id()):
					var sh = n._shades[g.get_instance_id()][1]
					print("GOLEMRIGHT his long shadow: %s, %s, %s, %s, off %s, him %s seen %s" % [sh.visible, sh.texture, sh.transform, sh.modulate, sh.offset, S.modulate, g.seen])
			if M._arg("alone") != "":
				# (nothing over the picture)
				M._hud.visible = false
				if M._touch != null:
					M._touch.visible = false
				await M.get_tree().process_frame
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/game_%s_%s.png" % [dir, name, k])
	print("GOLEMRIGHT: done, %s" % [C._d1.keys()])


func _open(shade: bool) -> Vector2:
	var map = M._monsters.map
	var place = null
	for n in M.find_children("*", "", true, false):
		if n.get("_shades") is Dictionary:
			place = n
	var best: Vector2 = h.world
	var most := -1.0
	for y in range(8, map.h - 8):
		for x in range(8, map.w - 8):
			if not map.walkable(x, y):
				continue
			var at := Vector2(x + 0.5, y + 0.5)
			var ok := 0.0
			for r in [1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0]:
				var all := true
				for a in 20:
					var q: Vector2 = at + Vector2.from_angle(a * TAU / 20.0) * r
					var there: bool = map.walkable(floori(q.x), floori(q.y)) and M._monsters.clear(q.x, q.y, 0.4) and map.lift_at(q.x, q.y) == map.lift_at(at.x, at.y)
					if not there or (place != null and r < 4.0 and (place.at_floor(q).r > 0.5) == shade):
						all = false
						break
				if not all:
					break
				ok += 1.0
			if ok > most:
				most = ok
				best = at
	print("GOLEMRIGHT found %s, open %s round" % [best, most])
	return best


# --- the film ---

var _dir := ""


func _keep() -> void:
	M.get_viewport().get_texture().get_image().save_jpg("%s/f%05d.jpg" % [_dir, Engine.get_frames_drawn()], 0.94)


func _go(d: Vector2) -> void:
	var t = M._touch
	if t != null and t.on:
		t.stick["active"] = d != Vector2.ZERO
		t.stick["ox"] = 88.0
		t.stick["oy"] = 226.0
		t.stick["dx"] = d.normalized().x * 40.0
		t.stick["dy"] = d.normalized().y * 40.0
	h.auto_dir = d


## Toward or from a way on the floor.
func _way(d: Vector2) -> void:
	_go(Iso.to_screen(d.x, d.y).normalized() if d.length() > 0.01 else Vector2.ZERO)


const Iso := preload("res://scripts/iso.gd")
const Golem := preload("res://scripts/act1/qgolem.gd")


## One moment of the hero's play against those of `all` that stand.
func _play(all: Array, home: Vector2) -> void:
	var near = null
	var from := Vector2.ZERO
	h.auto_attack = false
	for m in all:
		if not is_instance_valid(m) or m.dead or m.state == "sleep":
			continue
		if near == null or m.world.distance_to(h.world) < near.world.distance_to(h.world):
			near = m
		var a = m.h2.act
		if m.state != "act" or a == null:
			continue
		var id: String = Golem.ACTS[a["i"]]["id"]
		var t: float = a["t"]
		if id == "qgolem:hammer" and t < 1.0:
			# (from under his fists: away from where they come down, not only back)
			var s: Vector2 = m.world + m.face.normalized() * 1.3
			if h.world.distance_to(s) < 2.7 and t > 0.42:
				from += (h.world - s).normalized() + m.face.orthogonal().normalized() * 0.7 * signf((h.world - m.world).dot(m.face.orthogonal()) + 0.01)
	for p in M._monsters.perils.list:
		if str(p.get("a1", "")) == "qgolem:boulder" and float(p["hit"]) >= 1e9:
			var f := Vector2(p["fx"], p["fy"])
			var d: Vector2 = h.world - Vector2(p["x"], p["y"])
			var off: float = d.dot(f.orthogonal())
			if absf(off) < 1.7 and d.dot(f) > float(Golem.down(maxf(0.0, p["t"]))) - 0.6 and float(p["t"]) > -0.62:
				from += f.orthogonal() * (1.0 if off >= 0.0 else -1.0) * 2.0
	# (two at once: at the first till he has fallen)
	if is_instance_valid(all[0]) and not all[0].dead and all[0].state != "sleep":
		near = all[0]
	if from != Vector2.ZERO:
		_way(from)
		return
	if near == null:
		_way(Vector2.ZERO)
		return
	var a = near.h2.act if near.state == "act" else null
	var stuck: bool = a != null and float(a["t"]) > float(Golem.ACTS[a["i"]]["hit"]) + 0.03
	# (at him while he is stuck in the floor, or sets up; else out of his reach; his boulder ready again: the hero gives him room for it)
	var lure: bool = near.h2.cds.size() > 1 and float(near.h2.cds[1]) < 0.9 and a == null
	var at_him: bool = stuck or (near.has_meta("go") and a == null and not lure)
	# (his boulder on its way: the hero stands off beside its lane, till it has burst and one has seen it)
	var rolls: bool = a != null and int(a["i"]) == 1
	for p in M._monsters.perils.list:
		rolls = rolls or (str(p.get("a1", "")) == "qgolem:boulder" and (float(p["hit"]) >= 1e9 or float(p["t"]) - float(p["hit"]) < 0.55))
	rolls = rolls and all.size() == 1
	at_him = at_him and not rolls
	var want: float = 1.85 if at_him else (4.6 if lure or rolls else float(near.get_meta("far", 2.2)))
	# BESIDE HIM ON THE PICTURE, NOT BEFORE HIM: to his right or left as one looks, where he turns his face and the rune half to us
	var off: Vector2 = h.world - near.world
	var mine := off.normalized()
	var side := Vector2(1, -0.55).normalized() if mine.x > mine.y else Vector2(-0.55, 1).normalized()
	if all.size() == 1:
		# (in the sun: first toward down left, then toward down right)
		side = (Vector2(-0.45, 1) if int(near.get_meta("n", 0)) in [0, 1] else Vector2(1, -0.45)).normalized()
	if all.size() > 1 and near == all[0]:
		# (two of them: between the two, so that neither stands before the other)
		side = Vector2(1, 0.05)
	var turn := mine.angle_to(side)
	var far := want - off.length()
	if absf(turn) > 0.3 and off.length() < 6.0 and not rolls:
		_way(mine.orthogonal() * signf(mine.orthogonal().dot(side)) + mine * clampf(far, -0.7, 0.7))
	elif far > 0.3 or far < (-0.2 if at_him else -0.6):
		_way(mine * far)
	else:
		_way(Vector2.ZERO)
		h._turn(-mine)
		h.auto_attack = at_him


func _near(m, far: float) -> bool:
	return m.world.distance_to(h.world) < far


func _scene(name: String, home: Vector2, all: Array, come: Vector2, long: float, great_at: float) -> void:
	h.world = come
	h._place()
	h.max_life = 9000.0
	h.life = h.max_life
	for i in 45:
		for m in all:
			m.held_in = true
			m.state = "sleep"
			m._set_list("idle")
			m.get_meta("two")["slept"] = true
			m.get_meta("two")["woke"] = -1.0
			m._show()
		await M.get_tree().process_frame
	var from := Engine.get_frames_drawn()
	var life := {}
	RenderingServer.frame_post_draw.connect(_keep)
	var t := 0.0
	var done := -1.0
	var was := ""
	while t < long and (done < 0.0 or t < done + 2.2):
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		for i in all.size():
			var m = all[i]
			if not is_instance_valid(m) or m.dead:
				continue
			var up: float = m.get_meta("wakes")
			if t < up:
				m.held_in = true
				m.state = "sleep"
				m.get_meta("two")["slept"] = true
				m.get_meta("two")["woke"] = -1.0
			elif m.held_in and m.state == "sleep":
				m.held_in = false
				m.state = "chase"
			# (his boulder first; then the hero lets him come, for his fists)
			if not m.has_meta("first") and m.h2.cds.size() > 1 and m.state == "chase":
				m.set_meta("first", true)
				m.h2.cds[1] = m.get_meta("boulder")
			# (what he has done so far, act by act; in the sun: fists, boulder, and both again)
			var acts: bool = m.state == "act"
			if m.get_meta("acts", false) and not acts:
				var n: int = int(m.get_meta("n", 0)) + 1
				m.set_meta("n", n)
				if name == "sun":
					m.h2.cds[1] = 0.25 if n in [1, 3] else 30.0
					if n >= 4:
						m.set_meta("go", true)
						m.life = minf(m.life, 24.0)
				else:
					m.set_meta("go", true)
			m.set_meta("acts", acts)
			var now := "%s %s" % [m.state, m._list]
			if i == 0 and now != was:
				was = now
				print("FILM %s %.2f: %s, %.1f off, life %.0f" % [name, t, now, m.world.distance_to(h.world), m.life])
		var left := all.filter(func(o): return is_instance_valid(o) and not o.dead)
		if left.is_empty() and done < 0.0:
			done = t
		# (THE GREAT BLOW: as the hero's own stroke lands on one that is stuck in the floor)
		for m in left:
			if m.has_meta("falls") and t >= float(m.get_meta("falls")):
				m.life = 1.0
				m.hurt(20.0)
				continue
			var hit: bool = float(m.life) < float(life.get(m, m.life))
			life[m] = m.life
			if great_at >= 0.0 and t > great_at and done < 0.0 and hit and m.world.distance_to(h.world) < 2.4 and not left.any(func(o): return o != m and o.world.distance_to(m.world + (m.world - h.world).normalized() * 1.6) < 2.4):
				done = t + 3.4
				m.throw_from(h.world, 2.4)
				m.set_meta("falls", t + 0.06)
				print("FILM %s %.2f: the great blow" % [name, t])
		# (nothing over the picture but what stands in it and the bars of their lives)
		M._hud.visible = false
		if M._touch != null:
			M._touch.lock = null
			M._touch.visible = false
		if name == "sun" and not all[0].has_meta("met") and t < 9.0:
			# (past the hill, and on; there he turns and lets him come)
			if _near(all[0], 2.7) and t > 3.0:
				all[0].set_meta("met", true)
			if t > 1.0 and (h.world.y > all[0].world.y + 4.6 or all[0].has_meta("far0")):
				all[0].set_meta("far0", true)
				_way(Vector2.ZERO)
				h._turn((all[0].world - h.world).normalized())
				continue
			_way((all[0].world + (Vector2(2.3, 1.6) if h.world.y < all[0].world.y + 1.2 else Vector2(0.2, 5.0))) - h.world)
		elif left.any(func(o): return o.state != "sleep"):
			_play(all, home)
		else:
			_way(Vector2.ZERO)
	_go(Vector2.ZERO)
	h.auto_attack = false
	RenderingServer.frame_post_draw.disconnect(_keep)
	print("CUT %s %d %d" % [name, from, Engine.get_frames_drawn()])


func _film(dir: String) -> void:
	_dir = dir
	DirAccess.make_dir_recursive_absolute(_dir)
	var C = load("res://scripts/check_small_room.gd").new()
	C.M = M
	C.h = h
	await C._floor("floor6")
	C._d1.merge(JSON.parse_string(load("res://scripts/packed.gd").text("res://assets/floor6v3/monsters.json"))["defs"])
	await M._wait(16.0)
	M._monsters.loot = null
	for part in [["sun", 1, 32.0, -1.0], ["shade", 2, 11.0, 2.0]]:
		C.clear()
		var home := _open(part[0] == "shade")
		var sun: bool = part[0] == "sun"
		var all: Array = []
		for i in int(part[1]):
			var at: Vector2 = home + (Vector2(-1.6, -1.6) if sun else [Vector2(-3.4, 0.0), Vector2(1.4, -5.6)][i])
			var m = C.one("qgolem", at, (Vector2(1, 0.25) if sun else home - at).normalized(), "sleep", 7001 + i * 3)
			m.art.fetch()
			m.max_life = 110.0
			m.life = m.max_life
			m.dmg_min = 1.0
			m.dmg_max = 2.0
			m.set_meta("wakes", 2.0 if sun else 0.2 + 0.4 * i)
			# (in the sun his fists first; in the shade the second throws while the first walks up)
			m.set_meta("boulder", 0.4 if i > 0 else 30.0)
			m.set_meta("far", 2.0)
			all.append(m)
		await _scene(part[0], home, all, home + (Vector2(0.9, -6.4) if sun else Vector2(0.0, 0.0)), part[2], part[3])
