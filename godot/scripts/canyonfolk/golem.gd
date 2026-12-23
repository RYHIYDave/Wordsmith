## THE SANDSTONE GOLEM: HE WAS THE WALL. Until he is near he is a bulge in the rock and its shadow, the canyon's own rock; then he comes off it
## like the page of a book, flat, fills out, and stands there, AND HIS SHAPE IS LEFT IN THE ROCK (both: wall_hole.gd, and what a place must have
## for him: where the wall has none, he is not dealt). He is slow. BOTH WALLS: he folds himself shut (the warning),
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
const Hole := preload("res://scripts/canyonfolk/wall_hole.gd")
## (the frames of `peel` in which it is still the rock that stirs, not he)
const STIRS := 10.0
## (how much of the sun's shafts' light he takes: a thing as pale and as big as he is goes yellow in the whole of it)
const SUNLIT := 0.5
const STONES_LIE := 14.0


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


func spawned(_m) -> void:
	a1 = {"peel": -1.0, "laid": false, "step": 0.0, "hole": null}


func reachable(m) -> bool:
	return m.dead or not _rock(m)


## (struck, a body as big and as pale as his flashes at half: monster.gd)
func flash_k(_m) -> float:
	return 0.4


## Whether he is rock still.
func _rock(m) -> bool:
	return a1["hole"] != null and float(a1["peel"]) * FPS < STIRS and (m.held_in or m.state == "sleep" or float(a1["peel"]) >= 0.0)


## INTO THE WALL: the nearest there is behind the way that will do, looked for once, as he comes within sight of being seen.
func _into(m) -> void:
	a1["laid"] = true
	var D = m.mgr.main.get("desert") if m.mgr.main != null else null
	if D == null or not (D.land is Dictionary) or not D.land.has("beams"):
		return
	var H := Hole.new()
	D.flats.add_child(H)
	D.flats.move_child(H, 0)
	H.seek(D, m.world)
	a1["hole"] = H
	a1["set"] = false


## (found: he stands before it; none: he is not dealt)
func _settle(m) -> void:
	var H = a1["hole"]
	if H == null or bool(a1["set"]) or not is_instance_valid(H) or H.place.is_empty():
		return
	a1["set"] = true
	if H.place.has("no"):
		H.queue_free()
		a1["hole"] = null
		m.mgr.take_off.call_deferred(m)
		return
	var far := 14.0
	while far < 60.0 and not m.mgr.clear(H.before(far).x, H.before(far).y, 0.5):
		far += 4.0
	m.world = H.before(far)
	# (his face to the way: down the screen, to whichever side the wall leans)
	m.face = Vector2(0.0, 1.0) if float(H.place["a"]) > 0.0 else Vector2(1.0, 0.0)


func shown(m) -> Dictionary:
	var its := super.shown(m)
	# HALF THE SHAFTS' LIGHT (canyon.gd _light lays the whole of it on `modulate`): the rest taken off his own picture
	var lit := clampf((m.modulate.r - 1.0) / 0.75, 0.0, 1.0) * (1.0 - SUNLIT)
	m._sprite.modulate = Color(m.modulate.r - 0.75 * lit, m.modulate.g - 0.48 * lit, m.modulate.b + 0.02 * lit) / Color(m.modulate.r, m.modulate.g, m.modulate.b) if lit > 0.0 else Color.WHITE
	if not its.is_empty() or m.dead:
		return its
	if m.held_in and not bool(a1["laid"]):
		_into(m)
	if a1["hole"] != null:
		_settle(m)
	if a1["hole"] == null:
		return {}
	if float(a1["peel"]) < 0.0 and m.held_in:
		var h = m.mgr.hero
		if bool(a1["set"]) and h != null and h.alive and h.world.distance_to(m.world) < NEAR:
			_off_it(m)
		return {"hide": true}
	if float(a1["peel"]) >= 0.0 and float(a1["peel"]) * FPS < m.art.count(0, "peel"):
		if m.held_in:
			_peeling(m, m.get_process_delta_time())
		if float(a1["peel"]) * FPS < STIRS:
			return {"hide": true}
		return {"list": "peel", "i": floori(float(a1["peel"]) * FPS)}
	return {}


func _off_it(m) -> void:
	a1["peel"] = 0.0
	sound(m, "ledge_crumble", 0.8)
	if m.mgr.hero != null:
		m.mgr.hero.kick(1.5)


func _peeling(m, dt: float) -> void:
	var t0: float = a1["peel"]
	var t1 := t0 + dt
	a1["peel"] = t1
	if t0 * FPS < STIRS and int(t0 * 12.0) != int(t1 * 12.0):
		puff(m, m.world + Vector2(randf_range(-0.9, 0.9), randf_range(-0.3, 0.3)), 14.0)
	if crossed(t0, t1, STIRS / FPS):
		if a1["hole"] != null and is_instance_valid(a1["hole"]):
			a1["hole"].open()
		puff(m, m.world, 44.0)
	# (out from the wall as he swings: a step and a half of the way he faces)
	var step := (smooth(clampf((t1 * FPS - 12.0) / 26.0, 0.0, 1.0)) - smooth(clampf((t0 * FPS - 12.0) / 26.0, 0.0, 1.0))) * 1.3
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
		# (never rock: called up on open floor; or woken before he had come near)
		if a1["hole"] == null or not bool(a1["set"]):
			a1["peel"] = 99.0
			if a1["hole"] != null and is_instance_valid(a1["hole"]):
				a1["hole"].queue_free()
			a1["hole"] = null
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
	peril(m, "canyon:row", c + L * (l - r) * 0.5, {"hit": FALLS_AT, "dur": FALLS_AT + 4.4, "a": (l + r) * 0.5, "b": DEEP, "c": ACTS[0]["hit"], "d": randf() * 100.0, "roll": m._roll()})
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
