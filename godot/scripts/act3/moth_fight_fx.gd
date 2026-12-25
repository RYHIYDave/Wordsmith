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

## HER DUST, standing: her own scales in the air, thick; it opens a little round him.
const CLOUD := """
shader_type canvas_item;
render_mode unshaded;
uniform float t = 0.0;
uniform float k = 0.0;
uniform vec2 him = vec2(0.0);
uniform vec3 amb = vec3(1.0);
varying vec2 at;
float h(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.y * 7.13 + p.x); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
void vertex() { at = VERTEX; }
void fragment() {
	vec2 p = floor(at / 3.0) * 3.0;
	float a = n(p / 70.0 + vec2(t * 0.5, t * 0.2)), b = n(p / 26.0 - vec2(t * 0.7, 0.0)), c = n(p / 9.0 + vec2(0.0, t));
	float q = 1.0 - length(p / vec2(440.0, 262.0)) + (a - 0.5) * 0.5 + (b - 0.5) * 0.28 + (k - 1.0) * 1.1;
	q -= 0.75 * (1.0 - smoothstep(26.0, 74.0, length((p - him) * vec2(1.0, 1.2))));
	if (q < 0.02) discard;
	float v = 0.62 + 0.20 * floor((a * 0.7 + b * 0.5 - p.y / 700.0) * 4.0) / 4.0 + (c > 0.80 ? 0.10 : 0.0);
	COLOR = vec4(vec3(1.0, 0.97, 1.04) * v * amb, q < 0.10 ? 0.45 : q < 0.24 ? 0.78 : 0.965);
}
"""
## THE LOOK OF HER EYES on the stones: light falling from each of the four, in steps, through which the joints are seen; behind the lamp none.
const LOOK_ := """
shader_type canvas_item;
render_mode unshaded, blend_add;
uniform vec4 top = vec4(0.0, 0.0, 1.0, 1.0);
uniform vec2 eye[4];
uniform vec2 lamp = vec2(0.0);
uniform vec2 from = vec2(0.0);
uniform float k = 0.0;
uniform float t = 0.0;
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	vec2 p = floor(at / 2.0) * 2.0;
	vec2 q = (p - top.xy) / top.zw;
	if (dot(q, q) > 1.0) discard;
	float l = 0.0;
	for (int i = 0; i < 4; i++) {
		// (each a long beam that widens as it falls, swaying a little)
		vec2 a = eye[i];
		vec2 to = top.xy + vec2((float(i) - 1.5) * top.z * 0.46 + sin(t * 1.3 + float(i) * 2.0) * 26.0, top.w * 0.62) - a;
		vec2 d = p - a;
		float along = clamp(dot(d, to) / dot(to, to), 0.0, 1.6);
		float off = length((d - to * along) * vec2(1.0, 1.5));
		float w = 34.0 + 112.0 * along;
		l += 0.56 * floor(clamp(1.25 - off / w, 0.0, 1.0) * 4.0 + 0.5) / 4.0;
	}
	// (the lamp's shadow, on the floor's own tiles)
	vec2 f = vec2((p.x - lamp.x) / 32.0, (p.y - lamp.y) / 16.0);
	vec2 w = vec2(f.x + f.y, f.y - f.x) * 0.5;
	vec2 dir = normalize(lamp - from);
	vec2 g = vec2(dir.x / 32.0, dir.y / 16.0);
	vec2 u = normalize(vec2(g.x + g.y, g.y - g.x));
	float along = dot(w, u);
	if (along > 0.15 && abs(dot(w, vec2(-u.y, u.x))) < 0.62 + along * 0.13) l = 0.0;
	l = min(l, 1.0) * (0.86 + 0.14 * sin(length(p - from) * 0.055 - t * 7.0));
	if (l < 0.02) discard;
	COLOR = vec4(vec3(0.50, 0.12, 0.29) * l * k, 1.0);
}
"""

## THE PALE LIGHT BEHIND HER in her last night (boss_signs.gd, off): the moon has found the fog where she is, in torn banks, brightest at her back; against it one sees her wings, and
## what flies with her.
const MOON := """
shader_type canvas_item;
render_mode blend_add, unshaded;
uniform vec2 c = vec2(0.0);
uniform float k = 0.0;
uniform float clock = 0.0;
uniform vec3 tower = vec3(0.0, 0.0, 1.0);
varying vec2 at;
void vertex() { at = VERTEX; }
float h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + 1.7) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
void fragment() {
	vec2 p = floor(at / 2.0) * 2.0, d = (p - c) / vec2(400.0, 265.0);
	float bank = vn(p / vec2(120.0, 46.0) + vec2(clock * 0.10, 0.0)) * 0.62 + vn(p / vec2(44.0, 17.0) - vec2(clock * 0.17, 3.0)) * 0.30;
	float v = 1.12 - length(d) + (bank - 0.46) * 0.75;
	float s = floor(clamp(v, 0.0, 1.0) * 6.0) / 6.0;
	// (it is in the fog, behind; on the tower's own stones only a little of it falls)
	vec2 e = (at - tower.xy) / vec2(tower.z, tower.z * 0.5);
	if (dot(e, e) < 1.0 || (abs(e.x) < 1.0 && e.y > 0.0)) { s *= 0.22; }
	COLOR = vec4(mix(vec3(0.34, 0.36, 0.60), vec3(0.74, 0.76, 0.90), s) * s * k, 1.0);
}
"""
const Signs := preload("res://scripts/boss_signs.gd")
var _moon: Polygon2D = null
var _moon_k := 0.0


## (it comes with her last act, and follows her slowly, as light does that is far behind)
func _moonlit(dt: float) -> void:
	if not Signs.FAR_SIGNS or m == null or not is_instance_valid(m):
		return
	var here: bool = of.stage == 3 and not m.dead and not of.move in ["last", "spin", "cocoon", "burst"]
	_moon_k = move_toward(_moon_k, 1.0 if here else 0.0, dt / 1.6)
	if _moon == null:
		if _moon_k <= 0.0:
			return
		_moon = Polygon2D.new()
		_moon.polygon = PackedVector2Array([Vector2(-640, -430), Vector2(640, -430), Vector2(640, 430), Vector2(-640, 430)])
		_moon.material = _made(MOON)
		add_child(_moon)
		move_child(_moon, 0)
		_moon.add_to_group("boss_signs")
		_moon_at = at(of.pos) - Vector2(0, 150.0 + of.up)
	_moon.visible = _moon_k > 0.0 and not Signs.mute
	_moon_at = _moon_at.lerp(at(of.pos) - Vector2(0, 150.0 + of.up), 1.0 - exp(-dt * 2.4))
	_moon.polygon = PackedVector2Array([_moon_at + Vector2(-640, -430), _moon_at + Vector2(640, -430), _moon_at + Vector2(640, 430), _moon_at + Vector2(-640, 430)])
	_moon.material.set_shader_parameter("c", _moon_at)
	_moon.material.set_shader_parameter("k", _moon_k * 0.62)
	_moon.material.set_shader_parameter("clock", clock)
	var T := at(of.top)
	_moon.material.set_shader_parameter("tower", Vector3(T.x, T.y, (of.top_r + 0.9) * 45.26))


var _moon_at := Vector2.ZERO
var of = null
var m = null
var clock := 0.0
## [where, age], [where, age], ...
var fires: Array = []
var holes: Array = []
## what she has knocked off the wall, lying: [where, how big]
var rubble: Array = []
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
var sipping := 0.0
var held := 0.0
var thread: Array = []
var _curl: Array = []
var _cloud: Polygon2D
var _cloud_k := 0.0
var _cloud_want := 0.0
var _cloud_at := Vector2.ZERO
var _look: Polygon2D
var _look_k := 0.0
var _mid: Node2D
var _over: Node2D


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
	_look = Polygon2D.new()
	_look.material = _made(LOOK_)
	_look.visible = false
	add_child(_look)
	_mid = Node2D.new()
	_mid.z_index = 1
	_mid.draw.connect(_draw_mid)
	add_child(_mid)
	_cloud = Polygon2D.new()
	_cloud.polygon = PackedVector2Array([Vector2(-620, -400), Vector2(620, -400), Vector2(620, 350), Vector2(-620, 350)])
	_cloud.material = _made(CLOUD)
	_cloud.z_index = 42
	_cloud.visible = false
	add_child(_cloud)
	_over = Node2D.new()
	_over.z_index = 43
	_over.draw.connect(_draw_over)
	add_child(_over)
	_glow = Node2D.new()
	_glow.z_index = 52
	_glow.material = Glow.added()
	_glow.draw.connect(_draw_glow)
	add_child(_glow)


## (its code first and then its shader: the other way about it is never taken up)
static func _made(code: String) -> ShaderMaterial:
	var sh := Shader.new()
	sh.code = code.strip_edges()
	var mat := ShaderMaterial.new()
	mat.shader = sh
	return mat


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
	# (eight at a time: the oldest fades)
	for i in holes.size() - 8:
		holes[i][1] = maxf(holes[i][1], 30.0)
	chips(p, 9)


func chips(p: Vector2, n: int) -> void:
	for i in n:
		_bit(p + Vector2(randf() - 0.5, randf() - 0.5) * 0.4, 4.0, Vector2.from_angle(randf() * TAU) * randf_range(0.5, 2.6), randf_range(60.0, 210.0), randf_range(3.0, 7.0), 0, randf_range(0.5, 0.9))


func stones(p: Vector2, d: Vector2, n: int) -> void:
	for i in n:
		_bit(p + d.orthogonal() * randf_range(-1.8, 1.8), randf_range(10.0, 40.0), d.rotated(randf_range(-0.6, 0.6)) * randf_range(3.0, 9.0), randf_range(80.0, 300.0), randf_range(9.0, 19.0), 1, 1.8)
	dust(p, d, 40)
	for i in n / 2:
		if rubble.size() < 34:
			rubble.append([of.top + (p - of.top).normalized().rotated(randf_range(-0.28, 0.28)) * (of.top_r - randf_range(0.1, 1.3)), randf_range(8.0, 17.0)])


func dust(p: Vector2, d: Vector2, n: int) -> void:
	for i in n:
		_bit(p + Vector2(randf() - 0.5, randf() - 0.5) * 3.0, randf_range(4.0, 80.0), d.rotated(randf_range(-0.9, 0.9)) * randf_range(0.5, 6.0), randf_range(-10.0, 90.0), randf_range(4.0, 10.0), 2, randf_range(0.6, 1.4))


func gust(p: Vector2, d: Vector2) -> void:
	for i in 150:
		var w := d.rotated(randf_range(-0.8, 0.8))
		_bit(p + w * randf_range(1.0, 7.0), randf_range(2.0, 60.0), w * randf_range(3.0, 13.0) + (d.orthogonal() * randf_range(-8.0, 8.0)), randf_range(0.0, 150.0), randf_range(8.0, 22.0), 2, randf_range(0.4, 1.1))


func curl_shadow(pts: Array, k: float) -> void:
	_curl = [pts, k]


func shaken(p: Vector2, n: int) -> void:
	for i in n:
		var w := Vector2.from_angle(randf() * TAU)
		_bit(p + w * randf_range(0.3, 2.0), randf_range(30.0, 190.0), w * randf_range(3.0, 9.0), randf_range(-20.0, 120.0), randf_range(6.0, 16.0), 2, randf_range(0.5, 1.1))


func cloud(p: Vector2, k: float) -> void:
	if _cloud_k <= 0.01:
		_cloud_at = p
	# (it stands where she shook it out, and drifts after her a little)
	_cloud_at = _cloud_at.lerp(p, 0.03)
	_cloud_want = k


func cloud_goes() -> void:
	_cloud_want = 0.0


func gaze(k: float) -> void:
	_look_k = k


func spark_home(from: Vector2, to: Vector2) -> void:
	# (out of her belly, over in an arc, and into the lamp)
	bits.append([from, 90.0, (to - from) / 0.6, 250.0, 9.0, 4, 0.0, 0.6, 0.0])
	sparks(from, 10)


func silk_burst(p: Vector2) -> void:
	for i in 70:
		var w := Vector2.from_angle(randf() * TAU)
		_bit(p + w * 0.6, randf_range(40.0, 280.0), w * randf_range(2.0, 12.0), randf_range(-20.0, 200.0), randf_range(14.0, 34.0), 5, randf_range(0.7, 1.7))


func embers(p: Vector2, n: int) -> void:
	for i in n:
		var w := Vector2(1, -1).normalized() * randf_range(-6.0, 6.0)
		_bit(p + w, randf_range(60.0, 260.0), Vector2.from_angle(randf() * TAU) * 0.8, randf_range(40.0, 200.0), 4.0, 3, randf_range(0.5, 1.2))


func ash(p: Vector2, n: int) -> void:
	for i in n:
		_bit(p + Vector2.from_angle(randf() * TAU) * randf_range(0.0, 2.6), randf_range(20.0, 160.0), Vector2(1, -1) * randf_range(-0.4, 1.6), randf_range(-10.0, 50.0), randf_range(4.0, 10.0), 6, randf_range(1.0, 2.4))


func sparks(p: Vector2, n: int) -> void:
	for i in n:
		_bit(p, 60.0, Vector2.from_angle(randf() * TAU) * randf_range(0.5, 2.4), randf_range(40.0, 170.0), 4.0, 3, randf_range(0.4, 0.8))


func fire(p: Vector2) -> void:
	if on_top(p, -0.3):
		fires.append([p, 0.0])


func _bit(p: Vector2, h: float, way: Vector2, climb: float, big: float, kind: int, long: float) -> void:
	if bits.size() < 260:
		bits.append([p, h, way, climb, big, kind, 0.0, long, randf() * TAU])


## A number of its own for each place, 0 to 1, the same each picture.
static func GP_hash(i: int, j: int) -> float:
	return fposmod(sin(i * 12.9898 + j * 78.233) * 43758.5453, 1.0)


# --- frame by frame ---

const FIRE_LONG := 5.0


func _process(dt: float) -> void:
	if m == null or not is_instance_valid(m):
		return
	clock += dt
	_moonlit(dt)
	for b in bits:
		b[6] += dt
		b[0] += b[2] * dt
		b[1] += b[3] * dt
		if b[5] == 2:
			b[2] *= exp(-dt * 2.6)
			b[3] = lerpf(b[3], -24.0, dt * 2.0)
		elif b[5] == 3 or b[5] == 6:
			b[3] = lerpf(b[3], 60.0 if b[5] == 3 else -16.0, dt * 2.0)
		elif b[5] == 4:
			b[3] -= 900.0 * dt
		elif b[5] == 5:
			b[2] *= exp(-dt * 2.2)
			b[3] = lerpf(b[3], -50.0, dt * 2.0)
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
	holes = holes.filter(func(h): return h[1] < 31.0)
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
		_shade.scale = Vector2(2, 2) * of.grow
		_shade.position = at(w) - Vector2(Rig.AX, Rig.AY) * of.grow
		_shade.visible = of.move != "cocoon" and not of.ended
		var c := at(of.top)
		_shade.material.set_shader_parameter("top", Vector4(c.x, c.y, (of.top_r + 0.4) * 45.25, (of.top_r + 0.4) * 22.6))
		_shade.material.set_shader_parameter("k", 0.50 * clampf(1.15 - of.up / 420.0, 0.35, 1.0))
	for i in 2:
		var b: Sprite2D = _before[i]
		b.visible = _shade.visible and not _run.is_empty() and float(_run[1]) > 0.02
		if b.visible:
			b.texture = _shade.texture
			b.scale = _shade.scale
			b.position = _shade.position + dot2(at((_run[0] as Vector2) * (3.6 + 3.6 * i)))
			b.material.set_shader_parameter("top", _shade.material.get_shader_parameter("top"))
			b.material.set_shader_parameter("k", [0.40, 0.24][i] * float(_run[1]))
	_run = []
	_cloud_k = move_toward(_cloud_k, _cloud_want, dt * (2.4 if _cloud_want > _cloud_k else 0.8))
	_cloud.visible = _cloud_k > 0.02
	if _cloud.visible:
		var cp := at(_cloud_at) - Vector2(0, 78)
		_cloud.position = cp
		var hp := at(hero.world) - Vector2(0, 26) - cp
		for q in [["t", clock], ["k", _cloud_k], ["him", hp], ["amb", Vector3(of.hour.r, of.hour.g, of.hour.b)]]:
			_cloud.material.set_shader_parameter(q[0], q[1])
	_look.visible = _look_k > 0.01 and rig != null and not m.dead
	if _look.visible:
		var c := at(of.top)
		var rx: float = (of.top_r + 0.3) * 45.25
		_look.polygon = PackedVector2Array([c + Vector2(-rx, -rx * 0.5), c + Vector2(rx, -rx * 0.5), c + Vector2(rx, rx * 0.5), c + Vector2(-rx, rx * 0.5)])
		var e := PackedVector2Array()
		for wg in [0, 1, 3, 2]:
			e.append(seen(rig, rig.on_wing(wg, 0.62, 0.17 if wg % 2 == 0 else 0.34)))
		for q in [["top", Vector4(c.x, c.y, rx, rx * 0.5)], ["eye", e], ["lamp", c], ["from", at(of.pos)], ["k", _look_k], ["t", clock]]:
			_look.material.set_shader_parameter(q[0], q[1])
	if of.move != "eyes" and of.move != "dive":
		_look_k = 0.0
	_mid.queue_redraw()
	_over.queue_redraw()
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


func _draw_now() -> void:
	if of == null:
		return
	# the holes her feet left
	for h in holes:
		var p := dot2(at(h[0]))
		var k := clampf(31.0 - float(h[1]), 0.0, 1.0)
		var u := float(h[2])
		# (a flat chip out of the flagstone: the stone's own colour in that light, its floor a tone under it, its far lip a tone over it, and a crack or two along the
		# way the joints run)
		var dark := Color(0.08, 0.07, 0.12, 0.34 * k)
		var pale := Color(1.0, 0.98, 0.95, 0.20 * k)
		var far := Vector2(2, -1) if u > PI else Vector2(-2, -1)
		draw_line(p, dot2(p + far * (13.0 + 3.0 * sin(u * 3.0))), Color(0.08, 0.07, 0.12, 0.22 * k), 2.0)
		if sin(u * 5.0) > 0.0:
			draw_line(p, dot2(p + Vector2(-far.x, 1) * 11.0), Color(0.08, 0.07, 0.12, 0.22 * k), 2.0)
		var wide := 14.0 + 4.0 * sin(u * 7.0)
		for i in 5:
			var y := (i - 2) * 2.0
			var w: float = snappedf(wide * [0.55, 0.9, 1.0, 0.8, 0.45][i], 2.0)
			var x := snappedf(3.0 * sin(u + i * 2.0), 2.0)
			draw_rect(Rect2(p + Vector2(x - w * 0.5, y), Vector2(w, 2)), dark)
			if i < 2:
				draw_rect(Rect2(p + Vector2(x - w * 0.5, y), Vector2(4, 2)), pale)
			if i == 4:
				draw_rect(Rect2(p + Vector2(x - w * 0.5, y + 2.0), Vector2(w, 2)), pale)
	for q in rubble:
		var p := dot2(at(q[0]))
		var s2 := snappedf(q[1], 2.0)
		draw_rect(Rect2(p + Vector2(-s2 * 0.4, 2), Vector2(s2 * 1.2, s2 * 0.5)), Color(INK, 0.35))
		draw_rect(Rect2(p - Vector2(s2 * 0.5, s2 * 0.3), Vector2(s2, s2 * 0.8)), STONE[0] * of.hour)
		draw_rect(Rect2(p - Vector2(s2 * 0.5, s2 * 0.6), Vector2(s2, s2 * 0.5)), STONE[2] * of.hour)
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
	# (where her tongue will lie)
	if not _curl.is_empty() and float(_curl[1]) > 0.01:
		var W: Array = _curl[0]
		for i in range(1, int(W.size() * clampf(float(_curl[1]) * 1.4, 0.0, 1.0))):
			_streak(W[i - 1], W[i], 0.20, 0.20, 0.50 * float(_curl[1]))
		_curl = []
	if not _roll.is_empty() and float(_roll[2]) > 0.01:
		var p: Vector2 = _roll[0]
		var d: Vector2 = _roll[1]
		_streak(p, p + d * 9.0 * float(_roll[2]), 1.9, 1.5, 0.34 * float(_roll[2]))
		_roll = []


## A point of her body, where it is seen.
func seen(rig, p: Vector3) -> Vector2:
	return at(rig.get_meta("at", m.world)) + (Rig.dot_of(p) - Vector2(Rig.AX, Rig.AY)) * of.grow


func _high(q: Array) -> Vector2:
	return at(q[0]) - Vector2(0, float(q[1]))


func _rope(a: Vector2, b: Vector2, sag: float, wide := 3.0) -> void:
	var pts := PackedVector2Array()
	for i in 13:
		var u := i / 12.0
		pts.append(a.lerp(b, u) + Vector2(0, sag * 4.0 * u * (1.0 - u) + sin(clock * 3.0 + u * 9.0) * 1.2))
	_mid.draw_polyline(pts, Color(0.10, 0.09, 0.17, 0.8), wide + 2.0)
	_mid.draw_polyline(pts, Color(0.86, 0.86, 0.95) * of.hour.lightened(0.45), wide)


func _draw_mid_now() -> void:
	if of == null:
		return
	# THE SILK, from battlement to battlement, knee high; cut, it falls to its two ends
	for q in of.ropes:
		var a := at(q[0]) - Vector2(0, 26)
		var b := at(q[1]) - Vector2(0, 26)
		if q[2]:
			_rope(a, b, 9.0)
		elif q[3] < 1.2:
			var c := at(q[4]) - Vector2(0, 18)
			var k := clampf(q[3] / 0.35, 0.0, 1.0)
			_mid.draw_line(a, c.lerp(a + Vector2(6, 40), k), Color(0.86, 0.86, 0.95, 1.0 - q[3] / 1.2), 2.0)
			_mid.draw_line(b, c.lerp(b + Vector2(-6, 40), k), Color(0.86, 0.86, 0.95, 1.0 - q[3] / 1.2), 2.0)
	if thread.size() == 2:
		_rope(at(thread[0]) - Vector2(0, 26), at(thread[1]) - Vector2(0, 70), 4.0)
	# HER COCOON: hung over the stones by its ropes, breathing, her light in it
	if of.cocoon.z > 0.01:
		var c := at(Vector2(of.cocoon.x, of.cocoon.y)) - Vector2(0, 175)
		var k: float = of.cocoon.z
		for i in 6:
			var e := at(of.top + Vector2.from_angle(of.ENDS[[0, 3, 4, 5, 6, 7][i]]) * (of.top_r + 0.1)) - Vector2(0, 26)
			_rope(e, c + Vector2(signf(e.x - c.x) * 40.0, 30.0 + 14.0 * i), 6.0, 3.0)
		# (wound silk, grey, thread over thread; the lamp lights it from below; she is a dark thing in it that fills it, and pushes)
		var T: float = of.t
		var cold: Color = of.hour.lightened(0.12)
		var push := Vector2(0.30 + 0.40 * GP_hash(int(T * 1.6), 3), 0.5 + 0.5 * sin(fposmod(T * 1.6, 1.0) * TAU - PI * 0.5))
		var side := 1.0 if int(T * 1.6) % 2 == 0 else -1.0
		var rows := 84
		for i in rows:
			var u := (i + 0.5) / rows
			var y := c.y - 168.0 + 336.0 * u
			# (a cord above, a heavy belly below its middle, a wrung end)
			var w := (9.0 + 92.0 * pow(maxf(0.0, sin(PI * pow(u, 1.25))), 0.9)) * k
			var swell := 17.0 * push.y * smoothstep(0.8, 2.5, T) * exp(-pow((u - push.x) / 0.085, 2.0))
			var l := w + (swell if side < 0.0 else 0.0) + 3.0 * GP_hash(i, 5)
			var r := w + (swell if side > 0.0 else 0.0) + 3.0 * GP_hash(i, 6)
			var lit := pow(u, 2.4)
			for j in 7:
				var x0 := lerpf(-l, r, j / 7.0)
				var x1 := lerpf(-l, r, (j + 1) / 7.0)
				var round_ := sin(PI * (j + 0.5) / 7.0)
				var wound := (0.10 if ((i + j * 3 * (1 if (i / 12) % 2 == 0 else -1)) % 9 + 9) % 9 < 2 else 0.0) - 0.07 * GP_hash(i * 7 + j, 8)
				var v := 0.30 + 0.34 * round_ + wound
				var tone := Color(v, v * 0.98, v * 0.97) * cold + Color(0.52, 0.30, 0.12) * lit * (0.30 + 0.6 * round_)
				# (her, folded in it)
				var in_x := absf((j + 0.5) / 7.0 - 0.5) * 2.0
				var her := smoothstep(0.95, 0.35, in_x + pow(absf(u - 0.56) * 2.1, 2.0)) * lerpf(0.25, 0.82, smoothstep(0.5, 4.6, T))
				tone = tone.lerp(Color(0.07, 0.055, 0.09), her)
				tone.a = 1.0
				_mid.draw_rect(Rect2(dot2(Vector2(c.x + x0, y)), Vector2(snappedf(x1 - x0, 2.0) + 2.0, 4)), tone)
		for i in 30:
			var u := (i + 1.5) / 33.0
			var w := (9.0 + 92.0 * pow(maxf(0.0, sin(PI * pow(u, 1.25))), 0.9)) * k
			var tilt := 34.0 * sin(i * 2.4)
			var y := c.y - 168.0 + 336.0 * u
			var g := 0.62 + 0.25 * GP_hash(i, 9)
			_mid.draw_line(dot2(Vector2(c.x - w, y - tilt * 0.5)), dot2(Vector2(c.x + w, y + tilt * 0.5)), Color(g * cold.r + 0.3 * u * u, g * cold.g + 0.17 * u * u, g * cold.b, 0.75), 2.0)
			if i % 4 == 0:
				# (a loose end)
				var e := Vector2(c.x + (w if i % 8 == 0 else -w), y)
				_mid.draw_line(e, e + Vector2(signf(e.x - c.x) * 10.0 + 5.0 * sin(clock * 1.7 + i), 22.0), Color(g * cold.r, g * cold.g, g * cold.b, 0.7), 2.0)
		# (her eyes through it; then a foot, and another)
		var see := smoothstep(2.8, 3.6, T)
		for e in [-1.0, 1.0]:
			var q := dot2(c + Vector2(24.0 * e, 62.0))
			_mid.draw_rect(Rect2(q - Vector2(9, 6), Vector2(18, 12)), Color(0.86, 0.24, 0.48, 0.55 * see))
			_mid.draw_rect(Rect2(q - Vector2(6, 4), Vector2(12, 8)), Color(0.03, 0.025, 0.06, see))
		for q in [[3.7, 1.0, -30.0], [4.15, -1.0, 20.0], [4.5, 1.0, 58.0]]:
			var o := smoothstep(q[0], q[0] + 0.12, T)
			if o > 0.0:
				var r0: Vector2 = c + Vector2(70.0 * q[1], q[2])
				var r1: Vector2 = r0 + Vector2(62.0 * q[1], -44.0) * o
				var r2: Vector2 = r1 + Vector2(30.0 * q[1], 74.0) * o
				_mid.draw_polyline(PackedVector2Array([r0, r1, r2]), Color(0.55, 0.14, 0.32), 12.0)
				_mid.draw_polyline(PackedVector2Array([r0, r1, r2]), Color(0.09, 0.07, 0.11), 9.0)
				_mid.draw_line(r0 - Vector2(0, 3), r1 - Vector2(0, 3), Color(0.42, 0.34, 0.38), 2.0)
	# HER TONGUE: a dark spring with a lit back
	if of.tongue.size() > 1:
		var pts := PackedVector2Array()
		for q in of.tongue:
			pts.append(_high(q))
		_mid.draw_polyline(pts, Color(0.55, 0.14, 0.32), 14.0 * of.grow)
		_mid.draw_polyline(pts, Color(0.05, 0.035, 0.08), 11.0 * of.grow)
		_mid.draw_polyline(pts, Color(0.32, 0.24, 0.28), 6.0 * of.grow)
		var up := PackedVector2Array()
		for q in pts:
			up.append(q - Vector2(0, 2))
		_mid.draw_polyline(up, Color(0.70, 0.58, 0.60), 2.0)


## Over her dust: her eyes, and nothing else of her.
func _draw_over() -> void:
	if of == null or _cloud_k < 0.3 or m.dead:
		return
	var rig = m.get_meta("moth_rig") if m.has_meta("moth_rig") else null
	if rig == null:
		return
	for s in [-1.0, 1.0]:
		var p := dot2(seen(rig, rig.bone(Rig.B_HEAD) * Vector3(24, 4, 24.0 * s)))
		var k := clampf(_cloud_k * 1.6 - 0.4, 0.0, 1.0)
		for q in [[17.0, Color(0.34, 0.28, 0.38, 0.8 * k)], [13.0, Color(0.86, 0.24, 0.48, k)], [11.0, Color(0.03, 0.025, 0.06, k)]]:
			_over.draw_circle(p, q[0], q[1], true, -1.0, false)
		_over.draw_rect(Rect2(p + Vector2(-6, -7), Vector2(4, 4)), Color(0.97, 0.95, 1.0, k))


## One of the small moths: two wings that beat, a dark body between.
func _moth(c: CanvasItem, p: Vector2, way: float, big: float, own: float, col: Color) -> void:
	var f := absf(sin(clock * 17.0 + own * 7.0)) * 0.8 + 0.2
	var u := Vector2(cos(way), sin(way) * 0.7)
	for s in [-1.0, 1.0]:
		var n: Vector2 = Vector2(-u.y, u.x) * s * big * f + Vector2(0, -big * (1.0 - f) * 0.8)
		var C := col if s < 0.0 else col.darkened(0.22)
		var tip := p + u * big * 0.5 + n
		var low := p - u * big * 0.55 + n * 0.7
		c.draw_primitive(PackedVector2Array([p + u * big * 0.3, tip, p - u * big * 0.15]), PackedColorArray([C, C, C]), PackedVector2Array())
		c.draw_primitive(PackedVector2Array([p + u * big * 0.05, low, p - u * big * 0.45]), PackedColorArray([C, C, C]), PackedVector2Array())
	c.draw_line(p - u * big * 0.5, p + u * big * 0.45, Color(0.14, 0.11, 0.20), 2.0)


## How many small moths are ever in the air at once.
static func most() -> int:
	return 42 if Rig.LIGHT else 84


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


func _draw_air_now() -> void:
	if of == null:
		return
	var n := most()
	# (to her light: from everywhere, round her and round her)
	if of.belly > 0.05:
		for i in n / 2:
			var own := fposmod(i * 0.618, 1.0)
			var a := clock * (0.9 + own) + i * 2.4
			var r := lerpf(9.0, 1.4 + 2.6 * own, clampf(of.belly * 1.4 - own * 0.4, 0.0, 1.0))
			var p := at(of.pos + Vector2(cos(a), sin(a)) * r) - Vector2(0, 60.0 + 120.0 * own + 22.0 * sin(clock * 3.0 + i))
			_moth(_air, p, a + PI * 0.5, 11.0 + 6.0 * own, i, Color(1.0, 0.84, 0.56))
	# (the river: each keeps its place behind her)
	if of.trail.size() > 4:
		var col: Color = Color(0.93, 0.88, 0.93) * of.hour.lightened(0.62)
		for i in n:
			var own := fposmod(i * 0.618, 1.0)
			var late := lerpf(of.RIVER[0], of.RIVER[1], own)
			var j: int = -1
			for q in range(of.trail.size() - 1, 0, -1):
				if of.trail[q][1] >= late:
					j = q
					break
			if j < 1:
				continue
			var A: Vector2 = of.trail[j][0]
			var d: Vector2 = A - of.trail[j - 1][0]
			var side := d.normalized().orthogonal() * (fposmod(i * 0.377, 1.0) - 0.5) * 2.1
			var e := d.normalized()
			_moth(_air, at(A + side) - Vector2(0, 12.0 + 70.0 * fposmod(i * 0.213, 1.0) + 10.0 * sin(clock * 5.0 + i)), Vector2((e.x - e.y), (e.x + e.y) * 0.5).angle(), 11.0 + 7.0 * fposmod(i * 0.77, 1.0), i, Color(col, 1.0))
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
			4:
				_flame(_air, p, 0.9, 1.0)
			5:
				var w5 := Vector2.from_angle(float(b[8]) + b[6] * 4.0)
				_air.draw_line(p, p + dot2(w5 * b[4]), Color(0.88, 0.88, 0.96, left), 2.0)
			6:
				var w6 := Vector2.from_angle(float(b[8]) + b[6] * 2.0)
				_air.draw_line(p, p + dot2(w6 * b[4]), Color(STONE[int(b[8] * 7.0) % 2].darkened(0.45), left), 2.0)
			3:
				_air.draw_rect(Rect2(p, Vector2(1, 1) * (4.0 if left > 0.6 else 2.0)), FIRE[2 if left > 0.6 else 1])


func _draw_glow_now() -> void:
	var T: Texture2D = Glow.tex()
	var rig = m.get_meta("moth_rig") if m != null and is_instance_valid(m) and m.has_meta("moth_rig") else null
	if of != null and of.belly > 0.02 and rig != null:
		var p := seen(rig, rig.bone(Rig.B_AB + 3).origin) + Vector2(0, 10)
		for q in [[300.0, 0.34], [120.0, 0.55], [56.0, 0.6]]:
			_glow.draw_texture_rect(T, Rect2(p - Vector2(q[0], q[0] * 0.8), Vector2(q[0] * 2.0, q[0] * 1.6)), false, Color(0.95, 0.50, 0.17, q[1] * of.belly * (1.0 + 0.06 * sin(clock * 13.0))))
	if of != null and of.cocoon.z > 0.01:
		var p := at(Vector2(of.cocoon.x, of.cocoon.y)) - Vector2(0, 170)
		_glow.draw_texture_rect(T, Rect2(p + Vector2(-110, 10), Vector2(220, 170)), false, Color(0.55, 0.28, 0.10, 0.22))
	if of != null and sipping > 0.01 and of.tongue.size() > 2:
		# (the flame going up it, swallow by swallow)
		for i in of.tongue.size():
			var u: float = float(i) / of.tongue.size()
			var k := maxf(0.0, sin((u + clock * 1.9) * TAU * 1.5)) * sipping
			var p := _high(of.tongue[i])
			_glow.draw_texture_rect(T, Rect2(p - Vector2(26, 26), Vector2(52, 52)), false, Color(1.0, 0.6, 0.22, 0.8 * k))
	if held > 0.02 and m.mgr.hero != null:
		var p := at(m.mgr.hero.world) - Vector2(0, 26)
		for i in 3:
			var r := (62.0 - 14.0 * i) * (1.25 - 0.45 * held)
			_glow.draw_arc(p, r, 0.0, TAU, 40, Color(0.9, 0.28, 0.55, 0.75 * held), 2.0)
	for f in fires:
		var k := clampf(f[1] / 0.25, 0.0, 1.0) * clampf((FIRE_LONG - f[1]) / 0.9, 0.0, 1.0)
		var p := at(f[0]) - Vector2(0, 8)
		_glow.draw_texture_rect(T, Rect2(p - Vector2(90, 50), Vector2(180, 100)), false, Color(0.75, 0.30, 0.08, 0.5 * k))
	if float(_flare[1]) > 0.01:
		var p := at(_flare[0]) - Vector2(0, 62)
		var r := 190.0 + 12.0 * sin(clock * 21.0)
		_glow.draw_texture_rect(T, Rect2(p - Vector2(r, r * 0.8), Vector2(r * 2.0, r * 1.6)), false, Color(0.9, 0.45, 0.12, 0.62 * float(_flare[1])))


func _draw() -> void:
	var us := Time.get_ticks_usec()
	_draw_now()
	if of != null:
		of.cost[2] += Time.get_ticks_usec() - us


func _draw_air() -> void:
	var us := Time.get_ticks_usec()
	_draw_air_now()
	if of != null:
		of.cost[2] += Time.get_ticks_usec() - us


func _draw_glow() -> void:
	var us := Time.get_ticks_usec()
	_draw_glow_now()
	if of != null:
		of.cost[2] += Time.get_ticks_usec() - us


func _draw_mid() -> void:
	var us := Time.get_ticks_usec()
	_draw_mid_now()
	if of != null:
		of.cost[2] += Time.get_ticks_usec() - us
