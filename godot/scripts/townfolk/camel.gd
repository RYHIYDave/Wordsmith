## THE CAMEL RAIDER: HE RIDES THROUGH, TURNS, AND COMES BACK. He picks a line past you with room to run it, and stands a moment, pole up, the line
## pink on the stones on the side the hook will sweep; then the beast is at a gallop, and as it passes the hook comes down off his shoulder and
## round. On beyond, it slows, wheels about, and: it SPITS, if you are off a way (where it lands it sticks, and slows); it KICKS, sideways and
## without a look, if you come up beside its hind leg; or he lines up again.
##   Beaten down to a third he is STRUCK OUT OF THE SADDLE: he turns over in the air and fights on, on foot (rider.gd). THE BEAST RUNS ON ALONE,
## this way and that through the lot of them, and tramples and kicks friend and foe.
extends "res://scripts/townfolk/town.gd"

const GAIT := {"pace": 1.7, "cycle": 1.0 / 30.0, "setOff": 0.0, "halt": 0.0, "stopAt": 3.0, "slack": 0.5, "trueBack": true}
const FAST := 6.6
const BESIDE := 0.85
const HOOK := {"hit": 18.0, "fwd": [0.1, 3.0], "side": [-0.2, 1.95]}
const SPIT := {"hit": 23.0, "long": 46.0, "near": 3.0, "far": 8.0}
const KICK := {"hit": 17.0, "long": 40.0}
const BUCK := {"hit": 9.0, "long": 22.0}
## (mounted to this share of his life; the rider's own, of the whole)
const UNSEAT := 0.34
const RIDERS := 0.26
const AIMS := 0.6
const TRAMPLES := 38.0


func gait() -> Dictionary:
	return GAIT


## (his moves are phases of his own: `ph`, `t` seconds into it)
func spawned(m) -> void:
	a1 = {"ph": "come", "t": 0.0, "way": m.face, "man": true, "side": 1.0, "hook": -1.0, "hit": false, "ran": 0.0, "last": "", "hurt": {}, "hoof": 0.0}


func _go(ph: String) -> void:
	a1["ph"] = ph
	a1["t"] = 0.0
	a1["hit"] = false
	a1["hook"] = -1.0


## Which of its four pictures it shows, by the way it faces (baked_figure.gd side_of): in the fourth, up and to the left, the hook goes down over
## its other flank.
static func _other_flank(f: Vector2) -> bool:
	return f.x - f.y < 0.0 and f.x + f.y < -0.2


## How far a line is open from `a` along `way`, tiles, up to `most`.
func _open(m, a: Vector2, way: Vector2, most: float) -> float:
	var s := 0.0
	while s < most:
		var p := a + way * s
		if not m.mgr.clear(p.x, p.y, 0.42) and _stall(m, p) == null:
			return s
		s += 0.4
	return most


## A market stall still whole at `p`: it is no wall to him, he rides through it.
func _stall(m, p: Vector2) -> Variant:
	var D = m.mgr.main.get("desert") if m.mgr.main != null else null
	if D == null or not (D.get("_stalls") is Array):
		return null
	for S in D._stalls:
		# (three tiles long, one across)
		var d: Vector2 = (p - S["at"]).abs()
		if S["state"] == 0 and d.dot(S["along"]) < 2.0 and d.dot(Vector2(1, 1) - S["along"]) < 1.05:
			return S
	return null


## A line past him, tried a few ways round: true, and it is taken.
func _line_up(m, hero) -> bool:
	var to: Vector2 = hero.world - m.world
	for d in [0.0, 0.12, -0.12, 0.25, -0.25]:
		var way: Vector2 = to.normalized().rotated(d)
		for n in 2:
			var s := 1.0 if _other_flank(way) else -1.0
			# (he passes with him on the hook's side)
			var by: Vector2 = hero.world - left_of(way) * s * BESIDE
			way = (by - m.world).normalized()
		var need: float = to.length() + 2.6
		if _open(m, m.world, way, need) >= need:
			a1["way"] = way
			a1["side"] = 1.0 if _other_flank(way) else -1.0
			a1["far"] = to.length() + 5.0
			return true
	return false


func tick(m, dt: float, dist: float, hero) -> bool:
	m.state = "chase"
	a1["t"] = float(a1["t"]) + dt
	var t := float(a1["t"])
	var f0 := (t - dt) * FPS
	var f1 := t * FPS
	if a1["man"] and m.life <= m.max_life * UNSEAT + 0.5:
		_unseat(m, hero)
		return true
	match str(a1["ph"]):
		"come":
			if not hero.alive:
				return true
			var los: bool = m.sees_hero(hero)
			if los and dist > 2.6 and dist < 9.5 and _line_up(m, hero):
				if Deal.book(m, AIMS + maxf(0.0, dist - 2.0) / FAST):
					_go("aim")
					m.face = a1["way"]
					_mark(m)
					sound(m, "troll_aggro", 0.35)
					return true
			if los and dist < 8.0 and dist > 3.0 and t > 1.2 and Deal.book(m, 1.1):
				_go("spit")
				return true
			if _beside(m, hero) and Deal.book(m, 17.0 / FPS):
				_go("kick")
				return true
			var way := toward(m, hero, 7.0)
			if los and dist < 3.2:
				# (too near to run at him: it walks on past)
				way = m.face
			var v := (way + room(m, hero, 1.9, 1.6) * 0.8).normalized()
			if not gone_by(m, m.face.slerp(v, minf(1.0, dt * 3.0)).normalized(), m.speed * m.slow() * (1.0 if dist < 9.0 else 1.9), dt, float(GAIT["pace"])):
				m.face = m.face.rotated(dt * 4.0)
		"aim":
			m.face = a1["way"]
			if t >= AIMS:
				_go("ride")
				a1["ran"] = 0.0
				a1["hurt"] = {}
		"ride":
			_ride(m, dt, hero)
		"turn":
			# (slowing, and round)
			var to: Vector2 = (hero.world - m.world).normalized() if dist > 0.1 else m.face
			var sp := maxf(m.speed, 5.0 * (1.0 - t / 0.7))
			m.face = m.face.rotated(clampf(m.face.angle_to(to), -2.4 * dt, 2.4 * dt))
			gt += dt * sp / float(GAIT["pace"])
			went(m, m.face * sp * m.slow() * dt)
			if t > 0.5 and _beside(m, hero) and Deal.book(m, 17.0 / FPS):
				_go("kick")
			elif t > 0.9 and absf(m.face.angle_to(to)) < 0.4 or t > 2.6:
				if m.sees_hero(hero) and dist > float(SPIT["near"]) and dist < float(SPIT["far"]) and a1["last"] != "spit" and Deal.book(m, 1.1):
					_go("spit")
				else:
					a1["last"] = ""
					_go("come")
		"spit":
			if f1 < 20.0 and hero.alive and dist > 0.1:
				m.face = m.face.slerp((hero.world - m.world).normalized(), minf(1.0, dt * 6.0)).normalized()
			if crossed(f0, f1, float(SPIT["hit"])):
				_spit(m, hero)
			if f1 >= float(SPIT["long"]):
				a1["last"] = "spit"
				_go("come")
		"kick":
			if f0 < 1.0:
				_kick_mark(m)
			if crossed(f0, f1, float(KICK["hit"])):
				sound(m, "heavyKick", 0.8)
				var r := _rel(m, hero.world)
				if r.x > -1.9 and r.x < 0.35 and r.y < -0.2 and r.y > -2.5:
					lands(m, hero, 0.95, -left_of(m.face), 1.8, 4.5)
			if f1 >= float(KICK["long"]):
				_go("come")
		"wild":
			_wild(m, dt, hero)
		"buck":
			if crossed(f0, f1, float(BUCK["hit"])):
				sound(m, "heavyKick", 0.7)
				_all_round(m, m.world - m.face * 1.35, 1.25, hero, 0.8, -m.face, 1.6)
			if f1 >= float(BUCK["long"]):
				_go("wild")
				_bolt(m)
	return true


## (before it, and to its left, tiles)
func _rel(m, p: Vector2) -> Vector2:
	var d: Vector2 = p - m.world
	return Vector2(d.dot(m.face), d.dot(left_of(m.face)))


## Whether he stands by its hind leg on the side it kicks to: its right.
func _beside(m, hero) -> bool:
	var r := _rel(m, hero.world)
	return hero.alive and r.x > -1.5 and r.x < 0.25 and r.y < -0.5 and r.y > -2.1


func _kick_mark(m) -> void:
	var l := left_of(m.face)
	var f: Vector2 = m.face
	var c: Vector2 = m.world
	shape(m, [c + f * 0.3 - l * 0.4, c - f * 1.8 - l * 0.4, c - f * 1.8 - l * 2.4, c + f * 0.3 - l * 2.4], float(KICK["hit"]) / FPS)


## The line he will ride, and as far as the hook sweeps from it.
func _mark(m) -> void:
	var w: Vector2 = a1["way"]
	var l: Vector2 = left_of(w) * float(a1["side"])
	var a: Vector2 = m.world + w * 0.8
	var b: Vector2 = m.world + w * (float(a1["far"]) - 1.4)
	shape(m, [a - l * 0.5, b - l * 0.5, b + l * 1.75, a + l * 1.75], AIMS + 0.35)


func _ride(m, dt: float, hero) -> void:
	var w: Vector2 = a1["way"]
	m.face = w
	var step: float = FAST * m.slow() * dt
	var S: Variant = _stall(m, m.world + w * 0.7)
	if S != null and hero.props != null:
		for q in 3:
			hero.props.strike(S["at"] + S["along"] * (q - 1), 0.6)
		sound(m, "slam", 0.4)
		hero.kick(2.0)
	var was: Vector2 = m.world
	slide(m, w * step, 0.42)
	var made: float = m.world.distance_to(was)
	a1["ran"] = float(a1["ran"]) + made
	_hoofs(m, dt)
	_aside(m, dt)
	var ahead: float = (hero.world - m.world).dot(w)
	if float(a1["hook"]) < 0.0 and ahead <= 18.0 / FPS * FAST + 1.7:
		a1["hook"] = 0.0
		sound(m, "lunge_charge", 0.35)
	if float(a1["hook"]) >= 0.0:
		var h0 := float(a1["hook"])
		a1["hook"] = h0 + dt * FPS
		if crossed(h0, h0 + dt * FPS, float(HOOK["hit"])):
			sound(m, "hook", 0.9)
			sound(m, "swing", 0.8)
			var r := _rel(m, hero.world)
			var y := r.y * float(a1["side"])
			if r.x >= float(HOOK["fwd"][0]) and r.x <= float(HOOK["fwd"][1]) and y >= float(HOOK["side"][0]) and y <= float(HOOK["side"][1]):
				a1["hit"] = lands(m, hero, 1.0, w, 1.4, 5.0)
	# (and whoever is under its feet is trodden down)
	if not a1["hit"] and m.world.distance_to(hero.world) < 0.72:
		a1["hit"] = lands(m, hero, 0.7, w + left_of(w) * float(a1["side"]) * 0.7, 1.0, 3.4)
	if float(a1["ran"]) >= float(a1["far"]) or made < step * 0.3:
		if made < step * 0.3:
			hero.kick(1.5)
			sound(m, "slam", 0.35)
		_go("turn")
		gt = 0.0


## (its own get out of the way of it)
func _aside(m, dt: float) -> void:
	for o in m.mgr.list:
		if not is_instance_valid(o) or o == m or o.dead or o.held_in or o.kind == "town_camel":
			continue
		var r := _rel(m, o.world)
		if r.x > -1.0 and r.x < 2.2 and absf(r.y) < 1.1:
			slide(o, left_of(m.face) * (1.0 if r.y >= 0.0 else -1.0) * dt * 5.0, 0.24)


func _hoofs(m, dt: float) -> void:
	a1["hoof"] = float(a1["hoof"]) - dt
	if float(a1["hoof"]) <= 0.0:
		a1["hoof"] = 0.14
		sound(m, "step_earth", 0.9)
		sound(m, "coin", 0.1)


func _spit(m, hero) -> void:
	sound(m, "colossus_retch", 0.4)
	var to: Vector2 = hero.world + going(hero) * 0.25
	to = m.world + (to - m.world).limit_length(8.5)
	ring(m, to, 0.85, 0.4, false)
	var me: int = m.get_instance_id()
	fx(m).throw("gob", m.world + m.face * 1.7, to, 0.4, 90.0, 10.0, func(): _splat(me, to))


static func _splat(id: int, at: Vector2) -> void:
	var m = instance_from_id(id)
	if m == null or m.mgr == null:
		return
	var F = Fx.of(m.mgr)
	F.put("splat", at, 0.0, 6.0, true)
	m.mgr.sfx.play("leech", -5.0)
	F.sticky.append({"at": at, "till": 6.0})
	var h = m.mgr.hero
	if h != null and h.world.distance_to(at) <= 0.85 and open_to(h) and Deal.may(m):
		m.harm_hero(h, m._roll() * 0.45)
		h.kick(1.4)


# --- struck out of the saddle; and the beast alone ---

func life_floor(m) -> float:
	return m.max_life * UNSEAT if a1["man"] else 0.0


func _unseat(m, hero) -> void:
	a1["man"] = false
	Deal.unbook(m)
	m.mgr.perils.list = m.mgr.perils.list.filter(func(p): return p.get("src") != m)
	sound(m, "troll_hurt", 0.6)
	sound(m, "lunge", 0.5)
	# (thrown off behind it, where there is floor to come down on)
	var way: Vector2 = m.face
	var best := 0.0
	for k in 8:
		var v: Vector2 = m.face.rotated(k * TAU / 8.0 * (1 if k % 2 else -1))
		var o := _open(m, m.world, -v, 3.8)
		if o > best + 0.5:
			best = o
			way = v
	m.face = way
	var Rider = load("res://scripts/townfolk/rider.gd")
	Rider.thrown(m, way, best)
	_go("buck")
	_all_round(m, m.world - m.face * 1.35, 1.1, null, 0.0, -m.face, 0.0)
	if hero != null:
		hero.kick(2.4)


## Off somewhere, wherever it is open: through him, as like as not.
func _bolt(m) -> void:
	var best := -1.0
	var h = m.mgr.hero
	for k in 10:
		var way := Vector2.from_angle(randf() * TAU)
		if k < 3 and h != null:
			way = (h.world - m.world).normalized().rotated(randf_range(-0.35, 0.35))
		var o := _open(m, m.world, way, 9.0) + randf() * 3.0
		if o > best:
			best = o
			a1["way"] = way
	a1["far"] = clampf(best - 1.0, 1.5, 9.0)
	a1["ran"] = 0.0
	a1["hurt"] = {}


func _wild(m, dt: float, hero) -> void:
	var w: Vector2 = a1["way"]
	m.face = m.face.rotated(clampf(m.face.angle_to(w), -7.0 * dt, 7.0 * dt))
	var step: float = FAST * 0.86 * m.slow() * dt
	var was: Vector2 = m.world
	slide(m, m.face * step, 0.42)
	var made: float = m.world.distance_to(was)
	a1["ran"] = float(a1["ran"]) + made
	_hoofs(m, dt)
	_all_round(m, m.world + m.face * 0.4, 0.85, hero, 0.6, m.face, 0.9)
	if float(a1["ran"]) >= float(a1["far"]) or (made < step * 0.3 and float(a1["t"]) > 0.2):
		if randf() < 0.55 or made < step * 0.3:
			_go("buck")
			_behind_mark(m)
		else:
			_bolt(m)


func _behind_mark(m) -> void:
	ring(m, m.world - m.face * 1.35, 1.25, float(BUCK["hit"]) / FPS)


## Whoever is within `r` of `at`: friend, and foe once to a run of it.
func _all_round(m, at: Vector2, r: float, hero, mult: float, way: Vector2, far: float) -> void:
	var seen: Dictionary = a1["hurt"]
	for o in m.mgr.list.duplicate():
		if not is_instance_valid(o) or o == m or o.dead or o.held_in or seen.has(o.id) or o.kind == "town_rider" or o.world.distance_to(at) > r + o.r:
			continue
		seen[o.id] = true
		o.hurt(TRAMPLES)
		if not o.dead:
			slide(o, (o.world - m.world).normalized() * 0.6)
	if hero != null and mult > 0.0 and not seen.has(-1) and hero.world.distance_to(at) <= r:
		if lands(m, hero, mult, way, far, 3.4):
			seen[-1] = true


func shown(m) -> Dictionary:
	var its := super.shown(m)
	if not its.is_empty() or m.dead:
		return its
	var t := float(a1["t"])
	match str(a1["ph"]):
		"aim": return {"list": "attack", "i": int(minf(t / AIMS, 1.0) * 3.0)} if t > 0.3 else {"list": "idle", "i": 0}
		"ride":
			var h := float(a1["hook"])
			return {"list": "attack", "i": int(h)} if h >= 0.0 and h < 40.0 else round_of(m, "gallop", t)
		"turn", "come":
			if str(a1["ph"]) == "turn" and t < 0.35:
				return round_of(m, "gallop", t)
			if _struck < 0.5 and str(a1["ph"]) == "come":
				return {}
			return {"list": "walk", "i": int(gt * FPS) % 40}
		"spit": return {"list": "spit", "i": int(t * FPS)}
		"kick": return {"list": "kick", "i": int(t * FPS)}
		"buck": return {"list": "buck", "i": int(t * FPS)}
		"wild": return round_of(m, "wild", t)
	return {}


func died(m) -> void:
	sound(m, "troll_death", 0.6)
	var sfx = m.mgr.sfx
	for q in [0.42, 0.88]:
		m.get_tree().create_timer(q, false).timeout.connect(func():
			if is_instance_valid(sfx):
				sfx.play("slam", -7.0))
