## THE ASSASSIN (six.gd; the frame he shares, six_kit.gd). One way of playing: quick cuts that count up, then all of them paid at once.
##   TAP, STAB            100%, reach 2.5, a mark for each that lands, eight at most on one, all gone 4 s after the last.
##   HOLD, THE LAST ONE   he is behind the marked enemy (5 tiles) and its marks are paid, 60% each; with no marks about, behind the nearest and one stab.
##   BIG, JUGGLING        a charge: 3, 6, 9 knives in a fan, wide at the first step and narrow at full, 8 tiles, 60% and a mark each; they stick
##                        0.6 s, then tear back to him, 60% again to everybody between.
##   THE ROLL TURNED      (asthrough) through enemies, a mark on each he passes.
extends "res://scripts/heroes/six_kit.gd"

static var N := {"most": 8, "last": 4.0, "each": 0.6, "knives": [3, 6, 9], "fan": [70.0, 48.0, 28.0], "far": 8.0, "dmg": 0.6, "speed": 20.0, "stick": 0.6, "wide": 0.35, "roll": 0.9}

## the monster's instance id -> {m, n, t}
var marks := {}
## {x, y, dir, left, st: "out", "in" (stuck) or "home", t, m: in whom, frac, had}
var knives: Array = []
var stabs := 0
## (Behind You: how many of his next stabs are the harder)
var _sharp := 0
var paid := {}


func marks_on(m) -> int:
	return int(marks.get(m.get_instance_id(), {}).get("n", 0)) if m != null and is_instance_valid(m) else 0


## (worn: the smile, by the most marks on anybody)
func worn() -> Dictionary:
	var n := 0
	for id in marks:
		n = maxi(n, int(marks[id]["n"]))
	return {"k": n / float(most()), "n": n, "of": most()}


func most() -> int:
	return int(N["most"]) + (2 if h.has("asten") else 0)


func mark(m, by := 1) -> void:
	if m == null or not is_instance_valid(m) or m.dead:
		return
	var e: Dictionary = marks.get(m.get_instance_id(), {"m": m, "n": 0, "t": 0.0})
	e["n"] = mini(most(), int(e["n"]) + by)
	e["t"] = last_for()
	marks[m.get_instance_id()] = e


func last_for() -> float:
	return float(N["last"]) + (3.0 if h.has("aslong") else 0.0)


func tap_k() -> float:
	return 1.35 * (1.15 if h.has("asquick") else 1.0)


## (Thick Blood: each mark on it)
func more_to(m) -> float:
	return 1.0 + 0.02 * marks_on(m) if h.has("asthick") else 1.0


func catches(_by: Vector2, _raw: float) -> bool:
	return h.has("asslip") and randf() < 0.12


func rolled() -> void:
	super()
	if h.has("asshadow"):
		h._invuln = maxf(h._invuln, 0.5)


func on_kill(m) -> void:
	if h.has("asspread") and m.poison_t > 0.0:
		for o in foes():
			if o != m and o.world.distance_to(m.world) <= 2.5 + o.r:
				o.dose(m.poison_dps, 4.0)
	if m.last_skill == 1 and h.has("asvanish"):
		h._invuln = maxf(h._invuln, 1.0)
		if h.roll != null:
			h.roll.cd = 0.0


func _goes_on(dt: float) -> void:
	for id in marks.keys():
		var e: Dictionary = marks[id]
		e["t"] = float(e["t"]) - dt
		if float(e["t"]) <= 0.0 or not is_instance_valid(e["m"]) or e["m"].dead:
			marks.erase(id)
	_knives_go(dt)


func _tap(b: int, from: Vector2, way: Vector2, _to: Vector2, frac: float, n: int, first: bool) -> void:
	var m = h.monsters.strike_target(from, way, float(_def(0)["range"]) * float(h.loadout.r(0)["size"])) if h.monsters != null else null
	var life0: float = m.life if m != null else 0.0
	if _sharp > 0 and h.has("asbehind"):
		frac *= 1.4
		_sharp -= 1 if first and n == 0 else 0
	h._strike(0, from, way, frac, n, not first, float(_def(0)["range"]))
	if b == 2 and h.has("asthrow"):
		shoot(0, from, way, 6.0, 0.6 * frac, [], 0, false, {"r": 0.3, "vx": way.x * 18.0, "vy": way.y * 18.0})
	stabs += 1
	_say({"t": "asStab", "x": from.x, "y": from.y, "dx": way.x, "dy": way.y, "hand": b})
	if m != null and is_instance_valid(m) and (m.dead or m.life < life0):
		mark(m, 3 if h.has("asfirst") and since_roll <= 1.0 else 1)
		if h.has("asfirst"):
			since_roll = 99.0
		if h.has("asvenom") and not m.dead:
			m.dose(of_attack(0.4) / 4.0, 4.0)
			if h.has("asnumb"):
				slow(m, 0.2, 4.0)


func _hold(from: Vector2, _way: Vector2, to: Vector2, frac: float, n: int, first: bool) -> void:
	if n > 0 or not first:
		# (Twin's and Echo's: once more at the one he stands behind)
		var o = paid.get("m")
		if o != null and is_instance_valid(o) and not o.dead:
			h.hit_monster(o, 1, frac * float(paid["frac"]), true)
		return
	var reach: float = float(_def(1)["range"])
	var best = null
	var score := -INF
	for m in foes():
		if m.world.distance_to(from) - m.r > reach or m.state == "sleep" or not h.monsters.friend_hurts(m) or not h.monsters.friend_sees(from, m):
			continue
		# (the most marks, then the nearest to where he aims)
		var s: float = marks_on(m) * 10.0 - m.world.distance_to(to)
		if s > score:
			score = s
			best = m
	if best == null:
		tell("Nobody near")
		return
	var k := marks_on(best)
	marks.erase(best.get_instance_id())
	_behind(best)
	var fr: float = k * float(N["each"]) if k > 0 else 1.0 / float(_def(1)["dmg"])
	# (the move's own share is one mark's)
	if k > 0:
		fr = float(k)
	paid = {"m": best, "n": k, "frac": fr}
	# (with his own pictures the stab lands a moment after he is there: hold_end's blow)
	var late: float = float(h.art.lists["hold_end"]["hit"]) if own() and h.art.lists.has("hold_end") else 0.0
	if late <= 0.0:
		_pays(best, k, fr, frac, from)
		return
	_tail = {"n": "hold_end", "at": _clock + late}
	_after(late, func() -> void: _pays(best, k, fr, frac, from))


func _pays(best, k: int, fr: float, frac: float, from: Vector2) -> void:
	if not is_instance_valid(best) or best.dead or not h.alive:
		return
	var at: Vector2 = best.world
	h._tell({"t": "swing", "x": h.world.x, "y": h.world.y, "dx": h.face.x, "dy": h.face.y, "reach": 1.6, "el": h.loadout.r(1)["element"], "words": h.loadout.wfronts(1), "n": 0, "echo": false})
	h.hit_monster(best, 1, frac * fr, false)
	if float(h.loadout.r(1)["through"]) > 0.0 and h.last != null:
		h.last.pierce_on(1, best, at, h.face, frac * fr * float(h.loadout.r(1)["through"]))
	h._landed_on(1)
	h._break_props(1, at, 0.9)
	h.city.pull_in(1, at, 0.0, true)
	h._wake(1, at, 1.0, frac * fr)
	if h.has("asblack") and is_instance_valid(best) and not best.dead and best.poison_t > 0.0:
		best.damage(maxf(1.0, best.poison_dps * best.poison_t), "poison", false, false, [], true, false, 1)
		best.poison_t = 0.0
	_sharp = 3
	if h.has("asburst") and k >= 8:
		h._blast(1, at, 2.5, 1.5 / float(_def(1)["dmg"]), "blast", false, -4.0, 0, false, [best])
	if h.has("asagain") and k > 0:
		mark(best, 3)
	snd("as_paid_all" if k > 3 else "as_paid", "power" if k > 3 else "hit", linear_to_db(0.8))
	h.kick(0.5 + 0.35 * k)
	_say({"t": "asPaid", "x": at.x, "y": at.y, "n": k, "fx": from.x, "fy": from.y})


## Behind `m`: beyond it from where he came, else at its side, else where he is.
func _behind(m) -> void:
	var u: Vector2 = (m.world - h.world).normalized() if m.world.distance_to(h.world) > 0.01 else h.face
	for a in [0.0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9]:
		var p: Vector2 = m.world + u.rotated(a) * (m.r + 0.75)
		if h._clear(p.x, p.y) and h.monsters.sees(m.world, p):
			h.world = p
			break
	h._invuln = maxf(h._invuln, 0.12)
	_face(m.world)


# --- JUGGLING ---

func _go(step: int, from: Vector2, way: Vector2, _spot: Vector2, frac: float, _first: bool) -> void:
	var i := clampi(step, 1, 3) - 1
	var n := many(i)
	var fan := deg_to_rad(float(N["fan"][i]))
	for k in n:
		var a: float = way.angle() + ((k / float(maxi(1, n - 1)) - 0.5) * fan if not h.has("asround") else k * TAU / n)
		knives.append({"x": from.x, "y": from.y, "dir": Vector2.from_angle(a), "left": float(N["far"]) + [0.0, 0.8, 0.3, 1.1, 0.5][k % 5], "st": "out", "t": 0.0, "m": null, "late": 0.045 * k, "frac": frac * float(N["dmg"]), "had": []})
		if not h.has("asround"):
			# (for the eye alone: its place in the fan: assassin_look.gd _aside)
			knives[-1].merge({"j": k - (n - 1) / 2.0, "way": way, "from": from})
	snd("as_knives_go", "volley", linear_to_db(0.9))
	h.kick(1.0 + step)


func many(i: int) -> int:
	return (int(N["knives"][i]) + (2 if h.has("assleeves") else 0)) * (2 if h.has("asround") else 1)


func _knives_go(dt: float) -> void:
	for k in range(knives.size() - 1, -1, -1):
		var q: Dictionary = knives[k]
		var at := Vector2(q["x"], q["y"])
		q["t"] = float(q["t"]) + dt
		var go: float = float(N["speed"]) * dt
		match q["st"]:
			"out":
				var n: Vector2 = at + (q["dir"] as Vector2) * go
				q["left"] = float(q["left"]) - go
				var m = null
				for o in foes():
					if o.world.distance_to(Geometry2D.get_closest_point_to_segment(o.world, at, n)) <= float(N["wide"]) + o.r:
						m = o
						break
				if m != null:
					h.hit_monster(m, 2, float(q["frac"]), k % 3 != 0)
					h._landed_on(2)
					last_big["hits"] = int(last_big.get("hits", 0)) + 1
					mark(m)
					n = m.world
				if m != null or float(q["left"]) <= 0.0 or not h.shot_clear(n.x, n.y):
					q.merge({"st": "in", "t": 0.0, "m": m}, true)
					snd("as_knife_in", "", linear_to_db(0.7))
					if m == null and not h.shot_clear(n.x, n.y):
						h.bells_at_wall(n, 0.3)
						n = at
				q["x"] = n.x
				q["y"] = n.y
			"in":
				if q["m"] != null and is_instance_valid(q["m"]):
					q["x"] = q["m"].world.x
					q["y"] = q["m"].world.y
				if float(q["t"]) >= float(N["stick"]) + float(q.get("late", 0.0)):
					q["st"] = "home"
					snd("as_knife_out", "", linear_to_db(0.6))
			"home":
				var n: Vector2 = at.move_toward(h.world, go * 1.2)
				sweep(2, at, n, float(N["wide"]), float(q["frac"]), q["had"], func(o) -> void: _home_hit(o))
				q["x"] = n.x
				q["y"] = n.y
				if n.distance_to(h.world) < 0.4:
					knives.remove_at(k)
					snd("as_knife_back", "", linear_to_db(0.6))


func _home_hit(m) -> void:
	if h.has("ashome"):
		mark(m)


# --- the roll turned ---

func roll_kind() -> String:
	return "asthrough" if h.has("asthrough") else ""


func roll_goes(mv: Dictionary, _dt: float) -> void:
	if mv["kind"] != "asthrough":
		return
	for m in foes():
		if not (mv["hit"] as Array).has(m) and m.world.distance_to(h.world) <= float(N["roll"]) + m.r:
			(mv["hit"] as Array).append(m)
			mark(m)


func _gone() -> void:
	marks.clear()
	knives.clear()
	paid = {}


# --- his own pictures ---

## The smile on his mask widens with his count (nine steps); his daggers the pair he carries.
func colours() -> void:
	looks_and_worn(["plain", "black_glass", "bone", "copper"])


## THE LAST ONE: gone in `hold`, behind them in `hold_end`.
func own_picture(_moving: bool) -> Array:
	if attack.is_empty() or int(attack["skill"]) != 1:
		return []
	var t: float = float(attack["age"]) - float(attack["wind"])
	if t < 0.0:
		return named("hold", float(attack["age"]), false, float(attack["wind"]))
	return named("hold_end", t)
