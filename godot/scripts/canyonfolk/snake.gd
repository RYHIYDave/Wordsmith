## THE SAND SNAKES: MIND THE CRACKS. A crack in the floor with two pink eyes in it. NOTHING REACHES IT THERE. He comes within two and a half
## tiles: it rears up out of it in a loaded coil (the warning, 0.4 s held, its line marked), goes out its whole length in two frames, and lies
## there spent a third of a second before it is snapped back in: THEN it can be cut, anywhere along it. If he keeps off, its eyes go out, the
## crack shuts, and another opens nearer him.
##   THE STRIKE (list `attack`, 62 frames): up from 0.13 s; its line chosen at 0.7 s; in him at 0.87 s; back in its crack at 1.9 s.
extends "res://scripts/dunefolk/folk.gd"

const GAIT := {"pace": 1.0, "cycle": 1.0, "setOff": 0.0, "halt": 0.0, "stopAt": 1.0, "slack": 0.2, "trueBack": true}
const ACTS := [
	{"id": "canyon_snake:strike", "clip": "attack", "long": 62.0 / 30.0, "hit": 26.0 / 30.0, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 1.5, "near": 0.0, "far": 2.5, "forced": true},
]
const LONG := 2.55
const HALF := 0.42
## (out of its crack from frame to frame; stretched out from frame to frame, and how far along it then is what can be cut)
const OUT := [5.0, 56.0]
const FLAT := [25.0, 53.0]
const MIDDLE := 1.35
const SHUTS := 12.0


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


## (`go`: 0 in its crack; 1 the crack shutting; 2 nowhere; 3 another opening. `t`: seconds at it. `bored`: how long he has been too far off.
## `off`: where it lies stretched to, from its crack)
func spawned(m) -> void:
	a1 = {"go": 0, "t": 0.0, "bored": m.own_seed * 0.8, "off": Vector2.ZERO}


func _frame() -> float:
	return float(act["t"]) * FPS if act != null else -1.0


func inside(m) -> bool:
	if m.dead:
		return false
	return m.state != "act" or _frame() < float(OUT[0]) or _frame() > float(OUT[1])


func reachable(m) -> bool:
	return not inside(m)


func aloft(m) -> bool:
	return not m.dead


func shadowless(m) -> bool:
	return inside(m)


func shown(m) -> Dictionary:
	var its := super.shown(m)
	# (lying stretched out it is, for all who would strike it, halfway along itself; it is drawn from its crack all the same)
	if a1["off"] != Vector2.ZERO:
		m._sprite.position -= Iso.to_screen(a1["off"].x, a1["off"].y)
	if not its.is_empty() or m.dead or m.state == "act":
		return its
	var t: float = float(a1["t"]) * FPS
	match int(a1["go"]):
		1: return {"list": "walk", "i": mini(floori(t), int(SHUTS) - 1)}
		2: return {"hide": true}
		3: return {"list": "walk", "i": maxi(0, int(SHUTS) - 1 - floori(t))}
	# (its flinch over, it is back in its crack)
	return {"list": "idle", "i": floori(m._anim_t * FPS + m.own_seed * 90.0) % m.art.count(0, "idle")}


## A place for a crack near him, off to one side of the way he goes, clear of the others'.
func _place_by(m, hero) -> Vector2:
	var way := going(hero)
	var ahead: Vector2 = hero.world + way * 0.7
	var base := way.angle() if way.length() > 0.5 else randf() * TAU
	for i in 14:
		var p := ahead + Vector2.from_angle(base + randf_range(-1.5, 1.5) * (1.0 + i * 0.15)) * randf_range(1.6, 2.2)
		if m.mgr.clear(p.x, p.y, 0.45) and m.mgr.sees(p, hero.world) and p.distance_to(hero.world) > 1.2 and not m.mgr.list.any(func(o): return is_instance_valid(o) and o != m and not o.dead and o.kind == m.kind and o.world.distance_to(p) < 1.15):
			return p
	return Vector2.INF


func tick(m, dt: float, dist: float, hero) -> bool:
	if m.state == "act" or act != null:
		return false
	m.state = "chase"
	mode = "stand"
	a1["off"] = Vector2.ZERO
	var go := int(a1["go"])
	a1["t"] = float(a1["t"]) + dt
	if go == 1 and float(a1["t"]) * FPS >= SHUTS:
		a1["go"] = 2
		a1["t"] = -randf_range(0.0, 0.5)
	elif go == 2 and float(a1["t"]) > 0.45:
		var p := _place_by(m, hero) if hero.alive else Vector2.INF
		if p != Vector2.INF:
			m.world = p
			a1["go"] = 3
			a1["t"] = 0.0
			sound(m, "step_gravel", 0.6)
			puff(m, m.world, 9.0)
	elif go == 3 and float(a1["t"]) * FPS >= SHUTS:
		a1["go"] = 0
		m._cd = maxf(m._cd, 0.25)
	elif go == 0 and hero.alive:
		if dist > 0.05:
			m.face = (hero.world - m.world) / dist
		if dist <= float(ACTS[0]["far"]) and m._cd <= 0.0 and m.sees_hero(hero) and my_turn(m, 2, 0.45, 0.95):
			start_act(m, ACTS, 0, hero)
			return true
		a1["bored"] = float(a1["bored"]) + dt if dist > float(ACTS[0]["far"]) + 0.3 else 0.0
		if float(a1["bored"]) > 1.2 and dist < 14.0:
			a1["bored"] = 0.0
			a1["go"] = 1
			a1["t"] = 0.0
	_show(m)
	return true


func start(m, _a: Dictionary, _hero) -> void:
	sound(m, "step_gravel", 0.5)
	a1["lane"] = false


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	var f1 := t1 * FPS
	if t0 * FPS < 21.0 and hero.alive:
		var to: Vector2 = hero.world - m.world
		if to.length() > 0.05:
			m.face = to.normalized()
	if crossed(t0, t1, 5.0 / FPS):
		sound(m, "bug_aggro", 0.45)
	if crossed(t0, t1, 21.0 / FPS):
		m.mgr.perils.lane(m, m.world, m.world + m.face * LONG, HALF * 0.8, 5.0 / FPS)
	if crossed(t0, t1, 24.0 / FPS):
		sound(m, "swing", 0.7)
	if crossed(t0, t1, float(a["hit"])):
		m.mgr.perils.drop(m, ["lane"])
		sound(m, "atkBite", 0.7)
		var r := rel(m, hero)
		if r.x > -0.1 and r.x <= LONG + 0.25 and absf(r.y) <= HALF:
			hit_hero(m, hero, a, m.face, 0.4, 3.0)
	if crossed(t0, t1, 50.0 / FPS):
		sound(m, "swing", 0.35)
	# (where it can be cut: along the middle of it while it lies out)
	var off: Vector2 = m.face * MIDDLE if f1 >= float(FLAT[0]) and f1 < float(FLAT[1]) else Vector2.ZERO
	m.world += off - a1["off"]
	a1["off"] = off


func end(m, _a: Dictionary, _hero) -> void:
	m.world -= a1["off"]
	a1["off"] = Vector2.ZERO


## (stopped while it was out: back in its crack)
func broken(m, _a: Dictionary, _hero) -> void:
	m.mgr.perils.drop(m, ["lane"])
	m.world -= a1["off"]
	a1["off"] = Vector2.ZERO
