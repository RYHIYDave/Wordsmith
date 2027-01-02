## WHAT OF THE ASSASSIN'S OWN UNIQUES IS SEEN (heroes/assassin_own.gd; drawn by assassin_look.gd): the strips of shadow on the floor and the blades loaded in
## his cloak lie under everybody, his empty cloak stands among them, the cuts lie over them. All of it in the friend's cyan.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const CYAN := ["#167fb4", "#22b4d6", "#3fd9e8", "#9df6f2", "#ffffff"]
const PX := 32.0 * sqrt(2.0)

var l     # assassin_look.gd
var k     # assassin.gd
var h
## {at: screen, t, way, big}: cuts; {at, t, r}: the two blades closing round him; {m, t}: a knife gone into his cloak
var cuts: Array = []
var closing := {}
var _new_knife := -9.0
var _pools := {}


func _init(look) -> void:
	l = look
	k = look.kit
	h = k.h


func told(e: Dictionary) -> bool:
	match str(e["t"]):
		"asShears":
			cuts.append({"at": Vector2(e["x"], e["y"]), "t": 0.0, "way": Vector2(1.0, -0.42).normalized(), "big": 0.5 + 0.03 * int(e["n"])})
			cuts.append({"at": Vector2(e["x"], e["y"]), "t": 0.0, "way": Vector2(1.0, 0.42).normalized(), "big": 0.5 + 0.03 * int(e["n"])})
			return true
		"asShearsAll":
			closing = {"at": Vector2(e["x"], e["y"]), "t": 0.0, "r": float(e["r"]), "way": h.face}
			return true
		"asFour":
			for i in 4:
				cuts.append({"at": Vector2(e["x"], e["y"]) + Vector2(e["dx"], e["dy"]) * 1.5, "t": -0.02 * i, "way": Vector2.from_angle([-0.5, 0.45, -1.1, 1.0][i]), "big": [0.8, 0.8, 0.95, 1.1][i]})
			return true
		"asFirst":
			cuts.append({"at": Vector2(e["x"], e["y"]), "t": 0.0, "way": Vector2(1.0, -0.5).normalized(), "big": 1.5})
			return true
		"asLoaded":
			_new_knife = l._t
			return true
	return false


func stands(dt: float) -> void:
	for q in cuts:
		q["t"] = float(q["t"]) + dt
	cuts = cuts.filter(func(q): return float(q["t"]) < 0.24)
	if not closing.is_empty():
		closing["t"] = float(closing["t"]) + dt
		if float(closing["t"]) > 0.3:
			closing = {}
	_inks()
	var c: Dictionary = k.own_u.cloak
	if c.is_empty():
		return
	var f := _cloth(c)
	if f.is_empty():
		return
	# (struck, it swings; over, it sinks into the floor)
	var hit: float = k._clock - float(c.get("hit", -9.0))
	var sway := Vector2(sin(hit * 46.0) * 4.0 * maxf(0.0, 1.0 - hit * 5.0), 0.0)
	var g: Dictionary = f["f"].duplicate()
	g["offset"] = (g["offset"] as Vector2) + sway.round()
	l.stand("cloak", g, c["at"], 0.0, Color(1, 1, 1, clampf(float(c["t"]) * 4.0, 0.0, 1.0)))
	if l._stands.has("cloak") and f["paint"] != null:
		l._stands["cloak"].material = f["paint"]


## His cloak shut round nobody: the picture he stands in as he holds his big move.
func _cloth(c: Dictionary) -> Dictionary:
	if l.large():
		var F = h.first
		var L: Dictionary = F.lists["big_1"]
		var side: int = clampi(int(c["side"]), 0, (L["at"] as Array).size() - 1)
		return {"f": F.file.frame(int(L["at"][side][int(k._clock * 12.0) % int(L["n"])])), "paint": l.Ink.over(null, F._list_for("cloak"))}
	return {}


# --- the strips of shadow (INKFOOT): the floor itself, darker, with his thin cyan edge ---

func _inks() -> void:
	var now: Array = k.own_u.strips
	for q in _pools.keys():
		if not now.any(func(s): return is_same(s, _pools[q]["s"])):
			if is_instance_valid(_pools[q]["node"]):
				_pools[q]["node"].queue_free()
			_pools.erase(q)
	if h.fx == null or not l.large():
		return
	for s in now:
		if not s.has("id"):
			s["id"] = randi()
		if not _pools.has(s["id"]) or not is_instance_valid(_pools[s["id"]]["node"]):
			var n := Node2D.new()
			n.name = "AssassinInk"
			var m := ShaderMaterial.new()
			m.shader = preload("res://scripts/first/assassin_shadow.gdshader")
			n.material = m
			h.fx.add_child(n)
			n.draw.connect(_draw_ink.bind(n, s))
			_pools[s["id"]] = {"node": n, "s": s}
		_pools[s["id"]]["node"].queue_redraw()


func _draw_ink(n: Node2D, s: Dictionary) -> void:
	var r: float = float(k.own_u.N["ink_wide"]) / 2.0 * PX * clampf(float(s["t"]) * 3.0, 0.0, 1.0) * clampf(float(s["age"]) * 8.0 + 0.3, 0.0, 1.0)
	if r < 2.0:
		return
	var a: Vector2 = h.first._on(s["a"])
	var b: Vector2 = h.first._on(s["b"])
	var m: ShaderMaterial = n.material
	m.set_shader_parameter(&"head", b)
	m.set_shader_parameter(&"tail", a)
	m.set_shader_parameter(&"r", r)
	m.set_shader_parameter(&"beat", h._clock)
	n.draw_rect(Rect2(b, Vector2.ZERO).expand(a).grow(r + 4.0), Color.WHITE)


# --- under everybody ---

func floor_() -> void:
	if k.wears("assheaths") or k.own_u.loaded > 0:
		_fan()
	if not closing.is_empty():
		_shears_close()


## NINE SHEATHS: nine places for a knife low behind his shoulder blades, spread to both sides like a folded wing, points out and down, never as high as his hood. He stands over their roots. A place
## without a knife is a thin dim sheath; a knife in it catches light. They come after him a little late, as what hangs on a cloak does.
const FAN_UP := 39.0
var _back := Vector2.ZERO
var _lags := Vector2.ZERO
func _fan() -> void:
	if h.in_town or not h.alive or l.large() and h.first.sunk():
		_back = Vector2.ZERO
		return
	var dt: float = clampf(l._t - _fan_t, 0.0, 0.1)
	_fan_t = l._t
	var back: Vector2 = -h.face.normalized()
	if _back == Vector2.ZERO:
		_back = back
		_lags = h.world
	_back = Vector2.from_angle(lerp_angle(_back.angle(), back.angle(), 1.0 - exp(-11.0 * dt)))
	_lags = _lags.lerp(h.world, 1.0 - exp(-16.0 * dt))
	_lags = h.world + (_lags - h.world).limit_length(0.22)
	var o: Vector2 = l.at(_lags + _back * 0.12, h._lift + FAN_UP)
	var side := _back.orthogonal()
	# (the lowest first, each higher one over it)
	for row in [4, 3, 2, 1, 0]:
		for s: float in [-1.0, 1.0]:
			var i: int = row * 2 + (0 if s < 0.0 else 1)
			if i >= int(k.own_u.N["sheaths"]):
				continue
			var down: float = deg_to_rad(16.0 + 15.0 * row)
			var d: Vector2 = (side * s * cos(down) + _back * 0.7) / 1.22
			var u: Vector2 = (Iso.to_screen(d.x, d.y) - Iso.to_screen(0, 0)) / PX + Vector2(0, sin(down) / 1.22)
			# (the far side's too: never upward, toward his hood)
			u.y = maxf(u.y, 0.04 + 0.16 * row)
			var full: bool = i < k.own_u.loaded
			var new_: float = clampf((l._t - _new_knife) / 0.15, 0.0, 1.0) if full and i == k.own_u.loaded - 1 else 1.0
			_blade(l, o + u * lerpf(36.0, 15.0, new_), u, full, new_ < 1.0)
var _fan_t := 0.0


## One place of the fan from its root at `o`, its point the way `u` (shorter where it goes away from us): the sheath, or the knife in it.
func _blade(c: CanvasItem, o: Vector2, u: Vector2, full: bool, lit: bool) -> void:
	var v := u.orthogonal().normalized()
	# (its lit side is the upper one)
	if v.y > 0.0:
		v = -v
	if not full:
		l.piece(c, o, [v * 1.9, u * 23.0 + v * 1.6, u * 27.0, u * 23.0 - v * 1.6, -v * 1.9], Color("#3a3f66"))
		return
	l.piece(c, o, [v * 2.8, u * 25.0 + v * 3.0, u * 38.0, u * 25.0 - v * 3.0, -v * 2.8], Color("#5a5f92"))
	l.piece(c, o, [v * 2.8, u * 25.0 + v * 3.0, u * 38.0, u * 25.0, Vector2.ZERO], Color("#dfe6fa"))
	l.piece(c, o, [v * 2.8, u * 25.0 + v * 3.0, u * 38.0, u * 25.0 + v * 1.9, v * 1.7], Color(CYAN[4] if lit else CYAN[2]))


## Both his blades close from behind him to before him along the circle they reach, and meet.
func _shears_close() -> void:
	var t: float = float(closing["t"]) / 0.3
	var o: Vector2 = l.at(closing["at"])
	var go := 1.0 - pow(1.0 - clampf(t * 1.8, 0.0, 1.0), 3.0)
	var gone := clampf((t - 0.45) / 0.55, 0.0, 1.0)
	var a0: float = (closing["way"] as Vector2).angle() + PI
	var r: float = float(closing["r"])
	for side: float in [1.0, -1.0]:
		var outer := PackedVector2Array()
		var inner := PackedVector2Array()
		for i in 15:
			var u := i / 14.0
			var at_: float = lerpf(go * 0.9 * gone, go, u)
			var w: float = 0.85 * sin(PI * pow(u, 1.7)) * (1.0 - gone)
			var d := Vector2.from_angle(a0 + side * PI * at_)
			outer.append(_on_floor(o, d * r))
			inner.append(_on_floor(o, d * (r - w)))
		for i in 14:
			_quad(outer[i], outer[i + 1], inner[i + 1], inner[i], Color(CYAN[2]))
			_quad(outer[i], outer[i + 1], inner[i + 1].lerp(outer[i + 1], 0.55), inner[i].lerp(outer[i], 0.55), Color(CYAN[4]))


func _on_floor(o: Vector2, d: Vector2) -> Vector2:
	return (o + Iso.to_screen(d.x, d.y) - Iso.to_screen(0, 0)).round()


func _quad(a: Vector2, b: Vector2, c: Vector2, d: Vector2, col: Color) -> void:
	if absf((b - a).cross(d - a)) + absf((c - b).cross(d - b)) > 2.0:
		l.draw_primitive(PackedVector2Array([a, b, c]), PackedColorArray([col, col, col]), PackedVector2Array())
		l.draw_primitive(PackedVector2Array([a, c, d]), PackedColorArray([col, col, col]), PackedVector2Array())


# --- over everybody ---

func air_(c: CanvasItem) -> void:
	# (SLOW KNIFE: the marks drip: three drops under each who has some, falling one after another)
	if k.wears("asslow"):
		for id in k.marks:
			var e: Dictionary = k.marks[id]
			if not is_instance_valid(e["m"]) or e["m"].dead:
				continue
			var n: int = mini(3, ceili(int(e["n"]) / 3.0))
			for i in n:
				var t: float = fposmod(l._t * 1.4 + i * 0.37 + float(int(id) % 7) * 0.13, 1.0)
				var o: Vector2 = l.at(e["m"].world, lerpf(30.0, 2.0, t * t)) + Vector2((i - (n - 1) / 2.0) * 9.0, 0)
				l.piece(c, o, [[0, -7], [3, 0], [2, 3], [-2, 3], [-3, 0]], Color(CYAN[1]))
				l.piece(c, o, [[0, -3], [1, 1], [-1, 1]], Color(CYAN[3]))
	for q in cuts:
		if float(q["t"]) >= 0.0:
			l._cut_on(c, l.at(q["at"], 34.0), float(q["t"]) / 0.24, q["way"], float(q["big"]))
