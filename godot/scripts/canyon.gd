## THE SLOT CANYON, the desert's second floor (src/art/canyon_slot.ts made its rock, tools/godot_canyon.ts baked it: assets/canyon/).
## Behind desert.gd DESERT: off, nothing here is ever made (`--desert=1 --place=canyon`; main.gd _build).
##   THE ROCK is a picture of numbers, not of colours (rock, light, height, runnel): ROCK_SHADER makes the colours as it draws, so that
##     the sun's shafts light the true wall and floor they fall on, and one picture serves by day and in the rain.
##   THE SHAFTS: `beams`, each a round on the floor and a slanting pillar of light over it; whoever walks through one is lit by it.
##   THE TURN: `dark` (0 the day, 1 the storm), `out` (how far the shafts have gone out, from the way in to the hall), `climb`
##     (how high the runnels have climbed). The rain and the runnels are drawn by their shaders; nothing is moved by the script.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const DIR := "res://assets/canyon/"
## how many shafts may be near the screen at once; how far a shaft leans for each tile it climbs (tiles: to the left, on the screen)
const MOST := 5
const LEAN := Vector2(-0.24, 0.24)
const ZPX := 39.2
## how high the shafts reach, tiles
const HIGH := 11.0

var hero = null
var monsters = null
var flats: Node2D
var stands: Node2D
var land := {}
var dark := 0.0
var out := 0.0
var climb := 0.0
## how fast the runnels run, and which way (the flood spirit draws them back: flood_spirit.gd)
var flow := 1.0
## (rain in sheets: how many times as much of it)
var pour := 1.0
## THE STORM'S OWN DAY (the flood spirit's fight sets them: flood_spirit.gd _lay_in; 0, and the canyon is as it was): how much of a cold
## grey-green light falls in from above and lies on the wet floor; lightning, 1 while it lights the hall
var grey := 0.0
var bolt := 0.0
var _ran := 40.0
var beams: Array = []
## where the spirit stands (its lamp lights the floor round it), and how strongly
var lamp := Vector3(0, 0, 0)
var _t := 40.0
var _rock: ShaderMaterial
var _pieces: Array = []
var _rain: ShaderMaterial
var _rain_node: ColorRect


func _init() -> void:
	land = JSON.parse_string(FileAccess.get_file_as_string(DIR + "land.json"))
	for k in land["beams"]:
		for b in land["beams"][k]:
			beams.append({"at": Vector2(b[0], b[1]), "r": float(b[2]), "k": float(b[3])})


## (the floor is level: the desert's scripts ask)
func at(_x: float, _y: float) -> float:
	return 0.0


const ROCK_SHADER := """
shader_type canvas_item;
uniform sampler2D colours : filter_nearest;
uniform vec2 from;
uniform vec4 beam[5];
uniform vec2 hero;
uniform vec3 lamp;
uniform float dark = 0.0;
uniform float climb = 0.0;
uniform float now = 0.0;
uniform float ran = 0.0;
uniform float grey = 0.0;
uniform float bolt = 0.0;
const float TONES = 12.0;
varying vec2 at;
void vertex() { at = VERTEX; }
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float n2(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(r2(i), r2(i + vec2(1.0, 0.0)), f.x), mix(r2(i + vec2(0.0, 1.0)), r2(i + 1.0), f.x), f.y); }
void fragment() {
	vec4 t = texture(TEXTURE, UV);
	float row = floor(t.r * 255.0 / 20.0 + 0.5);
	float tone = t.g * 255.0 / 21.0;
	float z = t.b * 255.0 / 26.0;
	float run = (t.a * 255.0 - 8.0) / 247.0;
	vec2 p = floor(at) + from;
	float dith = (mod(floor(at.x) + floor(at.y), 2.0) - 0.5) * 0.45;
	// (where on the floor, and how high, this dot truly is)
	vec2 q = vec2(p.x / 32.0, (p.y + z * 39.2) / 16.0);
	vec2 w = vec2(q.x + q.y, q.y - q.x) * 0.5;
	float cut = row == 9.0 ? 0.35 : 1.0;
	float sun = 0.0;
	float warm = 0.0;
	vec2 foot = w - vec2(-0.24, 0.24) * z;
	for (int i = 0; i < 5; i++) {
		if (beam[i].w <= 0.0) continue;
		vec2 d = foot - beam[i].xy;
		float a = atan(d.y, d.x);
		float r = beam[i].z * (1.0 + 0.09 * sin(a * 3.0 + beam[i].x + now * 0.1) + 0.05 * sin(a * 7.0 + beam[i].y));
		float e = length(d) / r;
		sun = max(sun, e < 0.86 ? beam[i].w : (e < 1.0 ? beam[i].w * 0.62 : 0.0));
		// (the pool throws its own light up the walls about it)
		vec3 v = vec3(w - beam[i].xy, z * 0.8);
		warm += beam[i].w * beam[i].z * 2.9 / (1.0 + dot(v, v) * 0.34 / beam[i].z);
	}
	float near = (1.5 + 0.8 * grey) * exp(-dot(w - hero, w - hero) / 9.0) * exp(-z * z / 5.0);
	// (in the sun itself the rock's own tones still tell: never bleached to one)
	float l = sun > 0.0 ? tone + 4.6 * sun + 0.6 : tone + min(warm, 3.6) * cut + near * cut;
	vec3 to = vec3(w - lamp.xy, z - 3.0);
	l += lamp.z * 3.2 * cut / (1.0 + dot(to, to) * 0.05);
	vec3 day = texelFetch(colours, ivec2(int(clamp(floor(l + 0.5 + dith), 0.0, TONES - 1.0)), int(row)), 0).rgb;
	float lw = l - 0.4;
	vec3 wet = texelFetch(colours, ivec2(int(TONES) + int(clamp(floor(lw + 0.5 + dith), 0.0, TONES - 1.0)), int(row)), 0).rgb;
	vec3 c = mix(day, wet, dark);
	if (grey > 0.0 || bolt > 0.0) {
		// THE STORM'S DAY: cold, falling in from above: on the floor, on what looks up, less and less up into the dark
		bool flat_ = row == 8.0;
		float fall = flat_ ? 1.9 : (row == 9.0 ? 0.55 : 1.15 * smoothstep(9.5, 2.0, z) + 0.3);
		if (flat_) {
			// (it lies on the wet in long broken streaks)
			float lie = n2(vec2(p.x / 92.0 + 0.3 * sin(p.y * 0.05), p.y / 5.0 + now * 0.05)) * 0.62 + n2(vec2(p.x / 27.0 - now * 0.13, p.y / 3.0)) * 0.38;
			fall += lie > 0.66 ? 3.1 : (lie > 0.6 ? 1.3 : 0.0);
		}
		float lg = lw + near * 0.6 * grey + fall * grey + bolt * (row == 9.0 ? 1.6 : 4.2);
		vec3 g = texelFetch(colours, ivec2(int(TONES) + int(clamp(floor(lg + 0.5 + dith), 0.0, TONES - 1.0)), int(row)), 0).rgb;
		float lum = dot(g, vec3(0.3, 0.55, 0.15));
		g = mix(g, vec3(0.86, 1.06, 0.98) * (lum * 1.12 + 0.012), (flat_ ? 0.62 : 0.3) * grey);
		g = mix(g, vec3(0.84, 0.96, 1.08) * (lum * 1.25 + 0.02), 0.6 * bolt);
		c = mix(c, g, max(grey, bolt));
	}
	// THE RUNNELS: water in the beds of the folds, gathering from the foot up, and running UP
	if (climb > 0.0 && run > 0.0 && row != 9.0 && row != 10.0) {
		bool floor_ = row == 8.0;
		float have = floor_ ? smoothstep(0.0, 0.3, climb) : smoothstep(0.0, 1.0, climb * 10.5 - z);
		float go = floor_ ? 0.0 : z;
		float side = floor(p.x / 9.0);
		float s = fract(go * 0.55 - ran * 1.5 + r2(vec2(side, 3.0)));
		float wide = floor_ ? 0.45 : 0.4 + 0.45 * s;
		if (run > 1.0 - wide * have) {
			float core = (run - (1.0 - wide)) / wide;
			vec3 mud = core > 0.55 ? vec3(0.66, 0.46, 0.36) : vec3(0.42, 0.25, 0.27);
			if (!floor_ && s > 0.86 && core > 0.3) mud = vec3(0.96, 0.86, 0.74);
			else if (!floor_ && s > 0.7 && core > 0.6) mud = vec3(0.82, 0.63, 0.49);
			c = mix(c, mud, 0.9);
		} else if (run > 1.0 - (wide + 0.14) * have) c *= 0.55;
	}
	if (dark > 0.0 && row == 8.0) {
		// (rings where the drops strike, and the wet floor's shine)
		vec2 g = p / vec2(26.0, 13.0);
		vec2 cell = floor(g);
		float age = fract(now * 1.7 + r2(cell));
		vec2 mid = vec2(0.3) + 0.4 * vec2(r2(cell + 7.0 + floor(now * 1.7 + r2(cell))), r2(cell + 19.0));
		float ring = abs(length(g - cell - mid) - age * 0.42);
		if (ring < 0.035 && r2(cell + 31.0) > 0.35) c += vec3(0.30, 0.27, 0.33) * dark * (1.0 - age);
		float shine = r2(floor(vec2(p.x / 7.0, p.y / 2.0)));
		if (shine > 0.93 && tone > 3.4) c += vec3(0.10, 0.09, 0.12) * dark;
	}
	COLOR = vec4(c, 1.0);
}
"""
const SHAFT_SHADER := """
shader_type canvas_item;
render_mode blend_add, unshaded;
uniform vec4 beam;
uniform float now = 0.0;
varying vec2 at;
void vertex() { at = VERTEX; }
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float n1(float x) { float i = floor(x); float f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(r2(vec2(i, 5.0)), r2(vec2(i + 1.0, 5.0)), f); }
void fragment() {
	// (at: from the middle of its pool; the shaft leans left as it climbs)
	vec2 p = floor(at);
	float half_ = beam.z * 45.25;
	float lean = 0.24 * 2.0 * 32.0 / 39.2;
	float a = (p.x - p.y * lean) / half_;
	if (abs(a) >= 1.0) discard;
	float foot = half_ * 0.5 * sqrt(1.0 - a * a);
	if (p.y > foot) discard;
	float up = clamp(-p.y / 431.0, 0.0, 1.0);
	float dith = (mod(p.x + p.y, 2.0) - 0.5) * 0.5;
	// (sheets within it, sliding slowly past each other)
	float s = 0.55 * n1(a * 3.1 * beam.z + beam.x * 9.0 + now * 0.11) + 0.45 * n1(a * 8.0 * beam.z - now * 0.17 + beam.y * 5.0);
	float body = (1.0 - pow(abs(a), 9.0)) * (0.55 + 0.9 * s) * (0.42 + 0.95 * smoothstep(0.0, 0.45, up));
	body = floor(body * 6.0 + 0.5 + dith) / 6.0;
	vec3 c = mix(vec3(1.0, 0.66, 0.33), vec3(1.0, 0.82, 0.55), up) * body * 0.42;
	// (dust, falling slowly through it)
	for (int i = 0; i < 2; i++) {
		float sz = i == 0 ? 15.0 : 24.0;
		vec2 g = vec2(p.x - p.y * lean + 6.0 * sin(now * 0.4 + p.y * 0.012), p.y - now * (i == 0 ? 9.0 : 15.0));
		vec2 cell = floor(g / sz);
		vec2 d = abs(floor(g - (cell + 0.2 + 0.6 * vec2(r2(cell), r2(cell + 9.0))) * sz));
		float tw = r2(cell + 3.0);
		if (tw > 0.45 && max(d.x, d.y) < (tw > 0.86 ? 2.0 : 1.0)) c += vec3(1.0, 0.86, 0.6) * (0.35 + 0.6 * fract(tw * 7.0 + now * 0.3)) * (1.0 - a * a);
	}
	COLOR = vec4(c * beam.w, 1.0);
}
"""
const RAIN_SHADER := """
shader_type canvas_item;
render_mode unshaded;
uniform float now = 0.0;
uniform float much = 1.0;
varying vec2 at;
uniform vec2 from;
void vertex() { at = VERTEX; }
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
void fragment() {
	vec2 p = floor(at + from);
	float a = 0.0;
	for (int i = 0; i < 3; i++) {
		float f = float(i);
		vec2 g = p;
		g.x += g.y * 0.14;
		float w = 13.0 + 8.0 * f;
		float col = floor(g.x / w);
		float h = 190.0 + 70.0 * f;
		float y = g.y - now * (900.0 + 260.0 * f) + r2(vec2(col, f)) * 977.0;
		float drop = floor(y / h);
		float k = r2(vec2(col, drop + 41.0 * f));
		float x = floor(k * (w - 2.0));
		float len = (28.0 + 26.0 * f) * (0.6 + 0.6 * k);
		float in_y = y - drop * h;
		float dx = floor(g.x - col * w) - x;
		if (k > 0.3 && dx >= 0.0 && dx < (i == 2 ? 2.0 : 1.0) && in_y < len) a = max(a, (0.3 + 0.14 * f) * (0.35 + 0.65 * in_y / len));
	}
	COLOR = vec4(0.72, 0.66, 0.78, a * much);
}
"""


func _mat(code: String) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = code
	return m


## Laid as the place is built: the rock under everything, the shafts over all that stands.
func lay(ground: Node2D) -> void:
	_rock = _mat(ROCK_SHADER)
	_rock.set_shader_parameter("colours", load(DIR + "colours.png"))
	for k in land["pieces"]:
		var s := Sprite2D.new()
		s.texture = load(DIR + "rock_%s.png" % k)
		s.centered = false
		s.position = Vector2(land["pieces"][k]["x"], land["pieces"][k]["y"])
		s.material = _rock.duplicate()
		s.material.set_shader_parameter("from", s.position)
		ground.add_child(s)
		_pieces.append(s)
	for b in beams:
		var n := Polygon2D.new()
		var w: float = b["r"] * 45.25
		var h := HIGH * ZPX
		var lean := 0.48 * 32.0 / 39.2
		n.polygon = PackedVector2Array([Vector2(-w - h * lean, -h), Vector2(w - h * lean, -h), Vector2(w, 0), Vector2(w, w * 0.5), Vector2(-w, w * 0.5), Vector2(-w, 0)])
		n.position = Iso.to_screen(b["at"].x, b["at"].y).round()
		n.material = _mat(SHAFT_SHADER)
		n.z_index = 1
		add_child(n)
		b["node"] = n
	# (the rain: one sheet as wide as what the camera sees, over all that stands and under the screen's buttons)
	_rain_node = ColorRect.new()
	_rain_node.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_rain = _mat(RAIN_SHADER)
	_rain_node.material = _rain
	_rain_node.visible = false
	_rain_node.z_index = 3
	add_child(_rain_node)


## How strong a shaft is now: they go out one after another, the first by the way in, the last the hall's own.
func strength(i: int) -> float:
	return beams[i]["k"] * clampf(1.0 - (out * (beams.size() + 1.0) - i), 0.0, 1.0)


func _process(dt: float) -> void:
	_t += dt
	_ran += dt * flow
	var here: Vector2 = hero.world if hero != null and is_instance_valid(hero) else Vector2.ZERO
	var near: Array = []
	for i in beams.size():
		var b = beams[i]
		var k := strength(i)
		var v := Vector4(b["at"].x, b["at"].y, b["r"], k)
		var d: float = b["at"].distance_to(here)
		b["node"].visible = k > 0.01 and d < 30.0
		if k > 0.01 and d < 30.0:
			near.append([d, v])
			b["node"].material.set_shader_parameter("beam", v)
			b["node"].material.set_shader_parameter("now", fmod(_t, 512.0))
	near.sort_custom(func(p, q): return p[0] < q[0])
	var list := PackedVector4Array()
	for i in MOST:
		list.append(near[i][1] if i < near.size() else Vector4.ZERO)
	for s in _pieces:
		var m: ShaderMaterial = s.material
		m.set_shader_parameter("beam", list)
		m.set_shader_parameter("hero", here)
		m.set_shader_parameter("lamp", lamp)
		m.set_shader_parameter("dark", dark)
		m.set_shader_parameter("climb", climb)
		m.set_shader_parameter("grey", grey)
		m.set_shader_parameter("bolt", bolt)
		m.set_shader_parameter("now", fmod(_t, 512.0))
		m.set_shader_parameter("ran", fposmod(_ran, 512.0))
	_rain_node.visible = dark > 0.3
	if _rain_node.visible:
		_rain.set_shader_parameter("now", fmod(_t, 64.0))
		_rain.set_shader_parameter("much", clampf(dark * 1.4 - 0.4, 0.0, 1.0) * pour)
		if hero != null and hero._cam != null:
			var see: Vector2 = get_viewport().get_visible_rect().size / hero._cam.zoom + Vector2(8, 8)
			_rain_node.size = see
			_rain_node.position = (hero._cam.get_screen_center_position() - see / 2.0).floor()
			_rain.set_shader_parameter("from", _rain_node.position)
	if hero != null and is_instance_valid(hero):
		_light(hero, 1.0)
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and not m.dead:
				_light(m, 0.0)


## Whoever walks: dim in the deep, flaring as a shaft takes him; the hero never dim.
func _light(who, own: float) -> void:
	var k := 0.0
	for i in beams.size():
		var b = beams[i]
		var d: float = who.world.distance_to(b["at"]) / b["r"]
		k = maxf(k, strength(i) * clampf((1.15 - d) / 0.3, 0.0, 1.0))
	var dim := Color(0.74, 0.68, 0.84).lerp(Color(0.7, 0.68, 0.84), dark)
	if own > 0.0:
		dim = Color(1.06, 1.03, 1.06).lerp(Color(1.5, 1.5, 1.52), grey)
	var c := dim.lerp(Color(1.55, 1.28, 0.98) if own == 0.0 else Color(1.14, 1.06, 0.94), k)
	who.modulate = Color(c.r, c.g, c.b, who.modulate.a)
