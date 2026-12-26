extends RefCounted
## WHAT THE CHIEFTAIN DOES TO THE GROUND OF THE TROLLS' CITY, laid down from its painted pieces (assets/trollcity/scars.png, .json: src/art/troll_city_scars.ts): the lane his rolling
## tears, the pit a tree leaves, what is left of a tree that broke. `lay` paints all of it at once: first every lane's bed, then every lane's earth, that no piece shows its end on the
## one before it, then what lies on top.

const Iso := preload("res://scripts/iso.gd")
const Marks := preload("res://scripts/act1/chief_anew_marks.gd")
const HERE := "res://assets/trollcity/"
static var _at := {}
static var _sheet: Texture2D = null


static func _ready_() -> void:
	if _at.is_empty():
		_at = JSON.parse_string(preload("res://scripts/ink.gd").words(HERE + "scars.json"))
		_sheet = load(HERE + "scars.png")


static func put(c: CanvasItem, name: String, at: Vector2) -> void:
	_ready_()
	var q: Array = _at[name]
	c.draw_texture_rect_region(_sheet, Rect2(at - Vector2(q[4], q[5]), Vector2(q[2], q[3])), Rect2(q[0], q[1], q[2], q[3]))


static func _p(w: Vector2) -> Vector2:
	return Iso.to_screen(w.x, w.y).round()


## Each thing of the ground looks the same as long as it lies there: its own number.
static var _n := 0
static func _id(q: Dictionary) -> int:
	if not q.has("id"):
		_n += 1
		q["id"] = _n
	return q["id"]


## `leaf`: how the fight draws one of his leaves, lying. (The lanes he tears are nodes of their own, under this: Torn.)
static func lay(c: CanvasItem, scars: Array, leaf: Callable) -> void:
	for q: Dictionary in scars:
		var i := _id(q)
		match q["kind"]:
			"fell":
				for k in 22:
					var a := TAU * Marks.h(k, i, 92.0)
					leaf.call(q["a"] + Vector2(cos(a), sin(a)) * (0.5 + 2.1 * sqrt(Marks.h(k, i, 93.0))), k + i * 5.0)
			"hole":
				put(c, "pit%d" % (i % 3), _p(q["a"]))
			"planks", "sticks":
				put(c, "wreck%d" % (i % 3), _p(q["a"]))
			"bone":
				# (what he gnawed, where it came to lie: its shade to the right, on the grass it has pressed down)
				var at := _p(q["a"])
				var v := PackedVector2Array()
				for k in 12:
					v.append(at + Vector2(9, 3) + Vector2(cos(k * TAU / 12.0) * 50.0, sin(k * TAU / 12.0) * 9.0 - cos(k * TAU / 12.0) * 6.0).round())
				c.draw_colored_polygon(v, Color(0.09, 0.16, 0.12, 0.5))
				put(c, "gnawn", at)


## GROUND TORN OPEN that closes again: a lane of his (`pieces`: its scars), or a nick of the hero's blade (`at`, `nick`). `shut` 0 to 1: the earth goes under in crumbs, the grass gets up out of it.
class Torn extends Node2D:
	const G := preload("res://scripts/act1/chief_jungle_ground.gd")
	const CLOSES := """
shader_type canvas_item;
uniform float shut = 0.0;
varying vec2 at;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void vertex() { at = VERTEX; }
void fragment() {
	vec2 q = floor(at);
	float k = 0.30 * h(floor(q / 2.0)) + 0.34 * h(floor(q / vec2(9.0, 6.0))) + 0.36 * h(floor(q / vec2(23.0, 13.0)) + 7.0);
	if (k < shut * 1.02) { discard; }
}
"""
	static var _code: Shader = null
	var pieces: Array = []
	var nick := -1
	var leaf := Callable()
	var shut := 0.0
	var age := 0.0
	var blades: Node2D

	func _init() -> void:
		if _code == null:
			_code = Shader.new()
			_code.code = CLOSES
		var m := ShaderMaterial.new()
		m.shader = _code
		material = m
		show_behind_parent = true
		blades = Node2D.new()
		add_child(blades)
		blades.draw.connect(_blades)

	func closes(k: float) -> void:
		shut = k
		material.set_shader_parameter("shut", k)
		blades.queue_redraw()

	func _draw() -> void:
		if nick >= 0:
			G.put(self, "nick%d" % nick, Vector2.ZERO)
			return
		for layer in ["rim", "earth"]:
			for q: Dictionary in pieces:
				var d: Vector2 = q["b"] - q["a"]
				if d.length() < 0.05:
					continue
				var i := G._id(q)
				var way := posmod(roundi(d.angle() / (PI / 8.0)), 8)
				G.put(self, "%s%d_%d" % [layer, way, int(Marks.h(i, 3.0) * 2.99)], G._p((q["a"] + q["b"]) * 0.5 + d.normalized().orthogonal() * (Marks.h(i, 5.0) - 0.5) * 0.36))
		for q: Dictionary in pieces:
			var d: Vector2 = q["b"] - q["a"]
			if d.length() < 0.05:
				continue
			var i := G._id(q)
			var o := d.normalized().orthogonal()
			# (turf rolled up along it, more here and none there; clods thrown aside)
			for s in [1.0, -1.0]:
				if Marks.h(i, 10.0 + s) > 0.42:
					G.put(self, "sod%d" % int(Marks.h(i, 11.0 + s) * 7.99), G._p(q["a"].lerp(q["b"], Marks.h(i, 12.0 + s)) + o * s * (0.72 + 0.16 * Marks.h(i, 13.0 + s))))
				if Marks.h(i, 14.0 + s) > 0.35:
					G.put(self, "clod%d" % int(Marks.h(i, 15.0 + s) ** 2.0 * 5.99), G._p(q["a"].lerp(q["b"], Marks.h(i, 16.0 + s)) + o * s * (0.9 + 0.7 * Marks.h(i, 17.0 + s) ** 2.0)))
			for k in 3:
				leaf.call(self, q["a"] + d * Marks.h(k, i, 90.0) + o * (Marks.h(k, i, 91.0) - 0.5) * 2.6, k + i * 3.0)

	## The grass that gets up out of it, a tuft here, a tuft there, a little too high at first.
	func _blades() -> void:
		if shut <= 0.0 or shut >= 1.0:
			return
		var tufts: Array = []
		if nick >= 0:
			for k in 7:
				tufts.append([Vector2((Marks.h(k, nick, 40.0) - 0.5) * 34.0, (Marks.h(k, nick, 41.0) - 0.5) * 14.0), k + nick * 9.0])
		for q: Dictionary in pieces:
			var d: Vector2 = q["b"] - q["a"]
			var i := G._id(q)
			for k in 9:
				tufts.append([G._p(q["a"] + d * Marks.h(k, i, 42.0) + d.normalized().orthogonal() * (Marks.h(k, i, 43.0) - 0.5) * 1.3), k * 3.7 + i])
		for q in tufts:
			var n: float = q[1]
			var up := clampf((shut - 0.75 * Marks.h(n, 44.0)) / 0.2, 0.0, 1.0)
			if up <= 0.0:
				continue
			up *= (1.0 + 0.5 * sin(minf(1.0, up) * PI)) * (1.0 - 0.75 * clampf((shut - 0.86) / 0.14, 0.0, 1.0))
			for b in 5:
				var tall := roundf((5.0 + 5.0 * Marks.h(n, b, 45.0)) * up)
				var foot: Vector2 = (q[0] + Vector2(b * 2.0 - 4.0, Marks.h(b, n, 46.0) * 2.0)).round()
				blades.draw_line(foot, foot + Vector2(roundf((b - 1.6) * 1.1 * up), -tall), [Color("#6e843e"), Color("#9cac54"), Color("#869848")][b % 3], 1.0)
