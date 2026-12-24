## THE GUNSLINGER'S LOOK. With his own bake (six_fx.gd): his shot from the light of the wand that fired, its flash and its smoke, what it does where it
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


class _Cylinder extends Node2D:
	var look

	func _draw() -> void:
		if is_instance_valid(look) and look.kit != null and is_instance_valid(look.kit.h):
			look.draw_cylinder(self)


func _ready() -> void:
	super()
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


func _process(dt: float) -> void:
	super(dt)
	for b in brief:
		b["t"] = float(b["t"]) + dt
	brief = brief.filter(func(b): return float(b["t"]) * float(b["fps"]) < int(b["of"]))
	_turns(dt)
	cyl.queue_redraw()
	if not mine():
		return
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
		if int(p["skill"]) == 2:
			_whirl_shot(p)
		elif int(p["skill"]) != 0:
			# (a tap's own flash and its smoke are painted in his pictures)
			_flash(tip, u, str(p["element"]))


func _flash(tip: Vector2, u: Vector2, el: String) -> void:
	_turn = 1 - _turn
	_put("flash%d_%d" % [_turn, Pieces.angle(u, 15)], 3, tip, el, 24.0, {"k": 0.5})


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
	_flash(tip, scr(way), el)
	_put("dash", 3, tip, el, 24.0, {"far": foe == null, "to": to if to.distance_to(tip) > 12.0 else tip + u * 12.0})
	if kit.h.big.t - kit._secs("big_in") > HANGS:
		_put("spent_%d" % Pieces.angle(scr(way), 15), 5, tip, el, 13.0, {"k": 0.5, "t": -0.11})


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
	var n := "dash_%d_" % (posmod(roundi(rad_to_deg(atan2(-u.y, u.x)) / 7.5), 48) * 75)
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
	var o := at(Vector2(p["x"], p["y"])) + (p["off"] as Vector2).lerp(Vector2(0, -HIGH), clampf(float(p["age"]) / 0.12, 0.0, 1.0))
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
	var over := OVER.lerp(Vector2(BESIDE.x * _c_hand(foot), BESIDE.y), smoothstep(0.0, 1.0, _c_side))
	var to := foot + over
	_c_at = to if _c_at == Vector2.INF or _c_at.distance_to(to) > 160.0 else _c_at.lerp(to, 1.0 - exp(-dt * 16.0))


func foot_now() -> Vector2:
	return at(kit.h.world, kit.h._lift)


func _out() -> void:
	lit = maxi(0, lit - 1)
	_c_want += 1.0
	_c_jolt = 1.0


## Whether the wheel over him would stand under the screen's upper edge, or under what stands there (a boss's bar, a name).
func _no_room(foot: Vector2) -> bool:
	var y: float = (get_viewport().get_canvas_transform() * (foot + OVER - Vector2(0, 20))).y
	return y < get_viewport_rect().size.y * (0.17 if _c_side < 0.5 else 0.2)


func _c_hand(foot: Vector2) -> float:
	return -1.0 if (get_viewport().get_canvas_transform() * foot).x > get_viewport_rect().size.x * 0.7 else 1.0


func draw_cylinder(c: CanvasItem) -> void:
	if not mine() or not kit.h.alive or kit.h.in_town or not kit.h.visible or _c_at == Vector2.INF:
		return
	var most: int = kit.most()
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
