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
	var o = mate(m)
	if o != null and o.state != "sleep" and not o.held_in and m.state != "act" and int(a1["spin"]) != 0:
		# (round the same way, and drawn on or held back till it is across the ring from the other)
		if m.get_instance_id() > o.get_instance_id() and int(o.h2.a1["spin"]) != 0 and dist < 5.0:
			a1["spin"] = o.h2.a1["spin"]
			var mine: float = (m.world - hero.world).angle()
			var want: float = (o.world - hero.world).angle() + PI
			var off := wrapf(want - mine, -PI, PI) * int(a1["spin"])
			dt *= clampf(1.0 + off * 0.5, 0.55, 1.7)
	return super.tick(m, dt, dist, hero)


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
