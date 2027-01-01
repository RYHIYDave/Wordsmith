## THE CANNONEER WHOLE (`--only=firstfilm --of=cannoneer --plan=three`, with --write-movie; tools/first/cannoneer_film.sh makes the film): a true fight in the running game, nothing on the glass.
## First his moves alone, a breath between them: his two shots, twice, from two sides; the barrel, and a shot that sets it off; Broadside loaded on the walk, its recoil; then the crowd, a large one, Hard Boot,
## the Belly Flop, and Broadside's last step that almost takes him off his feet.
##   --try=1: no film: each move by itself, and what came of it: TRY <what>: <the lists he was shown in> | <hits, and how far who was hit has moved>.   --every=<n>: each n-th picture into <shots>
##   --zoom=<whole number> how near (2)
extends "res://scripts/first/film_first.gd"

var room := Vector2.ZERO
var _round := 1.0
var _seen: Array = []


var _how_near := 1.0


func _still() -> void:
	super()
	h.look_zoom_want = _how_near
	if h.first != null and h.first.shows():
		var n: String = h.first.now["name"]
		if _seen.is_empty() or _seen[-1] != n:
			_seen.append(n)
	elif _seen.is_empty() or _seen[-1] != "OLD":
		_seen.append("OLD")


func _near(but = null):
	var m = null
	for o in foes_:
		if is_instance_valid(o) and not o.dead and o != but and (m == null or o.world.distance_to(h.world) < m.world.distance_to(h.world)):
			m = o
	return m


func _crowd(kinds: Array, n: int, near: float, far: float, life: float, pace: float, way: Vector2, arc: float) -> void:
	for i in n:
		var a := way.rotated(arc * TAU * ((i + 0.5) / n - 0.5) + randf_range(-0.08, 0.08))
		_comes(kinds[i % kinds.size()], h.world + a * lerpf(near, far, fposmod(i * 0.618, 1.0)), life, pace * randf_range(0.85, 1.15))


func _mid() -> Vector2:
	var c := Vector2.ZERO
	var n := 0
	for m in foes_:
		if is_instance_valid(m) and not m.dead:
			c += m.world
			n += 1
	return c / n if n > 0 else h.world + side * 4.0


## The gun goes off at whoever is nearest, `count` times; between the shots he steps.
func _shoots(count: int, most: float, steps := false) -> void:
	var n := {"c": 0, "was": h.kit.swing_t}
	await _play_till(most, func(_t: float) -> bool:
		if h.kit.swing_t > float(n["was"]) + 0.05:
			n["c"] += 1
		n["was"] = h.kit.swing_t
		var m = _near()
		var at: Vector2 = m.world if m != null else h.world + side * 4.0
		h.touch_aim = {0: at, 1: at}
		var busy: bool = not h.kit.windup.is_empty()
		if int(n["c"]) < count:
			h.auto_attack = m != null
		elif not busy:
			h.auto_dir = Vector2.ZERO
			return true
		h.auto_dir = Vector2.ZERO
		if steps and not busy and m != null and int(n["c"]) % 2 == 0 and h.kit.swing_t > 0.0 and h.kit.swing_t < 0.3:
			h.auto_dir = _on_screen(_away(m, 4.2))
		return false)
	h.auto_attack = false


## Round whoever is nearest, `off` tiles off, and never out of the room.
func _away(m, off: float) -> Vector2:
	var to: Vector2 = (m.world - h.world)
	var go := to.normalized().orthogonal() * _round + to.normalized() * clampf((to.length() - off) * 0.9, -1.0, 1.0)
	if h.world.distance_to(room) > 4.5 and go.dot(room - h.world) < 0.0:
		_round = -_round
		go = (room - h.world).normalized()
	return go.normalized()


func _runs(secs: float, way: Vector2) -> void:
	await _play(secs, func(_t: float) -> void: h.auto_dir = _on_screen(way))
	h.auto_dir = Vector2.ZERO


func _full() -> void:
	for i in 3:
		h.kit.charges[i] = h.kit.max_charges[i]
		h.kit.cd[i] = 0.0
	h.mana = h.max_mana


func _barrel(at: Vector2, secs: float) -> void:
	_full()
	h.auto_dir = Vector2.ZERO
	h._turn((at - h.world).normalized())
	h.touch_aim = {0: at, 1: at}
	await _play(secs, func(t: float) -> void: h.auto_whirl = t < 0.1)


## Broadside at `at`, held for `held` seconds, walking the way `walk` meanwhile.
func _broadside(at: Vector2, held: float, walk: Vector2, after: float) -> void:
	_full()
	var far: float = h.world.distance_to(at)
	h.auto_dir = Vector2.ZERO
	h._turn((at - h.world).normalized())
	h.aim_hold.start((at - h.world).normalized(), "test", far)
	await _play(held, func(t: float) -> void:
		h.mana = h.max_mana
		h.aim_hold.aim((at - h.world).normalized())
		h.auto_dir = _on_screen(walk) if walk != Vector2.ZERO and t > 0.35 and t < held - 0.3 else Vector2.ZERO)
	h.auto_dir = Vector2.ZERO
	h.aim_hold.let_go()
	await _play(after)


func _learn(ids: Array) -> void:
	for id in ids:
		if not h.talents.has(id):
			h.talents.append(id)
	h.talents_changed()


func _clear() -> void:
	for m in foes_:
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	foes_ = []


func _three(small: Array, large: String, room_: Vector2, _taps: int, black: ColorRect, f0: int) -> void:
	room = room_
	# (near enough that he is a quarter of the picture high; whole steps, so that the dots stay square)
	_how_near = float(M._arg("zoom")) if M._arg("zoom") != "" else 2.0
	if M._arg("try") == "1":
		black.visible = false
		await _tries()
		return
	var said := func(what: String) -> void: print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, what])
	h.world = M._free_near(room - side * 3.6)
	h._place()
	h._turn(side)
	_crowd(small, 2, 6.0, 6.6, 1.5, 0.5, side, 0.05)
	await M._wait(0.1)
	black.visible = false
	var heard = load("res://scripts/sfx_log.gd").put_on(M, func() -> float: return (Engine.get_process_frames() - f0) / 30.0)
	said.call("cannoneer")
	# --- alone: he runs in; one, two
	await _runs(0.7, side)
	said.call("two shots")
	await _shoots(2, 2.6)
	await _play(0.75)
	# --- from another side
	var B := side.orthogonal()
	_clear()
	_crowd(small, 2, 4.2, 4.8, 1.5, 0.5, B, 0.06)
	await _runs(0.35, B)
	said.call("two shots, the other side")
	await _shoots(2, 2.6)
	await _play(0.6)
	# --- the barrel: set down, he goes back from it, and a ball sets it off
	said.call("the barrel")
	_clear()
	_crowd(small, 3, 4.0, 4.6, 1.2, 1.5, side, 0.12)
	await _barrel(h.world + side * 4.0, 1.0)
	await _runs(0.75, -side)
	h._turn(side)
	await _play(0.25)
	await _shoots(1, 1.2)
	await _play(0.6)
	# --- Broadside, loaded as he walks
	said.call("broadside")
	_clear()
	_crowd(small, 4, 4.8, 5.8, 1.5, 0.3, -B, 0.1)
	await _broadside(_mid(), 1.35, side, 1.25)
	# --- the crowd
	said.call("the crowd")
	_learn(["cnboot"])
	_crowd(small, 13, 5.5, 8.5, 0.9, 1.5, side, 0.36)
	await _shoots(4, 4.4, true)
	said.call("hard boot")
	await _barrel(h.world + (_mid() - h.world).limit_length(4.0), 1.0)
	await _shoots(1, 1.0)
	said.call("roll")
	h.auto_roll = h.world + _away(_near(), 4.0) * 2.0 if _near() != null else h.world + B * 2.0
	await _play(0.6)
	var big_ = _comes(large, h.world + side * 6.0, 60.0, 0.9)
	_crowd(small, 9, 5.0, 7.5, 1.1, 1.5, (_mid() - h.world).normalized(), 0.3)
	said.call("the large one")
	await _shoots(4, 4.2, true)
	_learn(["cnkick"])
	said.call("belly flop")
	h.auto_roll = h.world + (_mid() - h.world).normalized() * 4.0
	await _play(1.25)
	await _runs(0.55, (h.world - _mid()).normalized())
	await _shoots(2, 2.2)
	said.call("broadside, the last step")
	if is_instance_valid(big_) and not big_.dead:
		big_.life = h.avg_hit(0, 1.0) * 4.0
	_crowd(small, 6, 4.8, 6.0, 1.5, 0.8, (_mid() - h.world).normalized(), 0.15)
	var on: Vector2 = big_.world if is_instance_valid(big_) and not big_.dead else _mid()
	await _broadside(on, 2.1, (h.world - on).normalized().rotated(0.9), 2.0)
	h.auto_dir = Vector2.ZERO
	await _play(1.0)
	said.call("end")
	heard.write(dir + "/sounds.json")
	black.visible = true
	await M._wait(0.2)
	M.get_tree().quit()


# --- each by itself ---

func _try(what: String, secs: float, does: Callable, foes_at: Array = [Vector2(3.4, 0.0)], life := 400.0) -> void:
	if M._arg("moves") != "" and not what in M._arg("moves").split(","):
		return
	_clear()
	h.auto_attack = false
	h.auto_dir = Vector2.ZERO
	h.kit.kegs.clear()
	h.world = room
	h._place()
	h._turn(side)
	_full()
	await _play(1.2)
	var P := side.orthogonal()
	for q in foes_at:
		_comes("skeleton", room + side * q.x + P * q.y, life, 0.0)
	await _play(0.1)
	var was: Array = foes_.map(func(m): return [m, m.world, m.life])
	var at: Vector2 = h.world
	_seen = []
	await _play(secs, does)
	h.auto_attack = false
	h.auto_whirl = false
	var tap: float = h.avg_hit(0, 1.0)
	var out: Array = was.map(func(q): return "%.2f taps, moved %.2f" % [(float(q[2]) - q[0].life) / tap, q[0].world.distance_to(q[1])] if is_instance_valid(q[0]) else "gone")
	print("TRY %s: %s | %s | he went %.2f" % [what, " > ".join(_seen), "; ".join(out), h.world.distance_to(at)])


func _tries() -> void:
	var on: Vector2 = room + side * 3.4
	var taps := func(t: float) -> void:
		h.touch_aim = {0: on, 1: on}
		h.auto_attack = t < 3.4
	var hold := func(t: float) -> void:
		h.touch_aim = {0: on, 1: on}
		h.auto_whirl = t < 0.1
	var big := func(t: float, until: float, walk: bool) -> void:
		if t < 0.03:
			h.aim_hold.start(side, "test", 4.5)
		elif h.aim_hold.held and t > until:
			h.aim_hold.let_go()
		h.auto_dir = _on_screen(side.orthogonal()) if walk and t > 0.3 and t < until else Vector2.ZERO
	await _try("taps", 5.2, taps)
	await _try("tap once", 1.6, func(t: float) -> void:
		taps.call(0.0)
		h.auto_attack = t < 0.1)
	await _try("barrel", 4.0, hold, [Vector2(2.0, 0.3), Vector2(3.4, 0.0)])
	await _try("barrel shot", 3.4, func(t: float) -> void:
		hold.call(t)
		h.auto_dir = _on_screen(-side) if t > 0.9 and t < 1.6 else Vector2.ZERO
		if t > 1.7 and t < 1.8:
			h.auto_attack = true)
	await _try("broadside 1", 2.6, big.bind(0.7, false), [Vector2(4.5, 0.0)])
	await _try("broadside 2", 3.2, big.bind(1.3, true), [Vector2(4.5, 0.0)])
	await _try("broadside 3", 4.2, big.bind(1.95, true), [Vector2(4.5, 0.0)])
	await _try("broadside 3 standing", 4.2, big.bind(1.95, false), [Vector2(4.5, 0.0)])
	await _try("roll", 1.2, func(t: float) -> void:
		if t < 0.03:
			h.auto_roll = h.world + side * 2.0, [])
	await _try("run", 1.4, func(t: float) -> void: h.auto_dir = _on_screen(side.rotated(t * 2.0)), [])
	await _try("struck", 1.0, func(t: float) -> void:
		if t < 0.03:
			h.painted.struck(-side), [])
	_learn(["cnboot", "cnkick", "cngrape", "cnland"])
	await _try("hard boot", 4.0, hold, [Vector2(2.0, 0.0), Vector2(3.4, 0.0)])
	await _try("belly flop", 1.8, func(t: float) -> void:
		if t < 0.03:
			h.auto_roll = h.world + side * 4.0, [Vector2(3.6, 0.5)])
	await _try("grapeshot", 5.2, taps, [Vector2(3.4, 0.0), Vector2(4.0, 1.2)])
	await _try("heavy landing", 2.6, big.bind(0.7, false), [Vector2(-1.4, 0.4)])
	print("CHECK the whole Cannoneer tried")
	M.get_tree().quit()
