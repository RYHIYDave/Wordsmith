## THE CANNONEER: FIRST LOOK, FILMED (`--only=herofilm --scene=first --cls=cannoneer`; tools/first/cannoneer_film.sh makes both halves and joins them): the same hand and the same crowd, once as
## he is today, once drawn large (`--heroesfirst=1`). He comes running, six of the dead before him and a brute behind them: his three shots; he runs round them; his three shots again, the last of
## them fells the brute; he stands, breathes, two seconds. `--pics=<n>`: every nth picture besides, <dir>/p_<n>.png, bare of nothing.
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


func _cannoneer_first() -> void:
	_every = int(M._arg("pics")) if M._arg("pics") != "" else 0
	if _every > 0:
		RenderingServer.frame_post_draw.connect(_grab_pic)
	_black.visible = true
	zoom = float(M._arg("zoom")) if M._arg("zoom") != "" else 2.0
	lean_ = way_on(way) * 62.0 + Vector2(0.0, 6.0)
	_lean = lean_
	# (he comes from four tiles back, so that he is running as the picture opens)
	var room: Vector2 = h.world
	h.world = room - way * 4.2
	h._place()
	h._turn(way)
	_kinds = ["skeleton", "archer", "skeleton", "skeleton", "archer", "skeleton"]
	_send([[8.2, -5.0, 3.0], [8.9, 8.0, 3.8], [9.7, -10.0, 4.4], [10.3, 3.0, 5.0], [11.0, -4.0, 5.6], [11.4, 9.0, 6.0]], 3.0, 0.3)
	_kinds = ["brute"]
	_send([[12.6, 0.0, 4.2]], 2.1, 1e6)
	var brute = foes_[-1]
	h.auto_dir = _stick(way)
	await _play(0.25, func(_t: float) -> void: h.auto_dir = _stick(way))
	_black.visible = false
	_told("he runs")
	await _play(0.72, func(_t: float) -> void: h.auto_dir = _stick(way))
	h.auto_dir = Vector2.ZERO
	h._turn(way)
	await _shots_at(3, 3.0)
	_told("round them")
	_kinds = ["skeleton", "skeleton", "archer", "skeleton"]
	_send([[7.2, -34.0, 2.6], [7.9, -20.0, 3.4], [8.6, -46.0, 4.2], [8.8, -28.0, 4.4]], 3.6, 0.3)
	var round_ := way.rotated(deg_to_rad(74.0))
	await _play(0.85, func(_t: float) -> void: h.auto_dir = _stick(round_))
	h.auto_dir = Vector2.ZERO
	await _shots_at(3, 3.0, func(n: int) -> void:
		# (the last is for the brute, whoever stands nearer)
		if is_instance_valid(brute) and not brute.dead and n >= 3:
			h._turn((brute.world - h.world).normalized()) if h.kit.attack.is_empty() else null
			brute.life = 1.0)
	_told("he stands")
	lean_ = Vector2(0.0, 14.0)
	await _play(2.1)
	if _every > 0:
		RenderingServer.frame_post_draw.disconnect(_grab_pic)


## The stick held so that he goes the way `w` on the floor; and that way on the screen.
func _stick(w: Vector2) -> Vector2:
	return way_on(w)


static func way_on(w: Vector2) -> Vector2:
	return Vector2((w.x - w.y), (w.x + w.y) * 0.5).normalized()
