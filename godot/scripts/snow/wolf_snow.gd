## THE DRIVEN SNOW OF THE MIST WOLF'S LAKE (snow/wolf_lake.gd), in place of the fog of its glade: the same rule (act1/wolf_ground.gd: what he cuts is bare,
## and where it is bare the wolf cannot be), another stuff.
##   LOW (`_low`): veils of snow smoke run over the ice a hand high, all one way, with gaps, now and then a gust; one sees the ground through them. What the
##     hero cuts is open down to the ice under the snow, and the wind closes it again.
##   THE SQUALL (`squall`): one great white wall of driven snow that comes in from the edge; the wolf walks into it and is gone. In it his eyes.
##   HIS PRINTS (`press`): when he comes unseen his paws are pressed into the snow one after the other, running at the hero; on bare ice the claws scratch.
##   THE RING and THE WAVE are the same wall, bent round the hero, and rolling over the lake.
##   Walls of snow are sheets that stand on the floor (`_Sheet`): three, one behind the other, each streaming at its own pace, all in one shader.
extends "res://scripts/act1/wolf_ground.gd"

const WIND := Vector2(0.977, 0.213)
## So long till the wind has filled a print of his.
const PRINT_LASTS := 5.5

const LOW := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D cuts : filter_linear, repeat_disable;
uniform sampler2D grain : filter_linear, repeat_enable;
uniform sampler2D drift : filter_linear, repeat_enable;
uniform sampler2D ground : filter_nearest, repeat_disable;
uniform sampler2D bare : filter_nearest, repeat_disable;
uniform sampler2D tones : filter_nearest, repeat_disable;
uniform vec2 org;
uniform vec2 span;
uniform vec2 pic;
uniform vec2 bare_at;
uniform float clock = 0.0;
uniform float gust = 0.0;
uniform float dusk = 0.0;
uniform float heat = 0.0;
uniform float much = 1.0;
// (the lake's middle on the screen; the plates of ice he howls on: the snow smoke goes round them)
uniform vec2 mid;
const vec2 TILE = vec2(1024.0, 512.0);
const int SNOW = 8;
varying vec2 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 tone(int d) { return texelFetch(tones, ivec2(d, 0), 0).rgb * mix(vec3(1.0), vec3(0.46, 0.48, 0.62), dusk); }
// (how far it is cut open here: ragged along the wind)
float open_at(vec2 p) {
	float g = texture(cuts, (p - org) / span).g;
	if (g < 0.03) { return 0.0; }
	return g + (texture(drift, vec2(p.x * 0.7 + p.y * 0.2, p.y * 1.9 - p.x * 0.24) / TILE).g - 0.5) * 1.1;
}
void fragment() {
	vec2 p = floor(w) + 0.5;
	vec2 at = (p - org) / span;
	vec4 m = texture(cuts, at);
	if (at.x < 0.0 || at.y < 0.0 || at.x > 1.0 || at.y > 1.0) { m.gba = vec3(0.0); }
	int lies = int(texelFetch(ground, ivec2(p - pic), 0).r * 255.0 + 0.5) - 1;
	bool snowy = lies >= SNOW && lies < SNOW + 8;
	vec4 c = vec4(0.0);
	if (snowy && (m.g > 0.03 || texture(cuts, (p - vec2(0.0, 5.0) - org) / span).g > 0.03)) {
		// CUT DOWN TO THE ICE: the snow's edge stands up behind it, blue; its near lip takes the light
		float o = open_at(p);
		if (o > 0.5) {
			int b = int(texelFetch(bare, ivec2(p - bare_at), 0).r * 255.0 + 0.5) - 1;
			c = vec4(open_at(p - vec2(0.0, 4.0)) < 0.5 ? tone(SNOW + 2) : tone(max(b, 0)), 1.0);
		} else {
			// (its lip is broken: here it takes the light, there it has crumbled in)
			float lip = texture(grain, p * vec2(2.6, 4.4) / TILE).r;
			if (lip > 0.55 && open_at(p - vec2(0.0, 1.0 + floor(lip * 3.0))) > 0.5) { c = vec4(tone(SNOW + 6 + int(step(0.70, lip))), 1.0); }
			else if (lip > 0.68 && open_at(p + vec2(0.0, 1.0)) > 0.5) { c = vec4(tone(SNOW + 6), 1.0); }
		}
	}
	// ITS SIGN: the snow breaks to clods there and sinks, the cracks between them glow
	if (m.b > 0.05 && heat > 0.0) {
		// (the crust in shards, each its own shape: the nearest of strewn points, and how near the next is)
		vec2 q = (p + vec2(sin(clock * 47.0 + p.y * 0.7), 0.0) * heat * 0.8) / vec2(26.0, 11.0);
		float f1 = 9.0;
		float f2 = 9.0;
		vec2 cell = vec2(0.0);
		for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) {
			vec2 g = floor(q) + vec2(float(i), float(j));
			vec2 o = g + 0.12 + 0.76 * vec2(hash(g), hash(g + 37.0)) - q;
			float e = dot(o, o);
			if (e < f1) { f2 = f1; f1 = e; cell = g; } else if (e < f2) { f2 = e; }
		}
		float r = hash(cell + 11.0);
		float k = m.b + (r - 0.5) * 0.9;
		if (k > 0.42) {
			float sunk = clamp(heat * 1.4 - r * 0.5, 0.0, 1.0);
			float gape = sqrt(f2) - sqrt(f1);
			// (it does not break everywhere at once: here a crack, there none yet)
			bool crack = gape < (0.03 + 0.17 * sunk) * smoothstep(0.42, 0.66, texture(grain, (p * 3.1 + 40.0) / TILE).r + 0.42 * heat);
			int base = snowy ? lies : SNOW + 3;
			c = vec4(tone(clamp(base - int(1.0 + 2.6 * sunk * (0.4 + r)), SNOW, SNOW + 7)), snowy ? 1.0 : 0.6);
			if (crack) { c = vec4(tone(SNOW), 0.9); }
			// (it burns up out of the widest of them, more and more)
			if (gape < 0.09 * sunk + 0.02 && texture(grain, p * 2.3 / TILE + vec2(clock * 0.05, 0.0)).r > 1.02 - 0.62 * heat) { c = vec4(mix(vec3(0.94, 0.16, 0.42), vec3(1.0, 0.62, 0.40), smoothstep(0.6, 1.0, heat + 0.3 * r)), 1.0); }
		}
	}
	// THE SNOW SMOKE, long torn threads of it along the wind, in troops
	vec2 a = vec2(p.x + p.y * 0.40, p.y * 2.0 - p.x * 0.25);
	float troop = texture(grain, vec2(a.x * 0.36 - clock * 95.0, a.y * 0.55) / TILE).r;
	float n = texture(drift, vec2(a.x * 0.42 - clock * 150.0, a.y * 0.62) / TILE).g * 0.62 + texture(drift, vec2(a.x * 1.1 - clock * 330.0, a.y * 1.5 + 90.0) / TILE).g * 0.38;
	float d = n + (troop - 0.58) * 0.62 + gust * 0.10 - (1.0 - m.r) * 0.5 - (1.0 - much);
	// (toward the banks it thins out in streaks, here sooner, there later, and is nowhere cut off)
	vec2 out_ = abs(p - mid - vec2(0.0, 20.0)) / vec2(860.0, 300.0);
	d -= 1.1 * smoothstep(0.62, 1.12, max(out_.x, out_.y) + (n - 0.5) * 0.9 + (troop - 0.55) * 0.5);
	d -= 0.8 * (1.0 - smoothstep(0.86, 1.16, length((p - mid - vec2(0.0, -216.0)) / vec2(128.0, 88.0))));
	float v = d > 0.80 ? 0.66 : d > 0.70 ? 0.46 : d > 0.62 ? 0.26 : 0.0;
	if (v > 0.0) {
		vec3 s = tone(d > 0.80 ? SNOW + 6 : d > 0.70 ? SNOW + 5 : SNOW + 4);
		float o = v + c.a * (1.0 - v);
		c = vec4((s * v + c.rgb * c.a * (1.0 - v)) / o, o);
	}
	if (c.a < 0.02) { discard; }
	COLOR = c;
}
"""

const WALL := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D grain : filter_linear, repeat_enable;
uniform sampler2D drift : filter_linear, repeat_enable;
uniform sampler2D tones : filter_nearest, repeat_disable;
uniform float clock = 0.0;
uniform float high = 200.0;
uniform float fast = 260.0;
uniform float seed = 0.0;
uniform float light = 0.0;
uniform float dusk = 0.0;
uniform float up = 1.0;
// (how thready it is: 1 broad, 2 fine)
uniform float fine = 1.0;
// (how blue its foot stands on pale snow)
uniform float deep_foot = 0.0;
// (a wave that breaks: its crest hangs over and falls, under the crest it is hollow and blue, at its foot it boils)
uniform float curl = 0.0;
// (the hero: it blows round him, and he is always seen: where he stands on the screen, how wide it opens, how much)
uniform vec4 he = vec4(0.0);
varying vec2 w;
const vec2 TILE = vec2(1024.0, 512.0);
const int SNOW = 8;
varying float ends;
// (how much of the moon lies on it there)
varying float moon;
void vertex() { ends = COLOR.a; moon = 1.0 - COLOR.g; w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	// (along it, and up it, in dots)
	vec2 q = floor(UV) + 0.5;
	float s = q.x;
	float v = q.y;
	float brow = texture(grain, vec2(s * 0.42 - clock * fast * 0.26 + seed * 97.0, seed * 41.0 + 60.0) / TILE).r;
	float top = high * up * mix(0.60 + 0.62 * brow, 0.70 + 0.50 * brow, curl);
	float u = v / max(top, 1.0);
	// (lumps of it that roll along, long threads that fly faster, finer ones faster still; they rise a little as they go)
	float big = texture(grain, vec2(s * 0.70 - clock * fast * 0.42 + seed * 31.0, v * 1.05 + s * 0.06 + seed * 130.0) / TILE).r;
	float n1 = texture(drift, vec2(s * 0.62 - clock * fast * 0.8 + seed * 57.0, v * 0.95 * fine + s * 0.07 + seed * 77.0) / TILE).g;
	float n2 = texture(drift, vec2(s * 1.6 - clock * fast * 1.7, v * 2.3 + s * 0.12 + seed * 19.0) / TILE).g;
	if (curl > 0.0) {
		// (in a wave all of it comes over the crest and pours down: its threads hang)
		// (but its crest is blown forward, in rags)
		float fall_ = v + clock * 190.0;
		float rag = smoothstep(0.58, 0.86, u);
		float big0 = big;
		float n10 = n1;
		big = texture(grain, vec2(fall_ * 0.62 + s * 0.4 + seed * 31.0, s * 0.80 - v * 0.24 + seed * 130.0) / TILE).r;
		big = mix(big, big0, rag);
		n1 = mix(texture(drift, vec2(fall_ * 0.95 + seed * 57.0, s * 1.15 - v * 0.42 + seed * 77.0) / TILE).g, n10, rag);
		n2 = texture(drift, vec2((v + clock * 330.0) * 1.7, s * 2.4 - v * 0.7 + seed * 19.0) / TILE).g;
	}
	float body = (1.08 - u) * 2.3 + (big - 0.55) * 1.7 + (n1 - 0.5) * (1.2 + 1.5 * u);
	body += curl * 1.5 * (1.0 - smoothstep(0.75, 1.05, u));
	body += 0.35 - (1.0 - ends) * 4.6 + ((n1 - 0.5) * 9.0 + (big - 0.55) * 22.0) * ends * (1.0 - ends);
	// (its open end is torn at every height, here far out, there far back)
	body += (texture(grain, vec2(seed * 210.0 - clock * 16.0, v * 2.1 + seed * 60.0) / TILE).r - 0.55) * 17.0 * ends * (1.0 - ends);
	// (its foot torn too: lumps and threads that run ahead over the floor)
	body -= (1.0 - curl) * (1.0 - smoothstep(0.0, 14.0, v)) * (0.9 - 1.8 * (n1 - 0.4));
	if (he.w > 0.0) {
		// (open to the lee of him, as behind a post)
		vec2 d = (w - he.xy + vec2(0.0, 34.0)) / vec2(he.z * (w.x > he.x ? 1.7 : 1.0), he.z * 0.82);
		body -= he.w * 4.2 * (1.0 - smoothstep(0.62, 1.15, length(d) + (n1 - 0.5) * 0.7));
	}
	float a = body > 0.86 ? 1.0 : body > 0.60 ? 0.70 : body > 0.36 ? 0.34 : 0.0;
	if (a <= 0.0) { discard; }
	float t = 4.1 + 2.0 * smoothstep(0.10, 0.95, u) + (big - 0.55) * 6.4 / fine + (n1 - 0.5) * (1.2 + 1.6 * fine) + (n2 - 0.5) * 1.3 + light;
	t -= (1.5 + 2.2 * deep_foot) * (1.0 - smoothstep(0.0, 0.30 + 0.12 * deep_foot * (big + 0.4), u + (big - 0.55) * 0.25 * deep_foot));
	// (its open end is round: it falls away from the light there, in blue)
	t -= deep_foot * 2.4 * (1.0 - smoothstep(0.45, 0.95, ends)) * (1.0 - smoothstep(0.55, 1.0, u));
	if (curl > 0.0) {
		float lip = u + (brow - 0.55) * 0.35 + (n1 - 0.5) * 0.34;
		t = 4.4 + 2.6 * smoothstep(0.66, 0.80, lip) - 2.3 * smoothstep(0.26, 0.42, lip) * (1.0 - smoothstep(0.60, 0.72, lip)) + 1.7 * (1.0 - smoothstep(0.06, 0.24, lip)) + (n1 - 0.5) * 3.6 + (n2 - 0.5) * 1.6 + light;
	}
	t += moon * 3.2 * (0.55 + 0.45 * smoothstep(0.1, 0.8, u));
	if (body < 1.05) { t += 0.9; }
	t -= dusk * 2.2;
	vec3 c = texelFetch(tones, ivec2(SNOW + int(clamp(floor(t), 0.0, 7.0)), 0), 0).rgb;
	COLOR = vec4(c * mix(vec3(1.0), vec3(0.62, 0.64, 0.80), dusk), a);
}
"""

var lake
var _low: Polygon2D
var _low_mat: ShaderMaterial
var _wall_sh: Shader
var _gust := 0.0
var _gust_t := 4.0
## THE SQUALL: how far it is in, 0 to 1, and where it wants to be; where its open end stands (screen), and on which side of him it lies (-1 left, 1 right).
var squall := 0.0
var squall_to := 0.0
var squall_at := Vector2.ZERO
var squall_side := -1.0
var _squall_n: Array = []
var _ring_n: Array = []
var _wave_n: Array = []
var _cover: Array = []
## How far the moon looks down into the ring, 0 to 1.
var _heat := 0.0
var well := 0.0
## THE BANK he comes under and rises out of (boss_cines/mistwolf.gd, set each frame while it plays): where (screen), how high its front and its back stand, 0 to 1.
var bank := {}
var _bank_n: Array = []
var _plumes: Array = []
var still := false
## HIS PRINTS: [world, which way (screen), left or right, seconds since, on snow, near (how quick he was)]; and what sprays from them: [screen, its way, height, its rise, seconds]
var prints: Array = []
var _bits: Array = []


func lay_on(m, on_) -> void:
	name = "wolf_snow"
	icy = true
	mgr = m.mgr
	hero = mgr.hero
	lake = on_
	rock = lake.block
	stands_at = lake.lees
	home = lake.middle
	mid = lake.mid
	var im := Image.create(GRID, GRID, false, Image.FORMAT_RGBA8)
	for y in GRID:
		for x in GRID:
			var s := mid + (Vector2(x + 0.5, y + 0.5) / GRID - Vector2(0.5, 0.5)) * SPAN
			var w := Vector2(s.x / 32.0 + s.y / 16.0, s.y / 16.0 - s.x / 32.0) * 0.5
			im.set_pixel(x, y, Color(1.0 if mgr.map.walkable(floori(w.x), floori(w.y)) or mgr.map.tile(floori(w.x), floori(w.y)) == 2 else 0.0, 0, 0, 1))
	im.resize(SIDE, SIDE, Image.INTERPOLATE_BILINEAR)
	_whole.resize(GRID * GRID)
	for y in GRID:
		for x in GRID:
			_whole[y * GRID + x] = clampf(im.get_pixel(x * 4 + 2, y * 4 + 2).r * 1.5, 0.0, 1.0)
	_pictures(im)
	if mgr.main.has_method("_arg") and mgr.main._arg("wolflow") == "1":
		low = true
	lake.flats.add_child(self)
	_low_mat = ShaderMaterial.new()
	_low_mat.shader = Shader.new()
	_low_mat.shader.code = LOW
	for q in [["cuts", _view.get_texture()], ["grain", load("res://assets/fx/wolf_billows.png")], ["drift", load("res://assets/fx/wolf_drifts.png")], ["ground", lake.ground_pic], ["bare", lake.bare_pic], ["tones", lake.tones],
			["org", mid - SPAN / 2.0], ["span", SPAN], ["pic", lake.pic_at()], ["bare_at", mid + Vector2(lake.land["bare"]["x"], lake.land["bare"]["y"])], ["mid", mid]]:
		_low_mat.set_shader_parameter(q[0], q[1])
	_low = Polygon2D.new()
	# (as wide as the hall's picture, so that it never ends where one sees)
	var b := Rect2(mid + Vector2(-1380.0, lake.land["bare"]["y"]), Vector2(2760.0, lake.land["bare"]["h"]))
	_low.polygon = PackedVector2Array([b.position, Vector2(b.end.x, b.position.y), b.end, Vector2(b.position.x, b.end.y)])
	_low.material = _low_mat
	lake.flats.add_child(_low)
	_sheet = _low
	# (his prints lie over it)
	lake.flats.move_child(self, -1)


func _wall_mat(high: float, fast: float, seed_: float, light: float) -> ShaderMaterial:
	if _wall_sh == null:
		_wall_sh = Shader.new()
		_wall_sh.code = WALL
	var s := ShaderMaterial.new()
	s.shader = _wall_sh
	for q in [["grain", load("res://assets/fx/wolf_billows.png")], ["drift", load("res://assets/fx/wolf_drifts.png")], ["tones", lake.tones], ["high", high], ["fast", fast], ["seed", seed_], ["light", light]]:
		s.set_shader_parameter(q[0], q[1])
	return s


## A SHEET OF IT standing on the floor along `line` (each [screen, how far along, how whole there, and how much moon lies on it]), `high`; its node stands at `foot`, among what stands.
func _sheet_on(n: Polygon2D, line: Array, high: float, foot: Vector2, lean := 0.0) -> void:
	var pts := PackedVector2Array()
	var uv := PackedVector2Array()
	var col := PackedColorArray()
	var polys: Array = []
	for q in line:
		var p: Vector2 = (q[0] as Vector2) - foot
		pts.append(p + Vector2(0, 8))
		pts.append(p + Vector2(lean, -high))
		uv.append(Vector2(q[1], -8.0))
		uv.append(Vector2(q[1], high))
		var c := Color(1, 1.0 - (float(q[3]) if q.size() > 3 else 0.0), 1, q[2])
		col.append(c)
		col.append(c)
	for i in line.size() - 1:
		polys.append(PackedInt32Array([i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2]))
	n.position = foot
	n.polygon = pts
	n.uv = uv
	n.vertex_colors = col
	n.polygons = polys


func _new_wall(high: float, fast: float, seed_: float, light: float) -> Polygon2D:
	var n := Polygon2D.new()
	# (a polygon's own colours need a picture to lie on: a white dot)
	n.texture = _dot()
	n.material = _wall_mat(high, fast, seed_, light)
	mgr.stands.add_child(n)
	return n


static var _white: ImageTexture = null


static func _dot() -> ImageTexture:
	if _white == null:
		var im := Image.create(1, 1, false, Image.FORMAT_RGBA8)
		im.fill(Color.WHITE)
		_white = ImageTexture.create_from_image(im)
	return _white


# --- each frame ---

func _process(dt: float) -> void:
	if hero == null or not is_instance_valid(hero):
		return
	# (at his end not a breath of wind)
	t += 0.0 if still else dt
	for i in range(cuts.size() - 1, -1, -1):
		cuts[i][3] += dt
		if float(cuts[i][3]) > float(cuts[i][4]) + CLOSE:
			cuts.remove_at(i)
	for i in range(blown.size() - 1, -1, -1):
		blown[i][2] += dt
		if float(blown[i][2]) > BLOWN:
			blown.remove_at(i)
	# (a gust, now and then)
	_gust_t -= dt
	if _gust_t < -1.6:
		_gust_t = randf_range(3.0, 6.5)
	_gust = move_toward(_gust, 1.0 if _gust_t < 0.0 else 0.0, dt * 1.6)
	_low_mat.set_shader_parameter("clock", t)
	_low_mat.set_shader_parameter("gust", _gust + 1.4 * smoothstep(1.0, 2.2, deep))
	_low_mat.set_shader_parameter("dusk", dusk)
	_low_mat.set_shader_parameter("heat", heat)
	if heat > 0.05 and _heat <= 0.05:
		lake.sound("wolfn_crust")
	_heat = heat
	_low_mat.set_shader_parameter("much", amount)
	_squall(dt)
	_ring_walls()
	_wave_walls()
	_bank()
	for i in range(prints.size() - 1, -1, -1):
		prints[i][3] += dt
		if float(prints[i][3]) > (PRINT_LASTS if prints[i][4] else 2.6):
			prints.remove_at(i)
	for i in range(_bits.size() - 1, -1, -1):
		var b: Array = _bits[i]
		b[4] += dt
		b[0] += (b[1] as Vector2) * dt
		b[2] += float(b[3]) * dt
		b[3] -= 420.0 * dt
		if float(b[2]) < 0.0 or float(b[4]) > 0.7:
			_bits.remove_at(i)
	_over.queue_redraw()
	_paint.queue_redraw()
	queue_redraw()


## In from the edge, up to where he is; and thinned out again by its own wind.
func _squall(dt: float) -> void:
	if squall_to > 0.5 and squall < 0.02:
		lake.sound("wolfn_squall")
	squall = move_toward(squall, squall_to, dt * (2.6 if squall_to > squall else 1.1))
	if squall <= 0.01:
		for n in _squall_n:
			n.visible = false
		return
	if _squall_n.is_empty():
		for q in [[300.0, 210.0, 1.0, 1.2], [262.0, 280.0, 2.3, 0.8], [204.0, 360.0, 3.7, 1.0]]:
			_squall_n.append(_new_wall(q[0], q[1], q[2], q[3]))
			_squall_n[-1].material.set_shader_parameter("deep_foot", 1.0)
	var in_ := 1.0 - pow(1.0 - squall, 2.0)
	for k in 3:
		var n: Polygon2D = _squall_n[k]
		n.visible = true
		var foot := squall_at + Vector2(-squall_side * [-34.0, 0.0, 22.0][k], [-58.0, -16.0, 20.0][k])
		# (its open end comes from far outside to where he is)
		var end: float = foot.x + squall_side * (1.0 - in_) * 520.0
		var line: Array = []
		for i in 11:
			var x: float = end + squall_side * (-150.0 + i * 115.0)
			line.append([Vector2(x, foot.y + (x - foot.x) * 0.10 * -squall_side + 9.0 * sin(x / 70.0 + k * 2.0)).round(), x, smoothstep(-130.0, 20.0, (x - end) * squall_side) * smoothstep(0.0, 0.45, squall)])
		if squall_side > 0.0:
			line.reverse()
		_sheet_on(n, line, 380.0, foot.round(), 120.0)
		n.material.set_shader_parameter("clock", t)
		n.material.set_shader_parameter("dusk", dusk * 0.6)
		n.material.set_shader_parameter("up", 0.55 + 0.45 * in_)
		n.material.set_shader_parameter("he", Vector4(hero.position.x, hero.position.y, 86.0, 1.0))


## A bank of driven snow right round one who is in it: two sheets before him, one behind; it runs with him, and sinks together. As he comes up out of it, it is
## thrown up round him in plumes, each its own way outward (`burst`: seconds since): high behind him, low before him.
func _bank() -> void:
	if bank.is_empty():
		for n in _bank_n + _plumes:
			n.visible = false
		return
	if _bank_n.is_empty():
		for q in [[150.0, 300.0, 31.0, 0.2], [170.0, 420.0, 33.4, 0.8], [150.0, 240.0, 35.9, -0.2]]:
			_bank_n.append(_new_wall(q[0], q[1], q[2], q[3]))
		for i in 11:
			_plumes.append(_new_wall(150.0, 60.0, 41.0 + i * 2.3, 0.9))
			_plumes[-1].material.set_shader_parameter("curl", 1.0)
	var s: float = bank["burst"]
	for i in 11:
		var n: Polygon2D = _plumes[i]
		var mine := 0.5 + 0.5 * sin(i * 5.3 + 1.0)
		var gone := (s - 0.03 * mine) / (0.62 + 0.35 * mine)
		n.visible = gone > 0.0 and gone < 1.0
		if not n.visible:
			continue
		var a := i * TAU / 11.0 + 0.2 * mine
		var out_ := 1.0 - pow(1.0 - gone, 2.4)
		var foot: Vector2 = (bank["at"] as Vector2) + Vector2(cos(a) * (70.0 + 105.0 * out_), sin(a) * ((24.0 if a > PI else 66.0) + 40.0 * out_) + 4.0)
		var tall: float = (1.0 - sin(a) * 0.55) * (0.55 + 0.6 * mine) * sin(PI * pow(gone, 0.62))
		var half := 34.0 + 34.0 * mine + 30.0 * out_
		var line: Array = []
		for j in 7:
			var u := j / 3.0 - 1.0
			line.append([(foot + Vector2(u * half, -u * cos(a) * 18.0 * signf(sin(a) + 0.01))).round(), u * half + 300.0 * i, smoothstep(0.0, 0.75, 1.0 - absf(u)) * (1.0 - smoothstep(0.7, 1.0, gone))])
		_sheet_on(n, line, 260.0, foot.round(), cos(a) * (60.0 + 90.0 * out_))
		n.material.set_shader_parameter("clock", t)
		n.material.set_shader_parameter("dusk", dusk * 0.4)
		n.material.set_shader_parameter("up", maxf(0.02, tall))
	for k in 3:
		var n: Polygon2D = _bank_n[k]
		var tall: float = bank["front" if k < 2 else "back"]
		n.visible = tall > 0.02
		if not n.visible:
			continue
		var foot: Vector2 = (bank["at"] as Vector2) + Vector2(0, [16.0, 30.0, -34.0][k])
		var wide: float = [215.0, 170.0, 235.0][k]
		var line: Array = []
		for i in 13:
			var u := i / 6.0 - 1.0
			line.append([(foot + Vector2(u * wide, float([-52.0, -40.0, 26.0][k]) * u * u)).round(), u * wide + 700.0 * k, smoothstep(0.0, 0.62, 1.0 - absf(u))])
		_sheet_on(n, line, 260.0, foot.round())
		n.material.set_shader_parameter("clock", t)
		n.material.set_shader_parameter("dusk", dusk * 0.4)
		n.material.set_shader_parameter("up", tall * [1.0, 0.55, 1.15][k])
	bank = {}


## Round the hero: half of it stands behind him, half, low, before him.
func _ring_walls() -> void:
	if ring.is_empty() or float(ring["high"]) < 4.0:
		for n in _ring_n:
			n.visible = false
		return
	if _ring_n.is_empty():
		for q in [[1.0, 200.0, 5.0, -0.2], [0.86, 300.0, 6.4, 0.3], [0.34, 300.0, 7.9, 0.0], [0.26, 390.0, 9.1, 0.4]]:
			_ring_n.append(_new_wall(float(q[0]) * 170.0, q[1], q[2], q[3]))
			_ring_n[-1].material.set_shader_parameter("fine", 1.9)
	var c := Iso.to_screen(ring["mid"].x, ring["mid"].y)
	var k: float = float(ring["high"]) / 142.0
	for i in 4:
		var n: Polygon2D = _ring_n[i]
		n.visible = true
		var back := i < 2
		var R: float = float(ring["r"]) * 45.25 + [34.0, 4.0, 6.0, 30.0][i]
		var line: Array = []
		for j in 33:
			var u := j / 32.0
			var a := (PI * 0.86 + u * PI * 1.28) if back else (PI * 1.12 - u * PI * 1.24)
			var p := c + Vector2(cos(a), sin(a) * 0.5) * R
			# (the moon looks into it from above, over his right shoulder: the inner side of it is lit on the left)
			var lit := (1.0 if back else 0.35) * smoothstep(0.02, 0.20, u) * (1.0 - smoothstep(0.34, 0.66, u)) * well if back else 0.5 * well * smoothstep(0.45, 0.9, u)
			line.append([p.round(), (a if back else -a) * R, smoothstep(0.0, 0.24, u) * smoothstep(0.0, 0.24, 1.0 - u), lit])
		_sheet_on(n, line, 280.0 if back else 110.0, (c + Vector2(0, -R * 0.5 - 10.0 if back else R * 0.5)).round())
		n.material.set_shader_parameter("clock", t)
		n.material.set_shader_parameter("dusk", dusk)
		n.material.set_shader_parameter("up", k)


## THE GREAT WAVE: as thick and as white as the squall, twice as high as he is, its crest torn and falling forward. Four sheets, one behind the other, the
## first of them the snow that boils along its foot; and over the hind part of each wolf that comes out of it one more (`_cover`).
func _wave_walls() -> void:
	if wave.is_empty():
		for n in _wave_n + _cover:
			n.visible = false
		return
	const EACH := 6
	const LAYS := [[62.0, 420.0, 1.6, -0.45], [170.0, 170.0, 0.5, 0.15], [188.0, 130.0, -0.1, 1.1], [176.0, 100.0, -0.6, 2.3]]
	var cols: Array = wave["cols"]
	var parts := ceili((cols.size() - 1) / float(EACH))
	if _wave_n.is_empty():
		for i in parts * 4:
			var q: Array = LAYS[i % 4]
			_wave_n.append(_new_wall(q[0], q[1], 11.0 + (i % 4) * 1.7, q[2]))
			_wave_n[-1].material.set_shader_parameter("curl", 0.0 if i % 4 == 0 else 1.0)
	var way: Vector2 = wave["way"]
	var across := Vector2(-way.y, way.x)
	var falls: float = 58.0 * signf(way.x - way.y)
	# (it comes up and it goes torn in rags, never pressed flat)
	var all_: float = float(wave["high"]) / 106.0
	var up_ := 0.62 + 0.38 * all_
	var rags := smoothstep(0.0, 0.62, all_)
	for i in _wave_n.size():
		var k := i % 4
		var from_ := (i / 4) * EACH
		var line: Array = []
		for j in range(from_, mini(from_ + EACH, cols.size() - 1) + 1):
			line.append(_crest(way, across, (j / float(cols.size() - 1) * 2.0 - 1.0) * float(wave["wide"]), float(LAYS[k][3]), float(cols[j]) * rags * (0.55 + 0.45 * all_ if k == 0 else 1.0)))
		_wave_sheet(_wave_n[i], line, 0.0 if k == 0 else falls, up_)
	# (the snow the wolves have not come out of yet)
	var sgn := signf(way.x - way.y)
	for i in runners.size():
		while _cover.size() < (i + 1) * 2:
			_cover.append(_new_wall([186.0, 84.0][_cover.size() % 2], [170.0, 260.0][_cover.size() % 2], 23.0 + _cover.size() * 1.3, [0.5, 1.2][_cover.size() % 2]))
			_cover[-1].material.set_shader_parameter("curl", 1.0)
		var s: Sprite2D = runners[i]
		for k in 2:
			var n: Polygon2D = _cover[i * 2 + k]
			n.visible = is_instance_valid(s) and s.visible
			if not n.visible:
				continue
			var at_ := Vector2(s.position.x / 32.0 + s.position.y / 16.0, s.position.y / 16.0 - s.position.x / 32.0) * 0.5
			var line: Array = []
			for j in 11:
				var l: float = (-0.9 + j * 0.52) * sgn
				var p: Vector2 = at_ - way * [0.75, 0.45][k] + across * l
				line.append([Iso.to_screen(p.x, p.y).round(), (l + i * 3.0) * 36.0, smoothstep(-0.9, 0.3, l * sgn) * (1.0 - smoothstep(3.0, 4.3, l * sgn))])
			# (over him, whatever stands where)
			_wave_sheet(n, line, falls * 0.6, up_, (s.position + Vector2(0, 2 + k)).round())
	for i in range(runners.size() * 2, _cover.size()):
		_cover[i].visible = false


func _crest(way: Vector2, across: Vector2, l: float, back: float, whole: float) -> Array:
	var s: float = float(wave["s"]) - 0.25 * sin(l * 0.9 + 1.0) - 0.018 * l * l - back
	var p: Vector2 = (wave["from"] as Vector2) + way * s + across * l
	return [Iso.to_screen(p.x, p.y).round(), l * 36.0, whole * smoothstep(0.0, 1.5, float(wave["wide"]) - absf(l)) * (1.0 if mgr.map.tile(floori(p.x), floori(p.y)) > 0 else 0.35)]


func _wave_sheet(n: Polygon2D, line: Array, falls: float, up_: float, foot := Vector2.INF) -> void:
	if line.size() < 2:
		n.visible = false
		return
	n.visible = true
	_sheet_on(n, line, 230.0, ((line[0][0] as Vector2).lerp(line[-1][0], 0.5)).round() if foot == Vector2.INF else foot, falls)
	n.material.set_shader_parameter("clock", t)
	n.material.set_shader_parameter("dusk", dusk * 0.3)
	n.material.set_shader_parameter("up", up_)


# --- his prints ---

## Two paws pressed into it at `p`, going `way` (world), as a wolf goes: the fore paw, and the hind paw close behind it, nearly in one line; the next pair a little to
## the other side.
func press(p: Vector2, way: Vector2, side: float, quick: float) -> void:
	var s := Iso.to_screen(way.x, way.y).normalized()
	var at_ := Iso.to_screen(p.x, p.y) + Vector2(-s.y, s.x * 0.5) * 7.0 * side
	var on_snow: bool = lake.snowy(p)
	lake.sound("wolfn_print" if on_snow else "wolfn_claw", -9.0 + 9.0 * quick)
	for i in 2:
		prints.append([(at_ - s * Vector2(42.0, 34.0) * i + Vector2(-s.y, s.x * 0.5) * (2.0 - 5.0 * i) * side).round(), s, side, -0.05 * (1 - i), on_snow])
	for i in (7 if on_snow else 3):
		var a := s.rotated(randf_range(-1.1, 1.1)) * randf_range(30.0, 95.0) * (0.6 + 0.6 * quick)
		_bits.append([at_ + s * 6.0, Vector2(a.x, a.y * 0.6), 1.0, randf_range(60.0, 150.0) * (0.6 + 0.5 * quick), 0.0, randf_range(1.5, 4.0)])


func _tone(i: int) -> Color:
	return Color(lake.land["inks"][8 + i])


func _draw() -> void:
	draw_set_transform(-position)
	for q in prints:
		var s: Vector2 = q[1]
		var old := smoothstep(1.7, 2.6, float(q[3]))
		if float(q[3]) < 0.0:
			continue
		if q[4]:
			_paw(q[0], s, float(q[3]) / PRINT_LASTS)
		else:
			# (on the ice: four white scratches of his claws, the way he ran)
			var o := Vector2(-s.y, s.x * 0.5)
			for i in 4:
				var a: Vector2 = (q[0] as Vector2) + o * (i - 1.5) * 4.6 - s * Vector2(7, 7) + s * (3.0 if i == 1 or i == 2 else 0.0)
				var c := _tone(7)
				c.a = 0.95 * (1.0 - old)
				draw_line(a.round(), (a + s * 17.0).round(), c, 2.0 if i % 2 else 1.0)
	for b in _bits:
		var c := _tone(7 if float(b[5]) > 2.4 else 6)
		var r: float = float(b[5]) * (1.0 - 0.5 * float(b[4]) / 0.7)
		draw_rect(Rect2(((b[0] as Vector2) - Vector2(r / 2.0, float(b[2]) + r / 2.0)).round(), Vector2(maxf(1.0, roundf(r)), maxf(1.0, roundf(r)))), c)


## (a wolf's paw: a broad pad, four toes, a claw's nick before each, pressed into the crust: a hollow in blue shade, deepest under the wall the light comes over;
## only its lower right rim stands in the light. `old`, 0 to 1: the wind fills it, from its edges in)
func _paw(at_: Vector2, s: Vector2, old: float) -> void:
	var o := Vector2(-s.y, s.x)
	var small := 1.0 - 0.42 * smoothstep(0.25, 1.0, old)
	var fade := 1.0 - smoothstep(0.75, 1.0, old)
	# [along, across, half as long, half as wide]
	const PARTS := [[-4.6, 0.0, 5.2, 6.4], [4.4, -6.6, 3.3, 2.5], [8.6, -2.5, 3.7, 2.4], [8.6, 2.5, 3.7, 2.4], [4.4, 6.6, 3.3, 2.5]]
	for lay in 3:
		if lay == 0 and old > 0.45:
			continue
		var c: Color = [_tone(6), _tone(1 if old < 0.3 else 2), _tone(0 if old < 0.3 else 1)][lay]
		c.a = fade * [0.85 * (1.0 - old / 0.45), 1.0, 1.0][lay]
		for i in PARTS.size():
			var q: Array = PARTS[i]
			var pts := PackedVector2Array()
			var n := 12
			var sz: float = [1.0, 1.0, 0.62][lay] * small
			# (the rim: down and to the right of it; the deep: up and to the left in it)
			var by: Vector2 = [Vector2(2, 2), Vector2.ZERO, Vector2(-1, -1)][lay] * (1.0 if i == 0 or lay != 0 else 0.5)
			for k in n:
				var a := k * TAU / n
				var u: float = float(q[0]) + cos(a) * float(q[2]) * sz
				var w: float = float(q[1]) + sin(a) * float(q[3]) * sz
				if i == 0:
					# (the pad: broad behind, drawn in before, a dent in its hind edge)
					w *= 1.0 - 0.30 * cos(a)
					u += 1.6 * maxf(0.0, -cos(a)) * (1.0 - absf(sin(a)) * 1.4)
				var v: Vector2 = s * u + o * w
				pts.append((at_ + Vector2(v.x, v.y * 0.62) * 1.55 + by).round())
			if not Geometry2D.triangulate_polygon(pts).is_empty():
				draw_colored_polygon(pts, c)
	# (the claws, while it is sharp)
	if old < 0.35:
		var c := _tone(1)
		for q in PARTS.slice(1):
			var v: Vector2 = s * (float(q[0]) + float(q[2]) + 2.0) + o * float(q[1])
			var w: Vector2 = v + s * 2.2
			draw_line((at_ + Vector2(v.x, v.y * 0.62) * 1.55).round(), (at_ + Vector2(w.x, w.y * 0.62) * 1.55).round(), c, 1.0)


## (nothing of the glade's here)
func _moonlight(_near: bool) -> void:
	pass


func _leave() -> void:
	pass
