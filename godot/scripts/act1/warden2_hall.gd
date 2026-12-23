## THE WARDEN'S HALL LOCKED (his entrance: act1/warden2.gd; the stills: check_warden2_poses.gd): what of the hall itself plays in it. Its cell
## doors (assets/monsters/warden_cells.json "hall": where each stands in the hall's two far walls, in every laying of the floor), each a
## barred leaf hung on the side of its arch away from the hero, that stands OPEN into the hall and slams (`Door`); the light that runs from
## the lock through the joints of the floor to every one of them (`Joints`); the lock in the floor (`Lock`). Pictures only.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Glow := preload("res://scripts/figure_glow.gd")

const WHITE := Color("#fff4c0")
const GOLD := Color("#ffc040")
const AMBER := Color("#e07818")


## WHAT STANDS BEFORE A LIGHT HIDES IT: a light laid over the dark is laid over everyone; with this on it, it is left out where `who`'s own
## picture is (its top corner and its picture's whole size, in the hall's measure). `wash` the other way about: only on him, his own colours lit.
const BEHIND := """shader_type canvas_item;
render_mode blend_add, unshaded;
uniform sampler2D body : filter_nearest;
uniform vec2 at = vec2(0.0);
uniform vec2 size = vec2(1.0);
varying vec2 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 u = (w - at) / size;
	if (u.x > 0.0 && u.y > 0.0 && u.x < 1.0 && u.y < 1.0) { COLOR.a *= 1.0 - step(0.5, texture(body, u).a); }
}"""
const WASH := """shader_type canvas_item;
render_mode blend_add, unshaded;
uniform vec2 lamp = vec2(0.0);
uniform float reach = 100.0;
uniform vec4 light : source_color = vec4(1.0);
varying vec2 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	vec2 d = floor((w - lamp) / 2.0) * 2.0;
	float k = clamp(1.0 - length(d * vec2(0.8, 1.0)) / reach, 0.0, 1.0);
	float g = dot(c.rgb, vec3(0.4, 0.45, 0.15));
	COLOR = vec4(light.rgb * (0.25 + 1.5 * g) * g * 1.6, c.a * light.a * floor(k * 6.0 + 0.5) / 6.0);
}"""


static func behind(who: Sprite2D) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = BEHIND
	if who != null:
		m.set_shader_parameter("body", who.texture)
		m.set_shader_parameter("at", who.global_position + who.offset)
		m.set_shader_parameter("size", who.texture.get_size())
	return m


## He is lit by what burns at `lamp`: laid over him and the dark, `strong`.
static func wash(who: Sprite2D, lamp: Vector2, reach: float, c: Color, strong: float) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = who.texture
	s.centered = false
	s.offset = who.offset
	s.z_index = 51
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = WASH
	m.set_shader_parameter("lamp", lamp)
	m.set_shader_parameter("reach", reach)
	m.set_shader_parameter("light", Color(c, strong))
	s.material = m
	who.add_child(s)
	return s


## His eyes, over whatever light is on him.
static func eyes(who: Sprite2D, at: Array) -> void:
	var n := Node2D.new()
	n.z_index = 52
	n.draw.connect(func() -> void:
		for e: Vector2 in at:
			n.draw_texture_rect(Glow.tex(), Rect2(e - Vector2(9, 9), Vector2(18, 18)), false, Color(1.0, 0.1, 0.35, 0.75))
			n.draw_rect(Rect2((e - Vector2(1, 1)).floor(), Vector2(3, 2)), Color("#ff2f70"))
			n.draw_rect(Rect2(e.floor(), Vector2(1, 1)), Color("#ffe0e8")))
	who.add_child(n)


static func plan() -> Dictionary:
	var all: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/monsters/warden_cells.json"))
	return all["hall"].get(str(preload("res://scripts/new_floor.gd").pick.get("floor1", "floor1v4")), {})


static func _h(a: float, b: float) -> float:
	var v := sin(a * 12.9898 + b * 78.233) * 43758.5453
	return v - floorf(v)


## One cell door. `open` 1 wide open, 0 shut; `slam` seconds since it struck home (below 0: not yet); `eyes` how far the eyes behind it are open;
## `gold` how much of the lock's light stands at its foot. The wall's own arch is behind it (picture pixels: 32 to a tile along the wall).
class Door extends Node2D:
	const HALF := 16
	const FOOT := 12
	const SPRING := 42.0
	const ARCH := 14.0
	const LIT := Color("#a8a6c4")
	const MID := Color("#5c5a78")
	const DARK := Color("#26243a")
	var way := 1
	var open := 1.0
	var slam := -1.0
	var eyes := 0.0
	var gold := 0.0
	var _hot: Node2D

	## A cell where the wall had none: its arch laid on it, the wall's own pictures of one (`pics`: warden_cells.json).
	func arch(look, pics: Dictionary) -> void:
		for half in [0, 1]:
			var s := Sprite2D.new()
			s.centered = false
			s.region_enabled = true
			s.texture = look._sheet
			look._pic_on(s, pics["%d:%d" % [way, half]])
			var edge := 0.0
			if way == 1 and half == 1:
				edge = -32.0
			elif way == -1 and half == 0:
				edge = 32.0
			s.position = Vector2(-edge, -32.0 + absf(edge) / 2.0)
			s.show_behind_parent = true
			add_child(s)

	func _ready() -> void:
		_hot = Node2D.new()
		_hot.z_index = 51
		_hot.material = Glow.added()
		_hot.draw.connect(_draw_hot)
		add_child(_hot)

	func again() -> void:
		queue_redraw()
		_hot.queue_redraw()

	func _top(m: float) -> float:
		return SPRING + ARCH * sqrt(maxf(0.0, 1.0 - pow(m / float(HALF), 2.0)))

	func _wall(m: float, h: float) -> Vector2:
		return Vector2(m, float(way) * m / 2.0 - h).round()

	## (the leaf's own point, `u` out from its hinge, 0 to 30, `h` up: along the wall when shut, out into the hall when open)
	func _leaf(u: float, h: float) -> Vector2:
		var a := open * 1.78
		var s := float(way)
		var hinge := Vector2(-15.0 * s, -7.5)
		var along := Vector2(s, 0.5)
		var out := Vector2(-s, 0.5)
		return (hinge + (along * cos(a) + out * sin(a)) * u + Vector2(0, -h)).round()

	func _draw() -> void:
		# (the cell: black, deeper toward its back; a stone sill)
		for m in range(-HALF + 1, HALF):
			var t := _top(m)
			draw_rect(Rect2(_wall(m, t), Vector2(1, t - FOOT)), Color("#07050c"))
			if absi(m) > HALF - 4:
				draw_rect(Rect2(_wall(m, t), Vector2(1, t - FOOT)), Color("#15121f"))
			draw_rect(Rect2(_wall(m, FOOT + 2.0), Vector2(1, 2)), Color("#2c2a3a").lerp(GOLD, 0.6 * gold))
		# (eyes, in the dark behind the bars: before the leaf is drawn)
		# THE LEAF: a frame of flat iron, bars, two rails, the lock's box at its free edge
		var warm := func(c: Color, h: float) -> Color:
			return c.lerp(AMBER.lerp(GOLD, 0.5), clampf(gold * (1.0 - h / 70.0) * 0.8, 0.0, 0.8))
		for h0 in [FOOT + 1, 27, 40]:
			for u in range(0, 31):
				var p := _leaf(u, h0)
				draw_rect(Rect2(p + Vector2(0, -3), Vector2(2, 2)), warm.call(LIT, h0))
				draw_rect(Rect2(p + Vector2(0, -1), Vector2(2, 2)), warm.call(DARK, h0))
		for u in range(0, 31):
			var t := _top(u - 15.0)
			var bar := u % 6 == 0
			if bar:
				var p := _leaf(u, t)
				var n := t - FOOT
				draw_rect(Rect2(p + Vector2(-1, 0), Vector2(1, n)), warm.call(LIT, 30.0))
				draw_rect(Rect2(p, Vector2(1, n)), warm.call(MID, 30.0))
				draw_rect(Rect2(p + Vector2(1, 0), Vector2(1, n)), DARK)
			# (its arched head)
			var q := _leaf(u, t)
			draw_rect(Rect2(q, Vector2(2, 2)), warm.call(LIT, 50.0))
			draw_rect(Rect2(q + Vector2(0, 2), Vector2(2, 1)), DARK)
		for u in range(24, 31):
			var p := _leaf(u, 38.0)
			draw_rect(Rect2(p, Vector2(2, 10)), warm.call(MID, 34.0))
			draw_rect(Rect2(p, Vector2(2, 1)), warm.call(LIT, 34.0))
			draw_rect(Rect2(p + Vector2(0, 9), Vector2(2, 1)), DARK)
		var k := _leaf(27, 33.0)
		draw_rect(Rect2(k + Vector2(0, -1), Vector2(2, 4)), Color("#07050c").lerp(WHITE, clampf(1.0 - slam / 0.6, 0.0, 1.0) if slam >= 0.0 else 0.0))
		# (the dust its slam blows out along the wall's foot, and shakes from the arch)
		if slam >= 0.0 and slam < 0.9:
			for i in 46:
				var r := _hh(i, 1.0)
				var u := (slam - r * 0.08) / (0.45 + 0.4 * _hh(i, 2.0))
				if u <= 0.0 or u >= 1.0:
					continue
				var m := (r * 2.0 - 1.0) * 20.0
				var big := 4.0 + 11.0 * u * _hh(i, 4.0)
				var at := _wall(m, FOOT - 6.0) + Vector2(m * 1.6 * u - way * 40.0 * u * _hh(i, 3.0), 22.0 * u - 26.0 * u * (1.0 - u))
				if i % 4 == 0:
					big = 2.0
					at = _wall(m * 0.8, _top(m * 0.7) + 2.0) + Vector2(0, 50.0 * u * u)
				draw_rect(Rect2((at - Vector2(big, big) / 2.0).snapped(Vector2(2, 2)), Vector2(big, big).snapped(Vector2(2, 2))), Color("#a89c90").lerp(GOLD, 0.4 * gold) * Color(1, 1, 1, 0.7 * (1.0 - u)))

	func _hh(a: float, b: float) -> float:
		var v := sin((a + position.x * 0.13) * 12.9898 + b * 78.233) * 43758.5453
		return v - floorf(v)

	func _draw_hot() -> void:
		# (THE LOCK: a flash as the bolt goes home, thrown sparks)
		if slam >= 0.0 and slam < 0.7:
			var k := clampf(1.0 - slam / 0.7, 0.0, 1.0)
			var c := _leaf(27, 32.0)
			var r := 78.0 * k + 12.0
			_hot.draw_texture_rect(Glow.tex(), Rect2(c - Vector2(r, r), Vector2(r, r) * 2.0), false, Color(GOLD, 0.95 * k))
			# (and on the flags before it)
			var f := _wall(0.0, 0.0) + Vector2(-way * 22.0, 14.0)
			_hot.draw_texture_rect(Glow.tex(), Rect2(f - Vector2(80, 40), Vector2(160, 80)), false, Color(GOLD, 0.6 * k))
			if slam < 0.16:
				for i in 9:
					var a := i * 0.7 + 0.4
					var far := 14.0 + 20.0 * _hh(i, 7.0)
					for d in range(4, int(far), 2):
						_hot.draw_rect(Rect2((c + Vector2(cos(a), sin(a)) * d).snapped(Vector2(2, 2)), Vector2(2, 2)), Color(WHITE, 1.0 - d / far))
			for i in 12:
				var v := Vector2((_hh(i, 5.0) - 0.5) * 150.0, -30.0 - 90.0 * _hh(i, 6.0))
				var p := c + v * slam + Vector2(0, 260.0 * slam * slam)
				_hot.draw_rect(Rect2(p.snapped(Vector2(2, 2)), Vector2(2, 2)), Color(WHITE.lerp(AMBER, slam / 0.7), k))
		# EYES, open one pair after another: narrow, slanted toward each other, on whoever stands in the hall; the bars before them, and the
		# sill, take a little of their red
		if eyes > 0.0:
			for q in [[-4.0, 36.0, 1.0, 3.0], [5.0, 21.0, 0.55, 2.0]]:
				var e := clampf((eyes - (1.0 - float(q[2]))) / 0.4, 0.0, 1.0)
				if e <= 0.0:
					continue
				var g := _wall(q[0], q[1])
				var big := float(q[3])
				_hot.draw_texture_rect(Glow.tex(), Rect2(g - Vector2(20, 17) * (0.6 + 0.4 * big), Vector2(40, 34) * (0.6 + 0.4 * big)), false, Color(0.9, 0.12, 0.36, 0.34 * e))
				for s: float in [-1.0, 1.0]:
					for i in range(0, int(3 + big)):
						var x: float = (2.0 + i) * s
						var lift := roundf(i * 0.5)
						_hot.draw_rect(Rect2(g + Vector2(x, -lift), Vector2(1, maxf(1.0, roundf((1.0 + big) * e)))), Color(1.0, 0.45, 0.6, e) if i != 1 else Color(1.0, 0.95, 0.85, e))


## THE LIGHT IN THE JOINTS: out of the lock along the seams of the flags, down the hall beside each far wall, with an arm to every door; `run`
## how many tiles of the way it has come; hottest at its front. Broken as the seams are, not a ruled line.
class Joints extends Node2D:
	var from := Vector2.ZERO
	var ends: Array = []  # [the door's foot, tiles, way]
	var run := 0.0
	var a := 1.0
	var _legs: Array = []

	func _ready() -> void:
		z_index = 51
		material = Glow.added()

	func lay() -> void:
		_legs.clear()
		var f := from.round()
		for e in ends:
			var d: Vector2 = e[0]
			var w := int(e[1])
			# (first across to the seam three tiles off that wall, along it, then the arm to the door)
			var bend: Vector2
			var turn: Vector2
			if w == 1:
				bend = Vector2(f.x, d.y + 3.0)
				turn = Vector2(d.x, d.y + 3.0)
			else:
				bend = Vector2(d.x + 3.0, f.y)
				turn = Vector2(d.x + 3.0, d.y)
			_legs.append([f, bend, turn, d])

	func length(i: int) -> float:
		var l: Array = _legs[i]
		return (l[0] as Vector2).distance_to(l[1]) + (l[1] as Vector2).distance_to(l[2]) + (l[2] as Vector2).distance_to(l[3])

	func _draw() -> void:
		var done := {}
		for l in _legs:
			var gone := 0.0
			for k in 3:
				var p: Vector2 = l[k]
				var q: Vector2 = l[k + 1]
				var n := p.distance_to(q)
				var u := 0.0
				while u < n and gone + u < run:
					var w := p.lerp(q, u / n)
					var key := Vector2i((w * 16.0).round())
					if not done.has(key):
						done[key] = true
						_bit(w, (q - p) / n, run - gone - u)
					u += 1.0 / 16.0
				gone += n

	func _bit(w: Vector2, d: Vector2, behind: float) -> void:
		var hot := clampf(1.0 - behind / 5.0, 0.0, 1.0)
		var at := Iso.to_screen(w.x, w.y)
		var r := sin(w.x * 91.7 + w.y * 37.3) * 43758.5
		r -= floorf(r)
		# (a chipped edge here and there; short side cracks)
		var c := AMBER.lerp(GOLD, 0.45 + 0.55 * hot).lerp(WHITE, hot * hot)
		if r > 0.07:
			var wide := 4.0 if r > 0.45 or hot > 0.7 else 2.0
			draw_rect(Rect2((at - Vector2(1, 1)).snapped(Vector2(2, 2)), Vector2(wide, 2)), Color(c, a * (0.75 + 0.25 * hot)))
		if r > 0.955:
			var s := Vector2(-d.y, d.x) * (1.0 if r > 0.975 else -1.0)
			for i in range(1, 7):
				var e := w + (s + d * 0.5) * i / 20.0
				draw_rect(Rect2(Iso.to_screen(e.x, e.y).snapped(Vector2(2, 2)), Vector2(2, 2)), Color(c, a * (1.0 - i / 8.0)))
		if fposmod(w.x * 16.0 + w.y * 16.0, 8.0) < 0.5:
			var g := 20.0 + 22.0 * hot
			draw_texture_rect(Glow.tex(), Rect2(at - Vector2(g, g * 0.55), Vector2(g * 2.0, g * 1.1)), false, Color(c, a * (0.10 + 0.2 * hot)))


## THE LOCK: an iron plate let into the flags, its rim worn bright, the keyway in its middle; `hot` how much of the light under it comes up.
class Lock extends Node2D:
	var hot := 1.0
	## (how high its light stands; what of it `who` hides)
	var rise := 1.0
	var wide := 1.0
	var _up: Node2D

	func _ready() -> void:
		_up = Node2D.new()
		_up.z_index = 51
		_up.material = Glow.added()
		_up.draw.connect(_light)
		add_child(_up)

	func again(who: Sprite2D = null) -> void:
		_up.material = Glow.added() if who == null else load("res://scripts/act1/warden2_hall.gd").behind(who)
		queue_redraw()
		_up.queue_redraw()

	func _draw() -> void:
		for y in range(-18, 19, 2):
			for x in range(-36, 37, 2):
				var r := Vector2(x / 36.0, y / 18.0).length()
				if r > 1.0:
					continue
				var c := Color("#3a3750")
				if r > 0.9:
					c = Color("#7a78a0") if y < 0 or x < 0 else Color("#201d30")
				elif r > 0.72:
					c = Color("#4c4968") if int(atan2(y * 2.0, x) * 6.0 + 40.0) % 3 != 0 else Color("#2a2740")
				elif r > 0.66:
					c = Color("#17142a")
				draw_rect(Rect2(x, y, 2, 2), c.lerp(AMBER, 0.55 * hot * (1.1 - r)))
		draw_rect(Rect2(-8, -4, 16, 8), Color("#0a0710").lerp(WHITE, hot))
		draw_rect(Rect2(4, -2, 12, 4), Color("#0a0710").lerp(WHITE, hot))

	func _light() -> void:
		if hot <= 0.0:
			return
		_up.draw_texture_rect(Glow.tex(), Rect2(-110 * wide, -60 * wide, 220 * wide, 120 * wide), false, Color(GOLD, 0.55 * hot))
		_up.draw_texture_rect(Glow.tex(), Rect2(-46, -26, 92, 52), false, Color(WHITE, 0.7 * hot))
		# (it comes up in torn sheets, not a clean beam: each its own height, leaning out; sparks go up in it)
		for i in 9:
			var x := (-36.0 + i * 9.0) * wide
			var tall := (70.0 + 80.0 * absf(sin(i * 2.7 + 0.6))) * minf(1.3, hot) * rise
			_up.draw_set_transform(Vector2(x * 0.7, 0), x * 0.008, Vector2.ONE)
			_up.draw_texture_rect(Glow.tex(), Rect2(-13 * wide, -tall, 26 * wide, tall * 1.35), false, Color(GOLD, 0.2 * minf(1.0, hot)))
		_up.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
		for i in 30:
			var x := (_r(i, 1.0) - 0.5) * 84.0 * wide
			var y := _r(i, 2.0)
			_up.draw_rect(Rect2(Vector2(x * (0.6 + 0.7 * y), -y * 150.0 * rise).snapped(Vector2(2, 2)), Vector2(2, 2)), Color(WHITE.lerp(AMBER, y), (1.0 - y) * minf(1.0, hot)))

	func _r(a: float, b: float) -> float:
		var v := sin(a * 12.9898 + b * 78.233) * 43758.5453
		return v - floorf(v)
