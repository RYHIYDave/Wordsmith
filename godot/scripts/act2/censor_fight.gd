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
##   THE HUSH (cens:hush; not again within 16 s): a finger on his mask, and a wave out of him that wipes the colour and the hero's words away; in the lee of a
##     bust both stay.
##   FROM TWO THIRDS OF HIS LIFE (once): HE STRIKES OUT THE LIGHT (cens:light): up over the faces, and one stroke through each of the day's five shafts; a
##     blow that reaches him up there saves the one he is at, once. Then it is dark. HE STRIKES HIMSELF OUT (cens:out; 15 s): gone; only the wet of his hem goes on
##     over the floor, and his edge where the hero's own light falls on it; the stroke comes from where the wet ends. Struck while he is gone, he is there.
##   FROM ONE THIRD: THE FACES OPEN THEIR EYES (act2/censor_light.gd): a bust struck looks at him, and its beam dries his ink; in it he is BLIND (cens:blind),
##     and struck double. He hurries to paint it shut (cens:paint). THE FLOOD (cens:flood; 18 s): all the ink of the hall to him, and out again from wall to
##     wall; dry only where a face looks, or a shaft he did not get.
##   HIS INK LIES 9 s at the most, five strokes at once; whoever stands in it is slowed, and after 1.5 s hurt (censor.gd BITES). Where the day lies it has
##     dried 0.35 s after it fell.
extends "res://scripts/act2/censor.gd"

const Word := preload("res://scripts/act2/censor_word.gd")
const Light := preload("res://scripts/act2/censor_light.gd")
const PACE := 2.6
const FIGHT_ACTS := [
	{"id": "cens:stroke", "clip": "attack", "long": 1.5, "hit": 0.8, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 4.4},
	{"id": "cens:cross", "clip": "cross", "long": 2.2, "hit": 0.6, "dmg": 1.1, "cooldown": 14.0, "first": 3.0, "after": 0.0, "near": 0.0, "far": 5.0},
	{"id": "cens:take", "clip": "take", "long": 2.15, "hit": 0.58, "dmg": 0.0, "cooldown": 16.0, "first": 5.0, "after": 0.0, "near": 0.0, "far": 8.0},
	{"id": "cens:hush", "clip": "hush", "long": 2.6, "hit": 1.06, "dmg": 0.0, "cooldown": 16.0, "first": 8.0, "after": 0.0, "near": 0.0, "far": 14.0},
	{"id": "cens:light", "clip": "walk", "long": 60.0, "hit": 0.1, "dmg": 0.9, "cooldown": 0.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 99.0},
	{"id": "cens:out", "clip": "self", "long": 60.0, "hit": 0.8, "dmg": 1.15, "cooldown": 15.0, "first": 2.0, "after": 0.0, "near": 0.0, "far": 9.0},
	{"id": "cens:blind", "clip": "cover", "long": 2.8, "hit": 0.1, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 99.0},
	{"id": "cens:paint", "clip": "walk", "long": 60.0, "hit": 0.1, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 99.0},
	{"id": "cens:flood", "clip": "flood", "long": 3.6, "hit": 2.1, "dmg": 1.4, "cooldown": 18.0, "first": 6.0, "after": 0.0, "near": 0.0, "far": 14.0},
]
const I_LIGHT := 4
const I_OUT := 5
const I_BLIND := 6
const I_PAINT := 7
const I_FLOOD := 8
## Which great moves each act has, the one he would rather first.
const GREATS := [[2, 3, 1], [5, 2, 1], [8, 5, 1, 2]]
const PHASES := [2.0 / 3.0, 1.0 / 3.0]
## (the wall's foot he runs up from; how high the rows are there, game pixels; how fast he goes there)
const ROWS := {"x": 20.5, "from": 24.0, "high": 34.0, "fast": 8.0, "each": 1.02, "cut": 0.66}
## (the first blow that reaches him up there saves the shaft he is at; then he strikes through whatever comes)
const SAVED := 1
const OUT := {"gone": 0.8, "pace": 3.7, "for": [1.5, 2.3], "warn": [0.55, 0.74], "back": 0.3, "split": 15.0}
const PAINT := {"fast": 5.4, "shuts": 0.74, "long": 1.2, "again": 6.0}
const BLIND_AGAIN := 8.5
const DOUBLE := 2.0
const STROKE := {"long": 5.0, "half": 0.62, "warn": 0.65, "from": 0.6, "lies": 9.0, "tick": 0.5, "tickDmg": 0.15, "slow": 0.35}
const CROSS := {"second": 1.5, "go": [0.66, 1.18], "side": 2.7, "long": 5.4, "warn": 0.62, "fast": 7.5}
## (measured, not felt: check_ratking_deadly.gd --boss=censor; his life so many times his kind's, his blows so much of theirs)
static var LIFE := 5.2
static var HARM := 0.46
const FLOOD_AT := Vector2(33.0, 32.0)
const FLOOD_GOES := 5.6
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
var light := Light.new()
## Which act of the three it is; how high up the rows he is, game pixels; whether he has struck himself out.
var phase := 1
var high := 0.0
var hid := false
## HIS HEM IS INK, and runs out over the stones about him: the end of each of its tongues, tiles; they come after him late (_hem).
var hem: Array = []
var flung := 0.0
## (the checks: how often each move of his reached the hero)
var hits := {}
var _blind_cd := 0.0
var _paint_cd := 0.0
var _pace := PACE
var _off := 0.0
var _me2 = null
var _life_was := INF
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


## A sound of his, `vol` of the game's own loudness. NEVER MORE THAN TWO BEGUN IN A SECOND: the third is left out; and the brush through the air (`light_`)
## is heard only where nothing was in the second before, so that there is room for the blow it goes before.
var _said: Array = []
func say(m, name: String, vol: float, light_ := false) -> void:
	_said = _said.filter(func(t): return clock - t < 1.0)
	if _said.size() >= (1 if light_ else 2):
		return
	_said.append(clock)
	# (made for him, each as loud as it is: docs/audit/2026-12-24/sounds/censor; the two called "2" have a namesake in today's fight)
	if not m.mgr.sfx._takes_of(name).is_empty() and name.begins_with("censor"):
		vol = 1.0
	heard.append([snappedf(clock, 0.01), name, snappedf(linear_to_db(vol), 0.1), "Censor"])
	sound(m, name, vol)


func spawned(m) -> void:
	super(m)
	heard = []
	clock = 0.0
	_me2 = m
	m.max_life = roundf(m.max_life * LIFE)
	m.life = m.max_life
	Anew.struck_at = _struck_at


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
	_lights(m, dt, hero)
	_trail(m)
	_five(m)
	if act != null:
		_step_act(m, acts(), dt, hero)
		return
	m.state = "chase"
	if hero.alive and _turns(m, hero):
		return
	rest -= dt * rage
	var to: Vector2 = hero.world - m.world
	var dist := to.length()
	# (never left waiting for what does not come)
	if rest < -3.0:
		next = 0
	# (the thread: from a little way off if he can, but he does not wait for it)
	# (WHO KEEPS HIS DISTANCE is not left alone for it: after a moment of that his stroke runs out over the floor as far as he is, ten tiles at the most)
	_off = _off + dt if dist > float(acts()[0]["far"]) else 0.0
	var reach := float(acts()[next]["far"])
	# (IN THE LIGHT the flood is made in the middle of his hall, all of it to be seen: he goes there first, fast, over whatever lies)
	if Anew.IN_LIGHT and next == I_FLOOD and hero.alive and rest <= 0.0:
		gt += dt * 1.6
		mode = "walk"
		if _dash(m, FLOOD_AT, _flood_goes(), dt):
			m.face = to.normalized() if to.length() > 0.1 else m.face
			start_act(m, acts(), next, hero)
			return
		_show(m)
		return
	if _off > 1.0 and hero.alive and dist <= 10.0:
		if next == 1 and not _any_far(1):
			next = 0
		if next == 0:
			reach = 10.0
	var near := 2.8 if next == 2 and rest > -0.6 else 0.0
	if hero.alive and rest <= 0.0 and dist >= near and dist <= reach and dist >= float(acts()[next]["near"]) and m.sees_hero(hero):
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
	way = _past(m, way)
	var turn := clampf(m.face.angle_to(way), -7.0 * dt, 7.0 * dt)
	m.face = m.face.rotated(turn).normalized()
	var was: Vector2 = m.world
	var sp: float = _pace * m.slow() * m.rage()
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


## IN THE LIGHT, while he is gone, his way is one stroke of a wet brush (censor_fight_marks.gd _way): its points, a step apart (PULLS: WAY_STEP there). Else as it was (censor.gd).
const PULLS := 0.17
var _pulled = null
func _trail(m) -> void:
	if not Anew.IN_LIGHT or not hid:
		_pulled = null
		super(m)
		return
	a1["tx"] = m.world.x
	a1["ty"] = m.world.y
	if _pulled == null:
		_pulled = peril(m, "cens:way", m.world, {"dur": 1e18, "done": 1, "no": randi(), "pts": [[m.world, 0.0]]})
	var pts: Array = _pulled["pts"]
	var to: Vector2 = m.world - pts[-1][0]
	var n := int(to.length() / PULLS)
	if to.length() > 4.0:
		# (he is somewhere else altogether: a check has put him there)
		_pulled = null
		return
	var from: Vector2 = pts[-1][0]
	for i in n:
		pts.append([from + to.normalized() * PULLS * (i + 1), _pulled["t"]])


## Whether act `i` is made from however far (act2/censor_sculptures.gd).
func _any_far(_i: int) -> bool:
	return false


func _flood_goes() -> float:
	return FLOOD_GOES


## The moves that no look breaks off.
func _through_all() -> Array:
	return [I_BLIND, I_LIGHT, I_FLOOD]


## Whether a face struck opens its eyes now, and its look blinds him (act2/censor_sculptures.gd: whenever it is dark).
func _blinds() -> bool:
	return phase == 3


## How long his plain stroke is; the way he goes round what stands in it (act2/censor_sculptures.gd has its own of both).
func _stroke_long() -> float:
	return float(STROKE["long"])


func _past(_m, way: Vector2) -> Vector2:
	return way


## What he does next: his plain stroke, and after each of them, one of the others if it is ready.
func _choose(m, hero) -> void:
	next = 0
	# (a face that looks at him is painted shut before anything else)
	if phase == 3 and _paint_cd <= 0.0 and light.beams.any(func(b): return float(b["shut"]) < 0.0 and float(b["t"]) > 2.5):
		next = I_PAINT
		return
	if plain >= 1:
		for i in _greats():
			if cds[i] <= 0.0 and _may(m, i, hero):
				next = i
				break
			# (no word to take: the cross in its place)
			if i == 2 and cds[2] <= 0.0 and held == null and cds[1] <= 0.0:
				next = 1
				break
	plain = plain + 1 if next == 0 else 0


func _greats() -> Array:
	return GREATS[phase - 1]


func _may(_m, i: int, hero) -> bool:
	if str(acts()[i]["id"]) == "cens:hush":
		return hero.hush_t <= 0.5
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
	act["ph"] = 0
	act["s"] = 0.0


# --- what he lays ---

## A bar of ink, struck `warn` seconds from now, from `o` along `f`.
func bar(m, o: Vector2, f: Vector2, long: float, warn: float, mult: float, over := false) -> Dictionary:
	# (no further than the floor goes; `over`: under the busts and on, from the wall's foot)
	var on := long if over else 0.0
	while on < long and is_open(m, o + f * on):
		on += 0.2
	var by: Dictionary = m.blow()
	if held != null:
		by = {"el": held["el"] if held["el"] != "" else by["el"], "words": (by["words"] as Array) + ([] if by["words"].has(held["w"]) else [held["w"]]), "half": by["half"]}
	var p := peril(m, "cens:stroke", o, {"t": -warn, "dur": float(STROKE["lies"]), "dmg": m._roll() * mult * HARM, "tick": m._roll() * HARM * float(STROKE["tickDmg"]), "a": maxf(1.0, on), "w": float(STROKE["half"]),
		"fx": f.x, "fy": f.y, "by": by, "mv": str(acts()[act["i"]]["id"]) if act != null else "cens:stroke", "word": held["w"] if held != null else "", "el": held["el"] if held != null else "", "no": randi()})
	if act != null:
		act["laid"].append(p)
	if Anew.IN_LIGHT:
		_room(m, p)
	return p


# --- he and his ink are two (IN_LIGHT) ---

## No more than so many strokes within so many tiles of him; as one more is told there, the oldest runs home to him.
# (a little more than the four tiles that are promised: he walks on between one look and the next)
const NEAR := {"most": 3, "tiles": 4.3}

static func _to_stroke(p: Dictionary, w: Vector2) -> float:
	var o := Vector2(p["x"], p["y"])
	var f := Vector2(p["fx"], p["fy"])
	return w.distance_to(o + f * clampf((w - o).dot(f), 0.0, float(p["a"])))


## His strokes that lie, or are told, and are not on their way home: the oldest first.
func _laid(m) -> Array:
	var all: Array = m.mgr.perils.list.filter(func(q): return q.get("a1") == "cens:stroke" and q.get("src") == m and float(q["dur"]) > 0.0 and not q.has("soak"))
	all.sort_custom(func(a, b): return float(a["t"]) > float(b["t"]))
	return all


## It runs home: harmless from now on, its far end first, in under his hem (censor_fight_marks.gd _runs_home).
static func _home(q: Dictionary) -> void:
	q["soak"] = q["t"]
	q["home"] = q["t"]


## A STROKE NEVER BEGINS IN THE WET OF ANOTHER: what lies where `p` will begin is gone before it falls; and `p` is one of three about him, no more.
func _room(m, p: Dictionary) -> void:
	var o := Vector2(p["x"], p["y"])
	for q in _laid(m):
		if not is_same(q, p) and float(q["t"]) >= 0.0 and _to_stroke(q, o) < float(q["w"]) + float(p["w"]) * 0.8:
			_home(q)
	_three(m)


func _three(m) -> void:
	var about: Array = _laid(m).filter(func(q): return _to_stroke(q, m.world) < float(NEAR["tiles"]))
	var over: int = about.size() - int(NEAR["most"])
	for q in about:
		if over <= 0:
			return
		if float(q["t"]) >= 0.0:
			_home(q)
			over -= 1


func acting(m, a: Dictionary, t0: float, t1: float, dt: float, hero) -> void:
	match str(a["id"]):
		"cens:stroke":
			var from: float = float(a["hit"]) - float(STROKE["warn"])
			if crossed(t0, t1, from):
				# (aimed now, as it is told, and a little before where he runs; from where he will stand as it falls)
				m.face = _toward(m, hero, 0.3)
				var off: float = m.world.distance_to(hero.world)
				var at: Vector2 = m.world + m.face * off
				var by := _stands(m, at)
				if by != m.world:
					act["by"] = by
					m.face = (at - by).normalized()
				bar(m, by + m.face * float(STROKE["from"]), m.face, maxf(_stroke_long(), minf(10.0, off + 1.2)), float(STROKE["warn"]), float(a["dmg"]))
			if act.has("by") and t0 >= from and t0 < float(a["hit"]):
				# (he swings out to the side as he draws back)
				m.world = m.world.move_toward(act["by"], ASIDE * m.slow() * dt)
			if crossed(t0, t1, 0.74):
				say(m, "censor_brush", 0.9, true)
			if crossed(t0, t1, a["hit"]):
				_cut(m, hero, 2.5)
		"cens:cross":
			_crossing(m, a, t0, t1, dt, hero)
		"cens:take":
			if crossed(t0, t1, a["hit"]):
				var tip: Vector2 = Anew.brush(m)
				peril(m, "cens:thread", m.world + m.face * minf(1.2, 0.4 * m.world.distance_to(hero.world)), {"dur": 1.4, "z": -tip.y * 0.5, "sx": tip.x, "sy": tip.y})
				say(m, "censor2_line", 0.8)
				hero.kick(1.5)
		"cens:hush":
			if crossed(t0, t1, a["hit"]):
				peril(m, "cens:hush", m.world, {"dur": 9.0, "a": hush_reach(m, m.world) + 1.0})
				say(m, "censor_hush", 0.6)
				hero.kick(1.0)
		"cens:light":
			_striking_light(m, a, dt, hero)
		"cens:out":
			_going_out(m, a, dt, hero)
		"cens:paint":
			_painting(m, a, dt)
		"cens:flood":
			if t0 == 0.0:
				peril(m, "cens:drawn", m.world, {"dur": a["hit"]})
				say(m, "pitch_pour", 0.6)
				# (all that lies goes back to him)
				for p in m.mgr.perils.list:
					if p.get("a1") == "cens:stroke" and p.get("src") == m and float(p["t"]) >= 0.0 and not p.has("soak"):
						p["soak"] = float(p["t"]) + 0.5
						p["home"] = float(p["t"]) + 0.5
			if crossed(t0, t1, a["hit"]):
				peril(m, "cens:flood", m.world, {"dur": 5.2, "dmg": m._roll() * HARM * float(a["dmg"]), "tick": m._roll() * HARM * float(STROKE["tickDmg"]), "a": hush_reach(m, m.world) + 1.5})
				say(m, "censor_flood", 1.0)
				hero.kick(6.0)


## The way to where the hero will be `lead` seconds on, at his pace.
## From where he strikes at `at` (`apart`: two strokes, so far to either hand of the way there; `unseen`: nobody sees how he comes there): where he is. (censor_sculptures.gd: not always)
const ASIDE := 6.0
func _stands(m, _at: Vector2, _apart := 0.0, _unseen := false) -> Vector2:
	return m.world


## Whether a stroke may run this way (censor_sculptures.gd).
func _fair(_f: Vector2) -> bool:
	return true


func _toward(m, hero, lead: float) -> Vector2:
	var v := Vector2(float(a1.get("vx", 0.0)), float(a1.get("vy", 0.0)))
	var to: Vector2 = hero.world + v * lead - m.world
	return to.normalized() if to.length() > 0.4 else m.face


## The blow of it: heard, and felt.
func _cut(m, hero, kick: float) -> void:
	hero.kick(kick)
	say(m, "censor_ink_great" if act != null and str(acts()[act["i"]]["id"]).ends_with("cross") else "censor_ink", 0.9)
	if held != null:
		held["glow"] = GLOWS


func _crossing(m, a: Dictionary, t0: float, t1: float, dt: float, hero) -> void:
	if t0 == 0.0:
		bar(m, m.world + m.face * float(STROKE["from"]), m.face, float(STROKE["long"]), float(a["hit"]), float(a["dmg"]))
	if crossed(t0, t1, a["hit"]):
		_cut(m, hero, 2.0)
	var G: Array = CROSS["go"]
	if crossed(t0, t1, G[0]):
		# (to the side of where the hero is running, the nearer of the two that he can get to)
		var at := _ahead(m)
		if at == Vector2.INF:
			at = hero.world
		var best := Vector2.INF
		# (and where the first does not lie)
		var wet: Array = _laid(m) if Anew.IN_LIGHT else []
		for s in ([1.0, -1.0, 1.25, -1.25] if Anew.IN_LIGHT else [1.0, -1.0]):
			var q: Vector2 = at + m.face.orthogonal() * s * float(CROSS["side"])
			if wet.any(func(b): return _to_stroke(b, q) < 1.3):
				continue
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
		var at := _ahead(m)
		if at == Vector2.INF:
			at = hero.world
		var f: Vector2 = (at - o).normalized() if (at - o).length() > 0.3 else m.face
		act["f2"] = f
		act["second"] = bar(m, o + f * 0.6, f, float(CROSS["long"]), float(CROSS["warn"]), float(a["dmg"]))
	if t1 > float(G[1]) and act.has("f2"):
		m.face = act["f2"]
	if crossed(t0, t1, 1.42):
		say(m, "censor_brush", 1.0, true)
	if crossed(t0, t1, CROSS["second"]):
		_cut(m, hero, 4.0)


func end(m, a: Dictionary, hero) -> void:
	var i := acts().find(a)
	if i > 0:
		cds[i] = float(a["cooldown"]) - (float(a["long"]) if float(a["long"]) < 9.0 else 4.0)
	if i == I_PAINT:
		_paint_cd = float(PAINT["again"])
	_there(m)
	m._cd = 0.0
	rest = randf_range(0.35, 0.7)
	_round(m, hero)
	_choose(m, hero)


func broken(m, _a: Dictionary, hero) -> void:
	# (what was told and not yet struck does not come)
	for p in m.mgr.perils.list:
		if p.get("a1") == "cens:stroke" and p.get("src") == m and float(p["t"]) < 0.0:
			p["dur"] = -9.0
	_there(m)
	# (broken off, it does not come again at once either)
	var i := acts().find(_a)
	if i > 0:
		cds[i] = float(_a["cooldown"])
	rest = 0.6
	_choose(m, hero)


# --- the word ---

## The thread has reached the hero (censor_fight_marks.gd): the word he used last is struck out, and comes to the brush.
func caught(m, hero) -> bool:
	var q := Word.pick(hero, _last_move)
	if q.is_empty() or held != null or not hero.word_struck(int(q["skill"]), str(q["side"]), int(q["idx"]), HELD_FOR):
		return false
	hits["cens:take"] = int(hits.get("cens:take", 0)) + 1
	m.mgr.used["censor_word"] = int(m.mgr.used.get("censor_word", 0)) + 1
	peril(m, "cens:sign", hero.world, {"dur": 0.62, "word": q["w"], "to": "brush"})
	say(m, "censor2_stamp", 0.9)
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
	if act != null and int(act["i"]) == I_LIGHT and int(act["ph"]) == 1 and int(act.get("saved", 0)) < SAVED:
		act["spared"] = true
	if held == null or float(held["glow"]) <= 0.0 or float(held["in"]) > 0.0 or _knock_gap > 0.0:
		return
	_knock_gap = 0.28
	held["n"] = int(held["n"]) + 1
	held["shake"] = clock
	if int(held["n"]) < KNOCKS:
		return
	_loose(m, m.mgr.hero)
	# (it breaks off a stroke of his; a great move he goes on with)
	if act != null and int(act["i"]) > 2:
		return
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
	if Anew.IN_LIGHT:
		_three(m)
	var lie: Array = m.mgr.perils.list.filter(func(p): return p.get("a1") == "cens:stroke" and p.get("src") == m and float(p["t"]) >= 0.0 and not p.has("soak"))
	lie.sort_custom(func(a, b): return float(a["t"]) > float(b["t"]))
	while lie.size() > FIVE:
		lie[0]["soak"] = lie[0]["t"]
		lie.pop_front()


## How long his end plays: till the last of the words is home (censor_fight_marks.gd _end_light; boss_end.gd). Nobody speaks over it.
func quiet() -> float:
	return 7.5 if Anew.IN_LIGHT else 5.4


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
	_there(m)
	high = 0.0
	light.over = 0.0
	light.over_at = m.world
	light.grey = {}
	light.flood = {}
	peril(m, "cens:end", m.world, {"dur": 30.0})
	say(m, "censor_eyes", 0.8)
	Anew.struck_at = Callable()
	super(m)


# --- the three acts ---

## At what share of his life his second and his third act begin.
func _phases() -> Array:
	return PHASES


## Whether something of the three acts comes now, before all else.
func _turns(m, hero) -> bool:
	if phase == 1 and m.life <= m.max_life * float(_phases()[0]):
		phase = 2
		m.mgr.loot.say("%s strikes out the light" % m.title, FOE)
		start_act(m, acts(), I_LIGHT, hero)
		return true
	# (broken off up there, by a stun: he goes up again, for what is left)
	if phase >= 2 and not light.night and not light.shafts.any(func(k): return k > 0.0):
		light.night = true
	if phase >= 2 and not light.night:
		start_act(m, acts(), I_LIGHT, hero)
		return true
	if phase == 2 and m.life <= m.max_life * float(_phases()[1]):
		phase = 3
		next = 0
		m.mgr.loot.say("The faces open their eyes", Color("#ffe2a0"))
		# (the first of them by itself, the one nearest the hero, and straight at him: so it is seen what they can)
		_open(m, _first_eyes(hero), m.world)
		_blind_cd = 0.0
	return false


## Whose they are.
func _first_eyes(hero) -> int:
	var g := 0
	for i in Light.GROUPS.size():
		if not Light.whole(i):
			continue
		if not Light.whole(g) or hero.world.distance_to(Light.GROUPS[i][0]) < hero.world.distance_to(Light.GROUPS[g][0]):
			g = i
	return g


## (no blow of the hero's, however great, goes past an act of his; what takes him many times over is no blow, but a check's or a key's: then he falls)
func life_floor(m) -> float:
	if m.life < -2.0 * m.max_life:
		return 0.0
	return minf(_life_was, m.max_life * (0.4 if phase == 1 else (0.6 if act != null and int(act["i"]) == I_LIGHT else (0.12 if phase == 2 else 0.0))))


func hurt_k(_m) -> float:
	return DOUBLE if act != null and int(act["i"]) == I_BLIND else 1.0


## (gone, nothing aims at him: touch.gd; what falls where he is finds him: _struck_at)
func reachable(_m) -> bool:
	return not hid


## (struck he is not white all over: only where the blade lands: censor_anew_hall.gd LIT)
func flash_k(_m) -> float:
	return 0.0


func lift(_m) -> float:
	return high


## HE IS SEEN ALL THE WHILE HE FIGHTS (IN THE LIGHT; sight.gd asks): who hides from the Hush behind a bust no longer sees his tile, and he was gone from the picture, his pool and
## the word in his brush alone in the hall. Else as everybody: the tile he stands on in sight, or he dead where the hero has been.
func seen_by(m) -> bool:
	if Anew.IN_LIGHT and (not m.waits or act != null):
		return true
	var S = m.mgr.main.get("sight") if m.mgr.main != null else null
	var i: int = floori(m.world.y) * m.mgr.map.w + floori(m.world.x)
	if S == null or not is_instance_valid(S) or i < 0 or i >= S.visible_now.size():
		return m.seen
	return S.visible_now[i] == 1 or (m.dead and S.explored[i] == 1)


func _open(m, g: int, toward: Vector2) -> void:
	if light.open_at(g) != null or not Light.whole(g):
		return
	light.wake(g, toward)
	say(m, "censor_eyes", 0.55)


## EVERY BLOW OF THE HERO'S, WHEREVER IT FALLS (hero.gd _break_props, bells_at_wall; by censor_anew.gd struck_at): a bust opens its eyes; one who is not
## there is found.
func _struck_at(at: Vector2, rad: float) -> void:
	var m = _me2
	if m == null or not is_instance_valid(m) or m.dead or m.waits:
		return
	if hid:
		# (not in the first moment: he is off at once)
		if int(act["ph"]) == 1 and float(act["s"]) > 0.6 and at.distance_to(m.world) < minf(rad, 0.9) + 0.6:
			_found(m)
		return
	if _blinds():
		var g := Light.near(at, rad)
		if g >= 0:
			_open(m, g, _middle(m))


## Found, or caught in a beam, while he is gone: he is there, and reels.
func _found(m) -> void:
	peril(m, "cens:burst", m.world, {"dur": 0.6})
	say(m, "censor_ink", 0.8)
	var a: Dictionary = acts()[act["i"]] if act != null else {}
	act = null
	m.state = "chase"
	cds[I_OUT] = float(acts()[I_OUT]["cooldown"])
	if not a.is_empty():
		broken(m, a, m.mgr.hero)
	m.struck_t = 0.0
	_to("stand")
	rest = 1.4


## He is there again, whatever it was he did: seen, and on ground he can stand on.
func _there(m) -> void:
	hid = false
	m.unseen = false
	_pace = PACE
	light.shown = 0.0
	var mid := _middle(m)
	for i in 40:
		if m.mgr.clear(m.world.x, m.world.y, 0.42, false):
			break
		m.world += (mid - m.world).normalized() * 0.2


const TONGUES := 13
func _hem(m, dt: float) -> void:
	var up := 0.0
	if act != null and (m._list == "attack" or m._list == "cross" or m._list == "flood"):
		var t: float = m._anim_t
		for blow in ([0.8] if m._list == "attack" else ([0.6, 1.5] if m._list == "cross" else [2.1])):
			up = maxf(up, smoothstep(blow - 0.07, blow + 0.04, t) * (1.0 - smoothstep(blow + 0.1, blow + 0.5, t)))
	flung = up
	for i in TONGUES:
		var f := Vector2.from_angle(TAU * i / TONGUES + 0.3 * sin(clock * 0.7 + i))
		var far := (1.25 + 0.65 * absf(sin(i * 2.4))) * (1.0 + 0.35 * up)
		var want: Vector2 = m.world + f * far
		if hem.size() <= i:
			hem.append(want)
		# (each as slow as it is long; never further behind than two tiles)
		hem[i] = (hem[i] as Vector2).lerp(want, 1.0 - exp(-dt * (2.6 + 1.6 * absf(sin(i * 5.1)) + 7.0 * up)))
		if (hem[i] as Vector2).distance_to(m.world) > 2.5:
			hem[i] = m.world + ((hem[i] as Vector2) - m.world).normalized() * 2.5


var _drips: Array = []
func _lights(m, dt: float, hero) -> void:
	while not _drips.is_empty() and clock >= float(_drips[0][0]):
		m.mgr.sfx.play("censor_drip", _drips.pop_front()[1])
	_hem(m, dt)
	_life_was = m.life
	_blind_cd -= dt
	_paint_cd -= dt
	if act == null or int(act["i"]) != I_LIGHT:
		high = move_toward(high, 0.0, dt * 110.0)
	light.step(dt, m.world, not hid)
	if not m.mgr.perils.list.any(func(p): return p.get("a1") == "cens:hall" and p.get("src") == m):
		peril(m, "cens:hall", m.world, {"dur": 1e18, "done": 1})
	if Anew.IN_LIGHT:
		# (the pool he stands in, a mark of its own, drawn after his strokes: its edge in the light lies on them)
		var all: Array = m.mgr.perils.list
		var i: int = all.find_custom(func(p): return p.get("a1") == "cens:hem" and p.get("src") == m)
		if i < 0:
			peril(m, "cens:hem", m.world, {"dur": 1e18, "done": 1})
		elif i < all.size() - 1 and all.slice(i + 1).any(func(p): return p.get("a1") == "cens:stroke"):
			all.append(all.pop_at(i))
	if not _blinds() or not hero.alive or _blind_cd > 0.0 or (act != null and int(act["i"]) in _through_all()) or not light.lit(m.world):
		return
	# (IT LOOKS AT HIM: whatever he was at is over)
	_blind_cd = BLIND_AGAIN
	if hid:
		_found(m)
	elif act != null:
		var a: Dictionary = acts()[act["i"]]
		act = null
		m.state = "chase"
		broken(m, a, hero)
	start_act(m, acts(), I_BLIND, hero)
	say(m, "censor_blind", 0.7)
	# (thrown back from it: he looks into the light)
	var by: Vector2 = Vector2.ZERO
	for b in light.beams:
		var to: Vector2 = m.world - Light.GROUPS[int(b["g"])][0]
		if absf((b["dir"] as Vector2).angle_to(to)) < 0.3:
			by = -to.normalized()
	if by != Vector2.ZERO:
		m.face = by


## Straight over the floor to `to`, at `fast`, whatever stands there (he goes over it). True once there.
func _dash(m, to: Vector2, fast: float, dt: float) -> bool:
	var d: Vector2 = to - m.world
	var step: float = fast * m.slow() * dt
	if d.length() <= step:
		m.world = to
		return true
	m.world += d.normalized() * step
	var turn := clampf(m.face.angle_to(d), -12.0 * dt, 12.0 * dt)
	m.face = m.face.rotated(turn).normalized()
	return false


func _pic(m, list: String, t: float) -> void:
	m._set_list(list)
	m._anim_t = t


## Where the day is now in his hall (or where it would be).
func sun(m) -> Vector2:
	var P = m.mgr.main.get("prison_anew") if m.mgr.main != null else null
	var at = P.get("_sun_now") if P != null and is_instance_valid(P) else null
	return Vector2(at.x, at.y) if at is Vector4 and at.w > 0.0 else Vector2(11.34, 35.29)


## The stroke that is drawn from the far end home to the wall's foot, through where the hero will be: [from where, along what, how long].
func _homeward(_m, goes: Vector2, wall: Vector2) -> Array:
	var f := (wall - goes).normalized()
	return [goes - f * 1.8, f, minf(16.0, wall.distance_to(goes) + 1.8)]


## How he goes up over the rows (act2/censor_sculptures.gd: quicker).
func _rows() -> Dictionary:
	return ROWS


## THE LIGHT STRUCK OUT: to the foot of the rows, up over the faces, and along them from shaft to shaft; down again.
func _striking_light(m, a: Dictionary, dt: float, hero) -> void:
	act["s"] += dt
	var R := _rows()
	var X: float = R["x"]
	high = float(R["high"]) * smoothstep(float(R["from"]), X, m.world.x)
	var S := sun(m)
	match int(act["ph"]):
		0:
			gt += dt * 1.6
			_pic(m, "walk", gt)
			light.shown = move_toward(light.shown, 1.0, dt / 0.8)
			if not act.has("order"):
				# (from the end that is nearer to him)
				var up: bool = m.world.y > Light.shaft_y(2, X, S)
				act["order"] = ([4, 3, 2, 1, 0] if up else [0, 1, 2, 3, 4]).filter(func(k): return light.shafts[k] > 0.0)
				act["n"] = 0
				# (none of it left)
				if act["order"].is_empty():
					light.night = true
					act["t"] = a["long"]
					return
			if _dash(m, Vector2(X, Light.shaft_y(act["order"][0], X, S)), R["fast"], dt):
				act["ph"] = 1
				act["s"] = 0.0
				act["spared"] = false
		1:
			var i: int = act["order"][act["n"]]
			var s: float = act["s"]
			var was := s - dt
			var at := Vector2(X, Light.shaft_y(i, X, S))
			var go := 0.36
			if s < go:
				gt += dt * 1.4
				_pic(m, "walk", gt)
				_dash(m, at, 6.0, dt)
			else:
				m.face = Light.FALL.normalized()
				if act["spared"] and s < float(R["cut"]):
					_pic(m, "reel", s - go)
				else:
					_pic(m, "attack", 0.8 + s - float(R["cut"]))
			if was < 0.05 and s >= 0.05:
				# (and its strip on the floor with it)
				var f := Light.FALL.normalized()
				var wall := Vector2(20.7, Light.shaft_y(i, 20.7, S))
				var away: float = wall.distance_to(hero.world)
				if Anew.IN_LIGHT and int(act["n"]) % 2 == 1 and hero.alive and away > 2.5:
					# (FROM ALTERNATING ENDS: every second one is drawn from the far end home to the wall's foot, and through where the hero will be: he has to move while he is up there)
					var goes := _ahead(m)
					if goes == Vector2.INF:
						goes = hero.world
					var L := _homeward(m, goes, wall)
					act["bar"] = bar(m, L[0], L[1], L[2], float(R["cut"]) - 0.05, float(a["dmg"]), true)
				else:
					act["bar"] = bar(m, wall, f, 9.0, float(R["cut"]) - 0.05, float(a["dmg"]), true)
					# (as broad as the shaft was)
					act["bar"]["w"] = Light.BROAD / 2.0
			if was < float(R["cut"]) - 0.06 and s >= float(R["cut"]) - 0.06:
				say(m, "censor_brush_up", 0.7, true)
			if was < float(R["cut"]) and s >= float(R["cut"]):
				if act["spared"]:
					act["saved"] = int(act.get("saved", 0)) + 1
					act["bar"]["dur"] = -9.0
					say(m, "word", 0.4)
				else:
					light.shafts[i] = 0.0
					peril(m, "cens:shaft", m.world, {"dur": 1.6, "a": i, "z": high * 2.0, "sx": S.x, "sy": S.y})
					say(m, "censor_dark", 0.9)
					if Anew.IN_LIGHT:
						# (and drops fall off the stroke that stands there)
						_drips.append([clock + 0.56, -5.5])
						_drips.append([clock + 1.16, -9.0])
					hero.kick(2.5)
			if s >= float(R["each"]):
				act["n"] += 1
				act["s"] = 0.0
				act["spared"] = false
				if int(act["n"]) >= act["order"].size():
					act["ph"] = 2
					light.night = true
					say(m, "pitch_pour", 0.7)
		2:
			light.shown = move_toward(light.shown, 0.0, dt / 0.6)
			gt += dt * 1.4
			_pic(m, "walk", gt)
			if not act.has("down"):
				act["down"] = Vector2(26.0, clampf(m.world.y, 26.0, 37.0))
			if _dash(m, act["down"], 5.0, dt):
				act["t"] = a["long"]


## HE STRIKES HIMSELF OUT; goes round the hero unseen; and is there again behind his own stroke.
func _going_out(m, a: Dictionary, dt: float, hero) -> void:
	var was: float = act["s"]
	act["s"] += dt
	var s: float = act["s"]
	match int(act["ph"]):
		0:
			_pic(m, "self", s)
			if was < 0.62 and s >= 0.62:
				say(m, "censor_line_short", 0.7)
				peril(m, "cens:bar", m.world, {"dur": 0.75})
			if s >= float(OUT["gone"]):
				hid = true
				m.unseen = true
				act["ph"] = 1
				act["s"] = 0.0
				act["for"] = randf_range(OUT["for"][0], OUT["for"][1])
				_pace = float(OUT["pace"])
				side = 1.0 if randf() < 0.5 else -1.0
				peril(m, "cens:burst", m.world, {"dur": 0.6})
		1:
			m._bar = 0.0
			_pace = float(OUT["pace"]) * (1.9 if s < 0.45 else 1.0)
			# (AGAINST ONE WHO KEEPS OFF, and that is told when he goes out, he does not come close at all: he goes round him, and strikes from two sides)
			if not act.has("far"):
				act["far"] = Anew.IN_LIGHT and m.world.distance_to(hero.world) >= float(SIDES["keeps"])
			var toward: Vector2 = hero.world - m.world
			if act["far"] and toward.length() < 5.0:
				toward = toward.rotated(1.2 * side)
			_glide(m, dt, toward, m.world.distance_to(hero.world), hero)
			_pic(m, "walk", gt)
			# (WHO KEEPS HIS DISTANCE is reached too: he does not go after him in vain, but strikes from where he is, as far as he is)
			var off: float = m.world.distance_to(hero.world)
			if s >= float(act["for"]) and (off < 4.2 or (Anew.IN_LIGHT and s >= float(act["for"]) + 0.7 and off < 9.0)) and m.sees_hero(hero):
				act["ph"] = 2
				act["s"] = 0.0
				# (no two alike: sometimes hardly time to roll)
				act["warn"] = randf_range(OUT["warn"][0], OUT["warn"][1])
				var at := _ahead(m)
				if at == Vector2.INF or at.distance_to(m.world) <= 0.6:
					at = hero.world
				m.world = _stands(m, at, 0.0 if off >= 4.2 or (act["far"] and off >= 2.4) else deg_to_rad(float(OUT["split"])), true)
				m.face = (at - m.world).normalized()
				# (out of the dark the stroke comes split in two, one to either hand of him: a step to the side is not enough)
				# (against one who keeps off they come from two sides, one after the other: this one, and once it is down, he on the hero's other side, the second)
				if off >= 4.2 or (act["far"] and off >= 2.4):
					act["one"] = bar(m, m.world + m.face * float(STROKE["from"]), m.face, off + 1.2, float(act["warn"]), float(a["dmg"]))
					return
				var two: Array = []
				for turn in [-OUT["split"], OUT["split"]]:
					var f: Vector2 = m.face.rotated(deg_to_rad(float(turn)))
					two.append(bar(m, m.world + f * float(STROKE["from"]), f, float(STROKE["long"]), float(act["warn"]), float(a["dmg"])))
				two[0]["twin"] = two[1]
				two[1]["twin"] = two[0]
			elif s > 5.0:
				act["t"] = a["long"]
		2:
			var blow: float = act["warn"]
			_pic(m, "attack", 0.8 + s - blow)
			if hid and s >= blow - float(OUT["back"]):
				hid = false
				m.unseen = false
				peril(m, "cens:burst", m.world, {"dur": 0.6})
			if was < blow - 0.06 and s >= blow - 0.06:
				say(m, "censor_brush", 0.9, true)
			if was < blow and s >= blow:
				_cut(m, hero, 3.5)
			if act.has("one") and not act.has("two") and s >= blow + float(SIDES["stays"]):
				# (gone again, over the floor unseen, his wet hem alone, to the hero's other side)
				hid = true
				m.unseen = true
				act["ph"] = 3
				act["s"] = 0.0
				act["to"] = _other_side(m, hero)
				peril(m, "cens:burst", m.world, {"dur": 0.6})
				return
			if s >= blow + 0.7:
				act["t"] = a["long"]
		3:
			_pic(m, "walk", gt)
			gt += dt * 2.0
			var there: bool = _dash(m, act["to"], SIDES["fast"], dt)
			# (so fast that he comes among other strokes from one moment to the next)
			_three(m)
			if there or s > 1.0:
				act["ph"] = 2
				act["s"] = 0.0
				act["warn"] = SIDES["warn"]
				# (where he runs to)
				var at := _ahead(m)
				m.face = ((at if at != Vector2.INF and at.distance_to(m.world) > 0.6 else hero.world) - m.world).normalized()
				act["two"] = bar(m, m.world + m.face * float(STROKE["from"]), m.face, m.world.distance_to(hero.world) + 1.6, float(act["warn"]), float(a["dmg"]))
				# (one stroke in two halves strikes once: his harm as it is)
				act["two"]["twin"] = act["one"]
				act["one"]["twin"] = act["two"]


## The place he comes back at: round the hero from where he struck first, a good way off, on open floor and in his sight; rather on the side that he runs to.
const SIDES := {"stays": 0.24, "fast": 17.0, "warn": 0.6, "off": 4.4, "keeps": 4.2}
func _other_side(m, hero) -> Vector2:
	var from: Vector2 = (m.world - hero.world).normalized()
	var v := Vector2(float(a1.get("vx", 0.0)), float(a1.get("vy", 0.0)))
	var best: Vector2 = m.world
	var cost := INF
	for deg in [100.0, -100.0, 130.0, -130.0, 75.0, -75.0, 160.0]:
		for far in [float(SIDES["off"]), 3.4, 5.4]:
			var q: Vector2 = hero.world + from.rotated(deg_to_rad(deg)) * far
			if not on_ground(m, q.x, q.y) or not m.mgr.clear(q.x, q.y, 0.42, false) or not m.sees_hero(hero, q):
				continue
			var c := (0.0 if _fair((hero.world - q).normalized()) else 1.5) + absf(far - float(SIDES["off"])) * 0.4 + absf(absf(deg) - 105.0) / 60.0 - 0.12 * v.dot((q - hero.world).normalized()) + 0.05 * q.distance_to(FLOOD_AT)
			if c < cost:
				cost = c
				best = q
	return best


## HE HURRIES TO PAINT IT SHUT: to the side of the bust, out of its beam, his back to the hero.
func _painting(m, a: Dictionary, dt: float) -> void:
	act["s"] += dt
	if int(act["ph"]) == 0:
		if not act.has("b"):
			var best = null
			for b in light.beams:
				if float(b["shut"]) < 0.0 and (best == null or m.world.distance_to(Light.GROUPS[int(b["g"])][0]) < m.world.distance_to(Light.GROUPS[int(best["g"])][0])):
					best = b
			if best == null:
				act["t"] = a["long"]
				return
			act["b"] = best
			var g: Vector2 = Light.GROUPS[int(best["g"])][0]
			var f: Vector2 = best["dir"]
			var to := g + f * 0.9 + f.orthogonal() * 1.25
			for sd in [1.0, -1.0]:
				var q: Vector2 = g + f * 0.9 + f.orthogonal() * 1.25 * sd
				if m.mgr.clear(q.x, q.y, 0.42, false) and (sd > 0.0 or q.distance_to(m.world) < to.distance_to(m.world) or not m.mgr.clear(to.x, to.y, 0.42, false)):
					to = q
			act["to"] = to
		gt += dt * 1.7
		_pic(m, "walk", gt)
		if _dash(m, act["to"], PAINT["fast"], dt) or float(act["s"]) > 5.0:
			act["ph"] = 1
			act["s"] = 0.0
		return
	var s: float = act["s"]
	var c: Vector2 = Light.GROUPS[int(act["b"]["g"])][0]
	m.face = (c - m.world).normalized()
	_pic(m, "paint", s)
	if s - dt < float(PAINT["shuts"]) and s >= float(PAINT["shuts"]) and float(act["b"]["shut"]) < 0.0:
		act["b"]["shut"] = 0.0
		say(m, "censor2_stamp", 0.6)
	if s >= float(PAINT["long"]):
		act["t"] = a["long"]


## Not to be seen while he is gone, but for his edge where the hero's own light falls on it (censor_anew_hall.gd draws that).
func shown(_m) -> Dictionary:
	return {"hide": true} if hid else {}


## What he may show within a moment (censor_anew.gd hold).
func soon() -> Array:
	var out: Array = ["paint" if next == I_PAINT else str(acts()[next]["clip"])]
	if phase == 3 and light.beams.size() > 0 and _blind_cd < 1.0:
		out.append("cover")
	return out
