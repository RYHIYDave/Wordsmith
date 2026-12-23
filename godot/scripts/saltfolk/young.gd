## THE WORM'S YOUNG: WHERE THE WATER STANDS UP. A pack of them swims: two humps and a V behind each, and NOTHING REACHES THEM THERE. Each makes for
## a place a leap away from him; there it rears up bent back like a bow, its mouth spread, its line marked (that is the warning, half a second
## and more), and goes over him in one arc and into the water again. While it is out of the water it can be cut.
##   LURE THEM ONTO THE DRY SALT: they cannot swim in it, and go round it; but a leap that comes down on it is a mistake: CAUGHT, it lies there
##   beating CAUGHT seconds, and a blow does it half as much again; then it works its way back to the water, hop by hop.
##   THE LEAP (list `attack`, 38 frames): out of the water by frame 4, loosed at 18, its jaws in him at 20 (0.67 s), under again at 34.
## (The mother's young in her own fight are these: salt_boss.gd.)
extends "res://scripts/saltfolk/kin.gd"

const ACTS := [
	{"id": "salt_worm:leap", "clip": "attack", "long": 38.0 / 30.0, "hit": 20.0 / 30.0, "dmg": 0.95, "cooldown": 0.0, "first": 0.0, "after": 1.5, "near": 0.0, "far": 9.0, "forced": true},
]
## (its jaws at the blow, how far on it comes down, tiles from where it rose: src/art/saltfolk_worm.ts LEAP; how near its line must pass him)
const JAWS := 1.76
const LANDS := 2.42
const BITE := 0.72
const CAUGHT := 2.6
const HOP := 0.42
## (it leaps from so far off: near enough that its jaws are at him, far enough that it is seen to come)
const FROM := [1.35, 2.4]
## (how far along its leap its middle is, by its frame: where it can be cut)
const FLIES := [[0, 0.0], [18, -0.3], [20, 0.75], [23, 1.35], [29, 1.95], [34, 2.3], [38, 2.42]]


func acts() -> Array:
	return ACTS


## (`go`: "swim", "caught", "up" (it looks for him); `t` seconds at it; `off`: how far its middle is from where it is drawn from)
func spawned(_m) -> void:
	a1 = {"go": "swim", "t": 0.0, "off": Vector2.ZERO, "side": 1.0 if randf() > 0.5 else -1.0, "wake": null, "round": randf() * TAU, "at": randf() * 3.0, "look": 0.0}


func _f() -> float:
	return float(act["t"]) * FPS if act != null else -1.0


func under(m) -> bool:
	if m.dead or str(a1["go"]) in ["caught", "up"]:
		return false
	return m.state != "act" or _f() < 4.0 or _f() > 31.0


func reachable(m) -> bool:
	return not under(m)


func aloft(m) -> bool:
	return not m.dead and str(a1["go"]) != "caught"


func shadowless(m) -> bool:
	return under(m) or m.state != "act" and str(a1["go"]) == "up"


## (the water keeps no picture of what lies in it to its back)
func unmirrored(m) -> bool:
	return m.state != "act" and str(a1["go"]) == "swim"


## A LEAP THAT CROSSES HIM IS ALL OF IT BEFORE HIM: drawn after him from its first moment to its last, never through him.
func over(m) -> float:
	if m.dead or m.state != "act" or m.mgr.hero == null or m.world.distance_to(m.mgr.hero.world) > 4.0:
		return 0.0
	return maxf(0.0, before_it(m) + 6.0) / 16.0


func shown(m) -> Dictionary:
	var its := super.shown(m)
	if a1["off"] != Vector2.ZERO:
		m._sprite.position -= Iso.to_screen(a1["off"].x, a1["off"].y)
	if m.dead:
		_wake_off()
		if m._dead_for > m.art.length("die"):
			cleared(m)
			return {"hide": true}
		return its
	if m.state == "act":
		return its
	match str(a1["go"]):
		"caught": return {"list": "strand", "i": floori(float(a1["t"]) * FPS) % m.art.count(0, "strand")}
		"up": return {"list": "idle", "i": floori(float(a1["t"]) * FPS) % m.art.count(0, "idle")}
	return {"list": "walk", "i": floori((m.mgr.perils._clock + float(a1["at"])) * FPS) % m.art.count(0, "walk")}


# --- its wake ---

func _wake_on(m) -> void:
	var S = flat(m)
	if S == null or S._mirror == null:
		return
	if a1["wake"] == null or not is_instance_valid(a1["wake"]):
		if not seen(m, m.world):
			return
		var w = Fx.make("wake", Vector2.ZERO, 1.0)
		var on: Node = S._mirror.get_parent()
		on.add_child(w)
		on.move_child(w, S._mirror.get_index())
		a1["wake"] = w
	a1["wake"].reach_to(Iso.to_screen(m.world.x, m.world.y).round())
	if not seen(m, m.world):
		_wake_off()


func _wake_off() -> void:
	if a1.get("wake") != null and is_instance_valid(a1["wake"]):
		a1["wake"].on = false
	a1["wake"] = null


# --- what it does ---

## A step the way `v` (tiles): round the dry salt, never into it.
func _swim(m, v: Vector2) -> void:
	if v == Vector2.ZERO:
		return
	if dry(m, m.world + v.normalized() * 0.7) and not dry(m, m.world):
		for a in [0.7, 1.3, 2.0]:
			var w: Vector2 = v.rotated(a * float(a1["side"]))
			if not dry(m, m.world + w.normalized() * 0.7):
				_wet_step(m, w)
				m.face = m.face.lerp(w.normalized(), 0.3).normalized()
				return
		a1["side"] = -float(a1["side"])
		return
	_wet_step(m, v)


## (no step of it ends in the salt)
func _wet_step(m, v: Vector2) -> void:
	var was: Vector2 = m.world
	slide(m, v, 0.3)
	if dry(m, m.world):
		m.world = was


func tick(m, dt: float, dist: float, hero) -> bool:
	if m.state == "act" or act != null:
		return false
	m.state = "chase"
	mode = "stand"
	a1["t"] = float(a1["t"]) + dt
	if str(a1["go"]) == "caught":
		_beat(m, dt)
		_show(m)
		return true
	if str(a1["go"]) == "up":
		if dist > 0.05:
			m.face = (hero.world - m.world) / dist
		if float(a1["t"]) > float(a1["look"]):
			wet(m, "splash", m.world, 14.0)
			_go_to("swim")
		_show(m)
		return true
	_wake_on(m)
	var sp: float = m.speed * m.slow() * m.rage() * dt
	if not hero.alive:
		_show(m)
		return true
	# (dry salt under it: out of it, by the shortest way)
	if dry(m, m.world):
		m.face = _to_water(m)
		slide(m, m.face * sp * 1.4, 0.3)
		_show(m)
		return true
	var to: Vector2 = hero.world - m.world
	# IN REACH: it leaps, if it is its turn, and none of its own is in the air on him
	if m._cd <= 0.0 and dist >= float(FROM[0]) and dist <= float(FROM[1]) and not dry(m, m.world) and may(m, float(ACTS[0]["hit"])):
		if my_turn(m, 3, 0.45, 0.8):
			start_act(m, ACTS, 0, hero)
			return true
		give_up(m)
	# ITS PLACE: a leap's length from him, each on its own side, and so they come on him from all round; the way he goes reckoned in
	a1["round"] = float(a1["round"]) + dt * 0.5 * float(a1["side"])
	var at: Vector2 = hero.world + going(hero) * clampf(dist * 0.12, 0.0, 0.9) + Vector2.from_angle(float(a1["round"])) * (1.75 if m._cd < 0.8 else 3.4)
	if dist < 8.0 and dry(m, hero.world):
		at = _edge(m, hero)
	var way: Vector2 = at - m.world
	if dist > 7.0:
		way = to
	if way.length() > 0.12:
		var v := way.normalized()
		m.face = m.face.lerp(v, minf(1.0, dt * 6.0)).normalized()
		# (its fellows given room)
		for o in m.mgr.list:
			if is_instance_valid(o) and o != m and not o.dead and o.kind == m.kind and o.state != "act" and o.world.distance_squared_to(m.world) < 0.8:
				v += (m.world - o.world).normalized() * 0.6
		_swim(m, v.normalized() * minf(sp, way.length()))
	# (now and then, far enough off, one comes up and looks for him)
	elif (m._cd > 0.9 or dry(m, hero.world)) and randf() < dt * 0.6:
		_go_to("up")
		a1["look"] = randf_range(0.7, 1.2)
		wet(m, "splash", m.world, 18.0)
		ripple(m, m.world, 50.0)
		_wake_off()
	_show(m)
	return true


## HE STANDS ON THE SALT: the water nearest him on its own side, from where it can leap at him (looked for twice a second).
func _edge(m, hero) -> Vector2:
	if float(a1["t"]) < float(a1.get("edge_t", -1.0)) and a1.has("edge"):
		return a1["edge"]
	a1["edge_t"] = float(a1["t"]) + 0.5
	var mine: float = (m.world - hero.world).angle()
	var best: Vector2 = m.world
	var least := 99.0
	for i in 9:
		var w := Vector2.from_angle(mine + (i - 4) * 0.3)
		for k in 14:
			var p: Vector2 = hero.world + w * (1.5 + 0.25 * k)
			if not dry(m, p) and not dry(m, p + w * 0.4):
				var cost: float = p.distance_to(hero.world) * 2.0 + absf(i - 4) * 0.2 + float(a1["at"]) * 0.2 * absf(i - 4)
				if cost < least:
					least = cost
					best = p
				break
	a1["edge"] = best
	return best


func _go_to(k: String) -> void:
	a1.erase("edge")
	a1["edge_t"] = -1.0
	a1["go"] = k
	a1["t"] = 0.0


## On the salt: it beats where it lies; then by hops to the nearest water.
func _beat(m, dt: float) -> void:
	var t := float(a1["t"])
	var f := fmod(t * FPS, 30.0)
	var g := fmod((t - dt) * FPS, 30.0)
	if (g < 8.0 and f >= 8.0) or (g < 21.0 and f >= 21.0):
		sound(m, "step_water", 0.45)
		if t > CAUGHT:
			m.world += _to_water(m) * HOP
	if not dry(m, m.world):
		wet(m, "splash", m.world, 22.0)
		ripple(m, m.world, 56.0)
		m._cd = 1.2
		_go_to("swim")


func _to_water(m) -> Vector2:
	for r in [0.6, 1.2, 2.0, 3.0, 4.5]:
		for i in 12:
			var v := Vector2.from_angle(i * TAU / 12.0)
			if not dry(m, m.world + v * r):
				return v
	return m.face


## (caught, it takes half as much again: monster.gd _take)
func harm_k(_m) -> float:
	return 1.5 if str(a1["go"]) == "caught" else 1.0


func start(m, _a: Dictionary, _hero) -> void:
	_wake_off()
	_go_to("swim")
	wet(m, "splash", m.world, 22.0)
	ripple(m, m.world, 60.0)
	sound(m, "leech_aggro", 0.4)


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	var f0 := t0 * FPS
	var f1 := t1 * FPS
	# (its line is his till it is up: from frame 5 on it goes where he was)
	if f0 < 5.0 and hero.alive:
		var to: Vector2 = hero.world - m.world
		if to.length() > 0.05:
			m.face = to.normalized()
	if crossed(t0, t1, 5.0 / FPS):
		m.mgr.perils.lane(m, m.world, m.world + m.face * LANDS, 0.3, 15.0 / FPS)
	var off: Vector2 = m.face * along(FLIES, f1) if f1 < 37.5 else Vector2.ZERO
	m.world += off - a1["off"]
	a1["off"] = off
	var from: Vector2 = m.world - off
	if crossed(t0, t1, 18.0 / FPS):
		wet(m, "splash", from, 34.0)
		sound(m, "swing", 0.5)
	if crossed(t0, t1, float(a["hit"])):
		m.mgr.perils.drop(m, ["lane"])
		sound(m, "atkBite", 0.5)
		var r := from_figure(from, m.face, 1, hero.world)
		if absf(r.y) <= BITE * 0.75 and r.x > 0.3 and r.x < JAWS + BITE:
			hit_hero(m, hero, a, m.face, 0.3, 2.4)
	if crossed(t0, t1, 28.0 / FPS):
		var at: Vector2 = from + m.face * LANDS
		if dry(m, at):
			# CAUGHT
			m.world = at
			a1["off"] = Vector2.ZERO
			act = null
			m.state = "chase"
			_to("stand")
			_go_to("caught")
			m._set_list("idle", true)
			wet(m, "crack", at, 34.0)
			wet(m, "splash", at, 12.0)
			sound(m, "slam", 0.35)
			m.mgr.used["salt_caught"] = m.mgr.used.get("salt_caught", 0) + 1
			return
		wet(m, "splash", at, 30.0)
		ripple(m, at, 66.0)
		sound(m, "step_water", 0.8)


func end(m, _a: Dictionary, _hero) -> void:
	m.world += m.face * LANDS - a1["off"]
	a1["off"] = Vector2.ZERO
	m._cd = randf_range(1.5, 2.6)


## (stopped in the air: it drops where it is)
func broken(m, _a: Dictionary, _hero) -> void:
	m.mgr.perils.drop(m, ["lane"])
	give_up(m)
	a1["off"] = Vector2.ZERO
	if dry(m, m.world):
		_go_to("caught")


func died(m) -> void:
	_wake_off()
	m.mgr.perils.drop(m, ["lane"])
	a1["off"] = Vector2.ZERO
	wet(m, "splash", m.world, 24.0)
	ripple(m, m.world, 56.0)
