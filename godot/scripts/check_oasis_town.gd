## THE OASIS TOWN'S CHECKS AND PICTURES (`--only=oasistown --oasis=1 --place=oasis_town --shots=<dir> --phone=1266x585 --touch=1`), by `--town=`:
##   stills   (or none given) pictures along the way, a stall smashed, the market burning, under a cloth
##   rules    everything reached; nobody in a wall; the ways round; room to roll; the stalls; the fire; the cloths clear over foes
##   play     `--trial=10`: a hero as the level select makes him walks and fights it to the square: how long, how many awake at once
##   film     a minute from the gate to the square (with --write-movie)
##   cost     its worst screens' draw calls, frame times and pictures held
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
var M
var h
var D
var dir := ""
var way_long := 0.0
var film_secs := 80.0
var _bad := 0


func _is(ok: bool, what: String) -> void:
	if not ok:
		_bad += 1
	print("TOWN %s %s" % ["OK" if ok else "WRONG", what])


func _way(s: float) -> Vector2:
	var W: Array = D.land["way"]
	for i in W.size() - 1:
		var a := Vector2(W[i][0], W[i][1])
		var b := Vector2(W[i + 1][0], W[i + 1][1])
		var l := a.distance_to(b)
		if s <= l or i == W.size() - 2:
			return a.lerp(b, clampf(s / l, 0.0, 1.0))
		s -= l
	return Vector2.ZERO


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	M.loot.taught = true
	h.walked = 9999.0
	if M.desert == null:
		await M._wait(0.5)
		M.go_to("oasis_town", "start")
		await M._wait(1.5)
	D = M.desert
	if D == null:
		print("TOWN WRONG: the switch is off (--oasis=1 --place=oasis_town)")
		return
	var W: Array = D.land["way"]
	for i in W.size() - 1:
		way_long += Vector2(W[i][0], W[i][1]).distance_to(Vector2(W[i + 1][0], W[i + 1][1]))
	match M._arg("town"):
		"rules": await _rules()
		"play": await _go(false)
		"film": await _go(true)
		"cost": await _cost()
		_: await _stills()
	print("TOWN DONE%s" % ("" if _bad == 0 else ": %d WRONG" % _bad))


func _at(p: Vector2, secs := 1.2) -> void:
	h.world = M._free_near(p)
	h.home = h.world
	D._stream(true)
	await M._wait(secs)


func _snap(n: String) -> void:
	h.life = h.max_life
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(dir + "/" + n + ".png")


func _stills() -> void:
	h.unhurt = true
	D.fire_held = true
	await M._wait(5.0)
	await _snap("gate")
	await _at(Vector2(20, 71), 1.6)
	await _snap("street")
	await _at(Vector2(37.5, 52), 1.2)
	await _snap("cloth")
	await _at(Vector2(75, 61), 1.0)
	await _snap("pool")
	await _at(Vector2(70.5, 88.6), 1.0)
	h.props.strike(Vector2(73.5, 86.5), 1.0)
	for k in 3:
		await M._wait([0.13, 0.17, 0.4][k])
		await _snap("smash%d" % k)
	D.fire_held = false
	await _at(Vector2(88, 88), 26.0)
	await _snap("burning")
	await _at(Vector2(131, 90), 1.0)
	await _snap("square")


func _flood(from: Vector2, shut := Rect2(), wide := 1) -> Dictionary:
	var ok := func(c: Vector2i) -> bool:
		for y in wide:
			for x in wide:
				if not M.map.walkable(c.x + x, c.y + y) or shut.has_point(Vector2(c.x + x + 0.5, c.y + y + 0.5)):
					return false
		return true
	var seen := {}
	var todo := [Vector2i(from.floor())]
	seen[todo[0]] = true
	while not todo.is_empty():
		var c: Vector2i = todo.pop_back()
		for d in [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN]:
			var n: Vector2i = c + d
			if not seen.has(n) and ok.call(n):
				seen[n] = true
				todo.append(n)
	return seen


func _rules() -> void:
	h.unhurt = true
	D.fire_held = true
	var S := _flood(M.map.start)
	var ground := 0
	var lost := 0
	for i in M.map.w * M.map.h:
		if M.map.walk[i] != 0:
			ground += 1
			if not S.has(Vector2i(i % M.map.w, i / M.map.w)):
				lost += 1
	_is(lost == 0, "%d tiles to stand on, %d not reached from the gate" % [ground, lost])
	var away := 0
	var walled := 0
	for m in M._monsters.list:
		if not S.has(Vector2i(m.world.floor())):
			away += 1
		if not M.map.fits(m.world.x, m.world.y, minf(m.r, 0.45)):
			walled += 1
	_is(away == 0 and walled == 0, "%d monsters: %d out of reach, %d in a wall" % [M._monsters.list.size(), away, walled])
	var shut := 0
	for p in M.map.props:
		if not [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN].any(func(v): return S.has(Vector2i(int(p["tx"]), int(p["ty"])) + v)):
			shut += 1
	_is(shut <= 0, "%d chests and stalls' tiles, %d with no side open" % [M.map.props.size(), shut])
	var clear := true
	var s := 0.0
	while s < way_long - 2.0:
		var p := _way(s)
		clear = clear and M.map.fits(p.x, p.y, 0.3)
		if not M.map.fits(p.x, p.y, 0.3):
			print("TOWN   the way is shut at %s" % p)
			break
		s += 0.25
	_is(clear, "the way through is clear, %d tiles long" % int(way_long))
	# ROOM TO ROLL: a block four tiles square goes from the gate to every part of the town with every stall standing
	var F := _flood(Vector2(19, 95), Rect2(), 4)
	for q in [["the street", Vector2(19, 66)], ["the side lane", Vector2(8, 71)], ["the back lane", Vector2(36, 73)], ["the pool", Vector2(70, 60)], ["the camel lane", Vector2(99, 60)], ["the bazaar", Vector2(88, 87)], ["the square", Vector2(128, 88)]]:
		_is(F.keys().any(func(c): return Vector2(c).distance_to(q[1]) < 3.0), "a way four tiles wide to " + q[0])
	# THE WAYS ROUND: each shut by itself, the other still goes
	for q in [["the first street's end shut, the back lane goes", Rect2(28, 46, 14, 12), Vector2(56, 52)], ["the back lane shut, the street goes", Rect2(26, 72, 18, 7), Vector2(56, 52)],
			["the pool's far side shut, the near goes", Rect2(70, 35, 14, 12), Vector2(90, 48)], ["the pool's near side shut, the far goes", Rect2(70, 56, 14, 13), Vector2(90, 48)],
			["the short way to the bazaar shut, the camel lane goes", Rect2(71, 68, 9, 8), Vector2(88, 87)], ["the camel lane shut, the short way goes", Rect2(97, 58, 8, 8), Vector2(88, 87)]]:
		_is(_flood(M.map.start, q[1]).has(Vector2i(q[2])), "a way round: " + q[0])
	# THE STALLS
	var T: Dictionary = D._stalls[14]
	var tile: Dictionary = T["props"][1]
	await _at(T["at"] + Vector2(0, 2.2), 0.3)
	_is(not M.map.walkable(int(tile["tx"]), int(tile["ty"])), "a stall stops a body")
	h.props.strike(T["at"], 0.6)
	await M._wait(0.2)
	_is(T["state"] == 1 and T["props"].all(func(p): return M.map.walkable(int(p["tx"]), int(p["ty"]))), "smashed, he walks through it")
	# THE FIRE: him and them
	for id in D._packs:
		if D._packs[id]["at"].distance_to(h.world) < 30.0:
			D._packs[id]["out"] = true
	var m = M._monsters.list.filter(func(v): return is_instance_valid(v) and not v.dead and v.r < 0.5 and v.kind == "rubbling")[0]
	m.held_in = false
	var spot: Vector2 = M._free_near(Vector2(88, 90))
	await _at(spot + Vector2(6, 0), 0.1)
	D.ignite(spot, 1.2, 6.0)
	var had: float = m.life
	var t := 0.0
	while t < 2.2:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if is_instance_valid(m) and not m.dead:
			m.world = spot
	_is(not is_instance_valid(m) or m.dead or m.life < had, "a foe in the fire burns: %d of %d left after two seconds" % [int(m.life) if is_instance_valid(m) and not m.dead else 0, int(had)])
	# (in the quiet square, where nothing else can hurt him)
	spot = M._free_near(Vector2(141, 94))
	D.ignite(spot, 1.2, 6.0)
	h.unhurt = false
	h.life = h.max_life
	h.world = spot
	h.home = spot
	t = 0.0
	while t < 2.1:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.world = spot
	_is(h.life < h.max_life and h.life > h.max_life * 0.4, "and so does he: %d%% left after two seconds" % int(100.0 * h.life / h.max_life))
	h.unhurt = true
	# THE CLOTHS: clear over a foe under one near him
	var C: Dictionary = D._cloths[1]
	var mid: Vector3 = (C["a"] as Vector3).lerp(C["b"], 0.5)
	var under := Iso.to_world(D._on_cloth(C, 0.5) + Vector2(0, 24))
	await _at(under + Vector2(-0.5, 5.0), 0.2)
	var n = M._monsters.list.filter(func(v): return is_instance_valid(v) and not v.dead)[0]
	n.held_in = true
	n.world = under
	await M._wait(0.4)
	_is(int(C["mat"].get_shader_parameter("n_holes")) > 0, "a cloth %.1f tiles up is clear over a foe under it, %.1f tiles from him" % [mid.z, under.distance_to(h.world)])
	await _snap("under")
	# THE FIRE GOES ON of itself, never onto him, and burns out
	D.fire_held = false
	D.market_lit = true
	await _at(Vector2(88, 87), 0.1)
	var most := 0
	var near := 99.0
	t = 0.0
	while t < 45.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		var on: int = D._stalls.filter(func(v): return v["fire"] != null).size()
		most = maxi(most, on)
		for v in D._stalls:
			if v["fire"] != null and v["fire"]["t"] < 0.1:
				near = minf(near, v["at"].distance_to(h.world))
	var burnt: int = D._stalls.filter(func(v): return v["state"] == 2).size()
	_is(burnt >= 4 and most <= D.AT_ONCE and near >= 5.0, "in 45 s %d stalls burnt out, %d at once at most, none caught nearer him than %.1f; %d of 16 cloths left" % [burnt, most, near, D._cloths.size()])


func _cost() -> void:
	h.unhurt = true
	await M._wait(1.0)
	for q in [["the street", Vector2(20, 68)], ["the pool", Vector2(74, 61)], ["the bazaar", Vector2(88, 87)], ["the bazaar burning", Vector2(88, 88)]]:
		await _at(q[1], 24.0 if q[0] == "the bazaar burning" else 1.5)
		var times: Array = []
		var draws := 0.0
		var last := Time.get_ticks_usec()
		for i in 60:
			await M.get_tree().process_frame
			var now := Time.get_ticks_usec()
			if i >= 10:
				times.append((now - last) / 1000.0)
				draws += Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)
			last = now
		times.sort()
		var held := 0.0
		for k in D._blocks:
			for t in [D._blocks[k]["nodes"][0].texture, D._blocks[k]["nodes"][-1].texture]:
				held += t.get_width() * t.get_height()
		var fixed := 0.0
		for t in [D._kit_sheet, D._flame, D._halo, D._tones, D._cloths[0]["node"].texture if not D._cloths.is_empty() else D._halo]:
			fixed += t.get_width() * t.get_height() * (1 if t.get_image().get_format() == Image.FORMAT_L8 else 4)
		var t0 := Time.get_ticks_usec()
		for i in 40:
			D._process(0.0001)
		var own := (Time.get_ticks_usec() - t0) / 40000.0
		print("TOWN COST   the town's own script %.2f ms a frame; the ground's pictures held at %s" % [own, "a byte a dot" if D._blocks.values()[0]["nodes"][0].texture.get_image().get_format() == Image.FORMAT_L8 else "MORE THAN A BYTE A DOT"])
		print("TOWN COST %s: %d draw calls, a frame %.1f ms (the script's %.1f); %d blocks held, %.1f MB, and %.1f MB of what is always held" % [q[0], int(draws / times.size()), times[times.size() / 2], Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0, D._blocks.size(), held / 1e6, fixed / 1e6])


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


## HE WALKS IT: along the way, at whatever is awake near him; `film`: never standing long.
func _go(film: bool) -> void:
	h.unhurt = film
	var L: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead)
	var all := L.size()
	var long: float = way_long - (3.0 if film else 1.0)
	var s := 1.0
	var t := 0.0
	var worst := 0
	var falls := 0
	var pots := 0
	var shown := 0.0
	var no_one := 0.0
	var stuck := 0.0
	var last: Vector2 = h.world
	var marks: Array = []
	var lowest := 1.0
	if film:
		M.loot.msgs.clear()
		M._hud.floor_card_for("oasis_town")
		await M._wait(1.5)
	while t < (film_secs if film else 900.0):
		await M.get_tree().process_frame
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		var dt: float = M.get_process_delta_time()
		t += dt
		if not film:
			lowest = minf(lowest, h.life / h.max_life)
			if h.life < h.max_life * 0.3:
				# (his flask; past the ones he has, counted)
				h.life = h.max_life
				pots += 1
		var target = null
		var best := (2.6 if film else 9.0)
		var awake := 0
		var seen := 0
		for m in M._monsters.list:
			if not is_instance_valid(m) or m.dead:
				continue
			var d: float = m.world.distance_to(h.world)
			if m.visible and d < 19.0:
				seen += 1
			if m.held_in or m.state == "sleep":
				continue
			if not m.boss:
				awake += 1
			if d < best and M.map.walkable(floori(m.world.x), floori(m.world.y)):
				best = d
				target = m
		worst = maxi(worst, awake)
		if seen > 0:
			shown += dt
		else:
			no_one += dt
		var p := _way(s)
		while s < long and p.distance_to(h.world) < (3.4 if film else 1.6):
			s += 0.4
			p = _way(s)
		if s >= long and p.distance_to(h.world) < 1.5 and (film or awake == 0):
			break
		var close: bool = target != null and best < 1.7 + float(target.r)
		h.auto_attack = close
		h.auto_whirl = close
		var go: Vector2 = p - h.world
		if not film and target != null:
			go = Vector2.ZERO if close else target.world - h.world
			if close:
				h._turn((target.world - h.world).normalized())
		elif film and close and fmod(t, 4.0) < (1.4 if s > 145.0 and s < 215.0 else 0.6):
			go = Vector2.ZERO
			h._turn((target.world - h.world).normalized())
		# (round what stands before him)
		if go.length() > 0.1:
			var w := go.normalized()
			for a in [0.0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6]:
				var v := w.rotated(a if stuck < 1.0 else a + 1.2)
				if M.map.fits(h.world.x + v.x * 0.9, h.world.y + v.y * 0.9, 0.3) and M.map.fits(h.world.x + v.x * 1.8, h.world.y + v.y * 1.8, 0.3):
					w = v
					break
			_push(w)
		else:
			_push(Vector2.ZERO)
		stuck = stuck + dt if go.length() > 0.1 and h.world.distance_to(last) < 0.02 else maxf(0.0, stuck - dt * 2.0)
		if stuck > 3.0:
			_is(false, "stuck at %s going for %s" % [h.world, p])
			await M._snap_plain(dir + "/stuck.png")
			stuck = 0.0
			s += 3.0
		last = h.world
		if marks.size() < int(s / 40.0):
			marks.append("%d tiles at %d s" % [marks.size() * 40 + 40, int(t)])
			print("TOWN   %s, %d still up" % [marks[-1], M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead).size()])
	_push(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	var dead := 0
	for m in L:
		if not is_instance_valid(m) or m.dead:
			dead += 1
	print("TOWN walked to the square in %d s (%s); %d of %d fallen; %d awake at once at most; a monster in sight %d%% of the time; flasks %d, lowest life %d%%" % [int(t), ", ".join(marks), dead, all, worst, int(100.0 * shown / maxf(0.1, shown + no_one)), pots, int(lowest * 100)])
	if film:
		await M._wait(2.5)


