## THE ASSASSIN WHOLE (`--only=firstfilm --of=assassin --heroesfirst=1`). `--plan=film`, with --write-movie (tools/first/assassin_film.sh): first each of his moves alone, close to, on a calm pale floor, a breath
## between them and from several sides; then a crowd of twelve to fifteen and a large one, and he goes on over the floor. Who has fallen is soon gone (the film's own doing). FILM <second> <what> on the log.
##   `--plan=check`: no film: what each move does is told: TRIED <move>: the lists he was shown in, who was struck how often and when, whether anybody was moved.  `--every=<n>`: each n-th picture saved.
##   `--plan=places`: the bag, the town, his shape unseen: a picture of each.
extends "res://scripts/first/film_first.gd"

var room := Vector2.ZERO
var near := 2.0
var _pace := {}


func _still() -> void:
	super()
	h.look_zoom_want = near


## The way on the floor that goes so on the screen.
func _w(x: float, y: float) -> Vector2:
	return Vector2(x / 64.0 + y / 32.0, y / 32.0 - x / 64.0).normalized()


## (the fallen leave the floor soon, so that he is seen; who lives keeps a step off him)
func _clear() -> void:
	for m in foes_:
		if not is_instance_valid(m):
			continue
		if m.dead and m._dead_for > 0.8 and m._dead_for < 20.0:
			m._dead_for = m.BODY_LIES - m.BODY_FADES + 0.5
		elif not m.dead:
			if not _pace.has(m):
				_pace[m] = m.speed
			m.speed = 0.0 if m.world.distance_to(h.world) < (2.4 if float(m.def.get("radius", 0.3)) > 0.5 else 1.5) else float(_pace[m])


func _put(kind: String, way: Vector2, off: float, aside: float, life: float, pace := 0.0):
	return _comes(kind, h.world + way * off + way.orthogonal() * aside, life, pace)


func _go(secs: float, way := Vector2.ZERO) -> void:
	h.auto_attack = false
	h.touch_aim = {}
	await _play(secs, func(_t: float) -> void:
		_clear()
		h.auto_dir = _on_screen(way) if way != Vector2.ZERO else Vector2.ZERO)
	h.auto_dir = Vector2.ZERO


## `n` stabs one after the other at `way`, then a breath.
func _stabs(n: int, way: Vector2, breath := 0.5) -> void:
	h._turn(way)
	_mark = h.kit.swing_t
	_blows = 0
	await _play_till(4.0, func(_t: float) -> bool:
		_clear()
		_count()
		h.auto_dir = Vector2.ZERO
		h.touch_aim = {0: h.world + way * 1.6}
		if _blows < n:
			h.auto_attack = true
		return _blows >= n and h.kit.attack.is_empty())
	h.touch_aim = {}
	await _go(breath)


func _deathblow(at: Vector2, secs: float) -> void:
	h.kit.charges[1] = h.kit.max_charges[1]
	h.kit.cd[1] = 0.0
	h.mana = h.max_mana
	h._turn((at - h.world).normalized())
	await _play(secs, func(t: float) -> void:
		_clear()
		h.auto_dir = Vector2.ZERO
		h.touch_aim = {0: at, 1: at}
		if t < 0.05:
			h.auto_whirl = true)
	h.touch_aim = {}


func _storms(way: Vector2, held_: float, after: float, goes := Vector2.ZERO) -> void:
	h.mana = h.max_mana
	h.kit.cd[2] = 0.0
	h.kit.charges[2] = maxi(1, h.kit.max_charges[2])
	h.auto_attack = false
	h._turn(way)
	h.aim_hold.start(way, "test", 7.0)
	await _play(held_, func(_t: float) -> void:
		_clear()
		if h.big.held():
			h.aim_hold.aim(way)
		h.auto_dir = _on_screen(goes) if goes != Vector2.ZERO else Vector2.ZERO)
	h.auto_dir = Vector2.ZERO
	h.aim_hold.let_go()
	await _go(after)


func _up() -> Array:
	return foes_.filter(func(m): return is_instance_valid(m) and not m.dead)


## He hunts: to the nearest, strikes, and on; now and then he rolls.
var _roll_in := 1.6
func _hunts(secs: float) -> void:
	await _play(secs, func(_t: float) -> void:
		_clear()
		_roll_in -= 1.0 / 30.0
		h.auto_dir = Vector2.ZERO
		var m = null
		for o in _up():
			if m == null or o.world.distance_to(h.world) - o.r < m.world.distance_to(h.world) - m.r:
				m = o
		if m == null:
			h.auto_dir = _on_screen(room - h.world) if h.world.distance_to(room) > 0.5 else Vector2.ZERO
			return
		var to: Vector2 = m.world - h.world
		h.touch_aim = {0: m.world, 1: m.world}
		if to.length() > 1.75 + m.r:
			if _roll_in < 0.0 and to.length() > 3.2:
				_roll_in = 3.0
				h.auto_roll = m.world - to.normalized() * 1.4
			h.auto_dir = _on_screen(to)
		else:
			h.auto_attack = true)
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.touch_aim = {}


func _crowd(kind: String, n: int, a: float, b: float, life: float, pace: float) -> void:
	for i in n:
		_comes(kind, h.world + Vector2.RIGHT.rotated(i * 2.39996) * lerpf(a, b, fposmod(i * 0.618, 1.0)), life, pace * randf_range(0.85, 1.15))


func _begin() -> void:
	var others: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/floor4/monsters.json"))["defs"]
	for k in ["skeleton", "golem"]:
		if not M._monsters._defs.has(k) and others.has(k):
			M._monsters._defs[k] = others[k]
			if M._monsters.file_plain is Dictionary:
				M._monsters.file_plain[k] = true
	h.look_zoom = near
	h._cam.zoom = Vector2.ONE * near


func _three(small: Array, large: String, room_: Vector2, _taps: int, black: ColorRect, f0: int) -> void:
	room = room_
	if M._arg("near") != "":
		near = float(M._arg("near"))
	_begin()
	h.world = M._free_near(room)
	h._place()
	h.kit._habit = {"t": h.kit._anim_t, "wait": 1e9, "n": ""}
	if M._arg("act") == "check":
		black.visible = false
		await _check()
		M.get_tree().quit()
		return
	var said := func(what: String) -> void: print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, what])
	var s: String = small[0]
	var right := _w(1, 0.45)
	var left := _w(-1, 0.45)
	var away := _w(1, -0.5)
	h.world = M._free_near(room - _w(1, 0) * 1.2)
	h._place()
	h._turn(right)
	await M._wait(0.15)
	var heard = load("res://scripts/sfx_log.gd").put_on(M, func() -> float: return (Engine.get_process_frames() - f0) / 30.0)
	black.visible = false
	said.call("assassin")
	# --- EACH MOVE ALONE. He waits, without moving.
	if M._arg("part") != "crowd":
		_put(s, right, 2.0, 0.0, 30.0)
		await _go(0.9)
		said.call("stab, toward the right")
		await _stabs(4, right, 0.75)
		for m in _up():
			m.life = 1.0
		await _go(0.1)
		_put(s, left, 2.9, 0.0, 3.4)
		said.call("stab, toward the left")
		await _go(0.35, left)
		await _stabs(4, left, 0.55)
		said.call("deathblow")
		_put(s, right, 4.2, 0.0, 0.4)
		await _go(0.5)
		await _deathblow(h.world + right * 4.2, 1.45)
		said.call("roll")
		h.auto_roll = h.world + left * 2.0
		await _play(0.6, func(_t: float) -> void: _clear())
		await _go(0.35, left)
		said.call("storm")
		for a in [-0.8, 0.0, 0.8]:
			_put(s, left, 3.6, a * 1.4, 1.0)
		await _storms(left, 1.75, 1.75)
		await _go(0.5, right)
	# --- THE CROWD
	said.call("crowd")
	_crowd(s, 13, 3.4, 5.6, 1.6, 1.5)
	await _hunts(4.2)
	said.call("from one to the next")
	_crowd(s, 6, 2.6, 4.4, 0.8, 1.2)
	var best = null
	for o in _up():
		if best == null or h.kit.marks_on(o) > h.kit.marks_on(best):
			best = o
	if best != null:
		h.kit.mark(best, 8)
		await _deathblow(best.world, 2.0)
	said.call("large")
	var big_ = _comes(large, h.world + _w(1, 0.2) * 5.4, 14.0, 0.9)
	_crowd(s, 9, 3.2, 4.8, 1.2, 1.4)
	await _hunts(3.6)
	said.call("storm in it")
	await _storms((big_.world - h.world).normalized() if is_instance_valid(big_) and not big_.dead else away, 1.75, 1.3, _w(-1, 0.1))
	said.call("the last of them")
	await _hunts(1.8)
	if is_instance_valid(big_) and not big_.dead:
		h.kit.marks.clear()
		h.kit.mark(big_, 8)
		big_.life = minf(big_.life, h.avg_hit(0, 1.0) * 3.0)
		await _deathblow(big_.world, 1.9)
	await _go(1.3)
	said.call("end")
	heard.write(dir + "/sounds.json")
	black.visible = true
	await M._wait(0.2)
	M.get_tree().quit()


# --- what each move does ---

var _seen: Array = []


func _try(what_: String, stands: Array, secs: float, does: Callable) -> void:
	if M._arg("moves") != "" and not what_ in M._arg("moves").split(","):
		return
	for m in foes_:
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	foes_ = []
	h.kit.marks.clear()
	h.kit.knives.clear()
	h.kit.blow = -1
	h.world = M._free_near(room)
	h._place()
	h.auto_dir = Vector2.ZERO
	h.touch_aim = {}
	h._turn(side)
	await _play(1.3)
	_seen = []
	var at0: Vector2 = h.world
	var who_ := []
	for q in stands:
		var m = _put(q[2] if q.size() > 2 else "golem", side, q[0], q[1], 1.0e5)
		who_.append({"m": m, "at": m.world, "life": m.life, "hits": []})
	await _play(0.1)
	await _play(secs, func(t: float) -> void:
		for q in who_:
			if q["m"].life < q["life"] - 0.001:
				q["hits"].append("%.2f(%.2f)" % [t, (q["life"] - q["m"].life) / h.avg_hit(0, 1.0)])
				q["life"] = q["m"].life
		var n: String = h.first.now.get("name", "OLD") if h.first != null else "NONE"
		if _seen.is_empty() or _seen[-1] != n:
			_seen.append(n)
		does.call(t))
	h.auto_attack = false
	print("TRIED %s: %s | %s | he went %.2f" % [what_, " > ".join(_seen), "; ".join(who_.map(func(q): return "%.1f off: %s moved %.2f" % [q["at"].distance_to(at0), " ".join(q["hits"]), q["m"].world.distance_to(q["at"])])), h.world.distance_to(at0)])


func _check() -> void:
	side = _w(1, 0.45)
	var hold := func(t: float) -> void:
		h.touch_aim = {0: h.world + side * 2.0, 1: h.world + side * 3.5}
		h.auto_whirl = t < 0.05
	await _try("taps", [[1.9, 0.0]], 4.6, func(t: float) -> void:
		h.touch_aim = {0: h.world + side * 2.0}
		h.auto_attack = t < 4.2)
	await _try("taps walking", [[3.0, 0.0]], 2.4, func(t: float) -> void:
		h.touch_aim = {0: h.world + side * 2.0}
		h.auto_attack = t < 1.9
		h.auto_dir = _on_screen(side) if t < 1.2 else Vector2.ZERO)
	await _try("hold", [[3.5, 0.0]], 1.8, hold)
	await _try("hold with marks", [[3.5, 0.0]], 1.8, func(t: float) -> void:
		if t < 0.01:
			h.kit.mark(foes_[0], 5)
		hold.call(t))
	await _try("hold, nobody", [], 1.2, hold)
	await _try("storm", [[3.0, 0.0], [4.5, 0.8]], 4.6, func(t: float) -> void:
		if t < 0.03:
			h.kit.cd[2] = 0.0
			h.kit.charges[2] = 1
			h.mana = h.max_mana
			h.aim_hold.start(side, "test", 7.0)
		elif h.aim_hold.held and t > 1.75:
			h.aim_hold.let_go()
		h.auto_dir = _on_screen(-side) if t > 0.6 and t < 1.2 else Vector2.ZERO)
	await _try("roll", [], 1.1, func(t: float) -> void:
		if t < 0.03:
			h.auto_roll = h.world + side * 3.0)
	h.talents = ["asthrough"]
	h.talents_changed()
	await _try("roll turned", [[2.5, 0.0]], 1.3, func(t: float) -> void:
		if t < 0.03:
			h.auto_roll = h.world + side * 5.0)
	h.talents = []
	h.talents_changed()
	await _try("struck", [], 0.9, func(t: float) -> void:
		if t < 0.03:
			h.painted.struck(-side))
	# (from one to the next: a crowd of the small)
	await _try("chain", [], 3.0, func(t: float) -> void:
		if t < 0.01:
			for a in 6:
				_put("skeleton", side, 2.2 + 0.5 * a, [0.0, 0.9, -0.9, 0.3, 1.2, -0.6][a], 0.6)
			h.kit.mark(foes_[0], 8)
		if t > 0.2:
			h.touch_aim = {1: h.world + side * 2.5}
			h.auto_whirl = t < 0.27)
	print("CHECK the Assassin tried; fell: %d of %d" % [foes_.filter(func(m): return not is_instance_valid(m) or m.dead).size(), foes_.size()])
