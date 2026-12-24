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
uniform vec4 part = vec4(0.0, 0.0, 1.0, 1.0);
varying vec2 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 u = (w - at) / size;
	if (u.x > 0.0 && u.y > 0.0 && u.x < 1.0 && u.y < 1.0) { COLOR.a *= 1.0 - step(0.5, texture(body, part.xy + u * part.zw).a); }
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
	follow(m, who)
	return m


## (the light told again where he is and which picture he is in; nobody: nothing hides it)
static func follow(m: ShaderMaterial, who: Sprite2D) -> void:
	if who == null or not who.visible or who.texture == null:
		m.set_shader_parameter("at", Vector2(1e7, 1e7))
		return
	var all: Vector2 = who.texture.get_size()
	var r := who.region_rect if who.region_enabled else Rect2(Vector2.ZERO, all)
	m.set_shader_parameter("body", who.texture)
	m.set_shader_parameter("at", who.global_position + who.offset)
	m.set_shader_parameter("size", r.size)
	m.set_shader_parameter("part", Vector4(r.position.x / all.x, r.position.y / all.y, r.size.x / all.x, r.size.y / all.y))


## He is lit by what burns at `lamp`: laid over him and the dark, `strong`.
static func wash(who: Sprite2D, lamp: Vector2, reach: float, c: Color, strong: float) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = who.texture
	s.centered = false
	s.offset = who.offset
	s.region_enabled = who.region_enabled
	s.region_rect = who.region_rect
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


## HIS HALL AS HIS ENTRANCE HAS IT, laid once on its floor and there for good: the cells, the new ones among them (the walls do not change
## before the hero's eyes when the fight begins), and the lock in the floor. {} where this laying of the floor has none.
static func lay(mgr) -> Dictionary:
	if mgr == null or mgr.stands == null or mgr.main == null or mgr.main.look == null:
		return {}
	if mgr.stands.has_meta("warden_hall"):
		return mgr.stands.get_meta("warden_hall")
	var P := plan()
	if P.is_empty() or not P.has("pics"):
		return {}
	var look = mgr.main.look
	var o := Vector2(P["room"][0], P["room"][1])
	var at := o + Vector2(5.5, 5.5)
	var doors: Array = []
	for q in P["doors"]:
		var n := Door.new()
		n.position = Vector2(q[0], q[1])
		n.way = int(q[2])
		n.open = 0.0
		n.wall = preload("res://scripts/act1/warden2.gd")._wall_at(mgr.stands, n.position)
		n.set_meta("own", int(q[3]) == 1)
		mgr.stands.add_child(n)
		# (a hall made solid has its arches built: src/art/king_tomb.ts cellsIn)
		if int(q[3]) == 0 and look.anew == null:
			n.arch(look, P["pics"])
		# (a cell a tomb or a fallen pier stands before: its eyes and its light would shine through that)
		if look.anew != null:
			n.covered = look.anew.hides(n.position, n.position.y, [Vector2(0, -22), Vector2(-8, -30), Vector2(8, -30), Vector2(-4, -40), Vector2(5, -36)])
		doors.append(n)
	for q in P["hide"]:
		for e in look._stand1:
			if str(e[1].get("kind", "")) == "wallpiece" and absf(float(e[1]["x"]) * 2.0 - float(q[0])) < 1.0 and absf(float(e[1]["y"]) * 2.0 - float(q[1])) < 1.0:
				e[0].modulate.a = 0.0
	var lock := Lock.new()
	lock.hot = 0.0
	lock.position = Iso.to_screen(at.x, at.y)
	look.flat_layer.add_child(lock)
	var torches: Array = look._stand1.filter(func(e): return str(e[1].get("what", "")) == "torch" and (e[0] as Node2D).position.distance_to(lock.position) < 1000.0).map(func(e): return e[0])
	if look.anew != null:
		torches = look.anew.fires_near(lock.position, 1000.0)
	if look.anew != null:
		look.anew._sheet_seen = null
		print("WARDENHALL: %d cells, %d of them behind something" % [doors.size(), doors.filter(func(d): return d.covered).size()])
	var out := {"doors": doors, "lock": lock, "at": at, "corner": o, "gate": P["gate"], "torches": torches}
	mgr.stands.set_meta("warden_hall", out)
	return out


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
	var all: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/monsters/warden_cells.json"))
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
	## (its wall's own picture, seen or not as it is: a hall not come to yet does not show its doors)
	var wall: Sprite2D
	var covered := false
	var _look := 0.0

	func _process(dt: float) -> void:
		_look -= dt
		if _look <= 0.0:
			_look = 0.15
			visible = not covered and (wall == null or not is_instance_valid(wall) or wall.is_visible_in_tree() and wall.modulate.a > 0.02)

	## IT SLAMS: `s` seconds from the moment it strikes home (before it: below 0): through its whole arc in four pictures, quicker and quicker;
	## off the frame again once, a hand's breadth, and shut.
	const SWING := 0.15
	const BACK := 0.2
	func swing(s: float) -> void:
		var o := 1.0
		if s >= 0.0:
			o = 0.17 * sin(PI * s / BACK) * (1.0 - s / BACK) if s < BACK else 0.0
		elif s > -SWING:
			var k := 1.0 + s / SWING
			o = 1.0 - k * k
		slam = s if s >= 0.0 else -1.0
		open = o
		gold = clampf(1.0 - maxf(0.0, s) / 1.3, 0.0, 1.0) if s > -0.25 else 0.1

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


## THE LIGHT IN THE JOINTS, POURED: molten gold let into the seams of the flags from the lock. It runs down the hall beside each far wall, with
## an arm to every door, `front(t)` tiles of its way by `t` seconds after the key gives; thick and white at its front, never one width; at
## crossings it forks into the other seams and some of those run dry; behind it it cools, gold, amber, a dull red, black, and smokes.
class Joints extends Node2D:
	const STEP := 1.0 / 9.0
	## (tiles of the way done at once as the key gives: as far as the first pair of doors; how long the rest takes; the furthest there is)
	const FIRST := 0.1
	var from := Vector2.ZERO
	var ends: Array = []  # [the door's foot, tiles, way]
	## (the hero's own gate, the last of them: its middle, and whether it runs along x; its arm runs past him to it, and is there last)
	var gate := Vector2.INF
	var gate_x := false
	var near := 6.0
	var far := 24.0
	var secs := 1.3
	var t := -1.0
	## (when the last blow has fallen, it goes out: seconds after the key gave; and how quickly it cools from then)
	var dies := 1e9
	var body: ShaderMaterial
	var _bits: Array = []  # [place, how far down the way, width, pool, seed]
	var _seen := {}
	var _legs: Array = []
	var _pace := 1.0

	func _ready() -> void:
		z_index = 51
		body = load("res://scripts/act1/warden2_hall.gd").behind(null)
		material = body

	func _r(a: float, b: float) -> float:
		var v := sin(a * 12.9898 + b * 78.233) * 43758.5453
		return v - floorf(v)

	func lay() -> void:
		_bits.clear()
		_seen.clear()
		_legs.clear()
		var f := from.round()
		near = 1e9
		far = 0.0
		for e in ends:
			var d: Vector2 = e[0]
			var bend := Vector2(f.x, d.y + 3.0) if int(e[1]) == 1 else Vector2(d.x + 3.0, f.y)
			var turn := Vector2(d.x, d.y + 3.0) if int(e[1]) == 1 else Vector2(d.x + 3.0, d.y)
			var l := [f, bend, turn, d]
			var n := 0.0
			for k in 3:
				n += (l[k] as Vector2).distance_to(l[k + 1])
			_legs.append([l, n])
			near = minf(near, n)
			far = maxf(far, n)
		if gate != Vector2.INF:
			# (the seam before the hero's feet, not under them)
			var line := gate.floor() + Vector2.ONE
			var l := [f, Vector2(line.x, f.y), Vector2(line.x, gate.y)] if gate_x else [f, Vector2(f.x, line.y), Vector2(gate.x, line.y)]
			var n: float = (l[0] as Vector2).distance_to(l[1]) + (l[1] as Vector2).distance_to(l[2])
			far = maxf(far, n * 0.9)
			_pace = (far - 0.4) / n
			var on := 0.0
			for k in 2:
				_seam(l[k], l[k + 1], on, 1.3, true)
				on += (l[k] as Vector2).distance_to(l[k + 1])
			_pace = 1.0
		for l in _legs:
			var gone := 0.0
			for k in 3:
				_seam(l[0][k], l[0][k + 1], gone, 1.0, true)
				gone += (l[0][k] as Vector2).distance_to(l[0][k + 1])
		_bits.sort_custom(func(a, b): return a[1] < b[1])

	## One seam from `p` to `q`, begun `gone` tiles down the way, `wide` as it starts; the forks off it.
	func _seam(p: Vector2, q: Vector2, gone: float, wide: float, main: bool) -> void:
		var n := p.distance_to(q)
		if n < 0.05:
			return
		var d := (q - p) / n
		var u := 0.0
		while u < n:
			var w := p + d * u
			var key := Vector2i((w * 18.0).round())
			if not _seen.has(key):
				_seen[key] = true
				var r := _r(w.x * 7.0, w.y * 13.0)
				var slow := 0.5 + 0.5 * sin(w.x * 2.3 + w.y * 3.1) * cos(w.y * 1.7 - w.x * 0.9)
				var thick := wide * (0.6 + 0.7 * slow + 0.35 * (r - 0.5))
				# (it stands in a pool where seams cross)
				thick += 0.55 * wide * clampf(1.0 - w.distance_to(w.round()) / 0.2, 0.0, 1.0)
				if not main:
					# (one that runs dry: thinner and thinner to its end)
					thick *= 1.0 - 0.85 * pow(u / n, 1.4)
				# (off the seam's own line by a hair, as metal lies)
				var off := Vector2(-d.y, d.x) * (0.05 * sin(u * 4.1 + w.x) + 0.03 * (r - 0.5))
				var at := Iso.to_screen(w.x + off.x, w.y + off.y)
				_bits.append([at, (gone + u) * _pace, thick, int(u / STEP) % 5 == 0, r])
			# (a crossing of the seams)
			var c := w.round()
			if u > 0.3 and w.distance_to(c) < STEP * 0.6:
				var side := Vector2(-d.y, d.x) * (1.0 if _r(c.x, c.y * 3.0) > 0.5 else -1.0)
				if _r(c.x * 5.0, c.y) < (0.4 if main else 0.22) and wide > 0.35:
					var long := 0.7 + 2.6 * _r(c.x, c.y * 7.0)
					_seam(c, c + side * long, gone + u, wide * 0.72, false)
			u += STEP

	## When the front is `d` tiles down the way: slow to be off, then quicker and quicker.
	func passed(d: float) -> float:
		if d <= near:
			return FIRST * d / maxf(near, 0.01)
		var k := (d - near) / maxf(0.01, far - near)
		var u := -0.5 + sqrt(0.25 + 2.0 * k)
		return FIRST + secs * u

	func reached(at: float) -> float:
		if at <= FIRST:
			return near * maxf(0.0, at) / FIRST
		var u := (at - FIRST) / secs
		return near + (far - near) * (0.5 * u + 0.5 * u * u) if u < 1.0 else far + (u - 1.0) * 30.0

	func strikes(i: int) -> float:
		return passed(_legs[i][1])

	const COOLS := [[0.0, Color("#fffbe8")], [0.12, Color("#ffe487")], [0.4, Color("#ffb02e")], [0.8, Color("#e8641a")], [1.3, Color("#8e2412")], [2.1, Color("#3a0c0a")], [2.6, Color("#000000")]]
	func _heat(age: float) -> Color:
		for i in range(1, COOLS.size()):
			if age < COOLS[i][0]:
				return (COOLS[i - 1][1] as Color).lerp(COOLS[i][1], (age - COOLS[i - 1][0]) / (COOLS[i][0] - COOLS[i - 1][0]))
		return Color.BLACK

	func _draw() -> void:
		if t < 0.0:
			return
		var passed_now := reached(t)
		for b in _bits:
			var age: float = t - passed(b[1])
			if age < 0.0:
				break
			var old := age
			if t > dies:
				old += (t - dies) * 2.4
			if old > 2.6:
				continue
			# (its skin cools first, the heart of it last; its front a thick lip running on before the rest)
			var lip := clampf(1.0 - (passed_now - float(b[1])) / 0.55, 0.0, 1.0)
			var w: float = maxf(4.0, 9.0 * b[2] + 6.0 * lip)
			var h := maxf(2.0, w * 0.6)
			var at: Vector2 = b[0]
			var skin := _heat(minf(2.6, old * 1.25 + 0.42 * (1.0 - lip)))
			draw_rect(Rect2((at - Vector2(w, h) / 2.0).snapped(Vector2(2, 2)), Vector2(w, h).snapped(Vector2(2, 2))), skin)
			var c := _heat(old)
			if old < 1.5:
				var iw := maxf(2.0, w * (0.62 - 0.25 * old))
				draw_rect(Rect2((at - Vector2(iw, iw * 0.5) / 2.0).snapped(Vector2(2, 2)), Vector2(iw, maxf(2.0, iw * 0.5)).snapped(Vector2(2, 2))), c)
			if b[3]:
				var g: float = 18.0 + 12.0 * lip + 10.0 * b[2]
				draw_texture_rect(Glow.tex(), Rect2(at - Vector2(g, g * 0.55), Vector2(g * 2.0, g * 1.1)), false, Color(c.lerp(Color("#ffb02e"), lip * 0.8), 0.2 + 0.12 * lip))
			# (a little smoke off it as it cools; a spit of it thrown up at the front)
			if b[4] > 0.93 and age > 0.2 and age < 1.3:
				var k := (age - 0.2) / 1.1
				var big := 4.0 + 8.0 * k
				draw_rect(Rect2((at + Vector2(6.0 * sin(k * 5.0 + b[4] * 90.0), -34.0 * k) - Vector2(big, big) / 2.0).snapped(Vector2(2, 2)), Vector2(big, big).snapped(Vector2(2, 2))), Color(0.34, 0.24, 0.2, 0.3 * (1.0 - k)))
			if b[4] < 0.12 and age < 0.35:
				var v := Vector2((b[4] / 0.12 - 0.5) * 90.0, -70.0 - 500.0 * b[4])
				draw_rect(Rect2((at + v * age + Vector2(0, 300.0 * age * age)).snapped(Vector2(2, 2)), Vector2(2, 2)), Color(1.0, 0.85, 0.4, 1.0 - age / 0.35))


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
		var H = load("res://scripts/act1/warden2_hall.gd")
		if not _up.material is ShaderMaterial:
			_up.material = H.behind(null)
		H.follow(_up.material, who)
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


## THE HERO'S OWN GATE, FALLING: the game's gate falls there by its own clock (doors.gd); this is what is seen of it for that moment, the bars as
## heavy as the blow is: out of the dark over it, home in four pictures, lit gold by what has run up to its foot, and dulled away to the gate itself.
class Fall extends Node2D:
	const TALL := 66.0
	var along := Vector2(-32, 16)
	var s := -1.0
	var _hot: Node2D

	func _ready() -> void:
		_hot = Node2D.new()
		_hot.z_index = 51
		_hot.material = Glow.added()
		_hot.draw.connect(_draw_hot)
		add_child(_hot)

	func again(at: float) -> void:
		s = at
		visible = s > -0.14 and s < 1.1
		queue_redraw()
		_hot.queue_redraw()

	func _r(a: float, b: float) -> float:
		var v := sin(a * 12.9898 + b * 78.233) * 43758.5453
		return v - floorf(v)

	func _bars(on: Node2D, up: float, c: Array, a: float) -> void:
		for i in 11:
			var p := (along * (i / 10.0 - 0.5) * 2.7 + Vector2(0, -up)).round()
			var wide := 5.0 if i % 5 == 0 else 4.0
			on.draw_rect(Rect2(p + Vector2(-wide / 2.0, -TALL), Vector2(wide, TALL - 3.0)), Color(c[1], a))
			on.draw_rect(Rect2(p + Vector2(-wide / 2.0, -TALL), Vector2(1, TALL - 3.0)), Color(c[0], a))
			on.draw_rect(Rect2(p + Vector2(wide / 2.0 - 1.0, -TALL), Vector2(1, TALL - 3.0)), Color(c[2], a))
			# (its spikes)
			on.draw_rect(Rect2(p + Vector2(-1, -3), Vector2(2, 5)), Color(c[0], a))
		for y in [13.0, 34.0, 55.0]:
			var n := 88
			for i in range(0, n, 2):
				var p := (along * (i / float(n) - 0.5) * 2.7 + Vector2(0, -up - y)).round()
				on.draw_rect(Rect2(p, Vector2(2, 4)), Color(c[1], a))
				on.draw_rect(Rect2(p, Vector2(2, 1)), Color(c[0], a))

	func _draw() -> void:
		var up := 0.0
		if s < 0.0:
			up = 190.0 * (1.0 - pow(1.0 + s / 0.14, 2.0))
		elif s < 0.16:
			up = 7.0 * sin(PI * s / 0.16) * (1.0 - s / 0.16)
		var a := clampf((s + 0.13) / 0.07, 0.0, 1.0) if s < 0.6 else clampf(1.0 - (s - 0.6) / 0.5, 0.0, 1.0)
		var warm := clampf(1.0 - s / 0.7, 0.0, 1.0)
		_bars(self, up, [Color("#8d8aac").lerp(WHITE, 0.7 * warm), Color("#4a4866").lerp(AMBER, 0.55 * warm), Color("#191628")], a)
		if s >= 0.0:
			# (stone dust driven out from under it, both ways)
			for i in 70:
				var u := (s - 0.06 * _r(i, 1.0)) / (0.4 + 0.55 * _r(i, 2.0))
				if u <= 0.0 or u >= 1.0:
					continue
				var out := (1.0 if i % 2 else -1.0) * (20.0 + 80.0 * _r(i, 3.0)) * sqrt(u)
				var p := along * (_r(i, 4.0) - 0.5) * 3.0 + Vector2(-along.x, along.y).normalized() * out + Vector2(0, -34.0 * u * (1.0 - u) * (0.5 + _r(i, 6.0)))
				var big := 5.0 + 14.0 * u * _r(i, 5.0)
				draw_rect(Rect2((p - Vector2(big, big) / 2.0).snapped(Vector2(2, 2)), Vector2(big, big).snapped(Vector2(2, 2))), Color(Color("#a89c90").lerp(GOLD, 0.45 * warm), 0.62 * (1.0 - u)))

	func _draw_hot() -> void:
		if s < -0.12:
			return
		if s < 0.0:
			# (the air it tears)
			for i in 11:
				var p := along * (i / 10.0 - 0.5) * 2.7
				for y in range(0, 150, 6):
					_hot.draw_rect(Rect2(p + Vector2(-1, -y - 190.0 * (1.0 - pow(1.0 + s / 0.14, 2.0)) - 60.0), Vector2(2, 4)), Color(0.55, 0.55, 0.8, 0.22 * (1.0 - y / 150.0)))
			return
		var k := clampf(1.0 - s / 0.6, 0.0, 1.0)
		if k > 0.0:
			_bars(_hot, 0.0, [Color(GOLD), Color(AMBER) * 0.7, Color.BLACK], 0.55 * k * k)
			for i in 5:
				var p := along * (i / 4.0 - 0.5) * 2.7
				_hot.draw_texture_rect(Glow.tex(), Rect2(p - Vector2(74, 42), Vector2(148, 84)), false, Color(GOLD, 0.42 * k))
			for i in 34:
				var v := Vector2((_r(i, 11.0) - 0.5) * 260.0, -60.0 - 190.0 * _r(i, 12.0))
				var p := along * (_r(i, 13.0) - 0.5) * 2.7 + v * s + Vector2(0, 430.0 * s * s)
				_hot.draw_rect(Rect2(p.snapped(Vector2(2, 2)), Vector2(2, 2) if i % 3 else Vector2(4, 2)), Color(WHITE.lerp(AMBER, s / 0.6), k))
