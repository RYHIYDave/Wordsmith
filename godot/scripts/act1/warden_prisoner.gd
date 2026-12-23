## ONE OF THE WARDEN'S PRISONERS, let out of his cells (act1/warden_anew.gd): a skeleton of floor 1 with a mind of its own. It goes for whoever is nearest,
## the hero or the Warden, and strikes them; it hates him as much as it hates anybody.
extends RefCounted

const REACH := 1.15
const HIT := 0.45
const LONG := 0.95
const ON_HERO := 0.55
## (a blow of one on him, a share of his whole life)
const ON_HIM := 0.008

var rules
var boss
var act = null
var who = null
var _look := 0.0
var _wait := 0.3
var from := Vector2.ZERO
var to_at := Vector2.ZERO
var _coming := 0.0
var _long := 0.1


func comes(a: Vector2, b: Vector2) -> void:
	from = a
	to_at = b
	_long = maxf(0.1, a.distance_to(b) / 3.2)
	_coming = _long


func step(m, dt: float, hero) -> void:
	# (out of the dark of the cell, over its sill, to where there is floor to stand on)
	if _coming > 0.0:
		_coming -= dt
		m.world = from.lerp(to_at, clampf(1.0 - _coming / _long, 0.0, 1.0))
		m._turn_to(to_at - from, 1.0)
		m._set_list("walk")
		return
	_look -= dt
	_wait = maxf(0.0, _wait - dt)
	var him: bool = is_instance_valid(boss) and not boss.dead
	if act != null:
		var t0: float = act["t"]
		act["t"] = t0 + dt * m.slow()
		m._set_list("attack")
		if t0 < HIT and float(act["t"]) >= HIT:
			_strike(m, hero, him)
		if float(act["t"]) >= LONG:
			act = null
			_wait = 0.55
			m._set_list("idle")
		return
	if _look <= 0.0:
		_look = 0.3
		var dh: float = m.world.distance_to(hero.world) if hero.alive else 99.0
		var db: float = m.world.distance_to(boss.world) - 0.5 if him else 99.0
		who = hero if dh <= db else boss
		if dh > 90.0 and db > 90.0:
			who = null
	if who == null or not is_instance_valid(who):
		m._set_list("idle")
		return
	var to: Vector2 = who.world - m.world
	var d := to.length()
	var near: float = REACH + (0.55 if who == boss else 0.0)
	if d <= near and _wait <= 0.0:
		act = {"t": 0.0}
		m._turn_to(to, d)
		m._set_list("attack", true)
	elif d > near * 0.85:
		var way: Vector2 = to / d if d < 2.2 else (m.mgr.flow_dir(m.world) if who == hero else rules.flow_him(m))
		if way != Vector2.ZERO and m._go(dt, way, 1.0, false, true):
			m._set_list("walk")
		else:
			m._set_list("idle")
	else:
		m._turn_to(to, d)
		m._set_list("idle")


func _strike(m, hero, him: bool) -> void:
	if who == boss:
		if him and m.world.distance_to(boss.world) <= REACH + 1.0:
			boss._take(maxf(1.0, boss.max_life * ON_HIM), "phys", false, false, [], false, false)
			rules.bitten()
	elif hero.alive and m.world.distance_to(hero.world) <= REACH + 0.45:
		m.harm_hero(hero, m._roll() * ON_HERO)
