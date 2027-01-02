## WHAT OF THE GLADIATOR'S OWN UNIQUES IS SEEN (heroes/gladiator_own.gd; drawn by first/gladiator_look.gd): the leaves of his wreath go round his feet, under everybody; the spears of the crowd
## stand among them; the rope of his net, the chain and what falls lie over them.
extends RefCounted

const LEAF := [Color("#9df6f2"), Color("#3fd9e8"), Color("#22a4c8")]
const ROPE := [Color("#40202a"), Color("#965a3a"), Color("#e2b276")]
const LINK := [Color("#1a1640"), Color("#5a5896"), Color("#bcc0e2"), Color("#ffffff")]
const SAND := [Color("#f0d9a0"), Color("#d2a862"), Color("#96703e")]
const LEAVES := 9

var l     # first/gladiator_look.gd
var k     # gladiator_kit.gd
var h
var t := 0.0
## how many of the wreath's leaves are on him (they grow again one by one), and those blown off: {at, v, t}
var leaves := 0.0
var blown: Array = []
## {at, t, way}: the sand of a roll
var sand: Array = []
## {at: screen, v, t, a, c}: what broke
var bits: Array = []
var _spears := {}


func _init(look) -> void:
	l = look
	k = look.kit
	h = k.h


func step(dt: float) -> void:
	t += dt
	var on: bool = k.own_u.wears("gllaurel") and h.alive
	var U = k.own_u
	leaves = 0.0 if not on else minf(float(LEAVES), leaves + dt * 20.0) if U.bare_for <= 0.0 else clampf((1.0 - U.bare_for / float(U.N["calm"])) * LEAVES - 1.0, 0.0, LEAVES - 1.0)
	for A in [blown, sand, bits]:
		for q in A:
			q["t"] = float(q["t"]) + dt
	blown = blown.filter(func(q): return float(q["t"]) < 0.6)
	sand = sand.filter(func(q): return float(q["t"]) < 0.45)
	bits = bits.filter(func(q): return float(q["t"]) < 0.55)
	# (what is hauled stirs the dust)
	if not U.haul.is_empty() and U.haul["taut"] and h.fx != null and fposmod(t, 0.1) < dt:
		h.fx.spray(U.haul["at"].x, U.haul["at"].y, 2, PackedColorArray(l.DUST), 1.0, 22.0, 3.0)


func told(e: Dictionary, fx) -> bool:
	var p := Vector2(float(e.get("x", 0.0)), float(e.get("y", 0.0)))
	match str(e["t"]):
		"glLeaves":
			for i in LEAVES:
				var a := _leaf_at(i)
				blown.append({"at": a, "v": (a - l.at(h.world)).normalized() * randf_range(90.0, 150.0) + Vector2(0, -60), "t": 0.0, "i": i})
			return true
		"glFetched":
			fx.spray(p.x, p.y, 8, l.cols(), 1.8, 60.0, 20.0)
			return true
		"glSpear":
			fx.spray(p.x, p.y, 3, PackedColorArray(l.DUST), 1.6, 34.0, 3.0)
			return true
		"glSand":
			sand.append({"at": p, "t": 0.0, "r": float(e["r"])})
			fx.spray(p.x, p.y, 16, PackedColorArray(SAND), 3.4, 46.0, 5.0)
			return true
		"glBroke":
			for i in 18:
				bits.append({"at": l.at(p, 34.0), "v": Vector2.from_angle(i * 0.35 + randf() * 0.3) * randf_range(90.0, 210.0), "t": 0.0, "a": randf() * TAU, "c": (LINK if e["what"] == "chain" else ROPE)[1 + i % 2]})
			fx.spray(p.x, p.y, 12, l.cols(), 2.8, 80.0, 30.0)
			return true
	return false


# --- under everybody ---

func _leaf_at(i: int) -> Vector2:
	return l.at(h.world, h._lift) + Vector2(cos(t * 1.3 + i * TAU / LEAVES) * 34.0, sin(t * 1.3 + i * TAU / LEAVES) * 15.0)


func _leaf(c: CanvasItem, p: Vector2, way: Vector2, a: float) -> void:
	var u := way.normalized() * 7.0
	var n := Vector2(-u.y, u.x) * 0.42
	c.draw_colored_polygon(PackedVector2Array([p - u, p + n, p + u]), Color(LEAF[0], a))
	c.draw_colored_polygon(PackedVector2Array([p - u, p + u, p - n]), Color(LEAF[2], a))


func floor_(c: CanvasItem) -> void:
	for i in int(leaves):
		var a: float = t * 1.3 + i * TAU / LEAVES
		_leaf(c, _leaf_at(i), Vector2(-sin(a) * 34.0, cos(a) * 15.0), 0.9)
	# (sand in their eyes: a little of it runs down on the floor about them)
	for id in k.own_u.sanded:
		var m = k.own_u.sanded[id][0]
		if is_instance_valid(m) and not m.dead:
			for i in 5:
				c.draw_rect(Rect2((l.at(m.world) + Vector2(cos(i * 2.4) * 13.0, sin(i * 2.4) * 6.0)).round(), Vector2(3, 2)), Color(SAND[i % 3], 0.85))


# --- among them: the spears that stand ---

## A spear of the crowd's, leaning to `side`, its point below: its point is where it is set.
func _spear(side: int) -> Dictionary:
	if _spears.has(side):
		return _spears[side]
	var tall := 74
	var wide := 26
	var img := Image.create(wide + 8, tall + 4, false, Image.FORMAT_RGBA8)
	for y in tall:
		var x := 4 + roundi(float(wide) * y / tall)
		if side < 0:
			x = wide + 3 - roundi(float(wide) * y / tall)
		var py := tall - y
		if y < 15:
			# (the head, half of it in whom it struck)
			var w := clampi(roundi(3.2 * (1.0 - absf(y - 6.0) / 9.0)), 0, 3)
			for d in range(-w, w + 1):
				img.set_pixel(x + d, py, Color("#dcd8f8") if d * side > 0 else Color("#7d76c4") if d * side == 0 else Color("#4a4390"))
		elif y < 19:
			for d in range(-2, 3):
				img.set_pixel(x + d, py, Color("#b8222e") if d * side >= 0 else Color("#821830"))
		else:
			for d in range(-1, 2):
				img.set_pixel(x + d, py, Color("#dcac6c") if d * side > 0 else Color("#8f5a34") if d == 0 else Color("#3e2230"))
	_spears[side] = {"tex": ImageTexture.create_from_image(img), "offset": Vector2(-4.0 if side > 0 else -(wide + 3.0), -tall), "scale": 1.0}
	return _spears[side]


func stands(_dt: float) -> void:
	var N: Dictionary = k.own_u.N
	for i in k.own_u.falling.size():
		var q: Dictionary = k.own_u.falling[i]
		if not q["down"]:
			continue
		var on: float = float(q["t"]) - float(N["falls"])
		var m = q["m"]
		var p: Vector2 = m.world if m != null and is_instance_valid(m) and not m.dead else q["at"]
		# (it shivers a moment)
		var g: Dictionary = _spear(int(q["lean"])).duplicate()
		g["offset"] = (g["offset"] as Vector2) + Vector2(roundf(sin(on * 70.0) * 2.0 * maxf(0.0, 1.0 - on * 5.0)), 0.0)
		l.stand("crowd%d" % i, g, p + Vector2(0.05, 0.05), 6.0, Color(1, 1, 1, clampf((float(N["stands"]) - on) * 5.0, 0.0, 1.0)))


# --- over them ---

## From `a` to `b`, hanging by `sag`, `n` points of it.
func _hangs(a: Vector2, b: Vector2, sag: float, n: int) -> PackedVector2Array:
	var out := PackedVector2Array()
	for i in n + 1:
		var u := float(i) / n
		out.append((a.lerp(b, u) + Vector2(0, sag * 4.0 * u * (1.0 - u))).round())
	return out


func _wrist() -> Vector2:
	return l.at(h.world, h._lift + 30.0) + Vector2(-6, 0)


func air(c: CanvasItem) -> void:
	var U = k.own_u
	if not U.haul.is_empty():
		var q: Dictionary = U.haul
		var far: float = (q["at"] as Vector2).distance_to(h.world)
		var P := _hangs(_wrist(), l.at(q["at"], 10.0), 0.0 if q["taut"] else 26.0 * clampf(1.0 - far / 3.0, 0.1, 1.0), 14)
		c.draw_polyline(P, ROPE[0], 5.0)
		c.draw_polyline(P, ROPE[1], 3.0)
		for i in range(0, P.size() - 1):
			c.draw_line(P[i], P[i].lerp(P[i + 1], 0.45), ROPE[2], 2.0)
	if not U.tie.is_empty() and is_instance_valid(U.tie["m"]):
		_chain(c, U.tie)
	for q in U.falling:
		if q["down"]:
			continue
		var u := clampf(float(q["t"]) / float(U.N["falls"]), 0.0, 1.0)
		var side := int(q["lean"])
		var g := _spear(side)
		var along := Vector2(26.0 * side, -74.0) / 74.0
		var p: Vector2 = l.at(q["at"], 6.0) + along * 640.0 * (1.0 - u)
		c.draw_line(p + along * 70.0, p + along * (70.0 + 90.0 * minf(1.0, u * 3.0)), Color(0.85, 0.97, 1.0, 0.35), 2.0)
		l.lay(c, g, p.round())
	for q in sand:
		var u := float(q["t"]) / 0.45
		var o: Vector2 = l.at(q["at"])
		for i in 26:
			var a := i * 2.39996
			var r: float = float(q["r"]) * 42.0 * sqrt((i + 1) / 26.0) * (1.0 - (1.0 - u) * (1.0 - u))
			c.draw_rect(Rect2((o + Vector2(cos(a) * r, sin(a) * r * 0.5 - 30.0 * 4.0 * u * (1.0 - u) * (0.4 + (i % 4) * 0.3))).round(), Vector2(4, 3) if i % 3 == 0 else Vector2(3, 2)), Color(SAND[i % 3], 1.0 - u * u))
	for q in blown:
		var u := float(q["t"]) / 0.6
		_leaf(c, (q["at"] as Vector2) + (q["v"] as Vector2) * u * 0.6 + Vector2(0, 50.0 * u * u), Vector2.from_angle(u * 7.0 + int(q["i"])), 1.0 - u)
	for q in bits:
		var u := float(q["t"])
		var p: Vector2 = (q["at"] as Vector2) + (q["v"] as Vector2) * u + Vector2(0, 260.0 * u * u)
		var d := Vector2.from_angle(float(q["a"]) + u * 12.0) * 6.0
		c.draw_line(p - d, p + d, Color(q["c"], clampf(2.2 - u * 4.0, 0.0, 1.0)), 4.0)


## The chain from his wrist to the one on it: loose it hangs in a bow, taut it is a straight line; broad links and narrow ones by turns.
func _chain(c: CanvasItem, q: Dictionary) -> void:
	var m = q["m"]
	var a := _wrist()
	var b: Vector2 = l.at(m.world, clampf(float(m._head()) * 1.1, 22.0, 70.0))
	var long_: float = float(k.own_u.N["leash"]) * 46.0
	var d := a.distance_to(b)
	var sag: float = 0.0 if q["taut"] else clampf((long_ - d) * 0.32, 4.0, 40.0)
	var n := maxi(3, roundi((d + sag) / 9.0))
	var P := _hangs(a, b, sag, n)
	var fade := clampf(float(q["t"]) * 4.0, 0.0, 1.0)
	for i in n:
		var mid := (P[i] + P[i + 1]) / 2.0
		var u := (P[i + 1] - P[i]).normalized()
		var v := Vector2(-u.y, u.x)
		if i % 2 == 0:
			c.draw_line(mid - u * 7.0, mid + u * 7.0, Color(LINK[0], fade), 9.0)
			c.draw_line(mid - u * 6.0 + v * 2.5, mid + u * 6.0 + v * 2.5, Color(LINK[1], fade), 3.0)
			c.draw_line(mid - u * 6.0 - v * 2.5, mid + u * 6.0 - v * 2.5, Color(LINK[3] if i % 4 == 0 else LINK[2], fade), 3.0)
		else:
			c.draw_line(mid - u * 6.0, mid + u * 6.0, Color(LINK[0], fade), 5.0)
			c.draw_line(mid - u * 5.0, mid + u * 5.0, Color(LINK[2], fade), 3.0)
	# (the collar it ends in)
	c.draw_arc(b, 8.0, 0.0, TAU, 12, Color(LINK[0], fade), 6.0)
	c.draw_arc(b, 8.0, 0.0, TAU, 12, Color(LINK[2], fade), 3.0)
