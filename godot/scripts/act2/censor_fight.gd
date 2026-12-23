## THE CENSOR'S OWN FIGHT (floor 15's boss painted anew; censor_anew.gd CENSOR_ANEW, off: his fight is act2/censor.gd as ever). Drawn first and picked by
## the owner: docs/audit/2026-12-23/censor-anew/fight_drawn.png. He is a censor: he strikes out, he takes words away. LIGHT IS HIS ENEMY: his ink dries
## where the day lies.
##   HE GLIDES, never straight at the hero: round him in curves, 2.6 tiles a second, leaning into it; every blow finds him somewhere else.
##   THE STROKE (cens:stroke), his everyday blow, half of all he does: a bar of ink 5 tiles long out of his whole body. Ink beads out of the stone where it
##     will fall, 0.65 s before.
##   THE CROSS (cens:cross; not again within 14 s): the stroke, and on without a stop: over the floor to the hero's side, and down where he is running to.
##   HE TAKES A WORD (cens:take; not again within 16 s; only if the hero has one set): a thread of ink from the brush's point; if it reaches the hero, the
##     word he used last is struck out (censor_word.gd: a mask, never a loss) and flies into the brush. He strikes with it from then on. While it glows (
##     2.4 s after each stroke made with it) three blows on him knock it loose; else it comes home by itself after 12 s.
##   HIS INK LIES 9 s at the most, five strokes at once; whoever stands in it is slowed, and after 1.5 s hurt (censor.gd BITES). Where the day lies it has
##     dried 0.35 s after it fell.
extends "res://scripts/act2/censor.gd"

const Word := preload("res://scripts/act2/censor_word.gd")
const PACE := 2.6
const FIGHT_ACTS := [
	{"id": "cens:stroke", "clip": "attack", "long": 1.5, "hit": 0.8, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 4.4},
	{"id": "cens:cross", "clip": "cross", "long": 2.2, "hit": 0.6, "dmg": 1.1, "cooldown": 14.0, "first": 3.0, "after": 0.0, "near": 0.0, "far": 5.0},
	{"id": "cens:take", "clip": "take", "long": 2.15, "hit": 0.58, "dmg": 0.0, "cooldown": 16.0, "first": 5.0, "after": 0.0, "near": 0.0, "far": 8.0},
]
const STROKE := {"long": 5.0, "half": 0.62, "warn": 0.65, "from": 0.6, "lies": 9.0, "tick": 0.5, "tickDmg": 0.15, "slow": 0.35}
const CROSS := {"second": 1.5, "go": [0.66, 1.18], "side": 2.7, "long": 5.4, "warn": 0.62, "fast": 7.5}
const GLOWS := 2.4
const KNOCKS := 3
const HELD_FOR := 12.0

var rest := 0.8
var next := 0
var side := 1.0
var plain := 0
var sees := {}
## The word he holds: {w, el, n: how often struck while it glowed, glow: how long yet}; null: none.
var held = null
var _knock_gap := 0.0
var _uses: Array = []
var _last_move := -1
## (the checks: every sound of his, as it is asked for: [seconds, name, how loud, who])
static var heard: Array = []
static var clock := 0.0


func gait() -> Dictionary:
	return {"pace": PACE, "cycle": 1.0 / 12.0, "setOff": 0.0, "halt": 0.0, "stopAt": 2.0, "slack": 0.6, "trueBack": true}


func acts() -> Array:
	return FIGHT_ACTS


## A sound of his, `vol` of the game's own loudness, no more than two begun in a second (the lesser waits for nobody: it is left out).
var _said: Array = []
func say(m, name: String, vol: float, must := true) -> void:
	_said = _said.filter(func(t): return clock - t < 1.0)
	if _said.size() >= 2 and not must:
		return
	_said.append(clock)
	heard.append([snappedf(clock, 0.01), name, snappedf(linear_to_db(vol), 0.1), "Censor"])
	sound(m, name, vol)


func spawned(m) -> void:
	super(m)
	heard = []
	clock = 0.0


func step(m, dt: float, hero) -> void:
	clock += dt
	_struck = m.struck_t
	var rage: float = m.rage()
	m._cd -= dt * rage
	_drop_act(m, hero)
	if cds.size() != acts().size():
		cds = acts().map(func(a): return float(a["first"]))
	for k in cds.size():
		cds[k] -= dt * rage
	_watch_hero(dt, hero)
	_hold(m, dt, hero)
	_trail(m)
	_five(m)
	if act != null:
		_step_act(m, acts(), dt, hero)
		return
	m.state = "chase"
	rest -= dt * rage
	var to: Vector2 = hero.world - m.world
	var dist := to.length()
	# (never left waiting for what does not come)
	if rest < -3.0:
		next = 0
	# (the thread: from a little way off if he can, but he does not wait for it)
	var near := 2.8 if next == 2 and rest > -0.6 else 0.0
	if hero.alive and rest <= 0.0 and dist >= near and dist <= float(acts()[next]["far"]) and dist >= float(acts()[next]["near"]) and m.sees_hero(hero):
		start_act(m, acts(), next, hero)
		return
	if hero.alive:
		_glide(m, dt, to, dist, hero)
	else:
		gt += dt
		mode = "stand"
	_show(m)


## The hero's pace (for where he is heading), and which of his moves he used last.
func _watch_hero(dt: float, hero) -> void:
	if a1.has("lx") and dt > 0.0:
		var iv: Vector2 = (hero.world - Vector2(a1["lx"], a1["ly"])) / dt
		var ok := iv.length() < 12.0
		a1["vx"] = float(a1.get("vx", 0.0)) * 0.75 + (iv.x if ok else 0.0) * 0.25
		a1["vy"] = float(a1.get("vy", 0.0)) * 0.75 + (iv.y if ok else 0.0) * 0.25
	a1["lx"] = hero.world.x
	a1["ly"] = hero.world.y
	for i in 3:
		if _uses.size() == 3 and int(hero.uses[i]) != int(_uses[i]):
			_last_move = i
	_uses = hero.uses.duplicate()


## ROUND THE HERO IN A CURVE: the further off, the more toward him; near, round him; too near, away; held up, the other way round.
func _glide(m, dt: float, to: Vector2, dist: float, hero) -> void:
	var ring := 3.2
	var a := lerpf(1.45, 0.42, clampf((dist - ring) / 3.0, 0.0, 1.0)) if dist > ring - 0.7 else 2.1
	var way := (to / maxf(dist, 0.01)).rotated(a * side)
	# (he keeps to the middle of his hall: the further out, the more he is drawn back in; and round the hero on the side that lies toward it)
	var mid := _middle(m)
	var out: float = m.world.distance_to(mid)
	if out > 4.0:
		way = (way + (mid - m.world) / out * clampf((out - 4.0) / 3.0, 0.0, 1.0) * 1.3).normalized()
	if not m.sees_hero(hero) and dist > 1.5:
		way = m.mgr.flow_dir(m.world)
	var turn := clampf(m.face.angle_to(way), -7.0 * dt, 7.0 * dt)
	m.face = m.face.rotated(turn).normalized()
	var was: Vector2 = m.world
	var sp: float = PACE * m.slow() * m.rage()
	slide(m, m.face * sp * dt)
	var gone: float = m.world.distance_to(was)
	if gone < sp * dt * 0.35:
		a1["stuck"] = float(a1.get("stuck", 0.0)) + dt
		if float(a1["stuck"]) > 0.12:
			side = -side
			a1["stuck"] = -0.4
	else:
		a1["stuck"] = maxf(0.0, float(a1.get("stuck", 0.0)) - dt)
	mode = "walk"
	gt += gone / PACE


## WHICH WAY ROUND THE HERO: toward the far side of him as we see it, so that his face is seen and the hero does not stand before him; there already,
## to and fro. (_glide turns the way to the hero by `side`: +1 takes him round so that his bearing from the hero falls.)
const FAR := Vector2(-0.7071, -0.7071)
func _round(m, hero) -> void:
	var from: Vector2 = m.world - hero.world
	var a := from.angle_to(FAR)
	side = (-1.0 if a > 0.0 else 1.0) if absf(a) > 0.75 else (side if randf() < 0.4 else -side)


## The middle of his ground.
var _mid := Vector2.INF
func _middle(m) -> Vector2:
	if _mid == Vector2.INF:
		var W: int = m.mgr.map.w
		var n := 0
		_mid = Vector2.ZERO
		for i in m.mgr.censor.get("ground", []):
			_mid += Vector2(int(i) % W + 0.5, int(i) / W + 0.5)
			n += 1
		_mid = _mid / n if n > 0 else m.world
	return _mid


## What he does next: his plain stroke, and after each of them, one of the others if it is ready.
func _choose(m, hero) -> void:
	next = 0
	if plain >= 1:
		for i in _greats():
			if cds[i] <= 0.0 and _may(m, i, hero):
				next = i
				break
	plain = plain + 1 if next == 0 else 0


func _greats() -> Array:
	return [2, 1]


func _may(_m, i: int, hero) -> bool:
	if str(acts()[i]["id"]) == "cens:take":
		return held == null and not Word.pick(hero, _last_move).is_empty()
	return true


func can(_m, _a: Dictionary, _dist: float, _los: bool) -> bool:
	return true


func forced(_m) -> int:
	return -1


func start(m, a: Dictionary, _hero) -> void:
	act["hand"] = 1
	act["laid"] = []
	if str(a["id"]) == "cens:take":
		say(m, "swing", 0.25, false)


# --- what he lays ---

## A bar of ink, struck `warn` seconds from now, from `o` along `f`.
func bar(m, o: Vector2, f: Vector2, long: float, warn: float, mult: float) -> Dictionary:
	# (no further than the floor goes)
	var on := 0.0
	while on < long and is_open(m, o + f * on):
		on += 0.2
	var by: Dictionary = m.blow()
	if held != null:
		by = {"el": held["el"] if held["el"] != "" else by["el"], "words": (by["words"] as Array) + ([] if by["words"].has(held["w"]) else [held["w"]]), "half": by["half"]}
	var p := peril(m, "cens:stroke", o, {"t": -warn, "dur": float(STROKE["lies"]), "dmg": m._roll() * mult, "tick": m._roll() * float(STROKE["tickDmg"]), "a": maxf(1.0, on), "w": float(STROKE["half"]),
		"fx": f.x, "fy": f.y, "by": by, "word": held["w"] if held != null else "", "el": held["el"] if held != null else "", "no": randi()})
	if act != null:
		act["laid"].append(p)
	return p


func acting(m, a: Dictionary, t0: float, t1: float, dt: float, hero) -> void:
	match str(a["id"]):
		"cens:stroke":
			var from: float = float(a["hit"]) - float(STROKE["warn"])
			if crossed(t0, t1, from):
				bar(m, m.world + m.face * float(STROKE["from"]), m.face, float(STROKE["long"]), float(STROKE["warn"]), float(a["dmg"]))
			if crossed(t0, t1, 0.74):
				say(m, "swing", 0.9)
			if crossed(t0, t1, a["hit"]):
				_cut(m, hero, 2.5)
		"cens:cross":
			_crossing(m, a, t0, t1, dt, hero)
		"cens:take":
			if crossed(t0, t1, a["hit"]):
				var tip: Vector2 = Anew.brush(m)
				peril(m, "cens:thread", m.world + m.face * minf(1.2, 0.4 * m.world.distance_to(hero.world)), {"dur": 1.4, "z": -tip.y * 0.5, "sx": tip.x, "sy": tip.y})
				say(m, "censor_line", 0.8)
				hero.kick(1.5)


## The blow of it: heard, and felt.
func _cut(m, hero, kick: float) -> void:
	hero.kick(kick)
	say(m, "atkInk", 0.9)
	if held != null:
		held["glow"] = GLOWS


func _crossing(m, a: Dictionary, t0: float, t1: float, dt: float, hero) -> void:
	if t0 == 0.0:
		bar(m, m.world + m.face * float(STROKE["from"]), m.face, float(STROKE["long"]), float(a["hit"]), float(a["dmg"]))
	if crossed(t0, t1, 0.54):
		say(m, "swing", 0.8)
	if crossed(t0, t1, a["hit"]):
		_cut(m, hero, 2.0)
	var G: Array = CROSS["go"]
	if crossed(t0, t1, G[0]):
		# (to the side of where the hero is running, the nearer of the two that he can get to)
		var at := _ahead(m)
		if at == Vector2.INF:
			at = hero.world
		var best := Vector2.INF
		for s in [1.0, -1.0]:
			var q: Vector2 = at + m.face.orthogonal() * s * float(CROSS["side"])
			if on_ground(m, q.x, q.y) and m.mgr.clear(q.x, q.y, 0.42, false) and (best == Vector2.INF or q.distance_to(m.world) < best.distance_to(m.world)):
				best = q
		act["to"] = best if best != Vector2.INF else m.world
		act["at"] = at
	if t1 > float(G[0]) and t1 <= float(G[1]) and act.has("to"):
		var d: Vector2 = act["to"] - m.world
		var left := maxf(dt, float(G[1]) - t0)
		if d.length() > 0.1:
			m.face = d.normalized()
			slide(m, d.normalized() * minf(d.length(), minf(d.length() / left, float(CROSS["fast"])) * dt))
	if crossed(t0, t1, float(CROSS["second"]) - float(CROSS["warn"])) and act.has("at"):
		# (where he will be by then, across the first)
		var o: Vector2 = act["to"]
		var f: Vector2 = (act["at"] - o).normalized() if (act["at"] - o).length() > 0.3 else m.face
		act["f2"] = f
		act["second"] = bar(m, o + f * 0.6, f, float(CROSS["long"]), float(CROSS["warn"]), float(a["dmg"]))
	if t1 > float(G[1]) and act.has("f2"):
		m.face = act["f2"]
	if crossed(t0, t1, 1.42):
		say(m, "swing", 1.0)
	if crossed(t0, t1, CROSS["second"]):
		_cut(m, hero, 4.0)


func end(m, a: Dictionary, hero) -> void:
	var i := FIGHT_ACTS.find(a)
	if i > 0:
		cds[i] = float(a["cooldown"]) - float(a["long"])
	m._cd = 0.0
	rest = randf_range(0.35, 0.7)
	_round(m, hero)
	_choose(m, hero)


func broken(m, _a: Dictionary, hero) -> void:
	# (what was told and not yet struck does not come)
	for p in m.mgr.perils.list:
		if p.get("a1") == "cens:stroke" and p.get("src") == m and float(p["t"]) < 0.0:
			p["dur"] = -9.0
	rest = 0.6
	_choose(m, hero)


# --- the word ---

## The thread has reached the hero (censor_fight_marks.gd): the word he used last is struck out, and comes to the brush.
func caught(m, hero) -> bool:
	var q := Word.pick(hero, _last_move)
	if q.is_empty() or held != null or not hero.word_struck(int(q["skill"]), str(q["side"]), int(q["idx"]), HELD_FOR):
		return false
	m.mgr.used["censor_word"] = int(m.mgr.used.get("censor_word", 0)) + 1
	peril(m, "cens:sign", hero.world, {"dur": 0.62, "word": q["w"], "to": "brush"})
	say(m, "censor_stamp", 0.9)
	if not m.mgr.perils.list.any(func(p): return p.get("a1") == "cens:held" and p.get("src") == m):
		peril(m, "cens:held", m.world, {"dur": 1e18})
	held = {"w": q["w"], "el": Word.element(q["w"]), "n": 0, "glow": 0.0, "in": 0.62}
	# (and he strikes with it at once)
	plain = 0
	next = 0
	return true


func _hold(m, dt: float, hero) -> void:
	_knock_gap -= dt
	if held == null:
		return
	held["glow"] = maxf(0.0, float(held["glow"]) - dt)
	held["in"] = maxf(0.0, float(held["in"]) - dt)
	# (its time was up, or it was taken home some other way)
	if hero.loadout.struck == null:
		_loose(m, hero)


func _loose(m, hero) -> void:
	var w: String = held["w"]
	held = null
	var tip: Vector2 = Anew.brush(m)
	peril(m, "cens:sign", m.world, {"dur": 0.6, "word": w, "to": "hero", "sx": tip.x, "sy": tip.y})
	hero.word_home()
	if not m.dead:
		say(m, "word", 0.9)


## Struck: the word is knocked loose, the third time (monster.gd _take).
func hurt_voice(m, _dmg: float, _crit: bool) -> void:
	if held == null or float(held["glow"]) <= 0.0 or float(held["in"]) > 0.0 or _knock_gap > 0.0:
		return
	_knock_gap = 0.28
	held["n"] = int(held["n"]) + 1
	held["shake"] = clock
	if int(held["n"]) < KNOCKS:
		return
	_loose(m, m.mgr.hero)
	# (it costs him: he reels, and is open)
	if act != null:
		var a: Dictionary = acts()[act["i"]]
		act = null
		m.state = "chase"
		broken(m, a, m.mgr.hero)
	_to("stand")
	rest = 1.3


# --- five at the most ---

func _five(m) -> void:
	var lie: Array = m.mgr.perils.list.filter(func(p): return p.get("a1") == "cens:stroke" and p.get("src") == m and float(p["t"]) >= 0.0 and not p.has("soak"))
	lie.sort_custom(func(a, b): return float(a["t"]) > float(b["t"]))
	while lie.size() > FIVE:
		lie[0]["soak"] = lie[0]["t"]
		lie.pop_front()


func died(m) -> void:
	for p in m.mgr.perils.list:
		if not str(p.get("a1", "")).begins_with("cens:") or p.get("src") != m or p["a1"] == "cens:sign":
			continue
		if float(p["t"]) < 0.0:
			p["dur"] = -9.0
		elif not p.has("soak"):
			p["soak"] = p["t"]
	if held != null:
		_loose(m, m.mgr.hero)
	m.mgr.hero.word_home()
	super(m)
