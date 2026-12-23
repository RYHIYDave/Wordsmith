## THE KING'S TOMB ANEW (src/art/king_tomb.ts painted it, tools/godot_king_tomb.ts baked it: assets/prison_anew/), floor 1 under one
## moon. Behind PRISON_ANEW, off (`--prisonanew=1`): off, nothing here is ever made. STEP 1, FOUR STILLS: only the four places of
## tools/godot_king_tomb_views.ts are painted; `show_view` lays one (check_prison.gd), and the floor's look of today is put out of sight whole.
##   THE DEEP: two pictures laid end to end under everything, each sliding slower than he goes.
##   THE GROUND and WHAT STANDS: pictures of numbers, coloured by one row of colours (tones.png). A wall between him and the eye is
##     seen through in one soft window round him, as today.
##   WHAT MOVES IS IN THE SAME LIGHT: `floor` says of each eighth of a tile whether the moon falls on it, how warm it is and whether it
##     is water. He and every monster are tinted by it, throw their own picture as a long shadow where the moon falls, and stand
##     upside down in water.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const DIR := "res://assets/prison_anew/"
static var ON := false
## The light's way over the floor for each unit it falls (king_tomb.ts AX, AY), and the dots of a unit of height.
static var FALL := Vector2(1.25, -0.52)
const ZPX := 39.2
const CULL := 14
static var IN_SHADE := Color(0.86, 0.87, 1.08)
static var IN_MOON := Color(1.24, 1.23, 1.18)
## (which place: floor 2, the Headsman's yard, lies under the open sky)
var yard := false
var _clouds: Image
var _clouds_tex: Texture2D
## (how far the clouds' shadows have run over the place, in its dots; how thick a cloud must be to throw one)
var run := Vector2(900, 200)
const RUN := Vector2(58, 11)
const CLOUDY := 0.6

var main = null
var hero = null
var monsters = null
var stands: Node2D
var view := ""
var _t := 0.0
var _tones: Texture2D
var _under: Node2D
var _cast: Node2D
var _air: Node2D
var _deep: Array = []
var _made: Array = []
var _stand_mat: ShaderMaterial
var _cast_mat: ShaderMaterial
var _twin_mat: ShaderMaterial
var _floor: Image
var _clouded: Array = []
var _floor_at := Vector2.ZERO
var _floor_n := 1
var _shades := {}
var _lit := {}
var _lamps: Array = []
var _motes: Array = []
var _pool: Sprite2D

## A CLOUD BEFORE THE MOON (the open floors): torn clouds run over the place, and what the moon lit falls back while one is there. The
## colours' second row is the same dots in a cloud's shade; `clouds` how thick they are, closing on itself; `run` how far they have gone.
const CLOUD_FN := """
uniform sampler2D clouds : filter_linear, repeat_enable;
uniform float cloudy = 0.0;
uniform vec2 run = vec2(0.0);
bool clouded(vec2 w) { return cloudy > 0.0 && texture(clouds, (floor(w / 2.0) * 2.0 - run) / vec2(2300.0, 1150.0)).r > cloudy; }
"""
const NUMBERS := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
uniform vec3 him = vec3(0.0);
uniform float window = 0.0;
varying vec2 at;
varying flat float deep;
//CLOUD
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; deep = MODEL_MATRIX[3].y; }
void fragment() {
	int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	vec4 c = texelFetch(tones, ivec2(n, clouded(at) ? 1 : 0), 0);
	if (n == 0) { c = vec4(0.0); }
	else if (window > 0.0 && deep > him.z + 3.0) {
		float q = length((at - him.xy) / vec2(78.0, 92.0));
		c.a = mix(0.2, 1.0, smoothstep(0.55, 1.0, q));
	}
	COLOR = c;
}
"""
## A deep's picture laid end to end, held to its own dots.
const DEEP := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
uniform vec2 slid = vec2(0.0);
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	ivec2 s = textureSize(TEXTURE, 0);
	ivec2 p = ivec2(floor(at + slid));
	p = ((p % s) + s) % s;
	int n = int(texelFetch(TEXTURE, p, 0).r * 255.0 + 0.5);
	COLOR = n == 0 ? vec4(0.0) : texelFetch(tones, ivec2(n, 0), 0);
}
"""
## THE OPEN FLOORS' FAR PICTURE (yard_deep.ts): closes on itself from left to right, ends above and below; clouds run in its sky, thin
## ones pale, thick ones dark with an edge of the moon's light, and pass before the moon.
const SKY := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
uniform sampler2D clouds : filter_linear, repeat_enable;
uniform vec2 slid = vec2(0.0);
uniform vec2 moon = vec2(420.0, 250.0);
uniform int skies = 31;
uniform float run = 0.0;
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	ivec2 s = textureSize(TEXTURE, 0);
	vec2 q = floor(at + slid);
	ivec2 p = ivec2(((int(q.x) % s.x) + s.x) % s.x, clamp(int(q.y), 0, s.y - 1));
	int n = int(texelFetch(TEXTURE, p, 0).r * 255.0 + 0.5);
	vec3 c = texelFetch(tones, ivec2(n, 0), 0).rgb;
	if (n <= skies) {
		vec2 g = floor(vec2(p) / 2.0) * 2.0;
		float d = texture(clouds, vec2((g.x - run) / 896.0, g.y / 330.0)).r;
		float up = texture(clouds, vec2((g.x - run) / 896.0, (g.y - 9.0) / 330.0)).r;
		float m = clamp(1.0 - distance(g, moon) / 330.0, 0.0, 1.0);
		float thin = 0.54 + 0.05 * m;
		if (d > thin) {
			vec3 dark = mix(vec3(0.10, 0.145, 0.275), vec3(0.23, 0.28, 0.40), floor(m * 5.0) / 5.0);
			vec3 edge = mix(vec3(0.19, 0.26, 0.41), vec3(0.88, 0.85, 0.70), floor(m * m * 6.0) / 6.0);
			c = d < thin + 0.035 || (up < thin && d < thin + 0.07) ? edge : d < thin + 0.1 ? mix(dark, edge, 0.3) : dark;
		}
	}
	COLOR = vec4(c, 1.0);
}
"""
## A figure's own picture on the floor: `water` 0, its shadow, where the moon would fall; 1, itself upside down, where water lies.
const CAST := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D ground : filter_nearest;
uniform vec3 from = vec3(0.0, 0.0, 48.0);
uniform float water = 0.0;
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	vec2 w = floor(at) + 0.5;
	vec2 p = vec2(w.x / 32.0 + w.y / 16.0, w.y / 16.0 - w.x / 32.0) * 0.5;
	vec4 g = texture(ground, (p - from.xy) / from.z);
	if (water > 0.5) COLOR = vec4(c.rgb * vec3(0.42, 0.55, 0.85) + vec3(0.02, 0.05, 0.12), step(0.5, c.a) * 0.62 * step(0.5, g.b));
	else COLOR = vec4(0.15, 0.17, 0.36, step(0.5, c.a) * step(0.5, g.r) * (1.0 - g.b) * 0.92);
}
"""


func _picture(f: String) -> Texture2D:
	return ImageTexture.create_from_image(_image(f))


func _image(f: String) -> Image:
	var i := Image.new()
	i.load_png_from_buffer(FileAccess.get_file_as_bytes(DIR + f + ".png"))
	return i


func _mat(code: String) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = code.replace("//CLOUD", CLOUD_FN)
	if code != CAST:
		m.set_shader_parameter("tones", _tones)
	if code == NUMBERS and yard:
		m.set_shader_parameter("clouds", _clouds_tex)
		m.set_shader_parameter("cloudy", CLOUDY)
		_clouded.append(m)
	return m


## Laid under and among what main.gd has built of the floor: `place`, the node all of it is in; `back`, its lowest layer.
func lay(place: Node2D, back: Node2D) -> void:
	FALL = Vector2(1.9, -0.9) if yard else Vector2(1.25, -0.52)
	IN_SHADE = Color(0.8, 0.88, 1.08) if yard else Color(0.86, 0.87, 1.08)
	IN_MOON = Color(1.2, 1.18, 1.06) if yard else Color(1.24, 1.23, 1.18)
	_tones = _picture("yard_tones" if yard else "tones")
	if yard:
		_clouds = _image("yard_clouds")
		_clouds.convert(Image.FORMAT_R8)
		_clouds_tex = ImageTexture.create_from_image(_clouds)
		var s := Polygon2D.new()
		s.polygon = PackedVector2Array([Vector2(-900, -520), Vector2(900, -520), Vector2(900, 520), Vector2(-900, 520)])
		s.texture = _one_byte("yard_deep")
		s.material = _mat(SKY)
		s.material.set_shader_parameter("tones", _picture("yard_deep_tones"))
		s.material.set_shader_parameter("clouds", _clouds_tex)
		place.add_child(s)
		place.move_child(s, back.get_index())
		_deep.append([s, 0.0, Vector2.ZERO])
	for f in [] if yard else ["deep_far", "deep_near"]:
		var s := Polygon2D.new()
		s.polygon = PackedVector2Array([Vector2(-900, -520), Vector2(900, -520), Vector2(900, 520), Vector2(-900, 520)])
		s.texture = _one_byte(f)
		s.material = _mat(DEEP)
		place.add_child(s)
		place.move_child(s, back.get_index() + _deep.size())
		_deep.append([s, 0.5 if f == "deep_far" else 0.26, Vector2(342, 61) if f == "deep_far" else Vector2(-188, 123)])
	_under = Node2D.new()
	place.add_child(_under)
	place.move_child(_under, _deep[-1][0].get_index() + 1)
	_cast = Node2D.new()
	place.add_child(_cast)
	place.move_child(_cast, stands.get_index())
	_air = Node2D.new()
	_air.z_index = 2
	_air.draw.connect(_draw_air)
	place.add_child(_air)
	_stand_mat = _mat(NUMBERS)
	_stand_mat.set_shader_parameter("window", 1.0)
	_cast_mat = _mat(CAST)
	_twin_mat = _mat(CAST)
	_twin_mat.set_shader_parameter("water", 1.0)


func _one_byte(f: String) -> Texture2D:
	var i := _image(f)
	i.convert(Image.FORMAT_R8)
	return ImageTexture.create_from_image(i)


## One of the four places, laid; today's look out of sight.
func show_view(name: String) -> void:
	for n in _made:
		n.queue_free()
	_made = []
	_clouded = _clouded.filter(func(m): return m == _stand_mat)
	view = name
	var J: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DIR + name + ".json"))
	var g := Sprite2D.new()
	g.texture = _one_byte(name + "_g")
	g.centered = false
	g.position = Vector2(J["x"], J["y"])
	g.material = _mat(NUMBERS)
	_under.add_child(g)
	_made.append(g)
	var sheet := _one_byte(name + "_s")
	for p in J["pieces"]:
		var s := Sprite2D.new()
		s.texture = sheet
		s.centered = false
		s.region_enabled = true
		s.region_rect = Rect2(p[0], p[1], p[2], p[3])
		s.position = Vector2(0, float(p[6]) * Iso.HH)
		s.offset = Vector2(p[4], p[5]) - s.position
		s.material = _stand_mat
		s.set_meta("anew", true)
		stands.add_child(s)
		_made.append(s)
	_floor = _image(name + "_f")
	_floor_at = Vector2(J["floor"][0], J["floor"][1])
	_floor_n = int(J["floor"][2])
	for m in [_cast_mat, _twin_mat]:
		m.set_shader_parameter("ground", ImageTexture.create_from_image(_floor))
		m.set_shader_parameter("from", Vector3(_floor_at.x, _floor_at.y, _floor_n / 8.0))
	_lamps = []
	for l in J["lamps"]:
		var f := Node2D.new()
		var at := Iso.to_screen(l[0], l[1]) - Vector2(0, float(l[2]) * ZPX)
		f.position = Vector2(0, (float(l[0]) + float(l[1]) + 0.3) * Iso.HH)
		f.set_meta("anew", true)
		f.draw.connect(_draw_flame.bind(f, at - f.position, float(l[3]), at.x))
		stands.add_child(f)
		_made.append(f)
		_lamps.append(f)
	for w in J.get("ways", []):
		var n := Node2D.new()
		n.position = Iso.to_screen(w[0], w[1])
		n.draw.connect(_draw_way.bind(n))
		_under.add_child(n)
		_made.append(n)
		_lamps.append(n)
	_lay_motes()
	_today_away()


## What the floor shows of itself today is not drawn: its look whole, and what doors, chests and lights add to it.
func _today_away() -> void:
	if main.look != null:
		main.look.set_cull(CULL)
	get_viewport().canvas_cull_mask &= ~(1 << CULL)
	for n in stands.get_children():
		if n == hero or n.has_meta("anew") or ("state" in n and "world" in n):
			continue
		if n is CanvasItem:
			n.visibility_layer = 1 << CULL
	for n in [main.look._grade] + main.look._glows1 if main.look != null else []:
		if n != null and is_instance_valid(n):
			n.visibility_layer = 1 << CULL
	if main._hero_light != null and is_instance_valid(main._hero_light) and main._hero_light is CanvasItem:
		main._hero_light.visibility_layer = 1 << CULL
	main._veil.material.set_shader_parameter("veil_a", 0.0)
	main._veil.material.set_shader_parameter("deep", 0.12)


## Of a place on the floor: the moon, the warmth, water.
func at_floor(w: Vector2) -> Color:
	var p := (w - _floor_at) * 8.0
	if _floor == null or p.x < 0 or p.y < 0 or p.x >= _floor_n or p.y >= _floor_n:
		return Color(0, 0, 0)
	var c := _floor.get_pixel(int(p.x), int(p.y))
	if yard and c.r > 0.0:
		var q := (Iso.to_screen(w.x, w.y) - run) / Vector2(2300, 1150) * Vector2(_clouds.get_size())
		if _clouds.get_pixel(posmod(int(q.x), _clouds.get_width()), posmod(int(q.y), _clouds.get_height())).r > CLOUDY:
			c.r = 0.25
	return c


func _process(dt: float) -> void:
	_t += dt
	if hero == null or not is_instance_valid(hero) or view == "":
		return
	var mid: Vector2 = get_viewport().get_canvas_transform().affine_inverse() * (get_viewport_rect().size * 0.5)
	mid = mid.round()
	if yard:
		# (today's floor 2 sets the dark round the glass by where he is, each frame: main.gd, look.gd vignette_now)
		main._veil.material.set_shader_parameter("deep", 0.1)
		main._veil.material.set_shader_parameter("veil_a", 0.0)
		run += RUN * dt
		for m in _clouded:
			m.set_shader_parameter("run", run.round())
		var sky: Polygon2D = _deep[0][0]
		sky.position = mid
		# (the moon a hand in from the glass's left edge, a third down; it hardly moves as he goes)
		sky.material.set_shader_parameter("slid", Vector2(820.0 + mid.x * 0.035, 330.0 + clampf(mid.y - 700.0, -200.0, 3000.0) * 0.03).round())
		sky.material.set_shader_parameter("run", _t * 9.0 + 300.0)
	for d in [] if yard else _deep:
		d[0].position = mid
		d[0].material.set_shader_parameter("slid", (mid * (1.0 - float(d[1])) + d[2]).round())
	var hp := Iso.to_screen(hero.world.x, hero.world.y)
	_stand_mat.set_shader_parameter("him", Vector3(hp.x, hp.y - 34.0, hp.y))
	var seen := {}
	_light_one(hero, dt, seen)
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and not m.dead and m.seen and m.is_visible_in_tree() and m.world.distance_to(hero.world) < 26.0:
				_light_one(m, dt, seen)
	for k in _shades.keys():
		if not seen.has(k):
			for s in _shades[k]:
				s.queue_free()
			_shades.erase(k)
	for f in _lamps:
		f.queue_redraw()
	_air.queue_redraw()


## One figure in this light: its tint, its shadow, itself in the water.
func _light_one(m, dt: float, seen: Dictionary) -> void:
	var spr: Sprite2D = m._sprite
	if spr == null or not spr.visible:
		return
	var id: int = m.get_instance_id()
	seen[id] = true
	# (the light on him: at his feet, his middle, his head)
	var k := 0.0
	for z in [0.05, 0.7, 1.3]:
		k += at_floor(m.world + FALL * float(z)).r / 3.0
	var warm := at_floor(m.world).g
	var want := IN_SHADE.lerp(IN_MOON, k) + Color(0.42, 0.14, -0.22, 0.0) * warm
	var now: Color = _lit.get(id, want)
	now = now.lerp(want, minf(1.0, dt * 12.0))
	_lit[id] = now
	spr.modulate = Color(now.r, now.g, now.b, spr.modulate.a)
	if not _shades.has(id):
		var two: Array = []
		for mat in [_twin_mat, _cast_mat]:
			var s := Sprite2D.new()
			s.material = mat
			_cast.add_child(s)
			two.append(s)
		_shades[id] = two
	var foot := Iso.to_screen(m.world.x, m.world.y)
	var place: Transform2D = _cast.global_transform.affine_inverse() * spr.global_transform
	var home := Transform2D(0.0, -foot) * place
	for i in 2:
		var s: Sprite2D = _shades[id][i]
		s.texture = spr.texture
		s.region_enabled = spr.region_enabled
		s.region_rect = spr.region_rect
		s.hframes = spr.hframes
		s.vframes = spr.vframes
		s.frame = spr.frame
		s.offset = spr.offset
		s.centered = spr.centered
		s.flip_h = spr.flip_h
		# (its height goes along the light, its breadth across it)
		s.transform = (Transform2D(Vector2(1, 0), Vector2(0, -1), foot) if i == 0 else Transform2D(Vector2(-0.37, 0.45), Vector2(-(FALL.x - FALL.y) * 32.0, -(FALL.x + FALL.y) * 16.0) / ZPX, foot)) * home


## THE WAYPOINT'S OWN LIGHT, cyan, let into the stone: two rings and eight marks, breathing.
func _draw_way(n: Node2D) -> void:
	var b := 0.72 + 0.28 * sin(_t * 1.8)
	for i in 72:
		var a := i * TAU / 72.0
		for q in [[0.8, 0.95], [0.4, 0.75]]:
			if (i % 9 == 0 and q[0] > 0.5) or (i % 6 == 0 and q[0] < 0.5):
				continue
			n.draw_rect(Rect2((Vector2(cos(a) - sin(a), (cos(a) + sin(a)) * 0.5) * 32.0 * float(q[0])).round() - Vector2(1, 3), Vector2(2, 2)), Color(0.36, 0.95, 1.0, b * float(q[1])))
	for i in 8:
		var a := i * TAU / 8.0 + 0.4
		n.draw_rect(Rect2((Vector2(cos(a) - sin(a), (cos(a) + sin(a)) * 0.5) * 32.0 * 0.6).round() - Vector2(2, 3), Vector2(4, 2)), Color(0.75, 1.0, 1.0, b))


# --- what burns, and what floats in the light ---

const FIRE := [Color("#b03a20"), Color("#f6882e"), Color("#ffd67a"), Color("#fffce8")]


## A flame of torn tongues, eight pictures a second.
func _draw_flame(f: Node2D, at: Vector2, k: float, seed: float) -> void:
	var n := int(_t * 9.0 + seed)
	for c in 4:
		var wide: float = [7.0, 5.0, 3.0, 1.0][c] * k
		var high: float = [23.0, 16.0, 10.0, 5.0][c] * k
		for x in range(-int(wide), int(wide) + 1, 2):
			var e := 1.0 - absf(x) / (wide + 1.0)
			var h := high * e * (0.55 + 0.75 * _rand(x + 40, n)) + 2.0
			var lean := roundf(_rand(n, 3) * 2.0 - 1.0) * 2.0
			if yard:
				lean += roundf((0.6 + 0.5 * sin(_t * 2.3 + seed) + 0.4 * _rand(n, 5)) * 3.0) * 2.0 * k
			f.draw_rect(Rect2((at + Vector2(x - 1, -h * 0.55)).round(), Vector2(2, h * 0.55 + 2.0)), FIRE[c])
			f.draw_rect(Rect2((at + Vector2(x - 1 + lean, -h)).round(), Vector2(2, h * 0.5)), FIRE[c])
	# (a spark now and then)
	var s := fposmod(_t * 0.9 + seed, 1.0)
	f.draw_rect(Rect2((at + Vector2(sin(seed + floor(_t * 0.9 + seed) * 5.0) * 9.0 * s, -20.0 - s * 34.0)).round(), Vector2(2, 2)), Color(1.0, 0.7, 0.3, 1.0 - s))


static func _rand(a: int, b: int) -> float:
	return fposmod(sin(a * 12.9898 + b * 78.233) * 43758.5453, 1.0)


func _lay_motes() -> void:
	_motes = []
	for i in 0 if yard else 2600:
		var p := _floor_at + Vector2(_rand(i, 1), _rand(i, 2)) * (_floor_n / 8.0)
		var z := 0.2 + 3.6 * _rand(i, 3)
		if at_floor(p + FALL * z).r > 0.5:
			_motes.append([p, z, _rand(i, 4)])


## Dust in the light, and a drip that flashes as it falls through it.
func _draw_air() -> void:
	var here: Vector2 = hero.world
	if yard:
		# (the wind: straw and leaves driven low over the stones, all one way, turning as they go)
		var mid: Vector2 = Iso.to_screen(here.x, here.y)
		for i in 26:
			var v := 130.0 + 120.0 * _rand(i, 7)
			var x := fposmod(_rand(i, 8) * 1500.0 + _t * v - mid.x, 1500.0) - 750.0
			var y := fposmod(_rand(i, 9) * 800.0 + _t * v * 0.2 - mid.y, 800.0) - 400.0 - absf(sin(_t * (1.2 + _rand(i, 6)) + i)) * 14.0
			var a := int(_t * 9.0 + i) % 4
			_air.draw_rect(Rect2((mid + Vector2(x, y)).round(), [Vector2(5, 1), Vector2(3, 2), Vector2(2, 3), Vector2(3, 1)][a]), Color(0.72, 0.62, 0.42, 0.75) if i % 3 else Color(0.36, 0.33, 0.42, 0.8))
		return
	for m in _motes:
		if m[0].distance_squared_to(here) > 330.0:
			continue
		var r: float = m[2]
		var at := Iso.to_screen(m[0].x + sin(_t * 0.3 + r * 40.0) * 0.25, m[0].y) - Vector2(0, float(m[1]) * ZPX + sin(_t * 0.5 + r * 20.0) * 5.0)
		if r > 0.965:
			var z := fposmod(_t * 0.7 + r * 90.0, 1.6) * 5.0
			at = Iso.to_screen(m[0].x, m[0].y) - Vector2(0, maxf(0.0, 4.0 - z) * ZPX)
			_air.draw_rect(Rect2(at.round(), Vector2(2, 10 if z < 4.0 else 2)), Color(0.86, 0.95, 1.0, 0.9 if z < 4.6 else 0.0))
			continue
		var big := 2.0 if r > 0.5 else 1.0
		_air.draw_rect(Rect2(at.round(), Vector2(big, big)), Color(0.86, 0.92, 1.0, 0.16 + 0.44 * absf(sin(_t * 0.6 + r * 60.0))))
