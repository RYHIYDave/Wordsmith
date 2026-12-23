## THE BATTLE THAT STOPPED, its checks, pictures and film (`--only=snowbattle --snow=1 --place=battle --shots=<dir> --phone=1266x585
## --touch=1`), by `--battle=`:
##   stills   pictures: the start, a thaw, a shout before and after, the views, the boss's field; `--from=N`: from the Nth on
##   rules    the thaw, the freezing, a man struck in his ice, the three shouts, the arrows: each as told
##   play     `--trial=10`: he walks and fights it to the end: how long, how many awake, his life, the pictures held
##   film     about a minute (with --write-movie)
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
var M
var h
var D
var dir := ""
var _bad := 0


func _is(ok: bool, what: String) -> void:
	if not ok:
		_bad += 1
	print("BATTLE %s %s" % ["OK" if ok else "WRONG", what])


func _snap(n: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(dir + "/" + n + ".png")


func _way(s: float) -> Vector2:
	var W: Array = D.land["way"]
	var i := clampi(int(s), 0, W.size() - 2)
	return Vector2(W[i][0], W[i][1]).lerp(Vector2(W[i + 1][0], W[i + 1][1]), clampf(s - i, 0.0, 1.0))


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


func _at(p: Vector2, secs := 0.6) -> void:
	h.world = M._free_near(p)
	h.home = h.world
	D._stream(true)
	await M._wait(secs)


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	M.loot.taught = true
	h.walked = 9999.0
	if M.snow == null:
		await M._wait(0.3)
		M.go_to("battle", "start")
		await M._wait(1.0)
	D = M.snow
	if D == null:
		print("BATTLE WRONG: the switch is off (--snow=1)")
		return
	match M._arg("battle"):
		"rules": await _rules()
		"play": await _go(false)
		"film": await _go(true)
		_: await _stills()
	print("BATTLE DONE%s" % ("" if _bad == 0 else ": %d WRONG" % _bad))


func _stills() -> void:
	h.unhurt = true
	await M._wait(1.5)
	await _snap("1_start")
	await _at(_way(5.2), 1.3)
	await _snap("2_thaw")
	var q: Dictionary = D.land["shouts"][0]
	await _at(Vector2(q["x"], q["y"]) + Vector2(2.2, -0.6), 0.25)
	await _snap("3_shout")
	D.struck(h.world, 1.5)
	await M._wait(0.12)
	await _snap("4_struck")
	await M._wait(0.55)
	await _snap("5_charge")
	await _at(Vector2(D.land["spots"]["views"][1][0], D.land["spots"]["views"][1][1]), 0.8)
	await _snap("6_view")
	print("BATTLE the busiest view: %d draw calls, %d men on the screen, %d MB of pictures" % [Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME), _men(func(m): return m.h2.near(m)).size(), int(Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0)])
	await _at(Vector2(D.land["spots"]["boss"][0], D.land["spots"]["boss"][1]), 0.8)
	await _snap("7_field")


## (the men: the Drummer on the last field is none of them)
func _men(f: Callable) -> Array:
	return M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.kind.begins_with("snow_") and f.call(m))


func _rules() -> void:
	h.unhurt = true
	var all := _men(func(_m): return true)
	_is(all.size() > 240 and all.all(func(m): return m.h2.frozen or m.world.distance_to(h.world) < 5.0), "%d men, frozen" % all.size())
	# (everyone can be reached)
	var seen := {}
	var todo := [Vector2i(M.map.start.floor())]
	seen[todo[0]] = true
	while not todo.is_empty():
		var c: Vector2i = todo.pop_back()
		for v in [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN]:
			if not seen.has(c + v) and M.map.walkable(c.x + v.x, c.y + v.y):
				seen[c + v] = true
				todo.append(c + v)
	_is(all.all(func(m): return seen.has(Vector2i(m.world.floor()))), "every man stands on snow he can reach (%d tiles)" % seen.size())
	var m0 = all.filter(func(m): return m.pack_id == 1)[4]
	await _at(m0.world + Vector2(1.5, 1.5), 1.6)
	var near := _men(func(m): return m.world.distance_to(D.ring) < 3.6)
	_is(near.size() > 0 and near.all(func(m): return not m.h2.frozen), "%d in the ring, all awake" % near.size())
	m0.life -= 20.0
	var had: float = m0.life
	await _at(_way(40.0), 0.9)
	_is(m0.h2.frozen and m0.life == had and m0.state == "sleep", "left behind he is ice again, his life as it was")
	# (struck far from the thaw)
	var f = _men(func(m): return m.h2.frozen and m.kind == "snow_spear" and m.world.distance_to(h.world) > 7.0 and m.world.distance_to(h.world) < 12.0)[0]
	var by := _men(func(m): return m != f and m.world.distance_to(f.world) < 1.85)
	f.hurt(5.0)
	await M._wait(0.2)
	_is(not f.h2.frozen and by.all(func(m): return not m.h2.frozen), "struck in his ice he wakes, and the %d by him" % by.size())
	var d0: float = f.world.distance_to(h.world)
	await M._wait(1.2)
	_is(f.world.distance_to(h.world) < d0 - 1.0, "and he comes")
	h.world = M._free_near(_way(70.0))
	await M._wait(2.0)
	var still: bool = f.h2.frozen
	await M._wait(1.6)
	_is(not still and f.h2.frozen, "out of reach three seconds, he is ice")
	for q in D._shouts:
		if not q["left"]:
			continue
		var men: Array = _men(func(m): return m.pack_id == q["pack"] and m.kind == "snow_spear")
		match q["word"]:
			"CHARGE":
				await _at(Vector2(q["at"]) + Vector2(1.6, 0.4), 0.2)
				var was := men.map(func(m): return m.world)
				D.struck(Vector2(q["at"]) + Vector2(1.4, -1.4), 0.9)
				await M._wait(1.7)
				var ran := 0
				for i in men.size():
					if is_instance_valid(men[i]) and (men[i].world - was[i]).dot(D.CHARGE) > 2.5:
						ran += 1
				_is(ran > men.size() * 0.5, "CHARGE: %d of %d run off down their line" % [ran, men.size()])
			"SHOOT":
				await _at(Vector2(q["at"]) + Vector2(1.6, 0.4), 0.2)
				var flown: int = D.stats["flown"]
				D.struck(Vector2(q["at"]) + Vector2(1.4, -1.4), 0.9)
				await M._wait(0.2)
				_is(D.stats["flown"] - flown >= 15, "SHOOT: %d arrows come down" % (D.stats["flown"] - flown))
			"HALT":
				await _at(Vector2(q["at"]) + Vector2(1.6, 0.4), 1.5)
				var up := _men(func(m): return not m.h2.frozen and m.world.distance_to(h.world) < 6.0)
				D.struck(Vector2(q["at"]) + Vector2(1.4, -1.4), 0.9)
				await M._wait(0.3)
				var held := up.filter(func(m): return is_instance_valid(m) and m.h2.frozen)
				_is(up.size() > 0 and held.size() == up.size(), "HALT: %d awake, all stopped" % up.size())
				await M._wait(3.3)
				_is(up.any(func(m): return is_instance_valid(m) and not m.h2.frozen), "and three seconds later they go on")
		_is(not q["left"], "the shout is broken")
	print("BATTLE ", D.stats)


## HE WALKS IT, striking whoever is awake near him, and the shouts he passes; `film`: the first minute, never standing long.
func _go(film: bool) -> void:
	h.unhurt = film
	var all := _men(func(_m): return true).size()
	var s := 1.0
	var t := 0.0
	var pots := 0
	var lowest := 1.0
	var stuck := 0.0
	var last: Vector2 = h.world
	var end: float = D.land["way"].size() - 5.0
	var held := 0.0
	var shown := 0
	if film:
		M.loot.msgs.clear()
		await M._wait(2.4)
	while t < (66.0 if film else 700.0):
		await M.get_tree().process_frame
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		var dt: float = M.get_process_delta_time()
		t += dt
		if not film:
			lowest = minf(lowest, h.life / h.max_life)
			if h.life < h.max_life * 0.3:
				h.life = h.max_life
				pots += 1
		held = maxf(held, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0)
		var target = null
		var best := 5.0 if not film else 3.0
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and m.state != "sleep" and m.h2.shiver < 0.0:
				var d: float = m.world.distance_to(h.world)
				if d < best:
					best = d
					target = m
		var p: Vector2 = _way(s)
		while s < end and p.distance_to(h.world) < 1.8:
			s += 0.25
			p = _way(s)
		if s >= end and target == null:
			break
		var goal: Vector2 = p
		# (a shout by the way is worth a step aside)
		var cry = null
		for q in D._shouts:
			if q["left"]:
				var c: Vector2 = q["at"] + Vector2(0.69, -0.72) * 2.5
				if c.distance_to(h.world) < (6.0 if film else 5.0):
					cry = c + Vector2(0.5, 0.5)
		var close: bool = target != null and best < 1.75
		var go: Vector2 = goal - h.world
		if cry != null and (target == null or film):
			go = cry - h.world
			if go.length() < 1.3:
				close = true
				h._turn(Vector2(-0.7, -0.7))
				go = Vector2.ZERO
		elif target != null and (not film or fmod(t, 9.0) < 5.0):
			go = Vector2.ZERO if close else target.world - h.world
			if close:
				h._turn((target.world - h.world).normalized())
		h.auto_attack = close
		h.auto_whirl = close and cry == null and fmod(t, 6.0) < 2.2
		if go.length() > 0.1:
			var w: Vector2 = go.normalized()
			for a in [0.0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6]:
				var v: Vector2 = w.rotated(a if stuck < 1.0 else a + 1.2)
				if M.map.fits(h.world.x + v.x * 0.9, h.world.y + v.y * 0.9, 0.3) and M.map.fits(h.world.x + v.x * 1.8, h.world.y + v.y * 1.8, 0.3):
					w = v
					break
			_push(w)
		else:
			_push(Vector2.ZERO)
		stuck = stuck + dt if go.length() > 0.1 and h.world.distance_to(last) < 0.02 else maxf(0.0, stuck - dt * 2.0)
		if stuck > 3.0:
			_is(false, "stuck at %s going for %s" % [h.world, go])
			stuck = 0.0
			s += 2.0
		last = h.world
		if int(s / 20.0) > shown:
			shown = int(s / 20.0)
			print("BATTLE   %d tiles at %d s, %d men left" % [shown * 40, int(t), _men(func(_m): return true).size()])
	_push(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	print("BATTLE walked to %d%% in %d s; %d of %d fallen; %d flasks, lowest life %d%%; %d MB of pictures at most; %s" % [int(100.0 * s / end), int(t), all - _men(func(_m): return true).size(), all, pots, int(lowest * 100), int(held), D.stats])
