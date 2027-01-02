## FLOOR 14 ANEW, THE HOUSE OF QUIET (src/art/quiet_house.ts and quiet_house_kit.ts made it; solid_place.gd draws it: read its head). Behind places_anew.gd
## ON, off (`--placesanew=14`): off, nothing here is ever made. What only this place has:
##   THE RAIN ON THE GLASS (`WET`): one picture of water running (`_runs`, made once), slid down every pane, on the glass and wherever its light falls: that
##     is known by the number of a dot (Skin.litRow: each stuff's third row). Two speeds; it starts, stops and runs on, band by band.
##   THE GLASS VEIN (`_beads`): beads of pale warm light go along it, all to the Theatre, into the bulb over the table (`_bulb`). When he is dead the bulb
##     bursts and the light runs back through the house: pane after pane flares, outward from it (`waved`).
##   Each room has its light from one of its two far walls: a figure's shadow falls as its room's does (`_fall_at`).
##   Its shadow runs over the hero too (`_water_on_him`).
##   Sheets that stir on beds nobody lies in; the bells' states; the dark of his entrance (`scene_dark`).
extends "res://scripts/solid_place.gd"

const PlacesAnew := preload("res://scripts/places_anew.gd")
const Fight := preload("res://scripts/physician_fight.gd")
const HighWindows := preload("res://scripts/high_windows.gd")
const HERE := "res://assets/house_anew/"
const AX := 2.4
const AY := -0.24
## (a bead's way: dots a second, how far apart two of them are; as the light runs back)
const PACE := 78.0
const APART := 760.0
const BACK := 620.0
const BACK_FOR := 9.0
const THIN := 0.3

const WET := """
uniform sampler2D runs : filter_nearest, repeat_enable;
uniform sampler2D turns : filter_nearest;
// (off the floor: no wall there; what a texture gives outside itself GLSL ES leaves open)
bool turns_at(vec2 f) { ivec2 g = ivec2(f), s = textureSize(turns, 0); return g.x >= 0 && g.y >= 0 && g.x < s.x && g.y < s.y && texelFetch(turns, g, 0).r > 0.5; }
uniform float now = 0.0;
uniform ivec4 rows = ivec4(9999);
uniform float dusk = 0.0;
uniform vec3 lamp = vec3(0.0, 0.0, 150.0);
// (as the bulb bursts the light runs back through the house: what is lit, the panes, the glass and the lamps flare, those near first: from where, and how
// far it has come; below 0: not)
uniform vec3 wave = vec3(0.0, 0.0, -1.0);
int waved(int n, vec2 w) {
	int r = (n - 1) / 9;
	if (wave.z < 0.0 || n < 1 || (n < rows.x ? r % 3 != 2 : r != rows.y / 9 && r != rows.z / 9 && r != rows.w / 9)) return n;
	float d = length((w - wave.xy) * vec2(1.0, 2.0)) - wave.z;
	int t = (n - 1) % 9;
	return n + min(8 - t, d > 0.0 || d < -420.0 ? 0 : (d > -240.0 ? 2 : 1));
}
float h1(float n) { return fract(sin(n * 91.7) * 43758.5453); }
// (a run waits, gathers and goes on: so far it has come by now)
float gone(float t, float h) { float q = t * (0.16 + 0.1 * h) + h * 7.0; return (floor(q) + smoothstep(0.55, 1.0, fract(q))) * 0.9 + t * 0.05; }
// (0 nothing, 1 water, 2 the bright edge of it; u across the pane, v up it)
int water(float u, float v) {
	float b = floor(u / 0.8), c = floor(u / 0.75 + 0.4);
	int a = int(texture(runs, vec2(u / 16.0, -(v + gone(now, h1(b))) / 16.0)).r * 255.0 + 0.5);
	float t = now * (1.5 + h1(c + 31.0)) * 0.9 + h1(c + 7.0) * 40.0;
	int d = int(texture(runs, vec2((u + 5.37) / 16.0, -(v + t) / 16.0)).g * 255.0 + 0.5);
	return a == 1 || d == 1 ? 1 : max(a, d);
}
int wet_dot(int n, vec2 f, float z) {
	if (n < 1 || n >= rows.y + 9) return n;
	int t = (n - 1) % 9;
	if (n < rows.x) {
		if (((n - 1) / 9) % 3 != 2 || t < 4) return n;
		bool turn = turns_at(f);
		vec2 m = (turn ? f.yx : f) + vec2(2.4, -0.24) * z;
		int w = water(m.y + 0.1 * m.x, m.x / 2.4);
		return w == 1 ? n - 2 : (w == 2 ? n + min(1, 8 - t) : n);
	}
	if (n >= rows.y) {
		// (on the glass itself: along the wall and up it, straight from the screen's own dots)
		bool turn = turns_at(f + vec2(0.45));
		float x = (turn ? at.x : -at.x) / 32.0;
		int w = water(x, (x * 16.0 - at.y) / 39.2);
		return w == 1 ? n - min(t, 3) : (w == 2 ? n + min(2, 8 - t) : n);
	}
	return n;
}
// HIS FIGHT'S OWN LIGHT, as his page has it (act2/ph_hall.gd tells it each frame; `on` 0: nothing of this): every dot of the hall is as bright as the ward is
// (`amb`), and brighter by what falls on it: the lamp's pool, what is in his glass, the cone of his lens. Light only ever makes the hall's own boards
// brighter, in hard steps, over their joints; nothing is laid over them. What is lit by itself (his jars, the panes, the lamps) burns on in the dark.
uniform float on = 0.0;
uniform vec3 amb = vec3(1.0);
uniform vec4 pool = vec4(0.0, 0.0, 1.0, 0.0);
uniform vec4 glass = vec4(0.0, 0.0, 1.0, 0.0);
uniform vec3 glass_deep = vec3(0.0);
uniform vec3 glass_hot = vec3(0.0);
// (his lens: from where, which way, how far, on the floor in tiles; how strong and how wide)
uniform vec4 cone = vec4(0.0, 0.0, 0.0, 1.0);
uniform vec2 cone2 = vec2(0.0, 0.2);
float g1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 dusked(int n, vec3 c, vec2 w) {
	if (on > 0.0) {
		// (board by board: each is lit a little further or less far than the next, in hard steps; no haze, no rim)
		vec2 f0 = vec2(w.y / 16.0 + w.x / 32.0, w.y / 16.0 - w.x / 32.0) * 0.5;
		float row = floor(f0.y / 0.25);
		vec3 l = amb;
		if (n >= rows.y || n < 1) l = mix(vec3(1.0), amb, 0.25);
		float q = length((w - pool.xy) * vec2(1.0, 2.0)) / pool.z + 0.17 * (g1(vec2(row + 1.0, floor(f0.x / 0.85 + 5.0 * g1(vec2(row, 1.0))))) - 0.5);
		l += clamp(floor((1.06 - q) * 5.4), 0.0, 5.0) / 5.0 * pool.w * vec3(1.85, 1.57, 1.02);
		if (glass.w > 0.0) {
			float r = length((w - glass.xy) * vec2(1.0, 2.0)) / glass.z + 0.2 * (g1(vec2(row + 4.0, floor(f0.x / 0.85 + 5.0 * g1(vec2(row, 4.0))))) - 0.5);
			float v = floor(clamp(1.32 / (1.0 + 3.6 * r * abs(r)) - 0.17, 0.0, 1.0) * 6.0 + 0.5) / 6.0 * glass.w;
			l += v * mix(glass_deep, glass_hot, min(v * v, 1.0) * 0.75) * 2.3;
		}
		vec3 more = vec3(0.0);
		if (cone2.x > 0.0) {
			vec2 f = f0 - cone.xy;
			float far = length(f), a = atan(f.y, f.x) - cone.z;
			a = (a - 6.2831853 * floor(a / 6.2831853 + 0.5)) / cone2.y;
			float blade = step(0.32, g1(vec2(floor((a + 3.0) * 7.0), 21.0)));
			float in_ = step(abs(a), 1.0) * step(far, cone.w - 0.5 * g1(vec2(floor(a * 9.0), 4.0))) * (0.45 + 0.55 * blade) * cone2.x * floor(smoothstep(0.7, 3.4, far) * 5.0 + 0.5) / 5.0;
			l += in_ * vec3(1.42, 1.18, 0.86);
			more = in_ * vec3(0.12, 0.1, 0.07);
		}
		vec3 b = c * l + more;
		// (never burnt out: over the middle it goes up ever more slowly)
		c = mix(c, mix(b, 0.51 + 0.44 * (1.0 - exp(-(b - 0.51) / 0.51)), step(0.51, b)), on);
	}
	if (dusk <= 0.0) return c;
	// (board by board, as in his fight)
	vec2 f1 = vec2(w.y / 16.0 + w.x / 32.0, w.y / 16.0 - w.x / 32.0) * 0.5;
	float row1 = floor(f1.y / 0.25);
	float r = length((w - lamp.xy) * vec2(1.0, 2.0)) / lamp.z + 0.17 * (g1(vec2(row1 + 1.0, floor(f1.x / 0.85 + 5.0 * g1(vec2(row1, 1.0))))) - 0.5);
	float k = r < 0.62 ? 0.0 : (r < 0.8 ? 0.35 : (r < 1.0 ? 0.65 : 0.9));
	return mix(c, c * vec3(0.16, 0.17, 0.3) + vec3(0.012, 0.012, 0.035), k * dusk);
}
"""

var _mats: Array = []
var _high := HighWindows.new()
var _runs: ImageTexture
var _turns: ImageTexture
var _turn_img: Image
var _veins: Array = []      # each: {p: points on the screen, l: how far along each is, all: how long, main: from where on it is the great one}
var _light: Node2D
var _bulb := Vector2.ZERO
var _bulb_a := 0.0
var _bulb_node: Node2D
var _burst_at := -1.0
var _lit_up := 0.0
var _waves := false
var _boss = null
var _ways: Array = []
var _warps := {}
var _sheets := 0


static func here(where: String, name: String) -> bool:
	return PlacesAnew.ON.has(14) and where == "floor14" and made(HERE, name)


func _mat(code: String) -> ShaderMaterial:
	var c := code
	if code == NUMBERS:
		c = """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
varying vec2 at;
""" + WET + """
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	ivec2 s = textureSize(TEXTURE, 0);
	ivec2 t = ivec2(UV * vec2(s));
	int n = int(texelFetch(TEXTURE, t, 0).r * 255.0 + 0.5);
	vec2 w = floor(at) + 0.5;
	if (n > 0 && s.y == 544) {
		int c = (t.y / 4) * 128 + t.x / 4;
		float z = texelFetch(TEXTURE, ivec2(c % 512, 512 + c / 512), 0).r * 6.0 - 1.0;
		if (z < 0.05) z = 0.0;
		vec2 g = w + vec2(0.0, z * 39.2);
		n = wet_dot(n, vec2(g.x / 32.0 + g.y / 16.0, g.y / 16.0 - g.x / 32.0) * 0.5, z);
	}
	n = waved(n, w);
	COLOR = n == 0 ? vec4(0.0) : vec4(dusked(n, texelFetch(tones, ivec2(n, 0), 0).rgb, w), 1.0);
}
"""
	elif code == STANDS:
		c = HighWindows.shader(c).replace("varying vec2 at;", "varying vec2 at;\n" + WET)
		c = c.replace("	float a = 1.0;", """	if (live == 0) {
		float z = clamp((deep - at.y) / 39.2, 0.0, 2.0);
		n = wet_dot(n, vec2(deep / 16.0 + at.x / 32.0, deep / 16.0 - at.x / 32.0) * 0.5, z);
		n = waved(n, at);
	}
	float a = 1.0;""").replace("COLOR = vec4(texelFetch(tones, ivec2(n, ROWS), 0).rgb, a * there);", "COLOR = vec4(dusked(live > 0 ? 9999 : n, texelFetch(tones, ivec2(n, ROWS), 0).rgb, at), a * there);")
	elif code == DEEP:
		# (it rains out there, hard and slanting: two depths of it, few strokes, the near ones longer and faster)
		c = c.replace("varying vec2 at;", "uniform float now = 0.0;\nuniform float dusk = 0.0;\nfloat h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\nvarying vec2 at;")
		c = c.replace("	COLOR = n == 0 ||", """	if (n > 0) for (int i = 0; i < 2; i++) {
		vec2 q = floor(at + slid * (i == 0 ? 1.0 : 1.5));
		q.x += q.y * 0.21;
		float s = i == 0 ? 17.0 : 31.0, l = i == 0 ? 58.0 : 118.0;
		float col = floor(q.x / s), r = h1(vec2(col, 3.0 + float(i)));
		float y = q.y / l - now * (i == 0 ? 6.4 : 7.6) + r * 9.0, row = floor(y);
		float x = s * h1(vec2(col, row + float(i) * 57.0));
		if (h1(vec2(col + 9.0, row)) > 0.5 && abs(q.x - col * s - x) < (i == 0 ? 0.6 : 1.1) && fract(y) < 0.42) n = min(n + 2 + i, n - (n - 1) % 9 + 6);
	}
	COLOR = n == 0 ||""").replace("rgb, 1.0);", "rgb * (1.0 - 0.72 * dusk), 1.0);")
	var m := super(c)
	if code in [NUMBERS, STANDS, DEEP]:
		_mats.append(m)
		if code != DEEP and _runs != null:
			_tell(m)
	return m


func _piece(p: Array, on: Node2D) -> Sprite2D:
	var s: Sprite2D = super(p, on)
	if on == stands:
		_high.piece(s, p)
	return s


func _tell(m: ShaderMaterial) -> void:
	var r: Dictionary = head["more"]["rows"]
	m.set_shader_parameter("runs", _runs)
	m.set_shader_parameter("turns", _turns)
	m.set_shader_parameter("rows", Vector4i(int(r["lit"]) + 1, int(r["pane"]), int(r["glass"]), int(r["lamp"])))


## THE WATER, made once: sixteen tiles across and as many units long, 32 dots to each. Red: the slow runs, a band of four fifths of a tile to each family: a fat one that
## wanders, forks and takes a thinner one in. Green: single drops with a long tail, that go fast.
func _water() -> void:
	var i := Image.create(512, 512, false, Image.FORMAT_RG8)
	var dab := func(x: float, y: int, w: float, green: bool) -> void:
		for a in range(-ceili(w) - 1, ceili(w) + 2):
			var px := posmod(int(floorf(x)) + a, 512)
			var py := posmod(y, 512)
			var was := i.get_pixel(px, py)
			var e := absf(floorf(x) + a - x)
			var v := 1 if e <= w else (2 if a > 0 and e <= w + 1.0 else 0)
			var old := int((was.g if green else was.r) * 255.0 + 0.5)
			if v == 0 or old == 1:
				continue
			i.set_pixel(px, py, Color8(int(was.r * 255.0 + 0.5), v, 0) if green else Color8(v, int(was.g * 255.0 + 0.5), 0))
	for b in 20:
		var y := int(_rand(b, 1) * 200.0)
		var first := y
		while y < first + 430:
			var long := int(110.0 + 150.0 * _rand(b, y))
			var x := b * 25.6 + 7.0 + 11.0 * _rand(b, y + 1)
			var side := x + (10.0 if x < b * 25.6 + 12.8 else -10.0)
			var join := int(long * (0.35 + 0.3 * _rand(b, y + 2)))
			var fork := int(long * (0.12 + 0.15 * _rand(b, y + 4)))
			var bend := 0.0
			for k in long:
				if k % 9 == 0:
					bend = (_rand(b * 7 + k, y + 3) - 0.5) * 0.9
				x = clampf(x + bend, b * 25.6 + 4.0, b * 25.6 + 21.0)
				# (it swells toward its lower end, where its head is)
				dab.call(x, y + k, 1.3 + 1.9 * pow(float(k) / long, 2.0) + (0.7 if k > join else 0.0), false)
				if k > fork and k < join:
					side = lerpf(side, x, pow(float(k - fork) / (join - fork), 3.0))
					dab.call(side + sin(k * 0.21) * 0.8, y + k, 0.9, false)
			y += long + int(20.0 + 50.0 * _rand(b, y + 5))
	for c in 14:
		var x := c * 36.6 + 6.0
		var y := int(_rand(c, 9) * 512.0)
		for k in 46:
			dab.call(x + sin(k * 0.12 + c) * 1.4, y + k, 0.6 if k < 36 else 2.3, true)
	_runs = ImageTexture.create_from_image(i)


func _turned() -> void:
	var L = main.map
	_turn_img = Image.create(L.w + 12, L.h + 12, false, Image.FORMAT_R8)
	for r in head["more"]["rooms"]:
		if int(r[4]) == 1:
			_turn_img.fill_rect(Rect2i(int(r[0]) - 1, int(r[1]) - 1, int(r[2]) + 1, int(r[3]) + 1), Color.WHITE)
		else:
			_turn_img.fill_rect(Rect2i(int(r[0]) - 1, int(r[1]) - 1, int(r[2]) + 1, int(r[3]) + 1), Color.BLACK)
	_turns = ImageTexture.create_from_image(_turn_img)


func _fall_at(w: Vector2) -> Vector2:
	if _turn_img == null:
		_turned()
	var x := clampi(int(w.x), 0, _turn_img.get_width() - 1)
	var y := clampi(int(w.y), 0, _turn_img.get_height() - 1)
	return Vector2(AY, AX) if _turn_img.get_pixel(x, y).r > 0.5 else Vector2(AX, AY)


func _breadth_at(_w: Vector2, f: Vector2) -> Vector2:
	var n := Vector2(-f.y, f.x).normalized() * 0.62
	var b := Vector2(n.x - n.y, (n.x + n.y) * 0.5)
	return b if b.x > 0.0 else -b


func _light_at(w: Vector2) -> float:
	var f := _fall_at(w)
	var k := 0.0
	for z in [0.05, 0.7, 1.3]:
		k += at_floor(w + f * float(z)).r / 3.0
	return k


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	by_day = false
	heights = true
	keep_by = 420.0
	FALL = Vector2(AX, AY)
	in_shade = Color(0.92, 0.92, 1.12)
	in_light = Color(1.26, 1.17, 1.02)
	night_cast = Vector3(0.20, 0.15, 0.33)
	warm_tint = Color(-0.04, 0.14, -0.02, 0.0)
	dust = Color(1.0, 0.9, 0.72)
	drips = 0.0
	thrown = Color(0.72, 0.68, 0.78)
	deep_far = [0.5, Vector2(140, 60)]
	deep_near = [0.26, Vector2(-260, 120)]
	await super(place, back, floor_layer)
	_water()
	if _turn_img == null:
		_turned()
	for m in _mats:
		_tell(m)
	var more: Dictionary = head["more"]
	_sheets = int(more["sheets"])
	await Ahead.breath("its water")
	# (his theatre's benches and cabinets stand on these: physician_theatre.ts)
	for q in more.get("shut", []):
		main.map.walk[int(q[1]) * main.map.w + int(q[0])] = 0
	_lay_veins(more)
	for w in [main.map.waypoint, main.map.ways.get("onward")]:
		if w is Dictionary:
			var n := Node2D.new()
			n.position = Iso.to_screen(float(w["x"]), float(w["y"]))
			n.draw.connect(_draw_way.bind(n, "warp" if _ways.is_empty() else "onwarp"))
			_flat.add_child(n)
			_ways.append(n)


## (as the general one, but each room's light has its own way)
func _motes_of(c: Vector2i) -> Array:
	if not _motes.has(c):
		var out: Array = []
		for i in 60:
			var s := c.x * 7919 + c.y * 104729 + i
			var p := Vector2(c.x + _rand(s, 1), c.y + _rand(s, 2)) * 8.0
			var z := 0.2 + 3.2 * _rand(s, 3)
			if at_floor(p + _fall_at(p) * z).r > 0.5 and main.map.walkable(floori(p.x), floori(p.y)):
				out.append([p, z, _rand(s, 4)])
		_motes[c] = out
	return _motes[c]


# --- the water on him ---

## THE RAIN'S SHADOW ON THE HERO: his own picture once more over him, and of it only what the water darkens where he stands in a pane's light. A dot of him
## is as high as it stands over his feet; the panes and the water are asked there, as for a bed.
const ON_HIM := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D ground : filter_nearest;
uniform vec2 size = vec2(1.0);
uniform vec2 foot = vec2(0.0);
varying vec2 at;
""" + WET + """
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	float a = texture(TEXTURE, UV).a;
	vec2 w = floor(at / 2.0) * 2.0 + 1.0;
	float z = clamp((foot.y - w.y) / 39.2, 0.0, 1.6);
	vec2 f = vec2(foot.y / 16.0 + w.x / 32.0, foot.y / 16.0 - w.x / 32.0) * 0.5;
	bool turn = turns_at(f);
	vec2 m = f + (turn ? vec2(-0.24, 2.4) : vec2(2.4, -0.24)) * z;
	bool lit = texture(ground, m * 8.0 / size).r * 255.0 > 127.5;
	vec2 q = turn ? m.yx : m;
	int k = lit ? water(q.y + 0.1 * q.x, q.x / 2.4) : 0;
	COLOR = k == 1 ? vec4(0.17, 0.09, 0.24, 0.5 * step(0.5, a)) : (k == 2 ? vec4(1.0, 0.93, 0.76, 0.38 * step(0.5, a)) : vec4(0.0));
}
"""
var _on_him: Sprite2D
func _water_on_him() -> void:
	var spr: Sprite2D = hero._sprite
	if _on_him == null or not is_instance_valid(_on_him):
		_on_him = Sprite2D.new()
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		m.shader.code = ON_HIM
		m.set_shader_parameter("ground", _floor_tex)
		m.set_shader_parameter("size", Vector2(_floor.get_size()))
		_on_him.material = m
		spr.add_child(_on_him)
		_tell(m)
	# (`base`: the material the game gave him, whatever his sheet is read through: ink.gd)
	_on_him.visible = _dusk <= 0.0 and InkArt.base(spr.material) == null and spr.modulate.a > 0.5 and _light_at(hero.world) > 0.0
	if not _on_him.visible:
		return
	for p in ["texture", "region_enabled", "region_rect", "hframes", "vframes", "frame", "offset", "centered", "flip_h"]:
		_on_him.set(p, spr.get(p))
	InkArt.dress(_on_him, _on_him.texture)
	_on_him.material.set_shader_parameter("foot", Iso.to_screen(hero.world.x, hero.world.y))
	_on_him.material.set_shader_parameter("now", _t)


# --- the glass vein ---

func _lay_veins(more: Dictionary) -> void:
	var raw: Array = more["veins"]
	var P: Array = raw.map(func(v): return PackedVector2Array(v["p"].map(func(q): return Vector2(q[0], q[1]))))
	var b: Array = more["bulb"]
	_bulb = Iso.to_screen(b[0], b[1]) - Vector2(0, float(b[2]) * ZPX)
	# (the great one, from the corner of the Theatre out over the table)
	var c: Vector2 = P[0][P[0].size() - 1]
	# (his new fight hangs his oil lamp there, which swings: the glass then ends in the corner)
	for i in 0 if Fight.on() else 8:
		var u := (i + 1) / 8.0
		P[0].append(c.lerp(_bulb - Vector2(0, 24), u) - Vector2(0, sin(u * PI) * 26.0))
	for i in P.size():
		var way: PackedVector2Array = P[i]
		var on := i
		while int(raw[on]["into"]) >= 0:
			var to: int = int(raw[on]["into"])
			# (it goes on along the one it runs into, from the nearest place of it)
			var end := way[way.size() - 1]
			var best := 0
			var at := Vector2.ZERO
			var bd := INF
			for k in P[to].size() - 1:
				var q := Geometry2D.get_closest_point_to_segment(end, P[to][k], P[to][k + 1])
				if q.distance_to(end) < bd:
					bd = q.distance_to(end)
					best = k
					at = q
			way.append(at)
			for k in range(best + 1, P[to].size()):
				way.append(P[to][k])
			on = to
		var l := PackedFloat32Array([0.0])
		for k in way.size() - 1:
			l.append(l[k] + way[k].distance_to(way[k + 1]))
		_veins.append({"p": way, "l": l, "all": l[l.size() - 1], "own": P[i].size()})
	_light = Node2D.new()
	_light.z_index = 2
	_light.draw.connect(_draw_beads)
	_place_of().add_child(_light)
	_bulb_node = Node2D.new()
	_bulb_node.z_index = 2
	_bulb_node.draw.connect(_draw_bulb)
	_place_of().add_child(_bulb_node)


func _place_of() -> Node:
	return _air.get_parent()


## Where a bead so far along way `v` is.
func _along(v: Dictionary, s: float) -> Vector2:
	var l: PackedFloat32Array = v["l"]
	var k := clampi(l.bsearch(s) - 1, 0, l.size() - 2)
	return (v["p"][k] as Vector2).lerp(v["p"][k + 1], (s - l[k]) / maxf(0.01, l[k + 1] - l[k]))


## THE BEADS: a small pale warm light in the glass, a short glow before and behind it; nearer his Theatre they are larger.
func _draw_beads() -> void:
	var mid := _mid()
	var see := Rect2(mid - Vector2(660, 320), Vector2(1320, 640))
	var back := _burst_at >= 0.0
	var since := _t - _burst_at
	if back and since > BACK_FOR + 6.0:
		return
	for i in _veins.size():
		var v: Dictionary = _veins[i]
		var all: float = v["all"]
		var apart := APART * (0.8 if i == 0 else 3.4)
		if back:
			# (the light runs back through the house: many, fast, each longer)
			for k in 14:
				var s := all - (since * BACK - k * 74.0)
				if s < 0.0 or s > all:
					continue
				_bead(v, s, 1.6, see, -1.0)
			continue
		var n := ceili(all / apart)
		for k in n:
			var s := fposmod(_t * PACE * (1.0 if i == 0 else 0.8) + (k + 0.6 * _rand(k, i)) * apart, n * apart)
			if s < all:
				_bead(v, s, lerpf(0.8, 1.9, s / all), see, 1.0)


func _bead(v: Dictionary, s: float, big: float, see: Rect2, way: float) -> void:
	var p := _along(v, s)
	if not see.has_point(p):
		return
	for q in [[13.0, 0.16], [9.0, 0.3], [5.0, 0.55]]:
		for e in [-1.0, 1.0]:
			var g := _along(v, clampf(s + e * float(q[0]) * big, 0.0, v["all"]))
			var w := roundf(2.0 * big) * 2.0
			_light.draw_rect(Rect2((g - Vector2(w, w) / 2.0).round(), Vector2(w, w)), Color(1.0, 0.74, 0.42, q[1]))
	var w := roundf(2.6 * big) * 2.0
	_light.draw_rect(Rect2((p - Vector2(w, w) / 2.0).round(), Vector2(w, w)), Color(1.0, 0.88, 0.62))
	_light.draw_rect(Rect2((p - Vector2(w, w) / 4.0).round(), Vector2(w, w) / 2.0), Color(1.0, 0.98, 0.9))


## THE BULB: a drop of old glass, brass at its neck, the light of all of them turning slowly in it. It thins as soon as somebody is behind it, and is
## not there while his entrance plays.
func _draw_bulb() -> void:
	# (HIS NEW FIGHT hangs his oil lamp there: act2/ph_hall.gd Lamp)
	if Fight.on():
		return
	var a := _bulb_a
	var n := _bulb_node
	var since := _t - _burst_at
	if _burst_at >= 0.0:
		# (it bursts: two frames of light in rags, then its glass comes down)
		if since < 0.1:
			var k := 0 if since < 0.045 else 1
			for i in 34:
				var u := TAU * _rand(i, 3 + k)
				var r := (15.0 + 13.0 * k) * sqrt(_rand(i, 11 + k))
				var w := 2.0 * roundf(1.0 + (3.0 - k) * _rand(i, 17))
				n.draw_rect(Rect2((_bulb + Vector2(cos(u) * r, sin(u) * r * 1.1)).snapped(Vector2(2, 2)), Vector2(w, 2.0 * roundf(1.0 + 2.0 * _rand(i, 19)))), [Color(1.0, 0.97, 0.86), Color(1.0, 0.8, 0.5), Color(0.8, 0.9, 1.0)][i % 3])
		if since < 1.3:
			for i in 26:
				var u := TAU * _rand(i, 5)
				var o := _bulb + Vector2(cos(u) * (30.0 + 90.0 * _rand(i, 6)), sin(u) * 26.0) * since + Vector2(0, 190.0 * since * since)
				var s := 2.0 + 4.0 * roundf(_rand(i, 7))
				n.draw_rect(Rect2(o.round(), Vector2(s, 2.0 if int(since * 12.0 + i) % 2 == 0 else s)), Color(0.86, 0.93, 1.0) if i % 3 else Color(1.0, 0.86, 0.6))
	if a <= 0.01:
		return
	var P: PackedVector2Array = _veins[0]["p"]
	var from := P.size() - 9
	for q in [[9.0, Color(0.13, 0.15, 0.31, 0.75 * a)], [2.0, Color(0.78, 0.86, 0.95, 0.9 * a)]]:
		for k in range(from, P.size() - 1):
			var o := Vector2(-3.0 if float(q[0]) < 4.0 else 0.0, 0.0)
			n.draw_line(P[k] + o, P[k + 1] + o, q[1], float(q[0]))
	var o := _bulb.round()
	n.draw_rect(Rect2(o + Vector2(-7, -28), Vector2(14, 8)), Color(0.70, 0.50, 0.32, a))
	n.draw_rect(Rect2(o + Vector2(-7, -28), Vector2(4, 8)), Color(0.97, 0.86, 0.62, a))
	if _burst_at >= 0.0:
		return
	var beat := 0.5 + 0.5 * sin(_t * 1.7)
	# (row by row, two dots high: its outline, the light in it, the gleam of the street on its left)
	for y in range(-20, 22, 2):
		var t := (y + 20) / 42.0
		var w := roundf((5.0 + 13.0 * sin(clampf(t * 1.12, 0.0, 1.0) * PI * 0.62)) * (1.0 if t < 0.72 else sqrt(maxf(0.0, 1.0 - pow((t - 0.72) / 0.3, 2.0)))) / 2.0) * 2.0
		if w < 2.0:
			continue
		n.draw_rect(Rect2(o + Vector2(-w, y), Vector2(w * 2.0, 2)), Color(0.16, 0.17, 0.35, 0.72 * a))
		var g := w * (0.52 + 0.14 * beat) * clampf(1.25 - absf(t - 0.55) * 2.1, 0.0, 1.0)
		if g > 1.0:
			var sway := roundf(sin(_t * 1.1 + y * 0.16) * 2.0)
			n.draw_rect(Rect2(o + Vector2(roundf(-g + sway), y), Vector2(roundf(g * 2.0), 2)), Color(0.98, 0.72, 0.42, 0.75 * a))
			n.draw_rect(Rect2(o + Vector2(roundf(-g * 0.5 + sway), y), Vector2(roundf(g), 2)), Color(1.0, 0.95, 0.8, a))
		n.draw_rect(Rect2(o + Vector2(-w, y), Vector2(2, 2)), Color(0.55, 0.64, 0.80, a))
		n.draw_rect(Rect2(o + Vector2(w - 2, y), Vector2(2, 2)), Color(0.40, 0.46, 0.66, a))
		if t > 0.24 and t < 0.6:
			n.draw_rect(Rect2(o + Vector2(-w + 4, y), Vector2(3, 2)), Color(0.93, 0.97, 1.0, a))


## HIS FIGHT (act2/ph_hall.gd): the hall's light as it is now. `L`: {on, amb: Color, pool: Vector4 (where, how wide, how strong), glass: Vector4,
## deep, hot: Color, cone: Vector4 (tiles: where; which way; how far), cone2: Vector2 (how strong, how wide); shade: how dark the shadows are; under: 1, his
## lamp throws them}. {}: the hall as it always is.
var _fight := {}
func fight_light(L: Dictionary) -> void:
	if L.is_empty() and _fight.is_empty():
		return
	_fight = L
	if L.is_empty():
		for m in _cast_mats.values():
			m.set_shader_parameter("every", 0.0)
	for m in _mats:
		m.set_shader_parameter("on", float(L.get("on", 0.0)))
		if L.is_empty():
			continue
		m.set_shader_parameter("amb", Vector3(L["amb"].r, L["amb"].g, L["amb"].b))
		m.set_shader_parameter("pool", L["pool"])
		m.set_shader_parameter("glass", L["glass"])
		m.set_shader_parameter("glass_deep", Vector3(L["deep"].r, L["deep"].g, L["deep"].b))
		m.set_shader_parameter("glass_hot", Vector3(L["hot"].r, L["hot"].g, L["hot"].b))
		m.set_shader_parameter("cone", L["cone"])
		m.set_shader_parameter("cone2", L["cone2"])


## The same light on whoever stands at `at` (dots): what his own colours are taken times.
func light_on(at: Vector2, glass := true) -> Color:
	if _fight.is_empty() or float(_fight["on"]) <= 0.0:
		return Color.WHITE
	var L: Dictionary = _fight
	var P: Vector4 = L["pool"]
	var c: Color = L["amb"]
	# (nobody is as dark as the boards he stands on)
	c = c.lerp(Color.WHITE, 0.42)
	var q: float = ((at - Vector2(P.x, P.y)) * Vector2(1, 2)).length() / P.z
	c += Color(1.0, 0.88, 0.66) * clampf((1.1 - q) * 1.3, 0.0, 1.0) * P.w * 0.5
	var G: Vector4 = L["glass"]
	if glass and G.w > 0.0:
		var r: float = ((at - Vector2(G.x, G.y)) * Vector2(1, 2)).length() / G.z
		c += (L["hot"] as Color) * clampf(1.32 / (1.0 + 3.6 * r * r) - 0.17, 0.0, 1.0) * G.w * 0.5
	return Color(minf(c.r, 1.5), minf(c.g, 1.5), minf(c.b, 1.5), 1.0).lerp(Color.WHITE, 1.0 - float(L["on"]))


func _light_one(m, dt: float, seen: Dictionary) -> void:
	super(m, dt, seen)
	if not _fight.is_empty() and m._sprite != null and m._sprite.visible and _lit.has(m.get_instance_id()):
		var k := light_on(m.position, m != _boss)
		# (the hero has a light of his own about him, so that one finds him on these boards: measured, tools/physician_stand_out.py)
		if m == hero:
			var own: float = 1.0 + 0.26 * float(_fight.get("on", 0.0))
			k = Color(k.r * own, k.g * own, k.b * own)
		var c: Color = _lit[m.get_instance_id()]
		m._sprite.modulate = Color(c.r * k.r, c.g * k.g, c.b * k.b, m._sprite.modulate.a)
		# (and each throws his shadow wherever he stands: by day as the street lamp's light falls; under his lamp, away from it, longer the further off)
		if _shades.has(m.get_instance_id()):
			var s: Sprite2D = _shades[m.get_instance_id()][1]
			if s.visible and s.material != null:
				s.material.set_shader_parameter("every", 1.0)
				s.self_modulate.g = float(_fight.get("shade", 0.5))


func _laid(foot: Vector2, water: bool, w: Vector2) -> Transform2D:
	if water or _fight.is_empty() or float(_fight.get("under", 0.0)) < 0.5:
		return super(foot, water, w)
	var P: Vector4 = _fight["pool"]
	var f: Vector2 = Iso.to_world(Vector2(P.x, P.y)) - w
	f = f.normalized() * clampf(f.length() * 0.24, 0.22, 1.25) if f.length() > 0.05 else Vector2(0.2, -0.1)
	return Transform2D(_breadth_at(w, f), Vector2(-(f.x - f.y) * 32.0, -(f.x + f.y) * 16.0) / ZPX, foot)


## Three beds of the Theatre's row make way for his own three.
func make_way(away: bool) -> void:
	for i in 3:
		_show("wardbed%d" % i, 1 if away else 0)


# --- the dark of his entrance (boss_cines/physician.gd): everything but round his lamp ---

var _dusk := 0.0
func scene_dark(k: float, at: Vector2) -> void:
	_dusk = k
	for m in _mats:
		m.set_shader_parameter("dusk", k)
		m.set_shader_parameter("lamp", Vector3(at.x, at.y, 176.0))


# --- each frame ---

func _process(dt: float) -> void:
	super(dt)
	if hero == null or not is_instance_valid(hero) or _runs == null:
		return
	for m in _mats:
		m.set_shader_parameter("now", _t)
	_high.go(dt, head["more"].get("high", []), hero, Iso, rests)
	_water_on_him()
	# (the figures in the dark of his entrance)
	if _dusk > 0.0 and monsters != null:
		for m in [hero] + monsters.list:
			# (from the light it stands in, never from what it was darkened to: one nobody lights would go black, frame on frame)
			if is_instance_valid(m) and m._sprite != null and _lit.has(m.get_instance_id()):
				var c: Color = _lit[m.get_instance_id()]
				c.a = m._sprite.modulate.a
				var k := 1.0 - 0.7 * _dusk
				m._sprite.modulate = Color(c.r * k, c.g * k, c.b * k, c.a)
	for i in _sheets:
		var q = _movers.get("sheet%d" % i)
		if q != null and q["at"].distance_squared_to(hero.world) < 420.0:
			var u := fposmod(_t * 0.42 + i * 0.37, 2.4)
			_show("sheet%d" % i, [1, 2, 3, 0][int(u * 4.0)] if u < 1.0 else 0)
	if _boss == null and monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and m.boss and m.kind == "physician":
				_boss = m
	var there: bool = hero.position.distance_squared_to(_bulb + Vector2(0, 178)) < 1500000.0
	if _boss != null and _burst_at < 0.0:
		if not is_instance_valid(_boss) or _boss.dead:
			# (only once his death has been seen)
			_lit_up += dt
			if _lit_up > (4.6 if Fight.on() else 2.6):
				_burst_at = _t
				if there:
					hero.kick(5.0)
					if main.sfx != null and not Fight.on():
						main.sfx.play("mirror_break", -4.0)
	if (_burst_at >= 0.0 and _t - _burst_at < 5.0) or _waves:
		_waves = _t - _burst_at < 4.0
		for m in _mats:
			m.set_shader_parameter("wave", Vector3(_bulb.x, _bulb.y + 178.0, (_t - _burst_at) * BACK if _waves else -1.0))
	var want := 1.0
	var plays: bool = _boss != null and is_instance_valid(_boss) and not _boss.dead and _boss.get("cine") != null
	if plays:
		want = 0.0
	elif there and monsters != null:
		var box := Rect2(_bulb + Vector2(-46, -330), Vector2(92, 360))
		for m in [hero] + monsters.list:
			if is_instance_valid(m) and (m == hero or not m.dead) and box.intersects(Rect2(m.position - Vector2(24, 96), Vector2(48, 96))):
				want = THIN
				break
	_bulb_a = move_toward(_bulb_a, want, dt / 0.25)
	_bulb_node.visible = there
	if there:
		_bulb_node.queue_redraw()
	_light.visible = not plays
	_light.queue_redraw()
	for n in _ways:
		n.queue_redraw()


# --- what the look is told ---

## (the bells ring by their states: no dust, no kick)
func show_variant(name: String, k: float) -> void:
	if name.begins_with("bell") or name == "muffled":
		var m = _movers.get(name + "0")
		if m != null:
			_show(name + "0", mini(roundi(k * 4.0), m["steps"].size() - 1))
		return
	# (the way on: its leaves go into the wall)
	if name == "onward":
		_show("onward0", roundi(k * 6.0))
		return
	super(name, k)


func clear_variant(name: String) -> void:
	if _movers.has(name + "0"):
		_show(name + "0", 0)


func play_variant(name: String, from := 0.0, _loop := false) -> void:
	if name in ["warp", "onwarp"]:
		_warps[name] = _t - from


## The ways' rounds, as floor 18's (gallery_anew.gd): the friend's cyan, asleep dim, awake bright.
func _draw_way(n: Node2D, warp: String) -> void:
	if n.position.distance_squared_to(_mid()) > 900000.0:
		return
	var w = main.map.waypoint if warp == "warp" else main.map.ways.get("onward")
	var on: bool = w is Dictionary and bool(w.get("awake", false))
	var since: float = _t - float(_warps.get(warp, -9.0))
	if not on and since > 0.7:
		return
	var up := Vector2(0, -0.09 * ZPX)
	for i in 40 if since < 0.7 else 9:
		var r := _rand(i, 77)
		var u := fposmod(_t * (0.25 + 0.2 * r) * (5.0 if since < 0.7 else 1.0) + r * 5.0, 1.0)
		n.draw_rect(Rect2((up + Vector2(cos(r * 40.0) * 22.0, sin(r * 40.0) * 11.0 - u * (150.0 if since < 0.7 else 58.0))).round(), Vector2(2, 2 if r < 0.5 else 4)), Color(0.3, 0.9, 0.96, (1.0 - u) * 0.9))


## THE VIAL that lies where a leaf of his ledger would (act2/quest1115.gd): a finger of glass, stoppered in brass, a bead of light in it; its foot at `at`.
static func draw_vial(c: CanvasItem, at: Vector2, t: float) -> void:
	for y in 9:
		var w := 4.0 if y < 6 else 3.0
		c.draw_rect(Rect2(at + Vector2(-w * 2.0, -6 - y * 2), Vector2(w * 4.0, 2)), Color("#2b3560"))
		c.draw_rect(Rect2(at + Vector2(-w * 2.0, -6 - y * 2), Vector2(2, 2)), Color("#c4d2e6"))
		c.draw_rect(Rect2(at + Vector2(w * 2.0 - 2, -6 - y * 2), Vector2(2, 2)), Color("#6f82aa"))
	c.draw_rect(Rect2(at + Vector2(-4, -28), Vector2(8, 6)), Color("#b0804e"))
	c.draw_rect(Rect2(at + Vector2(-4, -28), Vector2(2, 6)), Color("#f6dca2"))
	var u := roundf(sin(t * 2.0) * 1.5) * 2.0
	c.draw_rect(Rect2(at + Vector2(-4, -14 + u), Vector2(8, 6)), Color("#ffb86a"))
	c.draw_rect(Rect2(at + Vector2(-2, -12 + u), Vector2(4, 2)), Color("#fff4dc"))
