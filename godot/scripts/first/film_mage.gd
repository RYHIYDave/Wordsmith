## THE MAGE WHOLE, ONE FILM (`--only=firstfilm --of=mage --plan=whole`, with --write-movie; tools/first/mage_film.sh makes it): a true fight in the running game, nothing on the glass, she is always on her way
## somewhere: her three sweeps, on the run and standing; the Orb; her roll; Nova with a crowd at her feet; her Beam, walking; a large one that stands all of it.
##   --wears=all: no film: with each of her six unique staves she walks, sweeps and stands, a picture of each (<shots>/wears_*.png).
##   --look=1: no film: a picture every `--every=<n>` of it into <shots>.   FILM <second> <what> on the log.
extends "res://scripts/first/film_first.gd"

var room := Vector2.ZERO
var _round := 1.0


func _near(within := 99.0, but = null):
	var m = null
	for o in foes_:
		if is_instance_valid(o) and not o.dead and o != but and o.world.distance_to(h.world) < within and (m == null or o.world.distance_to(h.world) < m.world.distance_to(h.world)):
			m = o
	return m


func _up() -> int:
	return foes_.filter(func(m): return is_instance_valid(m) and not m.dead).size()


## `n` of them round her, `near` to `far` tiles off, `life` in blows, over `arc` of a turn about the way `way`.
func _crowd(kinds: Array, n: int, near: float, far: float, life: float, pace: float, way: Vector2, arc: float) -> void:
	for i in n:
		var a := way.rotated(arc * TAU * ((i + 0.5) / n - 0.5) + randf_range(-0.1, 0.1))
		_comes(kinds[i % kinds.size()], h.world + a * lerpf(near, far, fposmod(i * 0.618, 1.0)), life, pace * randf_range(0.85, 1.15))


## She fights: always going, round the nearest at `off` tiles of it, striking. `stand`: she plants herself.
func _fights(off: float, stand := false) -> void:
	var m = _near()
	if m == null:
		h.auto_dir = _on_screen((room - h.world).normalized()) if h.world.distance_to(room) > 0.6 else Vector2.ZERO
		return
	var to: Vector2 = m.world - h.world
	var far := to.length()
	h.touch_aim = {0: m.world, 1: m.world}
	if stand:
		h.auto_dir = Vector2.ZERO
	else:
		var go := to.normalized().orthogonal() * _round + to.normalized() * clampf((far - off) * 0.9, -1.0, 1.0)
		var at: Vector2 = h.world + go.normalized() * 0.9
		if not M.map.open_at(floori(at.x), floori(at.y)) or h.world.distance_to(room) > 5.0 and go.dot(room - h.world) < 0.0:
			_round = -_round
			go = (room - h.world).normalized()
		h.auto_dir = _on_screen(go.normalized())
	if far < 6.0:
		h.auto_attack = true


func _hold_is(id: String) -> void:
	if id == "nova" and not h.talents.has("nova"):
		h.talents.append("nova")
	h.picks["@hold"] = id
	h.swap()
	h.kit.charges[1] = 1
	h.kit.cd[1] = 0.0


func _tap_is(id: String) -> void:
	if id != "wave" and not h.talents.has(id):
		h.talents.append(id)
	h.picks["@tap"] = id
	h.swap()


func _casts_hold(at: Vector2) -> void:
	h.kit.charges[1] = 1
	h.kit.cd[1] = 0.0
	h.mana = h.max_mana
	h.touch_aim = {0: at, 1: at}
	h.auto_whirl = true


func _mid() -> Vector2:
	var c := Vector2.ZERO
	var n := 0
	for m in foes_:
		if is_instance_valid(m) and not m.dead:
			c += m.world
			n += 1
	return c / n if n > 0 else h.world + side * 3.0


func _staves() -> void:
	for u in h.Skins.OF_UNIQUE["mage"]:
		M.loot.gear["mainhand"] = M.loot.unique_piece(u)
		h.dress(M.loot.gear["mainhand"])
		await _play(0.5)
		print("FILM 0 wears %s: %s, %s" % [u, h.skin, h.first.skin if h.first != null else "-"])
		for k in 3:
			h.touch_aim = {0: h.world + side * 4.0}
			h.auto_dir = _on_screen(side.rotated(1.2)) if k == 2 else Vector2.ZERO
			h.auto_attack = k == 1
			await _play(0.3 if k == 1 else 0.4)
			h.auto_attack = false
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/wears_%s_%d.png" % [dir, u, k])
		h.auto_dir = Vector2.ZERO
		await _play(0.8)
	M.get_tree().quit()


func _three(small: Array, large: String, room_: Vector2, _taps: int, black: ColorRect, f0: int) -> void:
	room = room_
	var said := func(what: String) -> void: print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, what])
	_hold_is("orb")
	h.world = M._free_near(room - side * 4.0)
	h._place()
	h._turn(side)
	if M._arg("wears") == "all":
		black.visible = false
		await _staves()
		return
	_crowd(small, 9, 6.5, 9.5, 0.9, 1.5, side, 0.22)
	await M._wait(0.1)
	black.visible = false
	var heard = load("res://scripts/sfx_log.gd").put_on(M, func() -> float: return (Engine.get_process_frames() - f0) / 30.0)
	said.call("mage")
	# --- she runs in, and her three sweeps, planted; then on the run
	h.auto_dir = _on_screen(side)
	await _play(0.9)
	said.call("sweeps")
	await _play(1.7, func(_t: float) -> void: _fights(3.0, true))
	await _play(2.6, func(_t: float) -> void: _fights(3.2))
	# --- the Orb, and out of the way
	said.call("orb")
	_crowd(small, 12, 4.5, 7.5, 1.7, 1.7, side, 0.45)
	await _play(0.7, func(_t: float) -> void: _fights(4.0))
	var at: Vector2 = h.world + (_mid() - h.world).limit_length(4.2)
	await _play(0.75, func(t: float) -> void:
		h.auto_dir = Vector2.ZERO
		if t < 0.2:
			_casts_hold(at))
	await _play(1.5, func(_t: float) -> void: _fights(3.4))
	h.auto_roll = h.world + (_mid() - h.world).normalized().rotated(1.9) * 2.0
	said.call("roll")
	await _play(0.55)
	await _play(1.9, func(_t: float) -> void: _fights(3.6))
	# --- what two talents put in the Wave's place: the Ball and the Spear
	for one in ["ball", "spear"]:
		said.call(one)
		_tap_is(one)
		_crowd(small, 6, 4.5, 6.5, 1.6, 1.5, side if _up() == 0 else (_mid() - h.world).normalized(), 0.16)
		await _play(1.9, func(_t: float) -> void: _fights(3.8))
	_tap_is("wave")
	# --- a crowd at her feet: Nova
	said.call("nova")
	_hold_is("nova")
	h.auto_dir = Vector2.ZERO
	_crowd(small, 14, 3.9, 5.4, 2.0, 2.1, side, 1.0)
	await _play(0.75, func(_t: float) -> void: _fights(2.0, true))
	await _play(1.15, func(t: float) -> void:
		h.auto_dir = Vector2.ZERO
		if t < 0.2:
			_casts_hold(h.world + side * 2.0))
	await _play(1.7, func(_t: float) -> void: _fights(2.8))
	# --- the large one, and more of them
	said.call("large")
	var big_ = _comes(large, h.world + side * 6.5, 60.0, 1.2)
	_crowd(small, 10, 5.0, 8.0, 1.5, 1.5, side, 0.3)
	await _play(2.8, func(_t: float) -> void: _fights(3.3))
	# --- her Beam, sweeping, walking back before them
	said.call("beam")
	_crowd(small, 9, 5.5, 8.0, 1.6, 1.5, (_mid() - h.world).normalized(), 0.35)
	h.mana = h.max_mana
	h.auto_dir = Vector2.ZERO
	var way: Vector2 = (_mid() - h.world).normalized()
	h._turn(way)
	h.aim_hold.start(way, "test")
	await _play(3.15, func(t: float) -> void:
		h.mana = h.max_mana
		if h.big.held():
			var to: Vector2 = way
			if is_instance_valid(big_) and not big_.dead:
				to = (big_.world - h.world).normalized()
			h.aim_hold.aim(to.rotated(0.5 * sin(t * 2.6) * clampf(1.6 - t * 0.35, 0.0, 1.0)))
			h.auto_dir = Vector2.ZERO if t < 0.9 else _on_screen(to.orthogonal() * (1.0 if t < 2.0 else -1.0) - to * 0.35))
	h.aim_hold.let_go()
	h.auto_dir = Vector2.ZERO
	await _play(0.7)
	# --- and the end of him
	said.call("end of it")
	if is_instance_valid(big_) and not big_.dead:
		big_.life = h.avg_hit(0, 1.0) * 5.5
	await _play(2.4, func(_t: float) -> void: _fights(3.0))
	if is_instance_valid(big_) and not big_.dead:
		big_.life = h.avg_hit(0, 1.0) * 1.0
	await _play(0.9, func(_t: float) -> void:
		if big_ != null and is_instance_valid(big_) and not big_.dead:
			_casts_hold(big_.world)
			h.auto_dir = _on_screen((big_.world - h.world).normalized()) if big_.world.distance_to(h.world) > 2.2 else Vector2.ZERO)
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	await _play(1.6)
	said.call("end")
	heard.write(dir + "/sounds.json")
	black.visible = true
	await M._wait(0.2)
	M.get_tree().quit()
