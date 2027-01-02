## THE SPELLSLINGER'S LOOK AS HE IS DRAWN NEW (first.gd `on`; with it off heroes/spellslinger_look.gd). With his own bake (six_fx.gd): his shot from the light of the wand that fired, its flash and its smoke, what it does where it
## strikes; the ring of sparks as he is loaded; the whirl's flashes, its lines and what hangs of them;
## and over his head, in the dungeon always, THE CYLINDER of a revolver, a loaded chamber alight for every shot he has left.
## Without it a stand-in: bolts.
extends "res://scripts/heroes/six_look.gd"

const Pieces := preload("res://scripts/heroes/six_fx.gd")
const HIGH := 34.0
var art = null
## what is seen for a moment: {n: name, of: how many pictures, t, fps, o: screen, el, floor}
var brief: Array = []
var _seen := {}
var _hand := 0

# --- the cylinder ---
## (how far it leans back, degrees; how far its chambers lie from its middle: spellslinger_fx.ts CYL)
const LEANS := 12.0
const RING := 8.6
## over his foot, as he stands; and beside him where there is no room over him
const OVER := Vector2(0, -92)
const BESIDE := Vector2(46, -58)
var cyl: Node2D
## the wheel's place (screen pixels of the world), how far it has turned (in chambers), how fast it goes on its own (chambers a second)
var _c_at := Vector2.INF
var _c_turn := 0.0
var _c_want := 0.0
## (where its turn stood as it began to spin)
var _c_from := 0.0
var _c_jolt := 0.0
var _c_side := 0.0
## how many chambers are alight, how many of a Fan's are still to go and when the next does
var lit := 6
var _fan := 0
var _fan_t := 0.0
var _was_loading := false
var _was_whirling := false


var dirt: Node2D


class _Cylinder extends Node2D:
	var look

	func _draw() -> void:
		if is_instance_valid(look) and look.kit != null and is_instance_valid(look.kit.h):
			look.draw_cylinder(self)


## THE DUST HIS BOOTS THROW UP: low curls of the floor's own colour, in the turn off the boot that sweeps, and off both as they slam down. [{at: tiles, way: the way it rolls on the floor, t, k: how big, n}]
var _dusts: Array = []
var _dust_n := 0
const DUST_LIVES := 0.34
## (a tile in his sculptor's lengths; where his boots are as he stops: before him, to his left)
const TILE_LONG := 39.19
const SLAMS := [Vector2(11.0, 10.0), Vector2(-9.0, -14.0)]


class _Dust extends Node2D:
	var look

	func _draw() -> void:
		if is_instance_valid(look):
			look.draw_dust(self)


func _boot(p: Vector2, facing: float) -> Vector2:
	return kit.h.world + (Vector2.from_angle(facing) * p.x + Vector2.from_angle(facing - PI / 2.0) * p.y) / TILE_LONG


func _dust_at(p: Vector2, way: Vector2, k: float, late := 0.0) -> void:
	_dust_n += 1
	_dusts.append({"at": p, "way": way, "t": -late, "k": k, "n": _dust_n})


func _dust_goes(dt: float) -> void:
	for q in _dusts:
		q["t"] = float(q["t"]) + dt
	var had := not _dusts.is_empty()
	_dusts = _dusts.filter(func(q): return float(q["t"]) < DUST_LIVES)
	_dust_of_roll()
	dirt.visible = not _dusts.is_empty()
	if had or dirt.visible:
		dirt.queue_redraw()


## The roll: dust where his shoulder meets the floor, and again where his boots come down (seconds into it; the way it rolls on is his own). One who is gone and there again throws none.
const ROLL_DUST := [0.09, 0.23]
var _rolled := 9.0


func _dust_of_roll() -> void:
	var roll = kit.h.roll
	if roll == null or not roll.active() or str(roll.mv.get("kind", "")) == "rollblink":
		_rolled = 9.0
		return
	var t: float = float(roll.mv["t"]) * 0.3 / maxf(0.01, float(roll.mv.get("dur", 0.3)))
	if t < _rolled:
		_rolled = 0.0
	var way: Vector2 = Vector2(roll.mv.get("dir", Vector2.from_angle(kit.SIDE_WAY[kit.h._side] * TAU / 8.0)))
	for i in 2:
		if _rolled < ROLL_DUST[i] and t >= ROLL_DUST[i]:
			for j in 5:
				# (the shoulder's rolls after him; the boots' goes out to both sides from under them)
				var a := way.angle() + ((j - 2) * 0.62 if i == 0 else (PI * 0.42 + (j / 2) * 0.5) * (1 if j % 2 else -1))
				_dust_at(kit.h.world + Vector2.from_angle(a) * (0.1 if i == 0 else 0.34), Vector2.from_angle(a), 0.8 + 0.35 * fposmod(j * 0.618, 1.0))
	_rolled = t


## One curl of it: three rounds, each smaller than the one before it, rolling the way they were thrown, the first up and over in front; their tops in the light, their feet in shade; they shrink
## away from behind, torn.
func draw_dust(c: CanvasItem) -> void:
	for q in _dusts:
		var u := float(q["t"]) / DUST_LIVES
		if u < 0.0:
			continue
		var way: Vector2 = q["way"]
		var far := 1.0 - (1.0 - u) * (1.0 - u)
		var o := at((q["at"] as Vector2) + way * 0.34 * far)
		var d := scr(way)
		var k := float(q["k"])
		for n: int in [2, 1, 0]:
			var r := (3.6 - 0.9 * n) * k * (0.95 + 0.3 * minf(1.0, u * 4.0)) * (1.0 - maxf(0.0, u - 0.3 + 0.13 * n) * 1.35)
			if r < 0.8:
				continue
			var m := (o - d * n * 3.4 * k * (0.5 + 0.8 * far) - Vector2(0, r * 0.7 + (3.0 - n) * 1.6 * sin(PI * minf(1.0, u * 1.1)))).round()
			for y in range(-ceili(r), ceili(r) + 1):
				if absf(y) > r:
					continue
				var half := roundf(sqrt(r * r - y * y))
				if half < 1.0 or (u > 0.45 and fposmod(y * 0.618 + int(q["n"]) * 0.37 + n * 0.29, 1.0) < (u - 0.45) * 1.3):
					continue
				var tone := 0.95 if y < -r * 0.25 else 0.72 if y < r * 0.45 else 0.2
				c.draw_rect(Rect2(m.x - half, m.y + y, half * 2.0, 1.0), Color(tone, 0, 0, 1))
				if tone == 0.72:
					c.draw_rect(Rect2(m.x + half - 1.0, m.y + y, 1.0, 1.0), Color(0.3, 0, 0, 1))


func _ready() -> void:
	super()
	dirt = _Dust.new()
	dirt.look = self
	dirt.visible = false
	dirt.material = ShaderMaterial.new()
	(dirt.material as ShaderMaterial).shader = preload("res://scripts/heroes/floor_dust.gdshader")
	add_child(dirt)
	art = Pieces.of("spellslinger")
	if art != null:
		art.sheet()
	cyl = _Cylinder.new()
	cyl.look = self
	cyl.z_index = 41
	add_child(cyl)


func mine() -> bool:
	return art != null and kit.own()


func _put(n: String, of_: int, o: Vector2, el := "", fps := 15.0, more := {}) -> void:
	brief.append({"n": n, "of": of_, "t": 0.0, "fps": fps, "o": o, "el": el, "floor": false, "k": 1.0}.merged(more, true))


static func scr(v: Vector2) -> Vector2:
	return (Iso.to_screen(v.x, v.y) - Iso.to_screen(0, 0)).normalized()


func told(e: Dictionary, fx) -> void:
	if own_l != null and own_l.told(e):
		return
	if mine():
		var o := at(Vector2(e.get("x", 0.0), e.get("y", 0.0)))
		match str(e["t"]):
			"ssNova":
				_put("sparks", 9, o, _el(0), 30.0, {"k": 0.5 * float(e["r"]) / 2.5, "floor": true})
			"ssHit":
				_put("strike_%d" % Pieces.angle(scr(Vector2(e["dx"], e["dy"])), 30), 5, o - Vector2(0, HIGH + float(e["pop"]) * 2.0), str(e["el"]), 30.0, {"k": 0.5})
			"ssFan":
				_fan = lit
				_fan_t = 0.0
			"ssAir":
				_air_shot(e)
			"ssBeat":
				# (a step of the dance: a curl from under each boot that comes down, thrown outward)
				var first = kit.h.first
				var feet = first.room("feet") if first != null and first.shows() else null
				if feet != null:
					for q: Vector3 in feet:
						var on: Vector2 = first.on_floor(q, int(first.now["side"]))
						_dust_at(kit.h.world + on, on.normalized() if on.length() > 0.05 else Vector2.RIGHT, 0.85 + 0.35 * fposmod(_dust_n * 0.618, 1.0))
			"ssStop":
				# (both boots slam down apart: out from under each, all round)
				var f: float = kit.SIDE_WAY[kit.h._side] * TAU / 8.0
				for b: Vector2 in SLAMS:
					for i in 7:
						_dust_at(_boot(b, f), Vector2.from_angle(i * TAU / 7.0 + b.x), 0.8 + 0.4 * fposmod(i * 0.618, 1.0), 0.07)
		return
	match str(e["t"]):
		"ssNova":
			burst(fx, e, 14)
		"ssReload", "ssFan":
			fx.spray(e["x"], e["y"], 6, cols(), 1.6, 50.0, 14.0)
		"ssStop":
			fx.ring(e["x"], e["y"], 0.8, 0.3, cols(), false)


## The element his word gives him, as the pieces' colours; "" the friend's cyan.
func _el(i: int) -> String:
	return str(kit.h.loadout.r(i)["element"])


## Where the light of the wand that shoots is now, screen pixels from his foot: each hand in turn where both do.
func _tip() -> Vector2:
	var p: Vector2 = kit.tip()
	if kit.holding():
		_hand = 1 - _hand
		var other: Vector2 = kit.tip2()
		if _hand == 1 and other != Vector2.INF:
			p = other
	return p if p != Vector2.INF else Vector2(0, -HIGH)


## (what of his own uniques is seen: heroes/spellslinger_own_look.gd; null while he has worn none)
var own_l = null


func _process(dt: float) -> void:
	super(dt)
	if kit != null and kit.own_u != null:
		if own_l == null:
			own_l = preload("res://scripts/heroes/spellslinger_own_look.gd").new(self)
		own_l.step(dt)
	for b in brief:
		b["t"] = float(b["t"]) + dt
	brief = brief.filter(func(b): return float(b["t"]) * float(b["fps"]) < int(b["of"]))
	for q in _rays:
		q["t"] = float(q["t"]) + dt
	_rays = _rays.filter(func(q): return float(q["t"]) < RAY)
	_turns(dt)
	cyl.queue_redraw()
	if not mine():
		return
	_dust_goes(dt)
	# (a shot seen for the first time: it leaves the wand's light)
	for p in kit.shots:
		if p.has("seen"):
			continue
		p["seen"] = true
		var o := at(Vector2(p["x"], p["y"]))
		var u := scr(Vector2(p["vx"], p["vy"]))
		var tip := at(kit.h.world) + _tip()
		if float(p["flown"]) > 1.5 or int(p.get("n", 0)) == 1 and int(p["skill"]) == 0 and Vector2(p["x"], p["y"]).distance_to(kit.h.world) > 1.0:
			tip = o - Vector2(0, HIGH)
		p["off"] = tip - o
		if _drawn_new():
			# (THE HEROES FIRST: every flash is painted over him; the sixth leaves both wands)
			p["from"] = tip
			var q: Vector2 = kit.tip2()
			if int(p["skill"]) == 0 and bool(p.get("last", false)) and q != Vector2.INF:
				p["from2"] = at(kit.h.world) + q
			if int(p["skill"]) == 2:
				_whirl_shot(p)
		elif int(p["skill"]) == 2:
			_whirl_shot(p)
		elif int(p["skill"]) != 0:
			# (a tap's own flash and its smoke are painted in his pictures)
			_flash(tip, u, str(p["element"]))


## (first/first.gd) Whether he is shown as he is drawn new.
func _drawn_new() -> bool:
	return kit.h.first != null and kit.h.first.shows()


func _flash(tip: Vector2, u: Vector2, el: String) -> void:
	_turn = 1 - _turn
	_put("flash%d_%d" % [_turn, _fine(u)], 3, tip, el, 24.0, {"k": 0.5})


## Which way `u` goes on the picture, in tenths of a degree, by steps of seven and a half: how the whirl's lines and the flashes are painted.
static func _fine(u: Vector2) -> int:
	return posmod(roundi(rad_to_deg(atan2(-u.y, u.x)) / 7.5), 48) * 75


var _turn := 0
## (from which second of the whirl on its flashes stay hanging where they went off: its third turn)
const HANGS := 0.8


## A SHOT OF THE WHIRL: it goes off at the light of the wand that points there now, a flash and a line as quick as sight to whom it meets; and from the third turn on what is left of the flash
## hangs in the air where it was, breaking up, so that he stands in a wheel of light broken into shots.
func _whirl_shot(p: Dictionary) -> void:
	var foot := foot_now()
	var way := Vector2(p["vx"], p["vy"]).normalized()
	var q: Vector2 = kit.tip2() if int(p.get("arm", 0)) == 1 else kit.tip()
	var tip := foot + (q if q != Vector2.INF else scr(way) * 60.0 - Vector2(0, HIGH))
	var foe = _struck_by(way)
	var to := at(foe.world) - Vector2(0, HIGH) if foe != null else tip + scr(way) * 130.0 + Vector2(0, 11)
	var u := (to - tip).normalized()
	var el := str(p["element"])
	# (the line, and over it the flash, both the one way: they leave the wand as one thing)
	if _drawn_new():
		_rays.append({"a": tip, "b": to, "t": -0.05, "wide": 6.0, "el": el, "far": foe == null})
		return
	_put("dash", 3, tip, el, 24.0, {"far": foe == null, "to": to if to.distance_to(tip) > 12.0 else tip + u * 12.0})
	_flash(tip, u, el)
	if kit.h.big.t - kit._secs("big_in") > HANGS:
		_put("spent_%d" % Pieces.angle(u, 15), 5, tip, el, 13.0, {"k": 0.5, "t": -0.11})


## A wand of the Dance that found nobody: its shot goes off into the air.
func _air_shot(e: Dictionary) -> void:
	var q: Vector2 = kit.tip2() if int(e["arm"]) == 1 else kit.tip()
	if _drawn_new() and q != Vector2.INF:
		var tip := foot_now() + q
		_rays.append({"a": tip, "b": tip + scr(Vector2.from_angle(float(e["a"]))) * 120.0, "t": -0.05, "wide": 4.0, "el": _el(2), "far": true})


## THE WAY OF A SHOT, seen for a blink: a thread of its light, white within. [{a, b, t, wide, el, far: it met nobody}]
var _rays: Array = []
const RAY := 0.13
## (how far ahead of the wand the ring of light reaches, dots: first/gunslinger_flash.ts)
const RING_OUT := 12.0
const Tones := preload("res://scripts/swipe_true.gd")


## A THREAD OF LIGHT from `a` to `b`: thin where it left the wand, as broad as `wide` at its head, a soft wave in it, its light round; `u`: how far gone (it lets go of the wand and thins away from behind).
func _ray(c: CanvasItem, a: Vector2, b: Vector2, wide: float, el: String, u: float, head: bool) -> void:
	var d := b - a
	var long := d.length()
	if long < 3.0:
		return
	var t: Array = Tones.TONES.get(el, Tones.TONES["cyan"])
	var on := d / long
	var s := on.orthogonal()
	# (ahead of the ring of light that opens at the wand, never through it)
	var from := maxf(long * minf(0.9, u * 1.05), minf(long * 0.5, RING_OUT) if u > 0.0 else 0.0)
	for n in 3:
		var x := from
		while x < long:
			var k := (x - from) / long
			var w: float = maxf(1.0 if n == 0 else 0.0, wide * [0.8, 0.5, 0.22][n] * (0.18 + 0.82 * k) * (1.0 - u))
			if w >= 1.0:
				var off := sin(x * 0.085 - u * 5.0 + a.x) * minf(1.0, minf(x, long - x) / 22.0) * (1.6 + 2.2 * u)
				var p := (a + on * x + s * off).round()
				c.draw_rect(Rect2(p.x - floorf(w / 2.0), p.y - floorf(w / 2.0), ceilf(w), ceilf(w)), Color(str(t[[4, 2, 0][n]])))
			x += 1.5
	if head:
		# (its head: a round light, no point)
		for n in 3:
			var r: float = wide * [0.85, 0.6, 0.32][n]
			for y in range(-ceili(r), ceili(r) + 1):
				if absf(y) <= r:
					var half := roundf(sqrt(r * r - y * y))
					c.draw_rect(Rect2(roundf(b.x) - half, roundf(b.y) + y, half * 2.0, 1.0), Color(str(t[[4, 2, 0][n]])))


## Whom a shot of the whirl that goes `way` meets first, or null.
func _struck_by(way: Vector2):
	var best = null
	var bd := INF
	for m in kit.foes():
		var to: Vector2 = m.world - kit.h.world
		var d := to.dot(way)
		if d > 0.0 and d < bd and d < 7.5 and absf(to.cross(way)) < m.r + 0.35:
			bd = d
			best = m
	return best


func floor_things() -> void:
	if not mine():
		return
	if own_l != null:
		own_l.floor_(self)
	for b in brief:
		if b["floor"]:
			_one(self, b)


## (how many dots of the picture a length of his is along the way `u`: the floor is seen half as deep as it is wide)
static func long_of(u: Vector2) -> float:
	return 1.1547 / sqrt(u.x * u.x + 4.0 * u.y * u.y)


func _one(c: CanvasItem, b: Dictionary) -> void:
	var i := int(float(b["t"]) * float(b["fps"]))
	if not b.has("to"):
		art.put(c, "%s_%d" % [b["n"], i], b["o"], b["el"], 1.0, float(b["k"]))
		return
	# (a line of the whirl: piece after piece from the wand to whom it strikes, whole, torn, shreds; what is nearest the wand goes first)
	var a: Vector2 = b["o"]
	var d: Vector2 = (b["to"] as Vector2) - a
	var u := d.normalized()
	var n := "dash_%d_" % _fine(u)
	var step := 11.4 * long_of(u)
	var many := maxi(1, roundi(d.length() / step))
	for k in range(i, many):
		if i > 0 and (k * 7 + int(a.x)) % 4 == 0:
			continue
		if i == 0: # (whole and thick only at its head; torn where it left the wand, and torn again at the end when it met nobody)
			var on := float(k) / many
			var torn: bool = on < 0.4 or (b.get("far", false) and on > 0.75)
			art.put(c, n + ("1" if torn else "0"), a + d * on, b["el"], 1.0, 0.5)
			continue
		art.put(c, n + str(mini(2, i + (1 if i > 0 and k * 2 < many else 0))), a + d * (float(k) / many), b["el"], 1.0, 0.5)


func air_things(c: CanvasItem) -> void:
	if not mine():
		return
	if own_l != null:
		own_l.air_(c)
	for q in _rays:
		_ray(c, q["a"], q["b"], q["wide"], q["el"], maxf(0.0, float(q["t"])) / RAY, not q["far"])
	for b in brief:
		if not b["floor"] and float(b["t"]) >= 0.0:
			_one(c, b)


func shot(c: CanvasItem, p: Dictionary) -> void:
	if not mine():
		super(c, p)
		return
	if int(p["skill"]) == 2 or not p.has("off"):
		return
	var u := scr(Vector2(p["vx"], p["vy"]))
	var o := at(Vector2(p["x"], p["y"])) + (p["off"] as Vector2).lerp(Vector2(0, -50.0 if p.has("from") else -HIGH), clampf(float(p["age"]) / (0.3 if p.has("from") else 0.12), 0.0, 1.0))
	if p.has("from"):
		# (a bolt with a long bright way behind it; the last of the six is two that run into one, as broad again)
		var big := bool(p.get("last", false))
		for key in (["from", "from2"] if p.has("from2") else ["from"]):
			var a: Vector2 = p[key]
			var b := o if key == "from" else o + ((p["from2"] as Vector2) - (p["from"] as Vector2)) * (1.0 - clampf(float(p["age"]) / 0.16, 0.0, 1.0))
			var far := b - a
			var long := 150.0 if big else 84.0
			_ray(c, a if far.length() < long else b - far.normalized() * long, b + far.normalized() * 6.0, 11.0 if big else 6.0 if int(p["skill"]) == 0 else 5.0, str(p["element"]), 0.0, true)
		return
	art.put(c, "shot_%d_%d" % [Pieces.angle(u, 15), int(float(p["age"]) * 30.0) % 3], o, str(p["element"]), 1.0, 0.5)


# --- THE CYLINDER OVER HIS HEAD ---

## Each moment: his light round him; the wheel after him with a little lag; a shot, the chamber at the top goes out and it turns on by one with a jerk; the reload, it spins and
## one chamber after the other is alight again; the whirl, it spins with him.
func _turns(dt: float) -> void:
	if kit == null or not is_instance_valid(kit.h):
		return
	var most: int = kit.most()
	var loading: bool = kit.reload_t > 0.0
	var whirls: bool = kit.holding()
	_c_jolt = maxf(0.0, _c_jolt - dt * 9.0)
	if whirls:
		_fan = 0
		_c_want += dt * 2.5 * most
		_c_turn = _c_want
		lit = most
	elif _fan > 0:
		_fan_t -= dt
		if _fan_t <= 0.0:
			_fan_t += float(kit.N["beat"])
			_fan -= 1
			_out()
	elif loading:
		# (it spins, slower as it fills, and one chamber after the other is alight again)
		if not _was_loading:
			lit = 0
			_c_from = roundf(_c_want)
			_c_turn = _c_from
		var left: float = kit.reload_t
		var whole: float = maxf(0.1, kit.reload_secs())
		_c_turn += dt * most * lerpf(1.6, 3.2, left / whole)
		_c_want = _c_turn
		var n := clampi(ceili((1.0 - left / whole) * (most + 0.6)) - 1, 0, most)
		if n > lit:
			lit = n
			_c_jolt = 0.6
	else:
		if _was_loading or _was_whirling or (kit.loaded >= most and lit < most):
			# (full: on to where a chamber stands at the top, and still, with a jerk)
			lit = most
			_c_jolt = 1.0
			_c_want = ceilf(_c_turn)
		while lit > kit.loaded:
			_out()
		lit = int(kit.loaded)
	_was_loading = loading and _fan == 0 and not whirls
	_was_whirling = whirls
	if not whirls:
		_c_turn = move_toward(_c_turn, _c_want, dt * maxf(14.0, absf(_c_want - _c_turn) * 13.0))
	# (where it hangs)
	var foot := at(kit.h.world, kit.h._lift)
	_c_side = move_toward(_c_side, 1.0 if _no_room(foot) else 0.0, dt * 5.0)
	var over := _over_at().lerp(Vector2(BESIDE.x * _c_hand(foot), BESIDE.y), smoothstep(0.0, 1.0, _c_side))
	var to := foot + over
	_c_at = to if _c_at == Vector2.INF or _c_at.distance_to(to) > 160.0 else _c_at.lerp(to, 1.0 - exp(-dt * (26.0 if _drawn_new() else 16.0)))


func foot_now() -> Vector2:
	return at(kit.h.world, kit.h._lift)


func _out() -> void:
	lit = maxi(0, lit - 1)
	_c_want += 1.0
	_c_jolt = 1.0


## Whether the wheel over him would stand under the screen's upper edge, or under what stands there (a boss's bar, a name).
func _no_room(foot: Vector2) -> bool:
	var y: float = (get_viewport().get_canvas_transform() * (foot + _over_at() - Vector2(0, 24))).y
	return y < get_viewport_rect().size.y * (0.17 if _c_side < 0.5 else 0.2)


## (drawn new he is taller, and so is his cylinder)
func _over_at() -> Vector2:
	return OVER - Vector2(0, 26) if _drawn_new() else OVER


func _c_hand(foot: Vector2) -> float:
	return -1.0 if (get_viewport().get_canvas_transform() * foot).x > get_viewport_rect().size.x * 0.7 else 1.0


func draw_cylinder(c: CanvasItem) -> void:
	if kit.h.first != null and kit.h.first.has_method("drum"):
		kit.h.first.drum(cyl, Vector2.INF, 6, 0, 0.0)
	if not mine() or not kit.h.alive or kit.h.in_town or not kit.h.visible or _c_at == Vector2.INF:
		return
	var most: int = kit.most()
	if own_l != null and own_l.wheel(c, _c_at + Vector2(0, 2.0 * _c_jolt), most, lit):
		return
	if _drawn_new() and kit.h.first.has_method("drum"):
		kit.h.first.drum(cyl, _c_at + Vector2(0, 2.0 * _c_jolt), most, mini(lit, most), _c_turn - (_c_from if _was_loading else ceilf(_c_want)))
		return
	# (ten pictures from one chamber to the next, and the lights go by the same tenths)
	var tenths := roundi(_c_turn * 10.0)
	var o := (_c_at + Vector2(0, 2.0 * _c_jolt)).round()
	art.put(c, "cyl_%d_0_%d" % [most, posmod(tenths, 10)], o, "", 1.0, 0.5)
	# (the chamber at the top is the next to go; the others follow against the clock. As it spins they go round with it from where it began)
	var off := tenths / 10.0 - (_c_from if _was_loading else ceilf(_c_want))
	for i in lit:
		art.put(c, "lit7_0" if most > 6 else "lit_0", o + hole(TAU * (off - i) / most), _el(0), 1.0, 0.5)


static func hole(a: float) -> Vector2:
	return Vector2(roundf(sin(a) * RING), roundf(-cos(a) * RING * cos(deg_to_rad(LEANS))))
