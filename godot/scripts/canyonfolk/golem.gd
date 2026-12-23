## THE SANDSTONE GOLEM: HE WAS THE WALL. Until he is near he is a bulge in the rock and its shadow (list `bulge`); then he comes off it like the page
## of a book, flat, fills out, and stands there, AND HIS SHAPE IS LEFT IN THE ROCK. He is slow. BOTH WALLS: he folds himself shut (the warning),
## bursts open, a forearm into each side of the canyon at once, and what he has shaken loose comes down in one row across the way before him,
## from wall to wall. The row is marked from the moment he begins and does not move. IT FALLS ON WHOEVER IS UNDER IT, his own side too.
##   BOTH WALLS (list `attack`, 108 frames): his fists strike at 1.53 s; the row lands at FALLS_AT.
extends "res://scripts/dunefolk/folk.gd"

const GAIT := {"pace": 0.8, "cycle": 48.0 / 30.0, "setOff": 0.0, "halt": 0.0, "stopAt": 1.9, "slack": 0.4, "trueBack": true}
const ACTS := [
	{"id": "canyon_golem:walls", "clip": "attack", "long": 108.0 / 30.0, "hit": 46.0 / 30.0, "dmg": 1.0, "cooldown": 1.6, "first": 0.3, "after": 0.9, "near": 0.0, "far": 3.6},
]
const FALLS_AT := 46.0 / 30.0 + 0.36
## (the row: its middle so far before him, half as deep; how far to each side it can reach)
const BEFORE := 1.75
const DEEP := 0.85
const WIDE := 3.3
const NEAR := 6.5
const STONES_LIE := 14.0


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


func spawned(_m) -> void:
	a1 = {"peel": -1.0, "laid": false, "step": 0.0}


## INTO THE WALL behind the way (never the low rock before it, which would hide him): his back to it, his face to the open.
func _into(m) -> void:
	a1["laid"] = true
	var best := INF
	for d in [Vector2(-1, 0), Vector2(0, -1), Vector2(-0.7071, -0.7071)]:
		var l := 0.0
		while l < 6.0 and m.mgr.clear(m.world.x + d.x * l, m.world.y + d.y * l, 0.5):
			l += 0.1
		if l < best:
			best = l
			m.face = -d
	if best < 6.0:
		m.world -= m.face * maxf(0.0, best - 0.1)


func shown(m) -> Dictionary:
	var its := super.shown(m)
	if not its.is_empty() or m.dead:
		return its
	if m.held_in and not bool(a1["laid"]):
		_into(m)
	if float(a1["peel"]) < 0.0 and (m.held_in or m.state == "sleep"):
		var h = m.mgr.hero
		if m.held_in and h != null and h.alive and h.world.distance_to(m.world) < NEAR:
			_off_it(m)
		else:
			m._sprite.material = _asleep(m)
			return {"list": "bulge", "i": 0}
	if float(a1["peel"]) >= 0.0 and float(a1["peel"]) * FPS < m.art.count(0, "peel"):
		if m.held_in:
			_peeling(m, m.get_process_delta_time())
		return {"list": "peel", "i": floori(float(a1["peel"]) * FPS)}
	return {}


## (the rock's own dimness on him while he is rock)
static var _dim: ShaderMaterial = null
func _asleep(m) -> ShaderMaterial:
	if _dim == null:
		_dim = Ink.ink(CANYON_DIR, m.kind).duplicate()
		_dim.set_shader_parameter("tint", Color(0.23, 0.12, 0.27, 0.42))
	return _dim


## HIS SHAPE LEFT IN THE ROCK: himself as he lay there, dark, for as long as the floor is; and he is off it.
func _off_it(m) -> void:
	a1["peel"] = 0.0
	var f: Dictionary = m.art.frame(m.face.x, m.face.y, "bulge", 0)
	var S := Sprite2D.new()
	S.centered = false
	S.texture = f["tex"]
	S.offset = f["offset"]
	S.scale = Vector2.ONE * float(f["scale"]) * m.look
	S.material = Ink.ink(CANYON_DIR, m.kind).duplicate()
	S.material.set_shader_parameter("tint", Color(0.06, 0.035, 0.1, 0.93))
	m.mgr.stands.add_child(S)
	S.position = m.position + Vector2(0, -2) + Vector2(m._sprite.position.x, m._sprite.position.y)
	a1["shape"] = S
	sound(m, "ledge_crumble", 0.8)


func _peeling(m, dt: float) -> void:
	var t0: float = a1["peel"]
	var t1 := t0 + dt
	a1["peel"] = t1
	# (out from the wall as he swings: a step and a half of the way he faces)
	var step := (smooth(clampf((t1 * FPS - 12.0) / 26.0, 0.0, 1.0)) - smooth(clampf((t0 * FPS - 12.0) / 26.0, 0.0, 1.0))) * 0.9
	if step > 0.0 and m.mgr.clear(m.world.x + m.face.x * step, m.world.y + m.face.y * step, 0.42):
		m.world += m.face * step
	if crossed(t0, t1, 12.0 / FPS):
		sound(m, "slab_quake", 0.5)
	if crossed(t0, t1, 43.0 / FPS):
		sound(m, "slam", 0.9)
		puff(m, m.world, 60.0)
		if m.mgr.hero != null:
			m.mgr.hero.kick(5.0)


func tick(m, dt: float, _dist: float, hero) -> bool:
	if float(a1["peel"]) < 0.0:
		# (woken some other way than by the wall's own: struck while he was rock)
		if not bool(a1["laid"]):
			a1["peel"] = 99.0
		else:
			_off_it(m)
	if float(a1["peel"]) * FPS < m.art.count(0, "peel"):
		m.state = "chase"
		_peeling(m, dt)
		_show(m)
		return true
	if m.state == "act" or mode != "walk":
		return false
	var ph := fmod(gt, 48.0 / FPS) * FPS
	for at in [[1.0, -0.5], [25.0, 0.5]]:
		if float(a1["step"]) < float(at[0]) and ph >= float(at[0]) or (ph < float(a1["step"]) and ph >= float(at[0]) and float(at[0]) < 2.0):
			puff(m, m.world + left_of(m.face) * float(at[1]), 18.0)
			sound(m, "slam", 0.25)
			if hero.world.distance_to(m.world) < 6.0:
				hero.kick(1.0)
	a1["step"] = ph
	return false


## How far the row reaches to `side` of its middle: to the wall.
func _reach(m, c: Vector2, d: Vector2) -> float:
	var l := 0.0
	while l < WIDE and m.mgr.clear(c.x + d.x * (l + 0.2), c.y + d.y * (l + 0.2), 0.15):
		l += 0.2
	return maxf(0.9, l)


func start(m, _a: Dictionary, _hero) -> void:
	var c: Vector2 = m.world + m.face * BEFORE
	var L := left_of(m.face)
	var l := _reach(m, c, L)
	var r := _reach(m, c, -L)
	peril(m, "canyon:row", c + L * (l - r) * 0.5, {"hit": FALLS_AT, "dur": FALLS_AT + 3.4, "a": (l + r) * 0.5, "b": DEEP, "c": ACTS[0]["hit"], "d": randf() * 100.0, "roll": m._roll()})
	sound(m, "atkStone", 0.9)


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	if crossed(t0, t1, 24.0 / FPS):
		sound(m, "ledge_crumble", 0.35)
	if crossed(t0, t1, 44.0 / FPS):
		sound(m, "swing", 1.0)
	if crossed(t0, t1, float(a["hit"])):
		sound(m, "slam", 1.0)
		sound(m, "slab_quake", 0.9)
		hero.kick(7.0 if hero.world.distance_to(m.world) < 8.0 else 3.0)
		for s: float in [1.0, -1.0]:
			puff(m, m.world + left_of(m.face) * s * 2.9, 40.0)
	if crossed(t0, t1, 74.0 / FPS):
		sound(m, "ledge_crumble", 0.5)


func died(m) -> void:
	laid(m, a1, STONES_LIE, 44.0)
	sound(m, "ledge_crumble", 1.0)
	var tree = m.get_tree()
	if tree != null:
		for q in [[0.5, 30.0], [0.95, 36.0], [1.4, 40.0], [2.0, 44.0]]:
			tree.create_timer(float(q[0])).timeout.connect(_fallen.bind(m, float(q[1])))


func _fallen(m, size: float) -> void:
	if not is_instance_valid(m):
		return
	puff(m, m.world + Vector2(randf_range(-0.6, 0.6), randf_range(-0.6, 0.6)), size)
	sound(m, "slam" if size > 38.0 else "ledge_crumble", 0.5)
	if m.mgr.hero != null:
		m.mgr.hero.kick(2.2)
