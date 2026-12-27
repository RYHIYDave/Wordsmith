## THE CANNONEER: FIRST LOOK, FILMED (`--only=herofilm --scene=first --cls=cannoneer`; tools/first/cannoneer_film.sh makes both halves and joins them): the same hand and the same crowd, once as
## he is today, once drawn large (`--heroesfirst=1`). He comes running at six of the dead: his three shots; a brute and three more come from the other side, he runs round to them: his three shots
## again, the last of them fells the brute; he stands, breathes, two seconds. `--pics=<n>`: every nth picture besides, <dir>/p_<n>.png, bare of nothing.
extends "res://scripts/film_hero.gd"

var _every := 0
var _pic := 0


func _grab_pic() -> void:
	_pic += 1
	if _every > 0 and _pic % _every == 0:
		M.get_viewport().get_texture().get_image().save_png("%s/p_%04d.png" % [dir, Engine.get_process_frames() - f0])


## `count` shots, each asked for as soon as he can: each ball fells the one it goes at, but whoever is told to live.
func _shots_at(count: int, most: float, lives := Callable()) -> void:
	var n := {"taps": 0, "was": -1}
	await _play(most, func(_t: float) -> void:
		var at: Dictionary = h.kit.attack
		var blow_: int = int(at.get("blow", -1)) if not at.is_empty() and int(at.get("skill", 0)) == 0 else -1
		if blow_ != n["was"] and blow_ >= 0:
			n["taps"] += 1
			_told("shot %d" % n["taps"])
		n["was"] = blow_
		var one = _nearest()
		if one != null and at.is_empty():
			h._turn((one.world - h.world).normalized())
		if lives.is_valid():
			lives.call(n["taps"])
		h.auto_attack = n["taps"] < count)
	h.auto_attack = false


## (nobody but whom the film has sent for: the level's own stay away)
func _still() -> void:
	super()
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m in foes_ and not m.dead:
			M._monsters.list.erase(m)
			m.queue_free()


func _cannoneer_first() -> void:
	_every = int(M._arg("pics")) if M._arg("pics") != "" else 0
	if _every > 0:
		RenderingServer.frame_post_draw.connect(_grab_pic)
	_black.visible = true
	zoom = float(M._arg("zoom")) if M._arg("zoom") != "" else 2.0
	lean_ = way_on(way) * 118.0
	_lean = lean_
	# (he comes from four tiles back, so that he is running as the picture opens)
	var room: Vector2 = h.world
	h.world = room - way * 4.2
	h._place()
	h._turn(way)
	# (three heaps of two, one to a shot, and far enough off that one sees the ball go)
	_kinds = ["skeleton", "archer", "skeleton", "skeleton", "archer", "skeleton"]
	_send([[8.6, -15.0, 4.3], [9.1, -9.0, 5.0], [10.6, 10.0, 5.2], [11.0, 15.0, 5.7], [12.6, -4.0, 6.0], [13.2, 2.0, 6.4]], 3.6, 0.3)
	h.auto_dir = way_on(way)
	await _play(0.3, func(_t: float) -> void: h.auto_dir = way_on(way))
	_black.visible = false
	_told("he runs")
	await _play(0.55, func(_t: float) -> void: h.auto_dir = way_on(way))
	h.auto_dir = Vector2.ZERO
	h._turn(way)
	await _shots_at(3, 3.6)
	# (the brute and his own come from the other side; he runs round to them)
	_told("the brute")
	var on := Vector2(0.12, 1.0).normalized()
	var round_ := way.rotated(deg_to_rad(52.0))
	_kinds = ["skeleton", "archer", "skeleton"]
	var from: Vector2 = h.world
	h.world = from + round_ * 3.0
	var was := way
	way = on
	_send([[7.6, -14.0, 3.6], [8.4, 12.0, 4.2], [9.0, -20.0, 4.8]], 3.8, 0.3)
	_kinds = ["brute"]
	_send([[8.6, 0.0, 4.4]], 3.0, 1e6)
	var brute = foes_[-1]
	way = was
	h.world = from
	lean_ = way_on(on) * 70.0
	await _play(0.72, func(_t: float) -> void: h.auto_dir = way_on(round_))
	h.auto_dir = Vector2.ZERO
	h._turn(on)
	await _shots_at(3, 3.6, func(n: int) -> void:
		# (the last is the brute's)
		if n >= 3 and is_instance_valid(brute) and not brute.dead:
			brute.life = 1.0)
	for m in _living():
		print("NOTE %s still stood" % m.kind)
	_told("he stands")
	lean_ = Vector2(0.0, 6.0)
	h._turn(Vector2(0.0, 1.0))
	# (today's half ends here, the new one shows him standing)
	await _play(2.1 if M._arg("heroesfirst") == "1" else 0.3)
	if _every > 0:
		RenderingServer.frame_post_draw.disconnect(_grab_pic)


## A way on the floor as it is on the screen (and as the stick is held for it).
static func way_on(w: Vector2) -> Vector2:
	return Vector2((w.x - w.y), (w.x + w.y) * 0.5).normalized()
