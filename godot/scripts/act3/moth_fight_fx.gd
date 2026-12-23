## THE MOTH'S NEW FIGHT, what lies on the stones and flies about them (moth_fight.gd tells it what): her own shadow, limb for limb (moth_anew_rig.gd
## `shade`), the shadow of the leg that is coming down; holes, chips, stones off the wall, dust, fire. Whole dots of two, nothing smooth.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const Rig := preload("res://scripts/act3/moth_anew_rig.gd")
const INK := Color(0.07, 0.055, 0.13)
const STONE := [Color("#3a3c50"), Color("#5a5d74"), Color("#7d8096"), Color("#a3a5b6")]
const ASH := [Color("#e4ded6"), Color("#aaa2ac"), Color("#60586e")]
const FIRE := [Color("#c43e1e"), Color("#f48624"), Color("#ffdc78")]
const SHADE := """
shader_type canvas_item;
render_mode unshaded;
uniform vec4 top = vec4(0.0, 0.0, 1.0, 1.0);
uniform float k = 0.5;
uniform vec3 ink = vec3(0.07, 0.055, 0.13);
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 q = (floor(at / 2.0) * 2.0 - top.xy) / top.zw;
	if (dot(q, q) > 1.0 || texture(TEXTURE, UV).a < 0.4) discard;
	COLOR = vec4(ink, k);
}
"""

var of = null
var m = null
var clock := 0.0
## [where, age], [where, age], ...
var fires: Array = []
var holes: Array = []
## loose things in the air: [where on the stones, how high, its way, its climb, how big, which, age, how long, turn]
var bits: Array = []
var _legs: Array = []
var _walls: Array = []
var _roll: Array = []
var _run: Array = []
var _flare := [Vector2.ZERO, 0.0]
var _shade: Sprite2D
var _before: Array = []
var _air: Node2D
var _glow: Node2D
var _burn := 0.0


func _ready() -> void:
	name = "MothFight"
	_shade = Sprite2D.new()
	_shade.centered = false
	_shade.scale = Vector2(2, 2)
	_shade.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_shade.material = ShaderMaterial.new()
	var sh := Shader.new()
	sh.code = SHADE
	_shade.material.shader = sh
	add_child(_shade)
	for i in 2:
		var b := _shade.duplicate() as Sprite2D
		b.material = _shade.material.duplicate()
		b.visible = false
		add_child(b)
		_before.append(b)
	_air = Node2D.new()
	_air.z_index = 41
	_air.draw.connect(_draw_air)
	add_child(_air)
	_glow = Node2D.new()
	_glow.z_index = 52
	_glow.material = Glow.added()
	_glow.draw.connect(_draw_glow)
	add_child(_glow)


static func at(p: Vector2) -> Vector2:
	return Iso.to_screen(p.x, p.y)


static func dot2(v: Vector2) -> Vector2:
	return (v / 2.0).round() * 2.0


func on_top(p: Vector2, more := 0.0) -> bool:
	return p.distance_to(of.top) < of.top_r + more


# --- what the fight tells ---

func leg_shadow(from: Vector2, to: Vector2, k: float) -> void:
	_legs.append([from, to, k])


func walls(from: Vector2, f: Vector2, k: float) -> void:
	_walls = [from, f, k]


func roll_shadow(from: Vector2, d: Vector2, k: float) -> void:
	_roll = [from, d, k]


## She is coming: her shadow runs before her, over the stones she will come over.
func ahead(d: Vector2, k: float) -> void:
	_run = [d, k]


func flare(p: Vector2, k: float) -> void:
	_flare = [p, k]


func hole(p: Vector2) -> void:
	holes.append([p, 0.0, randf() * TAU])
	if holes.size() > 40:
		holes.pop_front()
	chips(p, 9)


func chips(p: Vector2, n: int) -> void:
	for i in n:
		_bit(p + Vector2(randf() - 0.5, randf() - 0.5) * 0.4, 4.0, Vector2.from_angle(randf() * TAU) * randf_range(0.5, 2.6), randf_range(60.0, 210.0), randf_range(3.0, 7.0), 0, randf_range(0.5, 0.9))


func stones(p: Vector2, d: Vector2, n: int) -> void:
	for i in n:
		_bit(p + d.orthogonal() * randf_range(-1.8, 1.8), randf_range(10.0, 40.0), d.rotated(randf_range(-0.6, 0.6)) * randf_range(3.0, 9.0), randf_range(80.0, 300.0), randf_range(9.0, 19.0), 1, 1.8)
	dust(p, d, 40)


func dust(p: Vector2, d: Vector2, n: int) -> void:
	for i in n:
		_bit(p + Vector2(randf() - 0.5, randf() - 0.5) * 3.0, randf_range(4.0, 80.0), d.rotated(randf_range(-0.9, 0.9)) * randf_range(0.5, 6.0), randf_range(-10.0, 90.0), randf_range(4.0, 10.0), 2, randf_range(0.6, 1.4))


func gust(p: Vector2, d: Vector2) -> void:
	for i in 150:
		var w := d.rotated(randf_range(-0.8, 0.8))
		_bit(p + w * randf_range(1.0, 7.0), randf_range(2.0, 60.0), w * randf_range(3.0, 13.0) + (d.orthogonal() * randf_range(-8.0, 8.0)), randf_range(0.0, 150.0), randf_range(8.0, 22.0), 2, randf_range(0.4, 1.1))


func sparks(p: Vector2, n: int) -> void:
	for i in n:
		_bit(p, 60.0, Vector2.from_angle(randf() * TAU) * randf_range(0.5, 2.4), randf_range(40.0, 170.0), 4.0, 3, randf_range(0.4, 0.8))


func fire(p: Vector2) -> void:
	if on_top(p, -0.3):
		fires.append([p, 0.0])


func _bit(p: Vector2, h: float, way: Vector2, climb: float, big: float, kind: int, long: float) -> void:
	if bits.size() < 260:
		bits.append([p, h, way, climb, big, kind, 0.0, long, randf() * TAU])


# --- frame by frame ---

const FIRE_LONG := 5.0


func _process(dt: float) -> void:
	if m == null or not is_instance_valid(m):
		return
	clock += dt
	for b in bits:
		b[6] += dt
		b[0] += b[2] * dt
		b[1] += b[3] * dt
		if b[5] == 2:
			b[2] *= exp(-dt * 2.6)
			b[3] = lerpf(b[3], -24.0, dt * 2.0)
		elif b[5] == 3:
			b[3] = lerpf(b[3], 60.0, dt * 2.0)
		else:
			b[3] -= 620.0 * dt
			if b[1] < 0.0 and on_top(b[0], 0.2):
				b[1] = 0.0
				b[3] = absf(b[3]) * 0.32
				b[2] *= 0.45
	bits = bits.filter(func(b): return b[6] < b[7])
	for f in fires:
		f[1] += dt
	fires = fires.filter(func(f): return f[1] < FIRE_LONG)
	for h in holes:
		h[1] += dt
	# (a fire bites whoever stands in it, twice a second)
	_burn -= dt
	var hero = m.mgr.hero
	if _burn <= 0.0 and hero != null and hero.alive and not m.dead:
		for f in fires:
			if f[1] > 0.3 and f[1] < FIRE_LONG - 0.8 and hero.world.distance_to(f[0]) < 0.75 and of.open_to(hero):
				_burn = 0.5
				of.blow(m, hero, of.HITS["fire"], false)
				break
	# (while any of her blows burns nothing of hers is left behind when she is gone)
	var rig = m.get_meta("moth_rig") if m.has_meta("moth_rig") and is_instance_valid(m.get_meta("moth_rig")) else null
	_shade.visible = rig != null and not m.dead and not m.waits
	if _shade.visible:
		_shade.texture = rig.shade.get_texture()
		var w: Vector2 = rig.get_meta("at", m.world)
		_shade.position = at(w) - Vector2(Rig.AX, Rig.AY)
		var c := at(of.top)
		_shade.material.set_shader_parameter("top", Vector4(c.x, c.y, (of.top_r + 0.4) * 45.25, (of.top_r + 0.4) * 22.6))
		_shade.material.set_shader_parameter("k", 0.50 * clampf(1.15 - of.up / 420.0, 0.35, 1.0))
	for i in 2:
		var b: Sprite2D = _before[i]
		b.visible = _shade.visible and not _run.is_empty() and float(_run[1]) > 0.02
		if b.visible:
			b.texture = _shade.texture
			b.position = _shade.position + dot2(at((_run[0] as Vector2) * (3.6 + 3.6 * i)))
			b.material.set_shader_parameter("top", _shade.material.get_shader_parameter("top"))
			b.material.set_shader_parameter("k", [0.40, 0.24][i] * float(_run[1]))
	_run = []
	queue_redraw()
	_air.queue_redraw()
	_glow.queue_redraw()


## A run of dark along the stones, thick at `a`, `wa` to `wb` tiles, kept to the top.
func _streak(a: Vector2, b: Vector2, wa: float, wb: float, k: float) -> void:
	var d := (b - a)
	if d.length() < 0.05 or k <= 0.01:
		return
	var n := d.normalized().orthogonal()
	var pts := PackedVector2Array([a + n * wa, b + n * wb, b - n * wb, a - n * wa])
	_dark(pts, k)


func _dark(pts: PackedVector2Array, k: float) -> void:
	var rim := PackedVector2Array()
	for i in 40:
		rim.append(of.top + Vector2.from_angle(TAU * i / 40.0) * (of.top_r + 0.3))
	for s in Geometry2D.intersect_polygons(pts, rim):
		if s.size() < 3:
			continue
		var q := PackedVector2Array()
		for p in s:
			q.append(at(p))
		if not Geometry2D.triangulate_polygon(q).is_empty():
			draw_colored_polygon(q, Color(INK, k))


func _draw() -> void:
	if of == null:
		return
	# the holes her feet left
	for h in holes:
		var p := dot2(at(h[0]))
		var k := clampf(1.0 - (h[1] - 30.0) / 8.0, 0.0, 1.0)
		if k <= 0.0:
			continue
		# (a socket broken into a slab: its near edge lit, three cracks out of it)
		for i in 3:
			var w := Vector2.from_angle(float(h[2]) + i * TAU / 3.0 + 0.5 * sin(float(h[2]) * (i + 2)))
			var q := p + dot2(Vector2(w.x, w.y * 0.5) * (18.0 + 6.0 * i))
			var r := q + dot2(Vector2(w.x + 0.5 * w.y, (w.y - 0.5 * w.x) * 0.5) * 12.0)
			draw_line(p, q, Color(0.16, 0.15, 0.23, 0.6 * k), 2.0)
			draw_line(q, r, Color(0.16, 0.15, 0.23, 0.45 * k), 2.0)
		draw_rect(Rect2(p - Vector2(12, 4), Vector2(24, 8)), Color(0.12, 0.11, 0.18, 0.85 * k))
		draw_rect(Rect2(p - Vector2(8, 6), Vector2(16, 12)), Color(0.12, 0.11, 0.18, 0.85 * k))
		draw_rect(Rect2(p + Vector2(-10, 4), Vector2(20, 2)), Color(0.66, 0.67, 0.75, 0.7 * k))
	# the leg that is coming down: thigh, shin, and the point where it will be
	for l in _legs:
		var a: Vector2 = l[0]
		var b: Vector2 = l[1]
		var k: float = l[2]
		var d := (b - a).normalized() if a.distance_to(b) > 0.1 else Vector2(1, 0)
		var knee := a.lerp(b, 0.5) + d.orthogonal() * 0.35
		var end := knee.lerp(b, k)
		_streak(a, knee, 0.34, 0.26, 0.40 * k)
		_streak(knee, end, 0.24, 0.10, 0.62 * k)
		_streak(b - d * 0.55 * k, b + d * 0.42 * k, 0.10, 0.34 * k, 0.70 * k)
		_streak(b + d * 0.42 * k, b + d * 0.62 * k, 0.34 * k, 0.05, 0.70 * k)
	_legs.clear()
	# her two wings, about to close: their edges' shadows swing in
	if not _walls.is_empty() and float(_walls[2]) > 0.01:
		var p: Vector2 = _walls[0]
		var f: Vector2 = _walls[1]
		var k: float = _walls[2]
		for s in [-1.0, 1.0]:
			for i in 3:
				var a := lerpf(1.45, 0.16, clampf(k * 1.25 - 0.22 * i, 0.0, 1.0))
				var w := f.rotated(a * s)
				_streak(p + w * 1.4, p + w * 9.6, 0.30, 0.55 - 0.1 * i, (0.52 - 0.17 * i) * k)
		_walls = []
	if not _roll.is_empty() and float(_roll[2]) > 0.01:
		var p: Vector2 = _roll[0]
		var d: Vector2 = _roll[1]
		_streak(p, p + d * 9.0 * float(_roll[2]), 1.9, 1.5, 0.34 * float(_roll[2]))
		_roll = []


func _flame(c: CanvasItem, p: Vector2, big: float, own: float) -> void:
	for i in 3:
		for j in 5:
			var w0 := own + j * 2.1
			var h: float = (20.0 - 4.2 * absf(j - 2.0)) * big * (0.72 + 0.4 * absf(sin(clock * (5.0 + j * 1.3) + w0))) * [1.0, 0.66, 0.36][i]
			var w: float = [5.5, 3.8, 2.2][i] * big
			if h < 4.0:
				continue
			var x := (j - 2.0) * 5.6 * big + 2.0 * sin(w0 * 5.0)
			var lean := sin(clock * 7.0 + w0) * 4.0 * big
			var q := p + Vector2(x, 2.0 * sin(w0 * 3.0))
			c.draw_colored_polygon(PackedVector2Array([q + Vector2(-w, 0), q + Vector2(-w * 0.8 + lean * 0.2, -h * 0.4), q + Vector2(lean, -h), q + Vector2(w * 0.7 + lean * 0.4, -h * 0.45), q + Vector2(w, 0)]), FIRE[i])


func _draw_air() -> void:
	for f in fires:
		var k := clampf(f[1] / 0.25, 0.0, 1.0) * clampf((FIRE_LONG - f[1]) / 0.9, 0.0, 1.0)
		_flame(_air, at(f[0]) + Vector2(0, 5), 1.55 * k, f[0].x * 3.0)
	for b in bits:
		var p := dot2(at(b[0]) - Vector2(0, b[1]))
		var left := clampf((b[7] - b[6]) / 0.3, 0.0, 1.0)
		match int(b[5]):
			0:
				_air.draw_rect(Rect2(p, Vector2(1, 1) * snappedf(b[4], 2.0)), STONE[1 + int(b[8]) % 3])
			1:
				# (a stone off the wall: its lit top, its dark side)
				if b[1] < -20.0 and not on_top(b[0], 0.6):
					left *= clampf(1.0 + (b[1] + 20.0) / 200.0, 0.0, 1.0)
				var s := snappedf(b[4], 2.0)
				_air.draw_rect(Rect2(p - Vector2(s * 0.5, 0), Vector2(s, s * 0.8)), Color(STONE[0], left))
				_air.draw_rect(Rect2(p - Vector2(s * 0.5, s * 0.4), Vector2(s, s * 0.5)), Color(STONE[2], left))
				_air.draw_rect(Rect2(p - Vector2(s * 0.5, s * 0.4), Vector2(s * 0.6, 2)), Color(STONE[3], left))
			2:
				var w := Vector2.from_angle(float(b[8]) + b[6] * 3.0)
				_air.draw_line(p, p + dot2(w * b[4]), Color(ASH[int(b[8] * 7.0) % 3], 0.9 * left), 2.0)
			3:
				_air.draw_rect(Rect2(p, Vector2(1, 1) * (4.0 if left > 0.6 else 2.0)), FIRE[2 if left > 0.6 else 1])


func _draw_glow() -> void:
	var T: Texture2D = Glow.tex()
	for f in fires:
		var k := clampf(f[1] / 0.25, 0.0, 1.0) * clampf((FIRE_LONG - f[1]) / 0.9, 0.0, 1.0)
		var p := at(f[0]) - Vector2(0, 8)
		_glow.draw_texture_rect(T, Rect2(p - Vector2(90, 50), Vector2(180, 100)), false, Color(0.75, 0.30, 0.08, 0.5 * k))
	if float(_flare[1]) > 0.01:
		var p := at(_flare[0]) - Vector2(0, 62)
		var r := 190.0 + 12.0 * sin(clock * 21.0)
		_glow.draw_texture_rect(T, Rect2(p - Vector2(r, r * 0.8), Vector2(r * 2.0, r * 1.6)), false, Color(0.9, 0.45, 0.12, 0.62 * float(_flare[1])))
