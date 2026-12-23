## THE DUST VULTURES: IN PAIRS. Floor 7's vulture (act1/vulture.gd: its flight, its dive, its fall), dust-coloured, higher up, and never alone: the
## two go round him on opposite sides of one ring, so high that what he sees of them is two great shadows going round him on the canyon's
## floor. One stoops; HALF A SECOND LATER the other comes down across the first one's line from the other side. A step out of the first
## one's way must not be a step into the second's.
extends "res://scripts/act1/vulture.gd"

const Folk := preload("res://scripts/dunefolk/folk.gd")
## (so much higher than floor 7's; the second one after the first)
const HIGHER := 2.1
const THEN := 0.5


func aloft(m) -> bool:
	return super.aloft(m)


func lift(m) -> float:
	var l: float = super.lift(m)
	# (its stoop, its pull-out and its fall are floor 7's: only up at its height is it higher; the way down from there faster)
	return l * lerpf(1.0, HIGHER, clampf(l / float(V["high"]), 0.0, 1.0) ** 2.0)


## Its mate: the other of its two, by their numbers in the pack; null if it has none left.
func mate(m):
	if a1.has("mate"):
		var o = a1["mate"]
		return o if o != null and is_instance_valid(o) and not o.dead else null
	var all: Array = m.mgr.list.filter(func(o): return is_instance_valid(o) and o.kind == m.kind and o.pack_id == m.pack_id)
	all.sort_custom(func(a, b): return a.get_instance_id() < b.get_instance_id())
	var i := all.find(m)
	var j := i ^ 1
	a1["mate"] = all[j] if j < all.size() else null
	return mate(m)


func tick(m, dt: float, dist: float, hero) -> bool:
	if not a1.has("shade"):
		a1["shade"] = true
		peril(m, "canyon:shadow", m.world, {"dur": 1e9})
	if m.state == "act":
		return false
	if int(a1["spin"]) == 0 or m.held_in:
		return super.tick(m, dt, dist, hero)
	# ROUND HIM ACROSS THE RING FROM ITS MATE, both by one clock; drawn in where the canyon's sides stand nearer than the ring is wide
	if mode != "walk":
		_to("walk")
	m.state = "chase"
	if float(a1["k"]) < 1.0:
		a1["k"] = minf(1.0, float(a1["k"]) + dt / float(a1["dur"]))
		a1["lift"] = float(a1["from"]) + (float(V["high"]) - float(a1["from"])) * smooth(a1["k"])
	else:
		a1["lift"] = V["high"]
	gt = 0.0 if m.struck_t < 0.4 else gt + dt
	var o = mate(m)
	var turn: float = float(m.mgr.perils._clock) * 1.35 + float(m.pack_id) * 1.7
	if o != null and m.get_instance_id() > o.get_instance_id():
		turn += PI
	var d := Vector2.from_angle(turn)
	var far := float(V["ring"])
	while far > 1.15 and not m.mgr.clear(hero.world.x + d.x * far, hero.world.y + d.y * far, 0.2, true):
		far -= 0.15
	var v: Vector2 = hero.world + d * far - m.world
	var sp: float = m.speed * m.slow() * (1.0 + clampf(v.length() - 0.5, 0.0, 1.0))
	var step := v.limit_length(sp * dt)
	# (it goes over what the canyon has in its way: it is far above it)
	m.world += step
	if step.length() > 1e-4:
		m.face = m.face.slerp(step.normalized(), minf(1.0, dt * 9.0)).normalized() if m.face.dot(step) > -0.95 * step.length() else step.normalized()
	# ITS DIVE, when it has circled long enough, is up at its height, and he is in its sight
	a1["next"] = float(a1["next"]) - dt
	if float(a1["next"]) <= 0.0 and float(a1["k"]) >= 1.0 and hero.alive:
		var u: Vector2 = (hero.world - m.world) / maxf(dist, 0.01)
		var down: Vector2 = hero.world - u * float(DIVE["reach"])
		if dist >= float(DIVE["near"]) and dist <= float(DIVE["far"]) and m.sees_hero(hero) and not _flock_diving(m) and m.mgr.clear(down.x, down.y, 0.3):
			start_act(m, ACTS, 0, hero)
			return true
		a1["next"] = 0.1
		# (its mate's dive gone by without it: its own is a first one again)
		if o == null or o.state != "act":
			a1["second"] = false
	return true


## (only another pair's dive holds it back: never its mate's)
func _flock_diving(m) -> bool:
	var o0 = mate(m)
	for o in m.mgr.list:
		if is_instance_valid(o) and o != m and o != o0 and not o.dead and o.kind == m.kind and o.state == "act":
			return true
	return false


func start(m, a: Dictionary, hero) -> void:
	super.start(m, a, hero)
	var o = mate(m)
	if o != null and not bool(a1.get("second", false)) and o.state == "chase" and int(o.h2.a1["spin"]) != 0:
		o.h2.a1["next"] = THEN
		o.h2.a1["second"] = true
	a1["second"] = false


func end(m, a: Dictionary, hero) -> void:
	super.end(m, a, hero)
	# (the two circle again together)
	var o = mate(m)
	if o != null:
		var n: float = maxf(float(a1["next"]), 1.4) + 0.6
		a1["next"] = n
		if o.state != "act" and not bool(o.h2.a1.get("second", false)):
			o.h2.a1["next"] = maxf(n, float(o.h2.a1["next"]))


func shown(m) -> Dictionary:
	var its: Dictionary = Folk.dyed(m, a1)
	return its if not its.is_empty() else super.shown(m)


func died(m) -> void:
	super.died(m)
	if not a1.get("away", false):
		Folk.laid(m, a1, 1.0, 18.0)
