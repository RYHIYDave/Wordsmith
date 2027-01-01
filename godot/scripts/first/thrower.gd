## THE THROWER: THE WARRIOR'S BATTLE AXE AS HE PICKED IT (30 December 2026; docs/audit/2026-12-30/queue/hero_attacks.md): the Warrior who fights at range. His kit with the axe while the heroes drawn
## new are on (first/first.gd ON), in place of heroes/warrior_arms.gd, whose rules it keeps in all it does not say.
##   TAP        two chops (Cleave, as ever), and the third of a row is a THROW: the axe goes TAP.far tiles out and comes back into his hand, striking every enemy on its way once, as hard as a chop.
##              A tap too late begins with the first again. FINISHER in front: the third's hits land again, as on everybody's last blow (class_words.gd).
##   HOLD       AXE THROW: the axe flies to the spot he aims at (a wall ends its flight sooner), striking whom it passes, STAYS AND SPINS there THROW.stay seconds, cutting everyone near it every
##              THROW.every seconds, and comes home through what it meets, which it strikes again.
##     TWIN AXES (the talent)   two axes go to the same spot and circle each other there, so that they cut a wider ring.
##     GYRE (the unique axe)    the axe spins on its spot for many seconds before it comes home, and so many of them may spin at once: the oldest then comes home.
##   SWIPE AND HOLD   AXE CYCLONE: first/axe_cyclone.gd
## HIS HANDS: empty while an axe of his is out; a tap meanwhile and one comes into them, of light, as it always has (his words of 11 Nov 2026).
extends "res://scripts/heroes/warrior_arms.gd"

const TAP := {"far": 3.0, "out": 0.1667, "r": 0.55}
const THROW := {"least": 1.5, "speed": 13.0, "stay": 1.2, "r": 1.5, "every": 0.3, "share": 0.25, "ring": 0.9, "turn": 1.5}

## (which of the three this tap is: 0, 1 the chops, 2 the throw)
var chain := -1
## (whether the tap being made, its echo and its mirrors with it, is the throw; how far off the spot of the throw being made is)
var tossing := false
var _far := 6.0


func look_path() -> String:
	return "res://scripts/first/axes_in_air.gd"


func _use_basic(at: Vector2) -> void:
	chain = (chain + 1) % 3 if combo_t > 0.0 else 0
	super(at)


func _begin(i: int, at: Vector2, wind: float) -> void:
	super(i, at, wind)
	if i != 0:
		chain = -1


func _axe_out() -> bool:
	return super() or (h.big != null and h.big.has_method("axes_out") and h.big.axes_out())


func _deliver(i: int, from: Vector2, to: Vector2, frac: float, primary: bool) -> void:
	if i == 0 and primary:
		tossing = chain == 2 and h.loadout.id(0) == "cleave"
	_far = from.distance_to(to)
	if i != 0 or not tossing:
		super(i, from, to, frac, primary)
		# (an axe of his tap that came home while he wound up filled his hands: they are empty as this one leaves them)
		if i == 1 and primary and _axe_out():
			hands_empty = true
			caught_t = -1.0
		return
	# (THE THIRD: as warrior_arms.gd _deliver has a blow, with a throw for its blow)
	var r: Dictionary = h.loadout.r(0)
	var way: Vector2 = (to - from).normalized() if to.distance_to(from) >= 0.01 else h.face
	h._cast(0, "projectile", from, way, not primary)
	if primary:
		h._time_word_sound(0)
		h._boons(0)
	_toss(from, way, frac * float(r["count_dmg"]), primary)
	if not primary:
		return
	if float(r["echo"]) > 0.0:
		var delay: float = Words.data()["echo"]["delay"]
		h._tell({"t": "echo", "x": from.x, "y": from.y, "dx": way.x, "dy": way.y, "kind": "projectile", "delay": delay})
		_after(delay, func() -> void: _toss(from, way, frac * float(h.loadout.r(0)["echo"]) * float(h.loadout.r(0)["count_dmg"]), false))
	h.last.cast(0, from, way, frac, func(at: Vector2, w: Vector2, f: float) -> void: _toss(at, w, f * float(h.loadout.r(0)["count_dmg"]), false))


## The short throw: TWIN in front, as many more fanned. `mine`: out of his hand (not an echo's).
func _toss(from: Vector2, way: Vector2, each: float, mine: bool) -> void:
	var n: int = h.loadout.r(0)["count"]
	var pace: float = float(attack.get("pace", 1.0)) if not attack.is_empty() else 1.0
	var far: float = TAP["far"] * float(h.loadout.r(0)["size"])
	for k in n:
		_send(0, from, way.rotated(0.0 if n == 1 else (k - (n - 1) / 2.0) * 0.24), far, far / float(TAP["out"]) * maxf(0.5, pace), float(TAP["r"]), each, k, n, "toss", 0)
	if mine:
		hands_empty = true
	h.sfx.play("swing", -5.0)


## AXE THROW, as the base asks for it: to the spot aimed at.
func _throw(i: int, from: Vector2, way: Vector2, each: float) -> void:
	var r: Dictionary = h.loadout.r(i)
	var def := _def(i)
	var n: int = r["count"]
	var twin: bool = h.has("twinaxes")
	var far := clampf(_far, float(THROW["least"]), float(def["range"]))
	for k in n:
		for w in (2 if twin else 1):
			_send(i, from, way.rotated(0.0 if n == 1 else (k - (n - 1) / 2.0) * 0.5), far, float(THROW["speed"]) * float(r["proj_speed"]) / float(def["speed"]), float(def["radius"]) * float(r["size"]) * (1.5 if float(r["splash"]) >= 1.5 else 1.0),
				each * (float(W["twinAxes"]["share"]) if twin else 1.0), k, n, "out", (w + 1) if twin else 0)


## One axe sent: `mode` "toss" (out and straight home, each enemy struck once), "out" (to its spot, where it stays), then "stay" and "back"; `pair`: 1 and 2 of two that circle each other.
func _send(i: int, from: Vector2, u: Vector2, far: float, speed: float, rad: float, dmg: float, k: int, n: int, mode: String, pair: int) -> void:
	shots.append({"x": from.x + u.x * 0.4, "y": from.y + u.y * 0.4, "vx": u.x * speed, "vy": u.y * speed, "r": minf(0.8, rad), "dist": maxf(0.3, far - 0.4), "dmg": dmg, "element": Words.look_el(h.loadout.r(i)["element"]),
		"pierce": true, "returns": true, "back": false, "hit": [], "volley": n > 1, "skill": i, "trail": 0.0, "words": h.loadout.wfronts(i), "age": 0.0, "n": k, "flown": 0.0, "look": "axe1st",
		"mode": mode, "pair": pair, "left": 0.0, "tick": 0.0, "speed": speed, "spot": Vector2.ZERO})


func _step_axes(dt: float) -> void:
	for i in range(shots.size() - 1, -1, -1):
		var p: Dictionary = shots[i]
		if not p.get("returns", false):
			continue
		if not p.has("mode"):
			p["mode"] = "out"
			p["speed"] = Vector2(p["vx"], p["vy"]).length()
		p["age"] = float(p["age"]) + dt
		if p["mode"] == "stay":
			_spin_there(p, dt)
			continue
		var travel: float = float(p["speed"]) * dt
		var on := Vector2(p["vx"], p["vy"]).normalized()
		while travel > 0.0 and not (p["mode"] in ["out", "toss"] and float(p["dist"]) <= 0.0):
			var stp := minf(0.25, travel)
			travel -= stp
			var was := Vector2(p["x"], p["y"])
			var n := was + on * stp
			if p["mode"] != "back" and not h.shot_clear(n.x, n.y):
				# (a wall on its way out: a sealed door opened, a bell rung, as ever; and there its flight ends)
				if h.doors != null:
					h.doors.unseal({"front": h.loadout.wfronts(int(p["skill"])), "behind": h.loadout.wbehinds(int(p["skill"]))}, n, 0.1)
				h.bells_at_wall(n, float(p["r"]))
				p["dist"] = 0.0
				break
			p["x"] = n.x
			p["y"] = n.y
			p["dist"] = float(p["dist"]) - stp
			p["flown"] = float(p["flown"]) + stp
			_meets(p, n, stp)
		if p["mode"] in ["out", "toss"] and float(p["dist"]) <= 0.0:
			if p["mode"] == "toss":
				# (straight home; whom it has struck it does not strike again)
				p["mode"] = "back"
				_say({"t": "axeTurn", "x": p["x"], "y": p["y"]})
			else:
				_stays(p)
		if p["mode"] == "back":
			var b: Vector2 = h.world - Vector2(p["x"], p["y"])
			if b.length() < 0.5 or float(p["age"]) > 20.0:
				shots.remove_at(i)
				_caught(p)
				continue
			p["back"] = true
			p["vx"] = b.normalized().x * float(p["speed"])
			p["vy"] = b.normalized().y * float(p["speed"])


## Whom and what it meets at `n`: struck once; the things that stand there broken; what the words behind it leave on its way.
func _meets(p: Dictionary, n: Vector2, stp: float) -> void:
	var i := int(p["skill"])
	var r: Dictionary = h.loadout.r(i)
	h._break_props(i, n, float(p["r"]))
	if h.monsters != null:
		for m in h.monsters.list:
			if is_instance_valid(m) and not m.dead and not (p["hit"] as Array).has(m) and m.state != "rise" and not m.passed and m.world.distance_to(n) <= float(p["r"]) + m.r:
				(p["hit"] as Array).append(m)
				_shot_hit(p, m)
	if r["zone"] != null:
		p["trail"] = float(p["trail"]) + stp
		if float(p["trail"]) >= 0.8:
			p["trail"] = 0.0
			h.wakes.add_ground(r["zone"], i, n, 0.8, h.ground_hit(i, float(p["dmg"])), Melds.ground_of(r), Melds.ground_also(r))


func _gyre() -> bool:
	return h.uniques != null and h.uniques.wears("gyre")


## It has come to its spot: it stays, and spins.
func _stays(p: Dictionary) -> void:
	p["mode"] = "stay"
	p["spot"] = Vector2(p["x"], p["y"])
	p["left"] = float(h.uniques.ut["gyre"]["secs"]) if _gyre() else float(THROW["stay"])
	p["tick"] = 0.0
	h.sfx.play("whirl", -8.0)
	_say({"t": "axeTurn", "x": p["x"], "y": p["y"]})
	# (GYRE: no more than so many spin at once: the oldest goes home)
	if _gyre():
		var there: Array = shots.filter(func(q): return q.get("mode", "") == "stay")
		there.sort_custom(func(a, b): return float(a["left"]) < float(b["left"]))
		for k in range(0, there.size() - int(h.uniques.ut["gyre"]["most"])):
			there[k]["left"] = 0.0


## Spinning on its spot: two circle each other there; everyone within reach cut every so often; then home, and whom it meets it strikes again.
func _spin_there(p: Dictionary, dt: float) -> void:
	p["left"] = float(p["left"]) - dt
	if int(p["pair"]) > 0:
		var a: float = TAU * float(THROW["turn"]) * float(p["age"]) + PI * int(p["pair"])
		var out: Vector2 = Vector2.from_angle(a) * float(THROW["ring"])
		var at: Vector2 = (p["spot"] as Vector2).lerp(p["spot"] + out, clampf((float(p.get("stood", 0.0))) / 0.15, 0.0, 1.0))
		p["x"] = at.x
		p["y"] = at.y
	p["stood"] = float(p.get("stood", 0.0)) + dt
	p["tick"] = float(p["tick"]) - dt
	if float(p["tick"]) <= 0.0:
		p["tick"] = float(p["tick"]) + float(THROW["every"])
		var i := int(p["skill"])
		var rad: float = float(THROW["r"]) * float(h.loadout.r(i)["size"])
		var here := Vector2(p["x"], p["y"])
		var any := false
		h._break_props(i, here, rad)
		if h.monsters != null:
			for m in h.monsters.list:
				if is_instance_valid(m) and not m.dead and m.state != "rise" and not m.passed and m.world.distance_to(here) <= rad + m.r:
					h.hit_monster(m, i, float(p["dmg"]) * float(THROW["share"]), true)
					any = true
		h.sfx.play("hit" if any else "whirl", -9.0 if any else -16.0)
	if float(p["left"]) <= 0.0:
		p["mode"] = "back"
		p["hit"] = []
		p["dist"] = 99.0


func _step_own(dt: float) -> void:
	super(dt)
	# (THE CATCH IS OVER: nineteen pictures of it; after that a blow that hurts him is seen on him again)
	if caught_t > 0.634:
		caught_t = -1.0


## Back in his hand: the tap's short throw is caught in the tap's own picture.
func _caught(p: Dictionary) -> void:
	var was := hands_empty
	super(p)
	if was and not hands_empty and int(p.get("skill", 1)) == 0:
		caught_t = -1.0


func _clear_own() -> void:
	super()
	chain = -1
	tossing = false
