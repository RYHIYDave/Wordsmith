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
	# (NINE SHEATHS: the blades in his cloak, a fan of them behind his shoulders, one more for each)
	var n: int = k.own_u.loaded
	if n > 0 and not h.in_town and h.alive and not (l.large() and h.first.sunk()):
		var o: Vector2 = l.at(h.world, h._lift + 44.0)
		for i in n:
			var a: float = -PI / 2.0 + (i - (n - 1) / 2.0) * 0.27
			var u := Vector2.from_angle(a) * Vector2(1.0, 0.92)
			var new_: float = clampf((l._t - _new_knife) / 0.15, 0.0, 1.0) if i == n - 1 else 1.0
			_blade(l, o + u * lerpf(52.0, 27.0, new_), u, new_ < 1.0)
	if not closing.is_empty():
		_shears_close()


## A dagger standing out of his cloak, its point the way `u`.
func _blade(c: CanvasItem, o: Vector2, u: Vector2, lit: bool) -> void:
	var v := u.orthogonal()
	c.draw_colored_polygon(PackedVector2Array([o - u * 8.0 + v * 4.0, o + u * 9.0 + v * 3.2, o + u * 19.0, o + u * 9.0 - v * 3.2, o - u * 8.0 - v * 4.0]), Color("#0c1a30"))
	c.draw_colored_polygon(PackedVector2Array([o - u * 7.0 + v * 2.4, o + u * 8.0 + v * 2.0, o + u * 16.5, o + u * 8.0 - v * 2.0, o - u * 7.0 - v * 2.4]), Color(CYAN[4] if lit else "#9df6f2"))
	c.draw_colored_polygon(PackedVector2Array([o - u * 7.0, o + u * 16.5, o + u * 8.0 - v * 2.0, o - u * 7.0 - v * 2.4]), Color(CYAN[2] if lit else "#40568c"))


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
