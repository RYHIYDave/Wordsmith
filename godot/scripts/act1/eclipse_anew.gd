## SHE PUTS OUT THE SUN: the Carrion Queen's Eclipse on the Ledge Road anew (ledge_anew.gd), wind_anew.gd. No sheet lies over the picture. The place is painted in numbers, each
## the name of a colour: in the dark its rock, its sky, its mountains and its sea of cloud are looked up in another list, their NIGHT's, and who fights on it is not touched.
##   THE SUN burns through over the mountains behind her as she rears; a black round slides before it (`SUN`, in the far picture's shader, so that the crags stand before it).
##   THE DARK comes over the mountains and down over the ledge as a shadow with an edge; THE LIGHT comes back from one side as a gold edge that runs (`EDGES`).
##   THE GAPS in her flock: the last sun on the rock, a torn patch of three tones each, birds going through it, and over it a thin slanting shaft (`Shafts`).
##   SHE has the burning rim behind her: a warm line along her wings and her neck, toward it (`RIM`, her own look-up with one thing more).
## Her rules are not asked for anything new: when, where and how wide it all is are act1/queen.gd's (`eclipse_now`, `pools_of`, `ECLIPSE`).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Wind := preload("res://scripts/wind_anew.gd")

## The night's colours by how light the day's were, darkest first; and the far picture's, darker.
const NIGHT := [Color("#0a0a20"), Color("#151839"), Color("#262d55"), Color("#3d4871"), Color("#536289"), Color("#7082a8"), Color("#93a6c8"), Color("#c4d3ec")]
const FAR := [Color("#08081a"), Color("#0d0d26"), Color("#121431"), Color("#181c40"), Color("#20264f"), Color("#2b3362"), Color("#3c467a"), Color("#56629a")]
## How far the sun's round reaches (half of it, dots), and how long its light takes to run over the ledge.
const R := 34.0
const BACK := 0.5
const RUNS := 900.0

## The rows of the night's list: 0 the night; 1 where its edge is; 2, 3, 4 a gap's rim, its light, its middle; 5 a bird in it; 6 the first light's edge.
const EDGES := """
uniform sampler2D dusk : filter_nearest;
uniform float ecl = 0.0;
uniform vec2 dark_to = vec2(0.0);
uniform vec3 light_to = vec3(0.0);
uniform vec4 gaps[3];
uniform vec4 crows[3];
float torn(float x) { return floor((7.0 * sin(x * 0.021) + 5.0 * sin(x * 0.053 + 1.3) + 3.0 * sin(x * 0.17 + 0.4)) / 2.0) * 2.0; }
// (which row of the night's list a dot at `w` is in; under 0: the day's)
int dusk_row(vec2 w) {
	// (2: no edge of it is anywhere: night all over)
	if (ecl > 1.5) return 0;
	w = floor(w / 2.0) * 2.0 + 1.0;
	float d = dark_to.x + torn(w.x) - w.y;
	if (d < 0.0) return -1;
	vec2 v = w - light_to.xy;
	float l = light_to.z + torn(v.y * 1.7 - v.x) - (v.x * 0.88 + v.y * 0.48);
	if (l > 74.0) return -1;
	if (l > 0.0) return l > 22.0 ? 6 : 1;
	return d < 26.0 ? 1 : 0;
}
"""
const GAPS := """
bool crow(vec2 q, vec4 b) {
	vec2 to = vec2(cos(b.z), sin(b.z));
	vec2 d = q - b.xy;
	float v = -dot(d, to) / 1.5, u = dot(d, vec2(-to.y, to.x)) / 0.86;
	if (abs(u) >= 1.0 || abs(v) >= 0.5) return false;
	return texture(clouds, vec2((u * 0.5 + 0.5 + b.w) / 6.0, v + 0.5)).r > 0.5;
}
int gap_row(vec2 w, float z, int row) {
	if (row != 0 && row != 1) return row;
	w = floor(w / 2.0) * 2.0 + vec2(1.0, 1.0 + z * 39.2);
	// (which of the three it can lie in; most of the place lies in none, and is done here)
	int in_ = -1;
	for (int i = 0; i < 3; i++) {
		vec2 b = abs(w - gaps[i].xy);
		if (b.x < gaps[i].z * 56.0 && b.y < gaps[i].z * 28.0) in_ = i;
	}
	if (in_ < 0) return row;
	vec4 g = gaps[in_];
	vec2 s = w - g.xy;
	float f = float(in_);
	// (tiles from its middle)
	vec2 q = vec2(s.x / 64.0 + s.y / 32.0, s.y / 32.0 - s.x / 64.0);
	float a = atan(s.y * 2.0, s.x);
	// (between feathers: its edge goes in and out in broad notches)
	float e = 1.0 + 0.055 * sin(a * 3.0 + g.w + f) + 0.045 * sin(a * 7.0 - g.w * 0.7) - 0.09 * step(0.72, fract(a * 1.7507 + f * 0.31 + 0.02 * sin(g.w)));
	float r = length(q) / g.z / e;
	if (r > 1.0) return row;
	if (crow(q, crows[in_])) return 5;
	return r > 0.86 ? 2 : length(q) / g.z > 0.44 + 0.05 * sin(a * 3.0 + g.w) ? 3 : 4;
}
"""
## The far picture's: the sun and the black round before it. `sun`: where, how far it has burnt through (0 to 1), how much of the round's rim burns; `moon`: where the round is.
const SUN := """
uniform vec4 sun = vec4(0.0);
uniform vec3 moon_at = vec3(0.0);
uniform float burn_t = 0.0;
const vec3 FIRE[5] = { vec3(1.0, 0.965, 0.80), vec3(1.0, 0.80, 0.38), vec3(0.95, 0.47, 0.17), vec3(0.62, 0.20, 0.22), vec3(0.30, 0.12, 0.26) };
vec3 sunned(vec3 c, vec2 at_) {
	if (sun.z <= 0.0 && sun.w <= 0.0) return c;
	vec2 g = floor(at_ / 2.0) * 2.0 + 1.0;
	vec2 s = g - sun.xy;
	if (abs(s.x) > 150.0) return c;
	float d = length(s), m = length(g - moon_at.xy);
	if (d > 100.0 && m > ROUND + 4.0) return c;
	float a = atan(s.y, s.x);
	// (what streams off it: long torn tongues, slowly turning, none like the next)
	float t = 0.5 * sin(a * 5.0 + 1.0 + burn_t * 0.21) + 0.32 * sin(a * 11.0 - burn_t * 0.33) + 0.22 * sin(a * 23.0 + 2.0 + burn_t * 0.5);
	float tongue = d - ROUND;
	if (sun.w > 0.0) {
		float k = sun.w;
		if (tongue < (22.0 + 26.0 * t) * k + 14.0 * k) c = mix(c, FIRE[4], 0.75);
		if (tongue < (11.0 + 15.0 * t) * k + 5.0 * k) c = FIRE[3];
		if (tongue < (5.0 + 5.0 * t) * k + 3.0) c = FIRE[2];
		if (tongue < 5.0) c = FIRE[1];
		if (tongue < 2.6) c = FIRE[0];
	}
	if (d < ROUND) {
		vec3 face = d < ROUND - 8.0 ? FIRE[0] : d < ROUND - 3.0 ? mix(FIRE[0], FIRE[1], 0.5) : FIRE[1];
		c = mix(c, face, max(sun.z, sun.w > 0.0 ? 1.0 : 0.0));
	} else if (sun.z > 0.0 && sun.w <= 0.0 && tongue < 9.0) c = mix(c, FIRE[1], (tongue < 4.0 ? 0.55 : 0.28) * sun.z);
	if (moon_at.z > 0.0 && m < ROUND + 0.5) {
		vec3 dark = m > ROUND - 3.0 ? vec3(0.085, 0.055, 0.13) : vec3(0.035, 0.028, 0.085);
		c = d < ROUND + 1.0 || sun.w > 0.0 ? dark : mix(c, dark, moon_at.z);
	}
	return c;
}
"""
## Her own look-up (anew.gd PLAIN), and the line of light on what of her is turned to the sun: nothing of her between it and that.
const RIM := """
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform float lit_up = 0.0;
uniform vec2 sunward = vec2(0.0, -1.0);
bool clear_(sampler2D her, vec2 uv, vec2 dot_, float far) { return texture(her, uv + sunward * far * dot_).r < 0.002; }
void fragment() {
	if (cut_off(world)) {
		discard;
	}
	int place = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	vec4 c = texelFetch(ink, ivec2(place, 0), 0) * tint;
	if (lit_up > 0.0 && place > 0) {
		// (her black plumage a step deeper than the night behind her, all that is light on her as it was)
		float l = dot(c.rgb, vec3(0.3, 0.55, 0.15));
		c.rgb *= mix(1.0, l < 0.13 ? 0.62 : l < 0.24 ? 0.78 : 1.04, lit_up);
		if (clear_(TEXTURE, UV, TEXTURE_PIXEL_SIZE, 5.0)) if (clear_(TEXTURE, UV, TEXTURE_PIXEL_SIZE, 9.0) && clear_(TEXTURE, UV, TEXTURE_PIXEL_SIZE, 14.0) && clear_(TEXTURE, UV, TEXTURE_PIXEL_SIZE, 22.0) && clear_(TEXTURE, UV, TEXTURE_PIXEL_SIZE, 34.0)) {
			vec3 warm = clear_(TEXTURE, UV, TEXTURE_PIXEL_SIZE, 2.0) ? vec3(1.0, 0.90, 0.56) : clear_(TEXTURE, UV, TEXTURE_PIXEL_SIZE, 3.5) ? vec3(1.0, 0.66, 0.27) : vec3(0.74, 0.31, 0.20);
			c.rgb = mix(c.rgb, warm, lit_up);
		}
	}
	COLOR = vec4(mix(c.rgb, struck.rgb, struck.a), c.a);
}
"""

## The place that draws it now (ledge_anew.gd), and how far it is: for her marks, that nothing of the old one is laid too.
static var _place: WeakRef = null


static func drawn_here() -> bool:
	var p = _place.get_ref() if _place != null and Wind.WIND_ANEW else null
	return p != null and p.is_inside_tree() and not p.rests


static func _by(L: Array, v: float) -> Color:
	var x := clampf(v, 0.0, 1.0) * (L.size() - 1)
	var i := mini(int(x), L.size() - 2)
	return (L[i] as Color).lerp(L[i + 1], x - i)


## The seven rows for a list of colours of the day.
static func rows(day: Array, far: bool, skies := 0) -> Texture2D:
	var i := Image.create(256, 7, false, Image.FORMAT_RGB8)
	for x in day.size():
		var c := Color8(int(day[x][0]), int(day[x][1]), int(day[x][2]))
		var l := c.r * 0.3 + c.g * 0.55 + c.b * 0.15
		var n := _by(FAR if far else NIGHT, pow(l, 0.85))
		if not far:
			# (what it is made of still tells: wood, moss, bone)
			n = n.lerp(Color(c.r * 0.55, c.g * 0.50, c.b * 0.72), 0.28)
		if far and x > 0 and x <= skies:
			# (the sky: at its foot, all round behind the mountains, the last red of a day that goes on elsewhere)
			var u := float(x - 1) / (skies - 1)
			n = Color("#0b0a22").lerp(Color("#1c1a44"), minf(1.0, u * 1.6))
			if u > 0.5:
				n = n.lerp(Color("#5c2c52"), clampf((u - 0.5) * 2.4, 0.0, 1.0))
			if u > 0.8:
				n = n.lerp(Color("#a85a50"), (u - 0.8) * 3.0)
		var w := Color(c.r * 1.12 + 0.05, c.g * 1.0 + 0.035, c.b * 0.80)
		for q in [[0, n], [1, n.lerp(c, 0.5)], [2, n.lerp(w, 0.55)], [3, Color(w.r * 1.30 + 0.05, w.g * 1.24 + 0.03, w.b * 1.1)], [4, Color(w.r * 1.62 + 0.14, w.g * 1.52 + 0.11, w.b * 1.22 + 0.03)], [5, n.lerp(w, 0.22)],
				[6, Color(c.r * 1.35 + 0.16, c.g * 1.18 + 0.09, c.b * 0.85)]]:
			i.set_pixel(x, q[0], (q[1] as Color).clamp())
	return ImageTexture.create_from_image(i)


## The place's shaders with the night in them: `what` "ground", "stands", "far", "loose" (a picture before the far one: a bank, a tear).
static func into(code: String, what: String) -> String:
	match what:
		"far":
			return code.replace("varying vec2 at;", "varying vec2 at;" + EDGES + SUN.replace("ROUND", "%.1f" % R)) \
				.replace("vec3 c = texelFetch(tones, ivec2(n, 0), 0).rgb;", "vec3 c = texelFetch(tones, ivec2(n, 0), 0).rgb;\n	int far_row = ecl > 0.0 ? dusk_row(at + mid_) : -1;\n	if (far_row >= 0) c = texelFetch(dusk, ivec2(n, far_row), 0).rgb;\n	if (n <= sky_ends) c = sunned(c, at);") \
				.replace("uniform sampler2D dusk", "uniform vec2 mid_ = vec2(0.0);\nuniform int sky_ends = 18;\nuniform sampler2D dusk")
		"ground", "stands":
			var ground := what == "ground"
			var from := code.find("	COLOR = ")
			var to := code.find(";", code.find(".rgb, ", from)) + 1
			var how: Array = ["n > 0", "at", "z", "1.0"] if ground else ["live == 0", "vec2(at.x, max(at.y, deep - 70.0))", "0.0", "a"]
			return code.substr(0, from).replace("void vertex()", EDGES + GAPS + "void vertex()") + """
	int row_ = -1;
	if (ecl > 0.0 && %s) row_ = gap_row(%s, %s, dusk_row(at));
	if (row_ >= 0) COLOR = vec4(texelFetch(dusk, ivec2(n, row_), 0).rgb, %s);
	else {
""" % how + code.substr(from, to - from) + "\n	}\n" + code.substr(to)
		"loose":
			return code.replace("void fragment() {", EDGES + "varying vec2 at_;\nvoid vertex() { at_ = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }\nvoid fragment() {\n	int night_ = ecl > 0.0 ? dusk_row(at_) : -1;") \
				.replace("texelFetch(tones, ivec2(n, 0), 0).rgb", "(night_ >= 0 ? texelFetch(dusk, ivec2(n, night_), 0).rgb : texelFetch(tones, ivec2(n, 0), 0).rgb)") \
				.replace("	COLOR = vec4(c.rgb, c.a * shown);", "	if (n == 0 && night_ >= 0) c.rgb = mix(c.rgb, vec3(dot(c.rgb, vec3(0.3, 0.55, 0.15))), 0.55) * (night_ == 0 ? vec3(0.22, 0.26, 0.42) : vec3(0.65, 0.68, 0.85));\n	COLOR = vec4(c.rgb, c.a * shown);")
	return code


## THE SHAFTS over her gaps: bars of the last sun side by side, thin, slanting from where it stands; frayed at their foot and gone in the dark above.
const SHAFT := """
shader_type canvas_item;
render_mode unshaded, blend_add;
uniform float broad = 60.0;
uniform float open = 0.0;
uniform float own = 0.0;
uniform float lean = 0.34;
uniform float t = 0.0;
varying vec2 at;
float h(float x) { return fract(fract(x * 0.7548 + own * 0.1573) * (17.31 + x * 3.7)); }
void vertex() { at = VERTEX; }
void fragment() {
	vec2 g = floor(at / 2.0) * 2.0;
	float up = -g.y / 330.0;
	float u = (g.x - lean * g.y) / (broad * (1.0 - 0.25 * clamp(up, 0.0, 1.0)));
	float b = floor((u + 1.0) * 10.0 + 0.4 * sin(u * 7.0 + own));
	// (each bar its own strength, its own foot, and a feather goes through it now and then)
	float q = h(b) * 0.75 + 0.35 * sin(t * (0.7 + h(b + 9.0)) + b * 2.1);
	float foot = -0.02 + 0.10 * h(b + 3.0) + 0.05 * abs(u);
	float k = q > 0.80 ? 0.85 : q > 0.62 ? 0.5 : 0.0;
	// (and under them two or three broad ones, faint)
	float wide = sin((u + 1.0) * 5.2 + own * 1.7 + 0.25 * sin(t * 0.6));
	k = max(k, wide > 0.55 ? 0.50 : wide > 0.05 ? 0.28 : 0.0);
	float high = up < 0.22 ? 1.0 : up < 0.42 ? 0.7 : up < 0.62 ? 0.45 : up < 0.82 ? 0.25 : up < 1.0 ? 0.12 : 0.0;
	if (abs(u) > 0.98 || up < foot - 0.02) k = 0.0;
	COLOR = vec4(vec3(1.0, 0.70, 0.30) * 0.34 * k * high * floor(open * 4.0 + 0.5) / 4.0, 1.0);
}
"""


class Shafts extends Node2D:
	var each: Array = []
	static var _sh: Shader = null

	func _init() -> void:
		if _sh == null:
			_sh = Shader.new()
			_sh.code = SHAFT
		for i in 3:
			var p := Polygon2D.new()
			var m := ShaderMaterial.new()
			m.shader = _sh
			m.set_shader_parameter("own", 11.0 + i * 5.7)
			p.material = m
			p.visible = false
			add_child(p)
			each.append(p)

	func lay(pools: Array, t: float, lean := 0.34) -> void:
		for i in 3:
			var p: Polygon2D = each[i]
			p.visible = i < pools.size() and float(pools[i]["k"]) > 0.1
			if not p.visible:
				continue
			var q: Dictionary = pools[i]
			var w := float(q["r"]) * 45.25 * 0.86
			var up := Vector2(-lean, -1.0) * 332.0
			p.polygon = PackedVector2Array([Vector2(-w, 18), Vector2(w, 18), Vector2(w, 0) + up, Vector2(-w, 0) + up])
			p.position = Iso.to_screen(q["x"], q["y"]).round()
			p.material.set_shader_parameter("broad", w)
			p.material.set_shader_parameter("open", q["k"])
			p.material.set_shader_parameter("t", t)
			p.material.set_shader_parameter("lean", lean)



## THE ECLIPSE AS THE PLACE SHOWS IT: asked once a frame what of hers is on (`step`); all it knows is told to the materials it was given (`takes`), and only while it is on.
class Night extends RefCounted:
	const HOLD := 0.8
	var place
	var mats: Array = []
	var sky: ShaderMaterial = null
	var shafts: Shafts = null
	var on := false
	var t := 0.0
	var _p = null
	var _fell := false
	var _back := -1.0
	var _back_at := Vector2.ZERO
	var _sun := Vector2.ZERO
	var _crest := PackedInt32Array()
	var _wide := 1
	var _clock := 0.0
	var _hers = null
	static var _rules = null
	## (this file, for what is not of this class)
	static var _me = null

	func _init(of) -> void:
		place = of
		_me = load("res://scripts/act1/eclipse_anew.gd")
		_me._place = weakref(of)
		if _rules == null:
			_rules = load("res://scripts/act1/queen.gd")

	func takes(m: ShaderMaterial, day: Array, far := false, skies := 0) -> ShaderMaterial:
		m.set_shader_parameter("dusk", _me.rows(day, far, skies))
		mats.append(weakref(m))
		return m

	## The far picture: where its crags begin, column by column (the sun stands over them).
	func takes_sky(m: ShaderMaterial, far: Image, skies: int, day: Array) -> void:
		sky = takes(m, day, true, skies)
		m.set_shader_parameter("sky_ends", skies)
		var d := far.get_data()
		_wide = far.get_width()
		_crest.resize(_wide / 4)
		for x in _crest.size():
			var y := 0
			while y < far.get_height() - 1 and d[y * _wide + x * 4] <= skies:
				y += 2
			_crest[x] = y

	## Behind her, where the crags leave it room: its middle, in the far picture's own dots.
	func _rise(slid: Vector2, mid: Vector2) -> void:
		var half: Vector2 = place.get_viewport_rect().size * 0.5
		var her := 0.0
		if _p.get("src") != null and is_instance_valid(_p["src"]):
			her = clampf(_p["src"].position.x - mid.x, -half.x * 0.62, half.x * 0.62)
		var y := slid.y - half.y + R + 15.0
		var best := INF
		_sun = Vector2(slid.x + half.x * 0.42, y)
		for i in range(-60, 61):
			var x := her + i * 8.0
			# (never behind what is written on the glass up there: her name and life in the middle, his own at the left, the map at the right)
			if x < 236.0 - half.x or x > half.x - 192.0 or absf(x) < 206.0:
				continue
			var over := 0.0
			for q in range(-4, 5):
				var c := _crest[posmod(int(slid.x + x + q * R * 0.25), _wide) / 4]
				over += maxf(0.0, y + R * 0.75 - c)
			var cost := over * 0.8 + absf(x - her) * 0.5
			if cost < best:
				best = cost
				_sun = Vector2(slid.x + x, y)

	func step(perils, slid: Vector2, mid: Vector2, dt: float) -> void:
		# (hers of today, on this ledge, keeps its own dark: queen_marks.gd)
		var p = _rules.eclipse_now(perils) if perils != null and _rules.Anew2.QUEEN_ANEW else null
		if p == null and not on:
			return
		var E: Dictionary = _rules.ECLIPSE
		var hit: float = E["hit"]
		var end := hit + float(E["dark"])
		if p != null and not is_same(p, _p):
			_p = p
			on = true
			_fell = false
			_back = -1.0
			_rise(slid, mid)
		_clock += dt
		if p != null:
			t = float(p["t"])
		else:
			t += dt
		if _back < 0.0 and (p == null or t >= end - 0.2):
			_back = 0.0
			_back_at = mid
		elif _back >= 0.0:
			_back += dt
		_fell = _fell or (_back < 0.0 and t > hit - 0.32)
		if _back > 1.5:
			_off()
			return
		# (over the mountains first, and down over the ledge as she strikes)
		var half: Vector2 = place.get_viewport_rect().size * 0.5
		var y := lerpf(-half.y - 30.0, -half.y * 0.36, clampf((t - hit + 0.32) / 0.32, 0.0, 1.0)) if t < hit else lerpf(-half.y * 0.36, half.y + 60.0, clampf((t - hit) / 0.2, 0.0, 1.0))
		if t > hit + 0.2:
			y = 1.0e5
		var far := half.x * 0.88 + half.y * 0.48 + 100.0
		var run := lerpf(-far, far, clampf(_back / BACK, 0.0, 1.0)) if _back >= 0.0 else -1.0e6
		var dark := _fell and _back < BACK
		var gaps := PackedVector4Array()
		var crows := PackedVector4Array()
		var pools: Array = _rules.pools_of(_p) if p != null else []
		for i in 3:
			if i >= pools.size():
				gaps.append(Vector4.ZERO)
				crows.append(Vector4(99, 99, 0, 0))
				continue
			var q: Dictionary = pools[i]
			var s := Iso.to_screen(q["x"], q["y"])
			var k := floorf(clampf(float(q["k"]), 0.0, 1.0) * 6.0 + 0.5) / 6.0
			gaps.append(Vector4(s.x, s.y, float(q["r"]) * maxf(0.05, k), (7.0 + _clock * 0.8) if k > 0.0 else 0.0))
			# (one of her flock goes over it, every second and a half another way)
			var u := fposmod(_clock * 0.72 + i * 0.37, 1.0)
			var n := floorf(_clock * 0.72 + i * 0.37) * 2.399 + i * 2.1
			var way := Vector2(cos(n), sin(n))
			var at := way * (u * 7.4 - 3.7) + Vector2(-way.y, way.x) * 0.5 * sin(n * 3.7)
			crows.append(Vector4(at.x, at.y, n, int(_clock * 9.0 + i * 2) % 6))
		for w in mats:
			var m = w.get_ref()
			if m == null:
				continue
			m.set_shader_parameter("ecl", (2.0 if t > hit + 0.2 and _back < 0.0 else 1.0) if dark else 0.0)
			m.set_shader_parameter("dark_to", Vector2(mid.y + y, 0.0))
			m.set_shader_parameter("light_to", Vector3(_back_at.x, _back_at.y, run))
			m.set_shader_parameter("gaps", gaps)
			m.set_shader_parameter("crows", crows)
		if shafts != null:
			shafts.lay(pools, _clock, -0.36 if _sun.x - slid.x > -60.0 else 0.36)
		_sunlight(slid, mid, hit, dark)

	func _sunlight(slid: Vector2, mid: Vector2, hit: float, dark: bool) -> void:
		var at := (_sun - slid).round()
		var burnt := floorf(clampf((t - 0.1) / 0.5, 0.0, 1.0) * 4.0) / 4.0
		var moon := Vector2(R * 2.7, -R * 1.0) * (1.0 - smoothstep(0.45, hit, t))
		var rim := clampf((t - hit) / 0.1, 0.0, 1.0)
		if _back >= 0.0:
			burnt = floorf(clampf((1.5 - _back) / 0.5, 0.0, 1.0) * 4.0) / 4.0
			rim = 0.0
			# (dead before the dark had fallen: the round goes as it came)
			moon = moon + Vector2(-R * 2.9, R * 0.9) * smoothstep(0.0, 0.9, _back + 0.12) if _fell else moon + Vector2(R * 3.0, -R) * _back
		sky.set_shader_parameter("mid_", mid)
		sky.set_shader_parameter("sun", Vector4(at.x, at.y, burnt, rim))
		sky.set_shader_parameter("moon_at", Vector3(at.x + moon.x, at.y + moon.y, clampf(1.6 - moon.length() / (R * 2.0), 0.0, 1.0)))
		sky.set_shader_parameter("burn_t", _clock)
		var m = _p.get("src")
		_hers = m if m != null and is_instance_valid(m) else null
		if _hers == null or _hers._sprite == null or _hers._sprite.material == null or not _hers._sprite.material.has_meta("sunlit"):
			return
		var s: Sprite2D = _hers._sprite
		var to := (mid + at - (s.global_position + Vector2(0, -90))).normalized()
		to = Vector2(clampf(to.x, -0.8, 0.8), minf(-0.6, to.y)).normalized()
		s.material.set_shader_parameter("sunward", Vector2(-to.x if s.flip_h else to.x, to.y))
		s.material.set_shader_parameter("lit_up", (1.0 if rim > 0.0 or t > hit else 0.0) if dark else 0.0)

	func _off() -> void:
		on = false
		_p = null
		# (a lookout's view let go of behind him takes its material with it)
		mats = mats.filter(func(w): return w.get_ref() != null)
		for w in mats:
			w.get_ref().set_shader_parameter("ecl", 0.0)
		sky.set_shader_parameter("sun", Vector4.ZERO)
		sky.set_shader_parameter("moon_at", Vector3.ZERO)
		if shafts != null:
			shafts.lay([], 0.0)
		if _hers != null and is_instance_valid(_hers) and _hers._sprite != null and _hers._sprite.material != null and _hers._sprite.material.has_meta("sunlit"):
			_hers._sprite.material.set_shader_parameter("lit_up", 0.0)

	## How a figure on the ledge is lit now, over what the place gives it: warm in a gap, a breath of the night outside.
	func on_figure(w: Vector2) -> Color:
		if not on or not _fell or _back >= 0.0 or t < float(_rules.ECLIPSE["hit"]):
			return Color(0, 0, 0, 0)
		return Color(0.24, 0.15, -0.04, 0.0) if _rules.in_pool(_rules.pools_of(_p), w) else Color(-0.02, 0.0, 0.07, 0.0)
