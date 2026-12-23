## THE PYRAMID'S FLOOR: ITS CHECKS AND PICTURES (`--only=pyramidfloor --desert=1 --place=pyramid_floor --shots=<dir> --phone=1266x585
## --touch=1`), by `--pyramid=`:
##   stills  (or none given) pictures along the way
##   rules   everything reached; nobody in a wall; the mirrors, the beam, the door both ways; the traps; the packs in the walls
##   play    `--trial=13`: a hero as the level select makes him walks and fights it to the throne: how long, how many awake at once
##   film    about a minute: the heads, the rank, a mirror struck, a trap used on a pack, the gold door (with --write-movie)
##   cost    the worst screens' draw calls and pictures held
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
var M
var h
var P
var dir := ""
var _bad := 0


func _is(ok: bool, what: String) -> void:
	if not ok:
		_bad += 1
	print("PYRAMID %s %s" % ["OK" if ok else "WRONG", what])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	M.loot.taught = true
	h.walked = 9999.0
	if M.pyramid == null or M.place != "pyramid_floor":
		await M._wait(0.5)
		M.go_to("pyramid_floor", "start")
		await M._wait(1.5)
	P = M.pyramid
	if P == null or not P.has_method("struck"):
		print("PYRAMID WRONG: the switch is off (--desert=1 --place=pyramid_floor)")
		return
	match M._arg("pyramid"):
		"rules": await _rules()
		"play": await _play()
		"film": await _film()
		"cost": await _cost()
		_: await _stills()
	print("PYRAMID DONE%s" % ("" if _bad == 0 else ": %d WRONG" % _bad))


## His thumb on the stick, the way `w` (tiles) lies on the screen; none, let go.
func _push(w: Vector2) -> void:
	var d := Iso.to_screen(w.x, w.y).normalized() if w != Vector2.ZERO else Vector2.ZERO
	var t = M._touch
	if t != null and t.on:
		t.stick["active"] = d != Vector2.ZERO
		t.stick["ox"] = 88.0
		t.stick["oy"] = 226.0
		t.stick["dx"] = d.x
		t.stick["dy"] = d.y
	h.auto_dir = d


func _at(p: Vector2, secs := 1.0) -> void:
	h.world = M._free_near(p)
	h.home = h.world
	P._stream(true)
	await M._wait(secs)


func _snap(name: String) -> void:
	h.life = h.max_life
	await M._snap_plain(dir + "/" + name + ".png")


func _aim(k: int) -> void:
	var G: Dictionary = P._mirrors[k]
	for n in 5:
		if int(G["i"]) == int(G["right"]):
			break
		P.struck(G["at"], 0.5)
		await M._wait(0.7)


func _stills() -> void:
	h.unhurt = true
	await M._wait(5.0)
	await _snap("1_way_in")
	await _at(Vector2(38, 34.5), 0.9)
	await _snap("2_paint")
	await _at(Vector2(25.2, 34.5), 0.45)
	await _snap("3_rank_a")
	await M._wait(0.5)
	await _snap("3_rank_b")
	await _at(Vector2(24.5, 59), 0.8)
	await _snap("4_first_mirror")
	await _aim(0)
	await _snap("5_beam_turned")
	await _at(Vector2(68, 57.5), 1.0)
	await _aim(1)
	await _snap("6_second_hall")
	await _at(Vector2(80, 32), 1.0)
	await _snap("7_store")
	await _at(Vector2(71.5, 74.5), 1.3)
	await _snap("8_archers")
	await _at(Vector2(58, 87), 1.0)
	await _snap("9_blades")
	await _at(Vector2(27, 97), 0.8)
	await _snap("a_tomb")
	await _at(Vector2(59, 104.5), 0.95)
	await _snap("b_plates")
	await _at(Vector2(105, 98), 1.1)
	await _snap("c_last_hall")
	await _aim(5)
	await M._wait(0.9)
	await _snap("d_door")
	await _at(Vector2(105.5, 88), 0.8)
	await _snap("e_behind_front")
	await _at(Vector2(110, 80), 0.8)
	await _snap("f_gold_room")


var _jars := {}
func _flood(from: Vector2, door: bool) -> Dictionary:
	var seen := {}
	var todo := [Vector2i(from.floor())]
	seen[todo[0]] = true
	while not todo.is_empty():
		var c: Vector2i = todo.pop_back()
		for d in [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN]:
			var n: Vector2i = c + d
			# (a jar is broken by a blow: no wall)
			if not seen.has(n) and (M.map.walkable(n.x, n.y) if door else M.map.passable(n.x, n.y)) or not seen.has(n) and _jars.has(n):
				seen[n] = true
				todo.append(n)
	return seen


func _rules() -> void:
	h.unhurt = true
	for p in M.map.props:
		if p["kind"] == "urn":
			_jars[Vector2i(int(p["tx"]), int(p["ty"]))] = true
	var S := _flood(M.map.start, true)
	var lost := 0
	var all := 0
	for i in M.map.w * M.map.h:
		if M.map.walk[i] != 0:
			all += 1
			if not S.has(Vector2i(i % M.map.w, i / M.map.w)):
				lost += 1
	_is(lost == 0, "%d tiles of floor, %d not reached" % [all, lost])
	var out := 0
	var stuck := 0
	for m in M._monsters.list:
		out += 0 if m.kind == "pharaoh" or S.has(Vector2i(m.world.floor())) else 1
		# (the king sits on his throne, which is stone: he alone may)
		if m.kind != "pharaoh" and not M.map.fits(m.world.x, m.world.y, m.r):
			stuck += 1
			print("PYRAMID   %s at %s, %.2f wide" % [m.kind, m.world, m.r])
	_is(out == 0 and stuck == 0, "%d monsters, %d out of reach, %d in a wall" % [M._monsters.list.size(), out, stuck])
	var far := 0
	for p in M.map.props:
		var near := false
		for d in [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN]:
			near = near or S.has(Vector2i(int(p["tx"]), int(p["ty"])) + d)
		far += 0 if near else 1
	_is(far == 0, "%d jars and chests, %d out of reach" % [M.map.props.size(), far])
	var W: Array = P.land["way"]
	var clear := true
	var long := 0.0
	for i in W.size() - 1:
		var a := Vector2(W[i][0], W[i][1])
		var b := Vector2(W[i + 1][0], W[i + 1][1])
		long += a.distance_to(b)
		for k in 60:
			var p := a.lerp(b, k / 60.0)
			if not M.map.fits(p.x, p.y, 0.3) and not (p.y > 90.4 and p.y < 92.6):
				clear = false
				print("PYRAMID   the way is shut at %s" % p)
	_is(clear, "the way through is clear, %d tiles long" % int(long))
	# no lane under four tiles: every floor tile is in some four-by-four square of floor (mirrors and stumps not counted)
	var thin := 0
	for i in M.map.w * M.map.h:
		if M.map.tiles[i] != 1 or i % M.map.w > 96 and i / M.map.w < 92:
			continue
		var ok := false
		for b in 4:
			for a in 4:
				var all4 := true
				for y in 4:
					for x in 4:
						all4 = all4 and M.map.tile(i % M.map.w - a + x, i / M.map.w - b + y) == 1
				ok = ok or all4
		thin += 0 if ok else 1
	_is(thin == 0, "%d tiles in lanes under four wide" % thin)
	# the painted ones with pink eyes: as many as will come out
	var pink := 0
	var hid := 0
	for f in P._fig:
		pink += 1 if f["k"] == "spear" else 0
	for id in P._packs:
		if P._packs[id]["how"] in ["wall", "rank"]:
			hid += P._packs[id]["all"].size()
	# (and those on the king's own walls, whom he calls up himself: pharaoh.gd)
	var his: int = P.king.dead.filter(func(d: Dictionary) -> bool: return d["is"] == "wall").size() if P.king != null else 0
	_is(pink == hid + his, "%d painted spearmen with pink eyes, %d monsters in the walls, %d the king's" % [pink, hid, his])
	# the door is shut
	_is(not _flood(M.map.start, false).has(Vector2i(105, 80)), "the gold room is shut at first")
	# heads
	var had: int = P.told.get("heads", 0)
	await _at(Vector2(40, 33.6), 0.4)
	await _at(Vector2(33, 33.6), 0.4)
	_is(int(P.told.get("heads", 0)) - had > 6, "%d heads turned as he went by" % (int(P.told.get("heads", 0)) - had))
	# the rank
	await _at(Vector2(25.0, 34.5), 1.8)
	for id in P._packs:
		if P._packs[id]["how"] == "rank":
			print("PYRAMID   the rank: %s, he at %s; %s" % [P._packs[id]["out"], h.world, P._packs[id]["all"].map(func(m): return m.world.x if is_instance_valid(m) else -1.0)])
	_is(int(P.told.get("stepped out", 0)) == 15, "the rank: %d stepped out at once behind him" % int(P.told.get("stepped out", 0)))
	# the beam: it burns them and not him
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < 30.0:
			m.damage(99999.0)
	await _at(Vector2(26.5, 60), 0.3)
	h.unhurt = false
	h.life = h.max_life
	h.world = Vector2(26.5, 63)
	var L: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.kind == "skeleton")
	var one = L[0]
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m != one and m.world.distance_to(h.world) < 22.0:
			m.damage(99999.0)
	one.held_in = false
	one.set_meta("row_hidden", false)
	var life0: float = one.life
	for k in 12:
		one.world = Vector2(26.5, 59)
		await M._wait(0.1)
	_is(one.life < life0 * 0.7 or one.dead, "one in the beam: %d of %d life left after 1.2 s" % [int(one.life), int(life0)])
	_is(h.life >= h.max_life, "he stands in it unhurt")
	h.unhurt = true
	# the mirrors, struck by his own blow
	var i0: int = P._mirrors[0]["i"]
	h.world = P._mirrors[0]["at"] + Vector2(0, 1.1)
	h._break_props(0, h.world + Vector2(0, -0.6), 0.6)
	await M._wait(0.8)
	_is(int(P._mirrors[0]["i"]) != i0, "his blow turns a mirror")
	await _aim(0)
	_is(P._mirrors[1]["lit"], "the first set right lights the second")
	await _aim(1)
	_is(P._mirrors[5]["lit"], "the second set right lights the last")
	_is(not P._door_open, "the door still shut")
	await _aim(5)
	await M._wait(0.4)
	_is(P._door_open and P.told.has("door by the sun"), "the last set right opens the door")
	await M._wait(2.0)
	var F := _flood(M.map.start, false)
	_is(F.has(Vector2i(105, 80)), "the gold room is open")
	_is(_flood(Vector2(105.5, 82), false).has(Vector2i(M.map.start.floor())), "and he can come back out of it")
	_is(P.told.has("the king lit"), "the beam goes on to the king's disc")
	# the traps: a monster and he, on the plates and under the blade
	for where in [["the plates", Vector2(59, 104.5)], ["the blade", Vector2(60.5, 86.5)]]:
		await _at(where[1] + Vector2(3.6, 0), 0.2)
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < 24.0:
				m.damage(99999.0)
		var K: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss and not m.kind in ["qgolem", "pharaoh_glass"])
		var q = K[-1]
		q.held_in = false
		q.set_meta("row_hidden", false)
		var was: float = q.life
		h.unhurt = false
		h.life = h.max_life
		var least: float = h.life
		for k in 40:
			q.world = where[1]
			h.world = where[1] + Vector2(0.0, 0.7 if where[0] == "the plates" else 0.4)
			await M._wait(0.08)
			least = minf(least, h.life)
			if (q.dead or q.life < was) and least < h.max_life:
				break
		_is((q.dead or q.life < was) and least < h.max_life, "%s: it lost %d of %d, he %d of %d" % [where[0], int(was - q.life), int(was), int(h.max_life - least), int(h.max_life)])
		h.unhurt = true
	await _at(Vector2(71.5, 74), 2.4)
	_is(int(P.told.get("painted arrows", 0)) >= 4, "the painted archers loosed %d" % int(P.told.get("painted arrows", 0)))
	# the other way: a fresh floor, its last hall cleared
	M.go_to("pyramid_floor", "start")
	await M._wait(1.5)
	P = M.pyramid
	_is(not P._door_open, "come again, the door is shut")
	for id in P._packs:
		if str(P._packs[id]["name"]).begins_with("hall3") or P._packs[id]["name"] == "guardian":
			for m in P._packs[id]["all"]:
				m.held_in = false
				m.set_meta("row_hidden", false)
				m.world = Vector2(104, 100)
	for n in 6:
		await M._wait(0.2)
		for id in P._packs:
			if str(P._packs[id]["name"]).begins_with("hall3") or P._packs[id]["name"] == "guardian":
				for m in P._packs[id]["all"]:
					if is_instance_valid(m) and not m.dead:
						h.world = Vector2(104, 104)
						m.damage(999999.0)
	_is(P._door_open and P.told.has("door by the hall cleared"), "the last hall cleared opens it too")


func _way(s: float) -> Vector2:
	var W: Array = P.land["way"]
	for i in W.size() - 1:
		var a := Vector2(W[i][0], W[i][1])
		var b := Vector2(W[i + 1][0], W[i + 1][1])
		var l := a.distance_to(b)
		if s <= l or i == W.size() - 2:
			return a.lerp(b, clampf(s / l, 0.0, 1.0))
		s -= l
	return Vector2.ZERO


func _long() -> float:
	var W: Array = P.land["way"]
	var l := 0.0
	for i in W.size() - 1:
		l += Vector2(W[i][0], W[i][1]).distance_to(Vector2(W[i + 1][0], W[i + 1][1]))
	return l


## A step of him walking to `p`, round what stands before him; at what is near, his blade. `fight`: how far off he goes for one.
var _stuck := 0.0
var _last := Vector2.ZERO
func _go(p: Vector2, dt: float, fight: float, stand := true) -> void:
	var target = null
	var best := fight
	for m in M._monsters.list:
		if not is_instance_valid(m) or m.dead or m.held_in or not m.visible:
			continue
		var d: float = m.world.distance_to(h.world)
		if d < best and M._monsters.sees(m.world, h.world):
			best = d
			target = m
	var close: bool = target != null and best < 1.7 + float(target.r)
	h.auto_attack = close
	h.auto_whirl = close
	var go: Vector2 = p - h.world
	if target != null and stand:
		go = Vector2.ZERO if close else target.world - h.world
		if close:
			h._turn((target.world - h.world).normalized())
	if go.length() > 0.1:
		var w := go.normalized()
		for a in [0.0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6]:
			var v := w.rotated(a if _stuck < 1.0 else a + 1.2)
			if M.map.fits(h.world.x + v.x * 0.7, h.world.y + v.y * 0.7, 0.3) and M.map.fits(h.world.x + v.x * 1.4, h.world.y + v.y * 1.4, 0.3):
				w = v
				break
		_push(w)
	else:
		_push(Vector2.ZERO)
	_stuck = _stuck + dt if go.length() > 0.1 and h.world.distance_to(_last) < 0.02 else maxf(0.0, _stuck - dt * 2.0)
	_last = h.world


func _play() -> void:
	var L: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead)
	var long := _long()
	var s := 1.0
	var t := 0.0
	var worst := 0
	var pots := 0
	var lowest := 1.0
	var marks: Array = []
	var alone := 0.0
	while t < 900.0:
		await M.get_tree().process_frame
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		var dt: float = M.get_process_delta_time()
		t += dt
		lowest = minf(lowest, h.life / h.max_life)
		if h.life < h.max_life * 0.3:
			h.life = h.max_life
			pots += 1
		var awake := 0
		var seen := 0
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead:
				if not m.held_in and m.state != "sleep":
					awake += 1
				if m.visible and m.world.distance_to(h.world) < 14.0:
					seen += 1
		worst = maxi(worst, awake)
		alone += dt if seen == 0 else 0.0
		var p := _way(s)
		while s < long and p.distance_to(h.world) < 1.6:
			s += 0.4
			p = _way(s)
		if s >= long and p.distance_to(h.world) < 1.6:
			break
		# (at the door, shut: the last hall is fought out)
		if p.y < 92.5 and p.x > 100.0 and not P._door_open:
			var left: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.world.x > 94.0)
			if not left.is_empty():
				left.sort_custom(func(a, b): return a.world.distance_squared_to(h.world) < b.world.distance_squared_to(h.world))
				p = left[0].world
		_go(p, dt, 8.0)
		if _stuck > 4.0:
			_is(false, "stuck at %s going for %s" % [h.world, p])
			await M._snap_plain(dir + "/stuck.png")
			_stuck = 0.0
			s += 2.0
		if int(t / 60.0) != int((t - dt) / 60.0):
			print("PYRAMID   %d s: at %s for %s, %d awake, told %s" % [int(t), h.world, p, awake, P.told])
		if marks.size() < int(s / 50.0):
			marks.append("%d tiles at %d s" % [marks.size() * 50 + 50, int(t)])
			print("PYRAMID   %s" % marks[-1])
	_push(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	var dead := 0
	for m in L:
		dead += 1 if not is_instance_valid(m) or m.dead else 0
	print("PYRAMID walked to the throne in %d s; %d of %d fallen; %d awake at once at most; nobody in sight %d%% of the time; flasks %d; level %d; told %s" % [int(t), dead, L.size(), worst, int(100.0 * alone / t), pots, int(h.level) if h.get("level") != null else 0, P.told])
	_is(t < 899.0, "he came to the throne")


## THE FILM: seven pieces of the floor, each walked and fought as it is, the ways between them cut.
func _until(secs: float, p, fight := 2.6, stand := false) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		var dt: float = M.get_process_delta_time()
		t += dt
		if p is Array:
			var k: float = clampf(t / secs * p.size(), 0.0, p.size() - 1.0)
			_go(p[int(k)], dt, fight, stand)
		else:
			_go(p, dt, fight, stand)
	_push(Vector2.ZERO)


## (the fight may have knocked them round since: put back as they were struck)
func _set_right(which: Array) -> void:
	for k in which:
		var G: Dictionary = P._mirrors[k]
		G["i"] = G["right"]
		G["way"] = G["outs"][G["right"]]
		G["swing"] = 1.0
	P._trace()


func _kill_near(r: float, spare := "") -> void:
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < r and m.kind != spare:
			M._monsters.take_off(m)


## (the film's own frames, the phone's size: the movie writer's are the project's; it gives the sound)
var _n0 := -1
func _frame() -> void:
	if _n0 < 0:
		_n0 = Engine.get_process_frames()
		print("PYRAMID film from frame %d" % _n0)
	M.get_viewport().get_texture().get_image().save_jpg(dir + "/film/f%05d.jpg" % (Engine.get_process_frames() - _n0), 0.93)


func _film() -> void:
	h.unhurt = true
	DirAccess.make_dir_recursive_absolute(dir + "/film")
	RenderingServer.frame_post_draw.connect(_frame)
	M.loot.msgs.clear()
	M._hud.floor_card_for("pyramid_floor")
	await _until(3.0, [Vector2(24, 18.5), Vector2(30, 18.5)])
	# the heads, and the rank behind him
	for id in P._packs:
		if P._packs[id]["name"] in ["a3", "a2", "a1", "a1b"]:
			for m in P._packs[id]["all"]:
				if is_instance_valid(m):
					M._monsters.take_off(m)
	await _at(Vector2(44, 34.0), 0.2)
	await _until(4.6, Vector2(24.6, 34.2))
	await _until(1.0, Vector2(23.4, 35))
	await _until(6.5, Vector2(26, 35), 7.0, true)
	# the first hall: the mirror struck in the fight, the beam across them
	_kill_near(14.0)
	await _at(Vector2(21, 51), 0.1)
	await _until(3.0, Vector2(24.8, 57.0), 5.0, true)
	for k in 3:
		await _until(1.7, P._mirrors[0]["at"] + Vector2(0, 1.2), 2.2)
		h._turn(Vector2(0, -1))
		h.auto_attack = true
		await M._wait(0.45)
		h.auto_attack = false
		if int(P._mirrors[0]["i"]) == int(P._mirrors[0]["right"]):
			break
		await _until(0.9, Vector2(27.5, 58.5), 4.0, true)
	await _aim(0)
	_set_right([0])
	await _until(2.0, Vector2(33, 56.6), 2.4)
	# along the beam, a pack coming down it
	await _until(4.5, Vector2(43, 57.4), 2.4)
	# the plates, a pack led over them
	_kill_near(16.0)
	await _at(Vector2(56.6, 104.5), 0.1)
	for id in P._packs:
		if P._packs[id]["name"] == "c4":
			var i := 0
			for m in P._packs[id]["all"]:
				if is_instance_valid(m):
					m.world = Vector2(51.0 + i % 4, 103.0 + (i / 4) * 0.9)
					m.held_in = false
					m.wake_up()
				i += 1
			P._packs[id]["out"] = true
		elif P._packs[id]["name"] == "c4b":
			for m in P._packs[id]["all"]:
				if is_instance_valid(m):
					M._monsters.take_off(m)
	await _until(3.4, [Vector2(62.0, 104.5), Vector2(66.0, 104.5)], 0.0)
	await _until(2.4, Vector2(66.4, 104.6), 1.6, true)
	# the blades
	_kill_near(16.0)
	await _at(Vector2(63.6, 87), 0.1)
	await _until(3.6, Vector2(52, 87), 1.8)
	# the last hall and the door
	_kill_near(16.0)
	_set_right([0, 1])
	await _at(Vector2(100, 103.6), 0.1)
	await _until(3.0, Vector2(103.8, 104), 5.0, true)
	for k in 4:
		if P._door_open:
			break
		await _until(1.0, P._mirrors[5]["at"] + Vector2(-0.6, 1.1), 2.0)
		h._turn(Vector2(0.4, -1).normalized())
		h.auto_attack = true
		await M._wait(0.45)
		h.auto_attack = false
		await M._wait(0.3)
	await _aim(5)
	await _until(2.2, Vector2(106.8, 100), 2.0)
	_set_right([0, 1, 5])
	await _until(2.0, Vector2(107.2, 98), 2.0)
	_kill_near(9.0)
	await _until(5.5, [Vector2(105.5, 94), Vector2(105.5, 88), Vector2(106.5, 84), Vector2(108, 82), Vector2(108.6, 81.4)], 0.0)
	await M._wait(3.6)
	RenderingServer.frame_post_draw.disconnect(_frame)


func _cost() -> void:
	h.unhurt = true
	for at in [Vector2(26, 58), Vector2(68, 57), Vector2(60, 104.5), Vector2(105, 101), Vector2(108, 82)]:
		await _at(at, 1.5)
		var draws := 0.0
		for i in 30:
			await M.get_tree().process_frame
			draws += Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)
		print("PYRAMID COST at %s: %d draw calls, %d ground blocks (%d MB), all pictures held %d MB" % [at, int(draws / 30.0), P._blocks.size(), P._blocks.size(), int(Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1e6)])
