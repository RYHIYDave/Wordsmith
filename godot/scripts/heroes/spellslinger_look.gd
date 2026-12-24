## THE GUNSLINGER'S LOOK. With his own bake (six_fx.gd): his shot from the light of the wand that fired, its flash and its smoke, what it does where it
## strikes, a shred of light on the floor under it; the ring of sparks as he is loaded; the Dance's long streaks and the light turning round him on the floor.
## Without it a stand-in: bolts, and six small lights in the band of his hat.
extends "res://scripts/heroes/six_look.gd"

const Pieces := preload("res://scripts/heroes/six_fx.gd")
const HIGH := 34.0
var art = null
## what is seen for a moment: {n: name, of: how many pictures, t, fps, o: screen, el, floor}
var brief: Array = []
var _seen := {}
var _dance := 0.0
var _hand := 0
## (THE DANCE'S STAR, as his page shows it: the shots of one beat of four are seen to leave together, at those whom the rule takes next; how many of them are drawn already, and at whom)
var _star: Array = []


func _ready() -> void:
	super()
	art = Pieces.of("spellslinger")
	if art != null:
		art.sheet()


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
				_put("sparks", 9, o, _el(0), 24.0, {"k": float(e["r"]) / 2.2, "floor": true})
			"ssHit":
				_put("strike_%d" % Pieces.angle(scr(Vector2(e["dx"], e["dy"])), 30), 5, o - Vector2(0, HIGH + float(e["pop"]) * 2.0), str(e["el"]), 24.0)
			"ssDown":
				fx.spray(e["x"], e["y"], 5, PackedColorArray([IRON[2], IRON[1], CYAN[2]]), 1.6, 30.0, 4.0)
			"ssReload":
				_put("smoke_0", 8, o + _tip(), "", 14.0)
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
	_dance = minf(1.0, _dance + dt * 4.0) if kit != null and kit.holding() else maxf(0.0, _dance - dt * 6.0)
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
			# (the streak's own painting holds the wand's light, the whole line and what is left of it)
			var u2 := u
			var cut := Rect2()
			var foe = kit.near_to(kit.h.world + Vector2(p["vx"], p["vy"]).normalized() * 2.5, 4.0, [], false)
			if foe != null:
				u2 = (at(foe.world, HIGH + foe.pop * 2.0) - tip).normalized()
				cut = Rect2(Vector2.ZERO, Vector2.ZERO).expand(at(foe.world, HIGH + foe.pop * 2.0) - tip).grow(12.0)
			var paged: bool = kit.h.fx != null and is_instance_valid(kit.h.fx) and kit.h.fx.kit.clean()
			if paged and foe != null and _star.has(foe.get_instance_id()):
				_star.erase(foe.get_instance_id())
				continue
			_put("streak_%d" % Pieces.angle(u2, 15), 3, tip, str(p["element"]), 11.0 if paged else 15.0, {"cut": cut})
			_star = []
			if paged and kit.holding() and not kit.h.has("ssring"):
				_beat(tip, str(p["element"]), foe)
		else:
			_put("flash_%d" % Pieces.angle(u, 15), 3, tip, str(p["element"]), 20.0)
			if int(p["skill"]) == 0:
				_put("smoke_1", 8, tip, "", 16.0)


func _beat(tip: Vector2, el: String, first) -> void:
	var had: Array = kit._aimed.duplicate()
	if first != null and not had.has(first):
		had.append(first)
	for i in 3:
		var m = kit.near_to(kit.h.world, float(kit.N["reach"]), had)
		if m == null:
			return
		had.append(m)
		_star.append(m.get_instance_id())
		var to: Vector2 = at(m.world, HIGH + m.pop * 2.0) - tip
		_put("streak_%d" % Pieces.angle(to.normalized(), 15), 3, tip, el, 11.0, {"cut": Rect2(Vector2.ZERO, Vector2.ZERO).expand(to).grow(12.0)})


func floor_things() -> void:
	if not mine():
		return
	for b in brief:
		if b["floor"]:
			_one(self, b)
	for p in kit.shots:
		if int(p["skill"]) == 2 or not p.has("off"):
			continue
		# (its shred of light on the floor, going out behind it)
		var u := Vector2(p["vx"], p["vy"]).normalized()
		var n := "path_%d_" % Pieces.angle(scr(u), 30)
		for i in 5:
			var back := (i + 0.4) * 0.55
			if back < float(p["flown"]):
				art.put(self, n + str(i), at(Vector2(p["x"], p["y"]) - u * back), str(p["element"]), 0.9)
	# (the Dance: the light goes round him on the floor with him, faster than he)
	if _dance > 0.0:
		var here: Vector2 = kit.h.world
		for arm in 2:
			for i in 9:
				var a: float = -_t * TAU * 1.0 + arm * PI + i * 0.23
				var r: float = lerpf(0.9, 1.95, i / 8.0) * _dance
				var way := Vector2(sin(a), -cos(a))
				art.put(self, "path_%d_%d" % [Pieces.angle(scr(way), 30), mini(5, i / 2)], at(here + Vector2(cos(a), sin(a)) * r), _el(2), _dance)


func _one(c: CanvasItem, b: Dictionary) -> void:
	art.put(c, "%s_%d" % [b["n"], int(float(b["t"]) * float(b["fps"]))], b["o"], b["el"], 1.0, float(b["k"]), b.get("cut", Rect2()))


func air_things(c: CanvasItem) -> void:
	if not mine():
		return
	for b in brief:
		if not b["floor"]:
			_one(c, b)


func shot(c: CanvasItem, p: Dictionary) -> void:
	if not mine():
		super(c, p)
		return
	if int(p["skill"]) == 2 or not p.has("off"):
		return
	var u := scr(Vector2(p["vx"], p["vy"]))
	var o := at(Vector2(p["x"], p["y"])) + (p["off"] as Vector2).lerp(Vector2(0, -HIGH), clampf(float(p["age"]) / 0.12, 0.0, 1.0))
	art.put(c, "shot_%d_%d" % [Pieces.angle(u, 15), int(float(p["age"]) * 20.0) % 3], o, str(p["element"]))


func worn_on(c: CanvasItem, f: Vector2) -> void:
	for i in of:
		var a := lerpf(PI * 0.94, PI * 0.06, i / float(maxi(1, of - 1)))
		piece(c, f + Vector2(cos(a) * 19.0, -70.0 + sin(a) * 6.0), [[-3, 0], [0, -4], [3, 0], [0, 4]], CYAN[0] if i < n else Color(IRON[1], 0.9))
