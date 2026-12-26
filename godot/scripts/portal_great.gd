## WHO LOOKS OUT OF THE PORTAL AT A FIFTH (portal.gd; the pictures: tools/portal_greats.ts, godot/assets/portal/great<level>.solid, opened only when he is met). Each does what only he would do, and
## fills the whole opening:
##   5  THE FLESHMANCER: a hand much too large for the wheel comes out, feels round the rim, taps the burning stone twice with one finger, goes back in.
##   10 THE SWAMP EYE: the opening is his eye. Mud and weed close over it, and part; a slit that narrows and follows the hero as he walks. He is taken in through it.
##   15 THE CENSOR: from inside, one stroke of a great wet brush across the light, a second, and it is out; a drop runs down over the stones to the floor; his strokes run off; dark gold.
##   20 THE MOTH: she sits folded right behind the opening, and what looks at him are the two great marks on her wings; they open, slowly, behind them is nothing but fog, and she drinks the
##      fires beside the wheel.
##   25 THE WARPED WORDSMITH, who has no stone: the wheel goes the wrong way round, stone after stone turns pink, it does not stop; the sword jumps off its nail; a burning finger writes his rune.
## `s`: seconds since the CLUNK (25: since the sword jumped). All in the wheel's own plane: a dot down for every two across.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
## (how long each looks out, from the light's opening until it takes the hero)
const STAYS := {5: 4.7, 10: 5.6, 15: 4.0, 20: 4.7, 25: 3.7}
## (THE FIRST TIME a hero meets him, whole; from then on only so much of it, a second and a half: [seconds since the light opened, where in his scene that is])
const BRIEF := {
	5: [[0.0, 0.75], [0.8, 1.75], [1.5, 0.95], [2.0, 0.75]],
	10: [[0.0, 0.3], [0.32, 0.74], [0.33, 1.15], [0.9, 2.95], [0.91, 5.85], [1.5, 6.5]],
	15: [[0.0, 0.55], [1.3, 1.9], [1.5, 1.95]],
	20: [[0.0, 0.9], [0.3, 2.2], [1.5, 4.7]],
	25: [[0.0, 0.9], [1.5, 3.6]],
}
const BRIEF_STAY := 1.5
## How dark the hall goes round him.
const GLOOM := {5: 0.45, 10: 0.8, 15: 0.6, 20: 0.75, 25: 0.55}
const HEAD := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D well : filter_nearest;
uniform sampler2D map : filter_nearest;
uniform sampler2D inks : filter_nearest;
uniform sampler2D pal : filter_nearest;
uniform ivec2 mouth = ivec2(110, 144);
uniform ivec2 from = ivec2(0);
uniform int cols = 9;
uniform int frame = 0;
uniform float flash = 0.0;
uniform float open = 0.0;
uniform float clock = 0.0;
vec3 ink(int n, int r) { return texelFetch(inks, ivec2(clamp(n, 0, 15), r), 0).rgb; }
int at(sampler2D t, ivec2 p) { ivec2 z = textureSize(t, 0); return p.x < 0 || p.y < 0 || p.x >= z.x || p.y >= z.y ? 0 : int(texelFetch(t, p, 0).r * 255.0 + 0.5); }
ivec4 four(sampler2D t, ivec2 p) { ivec2 z = textureSize(t, 0); return p.x < 0 || p.y < 0 || p.x >= z.x || p.y >= z.y ? ivec4(0) : ivec4(texelFetch(t, p, 0) * 255.0 + 0.5); }
// (a picture of a sheet: `cell` where it lies there and how large, `off` its corner from the middle)
int cut(sampler2D t, ivec4 cell, ivec2 off, ivec2 q) { q -= off; return q.x < 0 || q.y < 0 || q.x >= cell.z || q.y >= cell.w ? 0 : at(t, q + cell.xy); }
vec3 hue_of(int k) { return texelFetch(pal, ivec2(k - 1, 0), 0).rgb; }
float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float soft(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
//MORE
void fragment() {
	ivec2 p = ivec2(floor(UV / TEXTURE_PIXEL_SIZE));
	if (texelFetch(TEXTURE, p, 0).r < 0.001) { COLOR = vec4(0.0); }
	else {
		p += from;
		int n = int(texelFetch(well, ivec2(frame % cols, frame / cols) * mouth + p, 0).r * 255.0 + 0.5) - 1;
		vec2 m = texelFetch(map, p, 0).rg;
		// (q: from the wheel's middle, in its own plane)
		ivec2 q = p - mouth / 2;
		q.y -= int(floor(float(q.x) * 0.5));
		vec3 c = ink(n, 1);
		float e = open * 1.02 - m.r;
		if (e > 0.045) c = ink(min(8, n + 1), 1); else if (e > 0.0 && open < 1.0) c = ink(8, 1);
//SCENE
		if (flash > 0.0 && m.r < flash) c = ink(m.r < flash * 0.72 ? 8 : 7, 1);
		COLOR = vec4(c, 1.0);
	}
}
"""
const SCENES := {
	5: ["", ""],
	10: ["""
uniform sampler2D lids : filter_nearest;
uniform sampler2D ball : filter_nearest;
uniform ivec4 up_cell;
uniform ivec2 up_off;
uniform ivec4 low_cell;
uniform ivec2 low_off;
uniform float up = 0.0;       // how far the upper lid is down, dots; the lower one up
uniform float low = 0.0;
uniform float look = 0.0;     // how far his look is to the right, dots; and down
uniform float lift = 0.0;
uniform float slit = 9.0;
uniform float there = 0.0;    // (0.5: the lids only, the light still behind them)
const vec3 GOLD[9] = vec3[](vec3(0.141, 0.047, 0.110), vec3(0.275, 0.110, 0.118), vec3(0.455, 0.204, 0.125), vec3(0.635, 0.329, 0.149), vec3(0.800, 0.502, 0.188), vec3(0.925, 0.682, 0.282), vec3(0.980, 0.816, 0.447), vec3(1.0, 0.918, 0.659), vec3(1.0, 0.980, 0.878));
""", """
		if (there > 0.0) {
			int d = int(floor(up + 0.5)), l = int(floor(low + 0.5));
			int lid = cut(lids, up_cell, up_off + ivec2(0, d), q);
			if (lid == 0) lid = cut(lids, low_cell, low_off - ivec2(0, l), q);
			if (lid > 0) c = hue_of(lid);
			else if (there > 0.75) {
				ivec2 g = ivec2(int(floor(look + 0.5)), int(floor(lift + 0.5)));
				int k = at(ball, clamp(q - g + ivec2(75, 120), ivec2(0), ivec2(149, 239))) % 16 - 1;
				// (the lid's own shadow lies on the ball)
				if (cut(lids, up_cell, up_off + ivec2(0, d + 9), q) > 0) k -= 2; else if (cut(lids, up_cell, up_off + ivec2(0, d + 16), q) > 0) k -= 1;
				vec2 s = vec2(q - g) + 0.5;
				float far = min(1.0, abs(s.y) / 47.0), edge = abs(s.x) - slit * (1.0 - pow(far, 1.7)) - (soft(vec2(s.y * 0.33, sign(s.x) * 7.0)) - 0.5) * 1.6;
				c = GOLD[clamp(k, 0, 8)];
				if (far < 1.0 && edge < 0.0) c = vec3(0.035, 0.02, 0.055); else if (far < 0.94 && edge < 1.5) c = GOLD[clamp(k + 2, 0, 8)];
				if (at(ball, q + ivec2(75, 120)) >= 16 && k > 0) c = vec3(1.0, 0.98, 0.91);
			}
		}
"""],
	15: ["""
uniform sampler2D one : filter_nearest;
uniform sampler2D two : filter_nearest;
uniform sampler2D off : filter_nearest;
uniform sampler2D brush : filter_nearest;
uniform vec2 done = vec2(0.0);     // how far each stroke has gone
uniform float run = 0.0;           // how far they have run off
uniform float after = 0.0;
uniform ivec4 cell;
uniform ivec2 cell_off;
const vec3 INK[7] = vec3[](vec3(0.020, 0.024, 0.055), vec3(0.035, 0.047, 0.094), vec3(0.063, 0.094, 0.157), vec3(0.106, 0.161, 0.251), vec3(0.251, 0.345, 0.478), vec3(0.643, 0.737, 0.831), vec3(1.0));
""", """
		ivec2 z = q + ivec2(72, 80);
		if (after > 0.0) c = ink(min(8, n + (after > 0.6 ? 1 : 0)), 2);
		ivec4 o = four(off, z);
		if (run <= 0.0 || float(o.r) > run * 262.0) {
			// (as it runs off, all of it slides)
			ivec2 y = z - ivec2(0, int(run * float(o.g) * 0.55));
			for (int i = 0; i < 2; i++) {
				ivec4 k = i == 0 ? four(one, run > 0.0 ? y : z) : four(two, run > 0.0 ? y : z);
				float d = i == 0 ? done.x : done.y, w = d * 262.0 - float(k.r);
				if (k.g > 0 && w >= 0.0 && d > 0.0) c = INK[d < 1.0 && w < 7.0 && k.g < 4 ? 3 : k.g - 1];
			}
			// (the edge of what runs is thick, and catches the light)
			if (run > 0.0 && float(o.r) < run * 262.0 + 5.0) c = INK[o.r % 5 == 0 ? 5 : 3];
			if (run > 0.0 && done.y >= 1.0 && four(one, y).g == 0 && four(two, y).g == 0) c = INK[0];
		}
		int b = cell.z > 0 ? cut(brush, cell, cell_off, q) : 0;
		if (b > 0) c = hue_of(b);
"""],
	20: ["""
uniform sampler2D moth : filter_nearest;
uniform ivec4 cell;
uniform ivec2 cell_off;
uniform float lamp = 0.0;       // how bright the marks on her wings burn
const vec3 GREY[7] = vec3[](vec3(0.141, 0.125, 0.204), vec3(0.243, 0.224, 0.314), vec3(0.361, 0.341, 0.427), vec3(0.486, 0.471, 0.549), vec3(0.612, 0.600, 0.659), vec3(0.737, 0.725, 0.761), vec3(0.863, 0.851, 0.863));
const vec3 DULL[8] = vec3[](vec3(0.02, 0.016, 0.03), vec3(0.039, 0.031, 0.055), vec3(0.094, 0.071, 0.102), vec3(0.173, 0.133, 0.157), vec3(0.290, 0.227, 0.204), vec3(0.455, 0.369, 0.282), vec3(0.627, 0.533, 0.384), vec3(0.910, 0.886, 0.839));
const vec3 BURNS[8] = vec3[](vec3(0.05, 0.02, 0.05), vec3(0.157, 0.063, 0.078), vec3(0.376, 0.157, 0.094), vec3(0.659, 0.329, 0.118), vec3(0.894, 0.557, 0.188), vec3(1.0, 0.784, 0.376), vec3(1.0, 0.933, 0.706), vec3(1.0, 1.0, 0.957));
float drift(vec2 v) { return 0.5 * soft(v * vec2(0.026, 0.05) + vec2(clock * 0.16, clock * 0.05)) + 0.32 * soft(v * vec2(0.06, 0.12) + vec2(clock * 0.3, 7.0)) + 0.18 * soft(v * vec2(0.13, 0.25) + vec2(clock * 0.45, 19.0)); }
""", """
		// (behind the opening is her fog and nothing else; before it her wings, folded: they are there as the light tears)
		if (e > 0.02) {
			vec2 v = vec2(q);
			float a = drift(v);
			c = GREY[clamp(int(a * 8.4 - 1.2 - lamp * 1.2), 0, 6)];
			int k = cut(moth, cell, cell_off, q);
			if (k >= 240) c = mix(DULL[k - 240], BURNS[k - 240], floor(lamp * 5.0 + 0.5) / 5.0);
			else if (k > 0) c = hue_of(k) * (1.0 - 0.26 * floor(lamp * 4.0 + 0.5) / 4.0);
			else {
				// (their own shade lies on the fog behind them)
				if (cut(moth, cell, cell_off + ivec2(-5, 5), q) > 0 || cut(moth, cell, cell_off + ivec2(5, 5), q) > 0) c = GREY[clamp(int(a * 8.4 - 3.4 - lamp * 1.2), 0, 6)];
			}
		}
"""],
	25: ["""
uniform sampler2D rune : filter_nearest;
uniform sampler2D hand : filter_nearest;
uniform float wrote = 0.0;      // how far he has written (0 to 1), and on after it (it runs, and cools)
uniform float breath = 0.0;     // the pane is misted, before he writes on it
uniform ivec4 cell;
uniform ivec2 cell_off;
const vec3 HOT[7] = vec3[](vec3(0.290, 0.047, 0.251), vec3(0.541, 0.071, 0.345), vec3(0.800, 0.141, 0.431), vec3(1.0, 0.310, 0.541), vec3(1.0, 0.549, 0.478), vec3(1.0, 0.784, 0.471), vec3(1.0, 0.957, 0.753));
""", """
		float mist = soft(vec2(q) * 0.09 + 3.0) * 0.6 + soft(vec2(q) * 0.22 + 9.0) * 0.4;
		if (breath > 0.0 && length(vec2(q) / vec2(58.0, 70.0)) + (mist - 0.5) * 0.5 < breath * 1.4) c = mix(c, HOT[mist > 0.62 ? 2 : mist > 0.42 ? 1 : 0] * 0.62, 0.86);
		ivec4 r = four(rune, q + ivec2(72, 80));
		float gone = wrote * 246.0 - float(r.r);
		if (r.g > 0 && gone >= 0.0 && gone * 1.5 >= float(r.b)) c = HOT[clamp(r.g - 1 - (gone > 34.0 && r.g > 5 ? 1 : 0) + (sin(clock * 9.0 + float(q.y) * 0.4) > 0.86 ? 1 : 0), 0, 6)];
		int k = cell.z > 0 ? cut(hand, cell, cell_off, q) : 0;
		if (k > 0) c = hue_of(k);
"""],
}
## A picture that lies over the stones: a sheet and its row of colours; `shade`: only its shadow.
const OVER := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D pal : filter_nearest;
uniform bool shade = false;
void fragment() {
	int k = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	COLOR = k == 0 ? vec4(0.0) : shade ? vec4(0.05, 0.02, 0.10, 0.42) : vec4(texelFetch(pal, ivec2(k - 1, 0), 0).rgb, 1.0);
}
"""
## The drop's way over the stones, and the pool it makes.
const DROP := """
shader_type canvas_item;
render_mode unshaded;
uniform vec2 mid = vec2(0.0);
uniform float went = 0.0;
uniform float pool = 0.0;
uniform float dries = 0.0;
varying vec2 at;
void vertex() { at = VERTEX - mid; }
float h1(float x) { return fract(sin(x * 91.7) * 43758.5453); }
void fragment() {
	vec2 k = floor(texture(TEXTURE, UV).rg * 255.0 + 0.5);
	vec2 q = floor(at) - vec2(0.0, 64.0);
	vec4 c = vec4(0.0);
	float r = length(q / vec2(1.0, 0.46)) + 3.0 * sin(atan(q.y * 2.0, q.x) * 3.0 + 1.0) + 1.6 * sin(atan(q.y * 2.0, q.x) * 7.0);
	if (pool > 0.0 && r < pool * 23.0) c = vec4(r > pool * 23.0 - 2.2 && q.y < 0.0 ? vec3(0.251, 0.345, 0.478) : length((q - vec2(-7.0, -2.0)) / vec2(6.0, 1.3)) < pool ? vec3(0.643, 0.737, 0.831) : vec3(0.035, 0.047, 0.094), 1.0);
	if (k.g > 0.5 && k.r <= went * 121.0 && k.r > dries * 121.0) c = vec4(k.g > 5.0 ? vec3(0.643, 0.737, 0.831) : vec3(0.020, 0.024, 0.055), 1.0);
	// (the drop itself, at the head of its way)
	vec2 d = floor(at) - vec2(4.0 * sin(went * 60.0 * 0.13) + 2.2 * sin(went * 60.0 * 0.41), went * 60.0);
	if (went > 0.02 && went < 1.0 && length(d / vec2(3.2, 4.4)) < 1.0) c = vec4(d.x < -0.5 && d.y < 1.0 && d.x > -2.5 ? vec3(0.9, 0.95, 1.0) : vec3(0.020, 0.024, 0.055), 1.0);
	COLOR = c;
}
"""
## When his finger is on the pane: each stroke's beginning and end, and from where to where it goes (tools/portal_great/25_wordsmith.ts).
const WRITES := [[0.0, 0.375, Vector2(-15, -47), Vector2(-13, 48)], [0.478, 0.689, Vector2(-15, -46), Vector2(27, -13)], [0.792, 1.0, Vector2(-14, -12), Vector2(27, 21)]]

var P                      # portal.gd
var no := 0
var mat: ShaderMaterial
var over: Array = []
var _h := {}
var _look := 0.0
var _said := {}
var _sees := 0.0
var brief := false
var gloom := 0.0


static func has(level: int) -> bool:
	return STAYS.has(level) and FileAccess.file_exists("res://assets/portal/great%d.solid" % level)


func _init(portal, level: int) -> void:
	P = portal
	no = level
	brief = P.main != null and P.main.loot.wheel_met.has(level)
	_h = P._open(P.HOME + "great%d.solid" % level)
	mat = ShaderMaterial.new()
	mat.shader = Shader.new()
	mat.shader.code = HEAD.replace("//MORE", SCENES[level][0]).replace("//SCENE", SCENES[level][1])
	for k in ["mouth", "from", "cols", "well", "map", "inks"]:
		mat.set_shader_parameter(k, P._deep.get_shader_parameter(k))
	var pal: ImageTexture = P._rows([_h["pal"]], 256)
	mat.set_shader_parameter("pal", pal)
	var T := {}
	for p in _h["pics"]:
		T[p["key"]] = ImageTexture.create_from_image(P._image(_h, p))
		mat.set_shader_parameter(p["key"], T[p["key"]])
	if level == 10:
		_cell("up_cell", "up_off", 0, Vector2.ZERO)
		_cell("low_cell", "low_off", 1, Vector2.ZERO)
	if level == 5:
		for shade in [true, false]:
			var s := _on_top(T["hand"], OVER)
			s.region_enabled = true
			s.material.set_shader_parameter("pal", pal)
			s.material.set_shader_parameter("shade", shade)
			s.set_meta("off", Vector2(4, 6) if shade else Vector2.ZERO)
	if level == 15:
		# (a square large enough for its way and its pool: the light's lower edge is its top)
		var s := _on_top(T["drop"], DROP)
		s.region_enabled = true
		s.region_rect = Rect2(0, 0, 40, 60)
		var i := Image.create(80, 40, false, Image.FORMAT_RG8)
		var w := _on_top(ImageTexture.create_from_image(i), DROP)
		w.set_meta("pool", true)
	for s in P._mouth:
		s.material = mat


## A sprite before the wheel, among what stands.
func _on_top(tex: Texture2D, code: String) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = tex
	s.centered = false
	# (the shader whole before the sprite has it: else godot draws the bare picture)
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = code
	s.material = m
	s.position = Vector2(P.middle().x, (P.at.x + P.at.y + 0.62) * Iso.HH)
	s.visible = false
	P.town.anew.stands.add_child(s)
	over.append(s)
	return s


func end() -> void:
	for s in P._mouth:
		if is_instance_valid(s):
			s.material = P._deep
	for s in over:
		if is_instance_valid(s):
			s.queue_free()
	over.clear()


func _cell(name: String, off: String, i: int, to: Vector2) -> void:
	var c: Array = _h["cells"][i]
	mat.set_shader_parameter(name, Vector4i(c[0], c[1], c[2], c[3]))
	mat.set_shader_parameter(off, Vector2i(int(c[4]), int(c[5])) + Vector2i(to.round()))


static func _e(a: float, b: float, s: float) -> float:
	return smoothstep(a, b, s)


## Once, as `s` goes by it: a sound of the wheel's own, or of the game's.
func _once(key: String, when: float, s: float, what: Callable) -> void:
	if s >= when and not _said.has(key):
		_said[key] = true
		if s < when + (0.6 if brief else 0.25):
			what.call()


func stays() -> float:
	return BRIEF_STAY if brief else float(STAYS[no])


## (he has seen it whole)
func met() -> void:
	if P.main != null:
		P.main.loot.wheel_met[no] = true


## Where in his scene it is when it is told short.
func _short(s: float) -> float:
	var t: float = s - (P.opens() - P.clunks())
	var L: Array = BRIEF[no]
	if t <= 0.0:
		return minf(s, L[0][1])
	for i in range(1, L.size()):
		if t < L[i][0]:
			return remap(t, L[i - 1][0], L[i][0], L[i - 1][1], L[i][1])
	return L[-1][1] + (t - L[-1][0])


## `s` seconds since the CLUNK; `gone`: how long the hero has been in it.
func step(s: float, dt: float, gone := 0.0) -> void:
	if brief:
		s = _short(s)
	# (it goes dark round him, and stays so till one is through)
	gloom = float(GLOOM[no]) * _e(0.0, 0.9, s)
	for k in ["frame", "flash", "open"]:
		mat.set_shader_parameter(k, P._deep.get_shader_parameter(k))
	mat.set_shader_parameter("clock", P._clock)
	match no:
		5: _hand(s)
		10: _eye(s, dt, gone)
		15: _censor(s)
		20: _moth(s)
		25: _smith(s)


func _hand(s: float) -> void:
	var n := int((s - 0.75) * 12.0)
	var F: Array = _h["cells"]
	for o in over:
		o.visible = n >= 0 and n < F.size()
		if o.visible:
			var c: Array = F[n]
			o.region_rect = Rect2(c[0], c[1], c[2], c[3])
			o.offset = P.middle() + Vector2(c[4], c[5]) + o.get_meta("off") - o.position
	# (his finger on the stone, twice)
	for i in 2:
		var at: float = 0.75 + [37, 41][i] / 12.0
		_once("tap%d" % i, at, s, func(): P.game("amg_tap", -3.0, [1.0, 0.94][i]); P.tapped())
		if s >= at:
			P.fire[P.top_at(P.pos)] = 1.0 + 1.6 * maxf(0.0, 1.0 - (s - at) * 5.0)
	_once("comes", 0.95, s, func(): P.game("flesh3_slips", -7.0, 0.8))
	_once("grab", 0.75 + 9 / 12.0, s, func(): P.game("flesh3_slap", -8.0, 0.8))


func _eye(s: float, dt: float, gone: float) -> void:
	# (mud and weed come together over the light; it is dark; then something under them wakes)
	var shut := _e(0.35, 0.72, s)
	var wake := 0.30 * _e(1.15, 1.75, s) + 0.80 * _e(2.05, 2.30, s) - 0.10 * _e(2.5, 2.9, s)
	var blink := _e(5.42, 5.49, s) - _e(5.54, 5.68, s)
	var wide := _e(5.9, 6.5, s)
	wake = lerpf(wake * (1.0 - 0.94 * blink), 1.15, wide)
	# (he has him: the lids come down, and that was all)
	if gone > 0.0:
		wake *= 1.0 - _e(0.06, 0.3, gone)
		P.level = lerpf(P.level, 0.1, _e(0.1, 0.4, gone))
		for i in P.STONES:
			P.fire[i] *= 1.0 - _e(0.15, 0.5, gone)
		_once("over", s - 0.01, s, func(): P.game("eyf_shut", -6.0, 0.8))
	mat.set_shader_parameter("there", 0.0 if s < 0.3 else 0.5 if s < 0.74 else 1.0)
	mat.set_shader_parameter("up", lerpf(-64.0, 54.0, shut) if s < 0.75 else lerpf(54.0, 0.0, wake))
	mat.set_shader_parameter("low", lerpf(-60.0, 38.0, shut) if s < 0.75 else lerpf(38.0, 0.0, wake))
	# (he looks to one side, to the other, and finds him; from then on he never lets him go)
	var him := clampf((Iso.to_screen(P.hero.world.x, P.hero.world.y).x - P.middle().x + 24.0) / 3.6, -20.0, 20.0)
	_sees = _e(2.75, 2.95, s)
	var to := lerpf(-12.0 * _e(1.4, 1.6, s) + 25.0 * _e(2.3, 2.42, s), him, _sees)
	# (an eye goes in jumps, not in a glide)
	if absf(to - _look) > (2.5 if s > 2.95 else 0.5):
		_look = move_toward(_look, to, dt * 150.0)
	mat.set_shader_parameter("look", _look * (1.0 - wide))
	mat.set_shader_parameter("lift", 5.0 * _sees * (1.0 - wide))
	mat.set_shader_parameter("slit", lerpf(lerpf(13.0, 2.6, _e(2.85, 3.15, s)) + 0.7 * sin(P._clock * 2.3) * _sees, 30.0, pow(wide, 1.6)))
	_once("shut", 0.62, s, func(): P.game("eyf_shut", -5.0, 0.85))
	_once("part", 2.05, s, func(): P.game("eyf_glide", -7.0, 0.9))


## How far along its stroke the brush is, that far through its time.
static func _sweep(u: float) -> float:
	return clampf(u * u * (2.1 - 1.1 * u), 0.0, 1.0)


func _censor(s: float) -> void:
	var one := _sweep(clampf((s - 0.62) / 0.52, 0.0, 1.0))
	var two := _sweep(clampf((s - 1.36) / 0.46, 0.0, 1.0))
	var run := _e(2.75, 4.0, s)
	mat.set_shader_parameter("done", Vector2(one, two))
	mat.set_shader_parameter("run", run)
	mat.set_shader_parameter("after", 0.0 if s < 2.6 else _e(2.75, 4.1, s))
	var c := Vector2.ZERO
	var k := -1
	if s > 0.62 and s < 1.2:
		k = 0
		c = Vector2(-80 + 160 * one, -14 - 34 * sin(one * 1.9 + 0.2) + 10 * one) + Vector2(18, 0)
	elif s > 1.36 and s < 1.88:
		k = 2
		c = Vector2(80 - 160 * two, 26 + 22 * sin(two * 2.2 + 0.1) - 4 * two) - Vector2(18, 0)
	if k >= 0:
		_cell("cell", "cell_off", k + int(P._clock * 14.0) % 2, c)
	else:
		mat.set_shader_parameter("cell", Vector4i(0, 0, 0, 0))
	# (all its light goes with it; and comes back another)
	var dark := _e(0.8, 1.8, s) * (1.0 - _e(2.9, 4.0, s))
	P.level = lerpf(P.level, 0.12, dark)
	if s > 2.6:
		P.hue = P.dusk()
	for i in P.STONES:
		P.fire[i] *= 1.0 - 0.85 * dark
	var went := clampf((s - 1.95) / 0.95, 0.0, 1.0)
	went = went * went * 0.5 + went * 0.5
	for o in over:
		o.visible = s > 1.95 and s < 7.0
		o.offset = P.middle() + Vector2(-20, 58) - o.position if not o.has_meta("pool") else P.middle() + Vector2(-40, 58 + 44) - o.position
		var m: ShaderMaterial = o.material
		m.set_shader_parameter("mid", P.middle() + Vector2(0, 58) - o.position)
		m.set_shader_parameter("went", went)
		m.set_shader_parameter("pool", _e(2.85, 3.5, s))
		m.set_shader_parameter("dries", _e(3.4, 5.6, s) * 0.8)
	for i in 2:
		_once("stroke%d" % i, [0.62, 1.36][i], s, func(): P.game("censor_brush", -4.0, [1.0, 0.9][i]))
	_once("drop", 2.9, s, func(): P.game("step_water", -9.0, 1.3))


func _moth(s: float) -> void:
	# (she sits there, folded; stirs once; and then, slowly, the wings open, and nobody is behind them)
	var wings := 1.4 * (_e(1.55, 1.8, s) - _e(1.85, 2.15, s)) + 11.0 * _e(2.2, 4.5, s)
	mat.set_shader_parameter("lamp", 0.35 * _e(1.5, 1.8, s) + 0.65 * _e(2.5, 3.6, s))
	_cell("cell", "cell_off", clampi(roundi(wings), 0, 11), Vector2(0, 0.8 * sin(P._clock * 2.1)))
	P.drinks = lerpf(0.0, 0.94, _e(2.4, 3.4, s))
	P.ducked = s > 2.8
	P.level = lerpf(P.level, 0.36, _e(0.9, 3.4, s))
	_once("stirs", 1.55, s, func(): P.game("moth_eyes", -8.0, 1.0))
	_once("wings", 2.35, s, func(): P.game("moth_wing", -5.0, 0.7))


func _smith(s: float) -> void:
	var w := clampf((s - 1.05) / 2.35, 0.0, 1.4)
	mat.set_shader_parameter("breath", _e(0.55, 1.05, s))
	mat.set_shader_parameter("wrote", w if s > 1.05 else 0.0)
	var tip := Vector2.ZERO
	var on := false
	for i in WRITES.size():
		var q: Array = WRITES[i]
		if w <= q[1] + 0.02 or i == WRITES.size() - 1:
			# (between two strokes it lifts, and swings over to where the next begins)
			var a: float = q[0]
			if w < a:
				var b: Array = WRITES[i - 1]
				var u := smoothstep(b[1], a, w)
				tip = b[3].lerp(q[2], u) + Vector2(9.0, 9.0) * sin(u * PI)
			else:
				tip = q[2].lerp(q[3], clampf((w - a) / (q[1] - a), 0.0, 1.0))
			on = true
			break
	var comes := 1.0 - _e(0.7, 1.05, s) + _e(3.45, 3.8, s)
	if on and s > 0.7 and comes < 1.0:
		_cell("cell", "cell_off", int(P._clock * 13.0) % 3, tip + Vector2(70, 78) * comes)
	else:
		mat.set_shader_parameter("cell", Vector4i(0, 0, 0, 0))
	for i in 3:
		_once("writes%d" % i, 1.05 + WRITES[i][0] * 2.35, s, func(): P.game("rune_write", -8.0, 1.0 + 0.08 * i))
