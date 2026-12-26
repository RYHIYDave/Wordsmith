## THE CHAINED ONE'S SHORE: a graveyard of ships at low tide, a storm going off over the sea (src/art/ship_shore.ts made it, tools/godot_solid.ts baked it;
## solid_place.gd draws it: read its head). OFF: `--chainedshore=1` turns it on for a run (main.gd): then floor 3 is his hall alone, on this shore, and his fight's
## pictures are shore_fight.gd's. Off, nothing here is ever made and the prison is as it was. What only this place has:
##   THE SEA (`SEA`), painted here: dark, heavy, slow rollers; far out the one long break of pale light lies on it. ITS LAST WATER runs up the sand and back (`swash`, in
##     the ground's own dots, so that it goes round what stands there): a thin sheet, its edge a torn bright line.
##   THE CLOUDS CLOSE (`dusk`, 0 to 1: his roar): every colour goes to its own at dusk (the table's second line), the long shades with the light that threw them; the wet
##     sand still holds the sky. A FIRE BASKET THAT BURNS (`fires`) warms the sand about it, the more the darker it is; one that is out gives nothing.
##   LIGHTNING far off, seldom, without a sound: the wet sand and the sea go pale for a blink.
extends "res://scripts/solid_place.gd"

static var SHORE := false
## THE WHOLE WAY TO HIM, five rooms with his hall the last of them (src/art/shore_way.ts), OFF: `--lastmooring=1` lays it in place of the hall alone.
static var WAY := false
## (the middle of the wreckers' row of figureheads, src/art/shore_way.ts ROW: no crowd comes there, horde.gd _plan)
const QUIET := Vector2(68.5, 44.0)
const HERE := "res://assets/shore_anew/"

const COMMON := """
uniform sampler2D tones : filter_nearest;
uniform sampler2D cold : filter_nearest;
uniform sampler2D edge : filter_nearest;
uniform float dusk = 0.0;
uniform float flash = 0.0;
uniform float clock = 0.0;
uniform vec4 fires[6];
uniform vec4 rings[2];
// (one great wave that runs far up the sand about y = surge.x: how far, how broad)
uniform vec3 surge = vec3(0.0, 0.0, 1.0);
// (rocks in the surf: where, how broad; the water breaks white about each)
uniform vec3 rocks[3];
// (lamps that go about in wrecks that walk: where their light lies, how strong, how broad)
uniform vec4 lamps[3];
// (the sea come back over a sandbank: as far as this, tiles)
uniform float tide = -99.0;
// (the sandbank off the ribs: over 0 on it, falling off from its edge, tiles; src/art/shore_way.ts bankMap)
uniform float banks = 0.0;
uniform sampler2D bankmap : filter_linear, repeat_disable;
uniform vec3 bank_at = vec3(0.0, 0.0, 1.0);
float bank(vec2 p) { if (banks < 0.5) return -99.0; vec2 q = ((p - bank_at.xy) * bank_at.z + 0.5) / vec2(textureSize(bankmap, 0)); return q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0 ? -9.0 : texture(bankmap, q).r; }
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
vec2 tile(vec2 w) { return vec2(w.x / 32.0 + w.y / 16.0, w.y / 16.0 - w.x / 32.0) * 0.5; }
float shore(float y) { float q = clamp(y * 8.0, 0.0, float(textureSize(edge, 0).x - 2)); int i = int(q); return mix(texelFetch(edge, ivec2(i, 0), 0).r, texelFetch(edge, ivec2(i + 1, 0), 0).r, fract(q)); }
const float WAVE = 8.6;
// How far up the sand (tiles) the last water is, and which wave it is of: it comes fast, stands, and draws back slowly; nowhere as far as beside it.
vec2 reach(float y) {
	float c = clock / WAVE + 0.16 * vn(vec2(y * 0.16, 3.0)), n = floor(c), u = c - n;
	float far = 0.35 + 1.0 * vn(vec2(y * 0.42 + n * 7.3, n * 3.1)) + 0.28 * vn(vec2(y * 1.7 + n * 2.0, n));
	float k = u < 0.24 ? -1.9 + 1.9 * pow(u / 0.24, 1.3) : u < 0.42 ? far * sin((u - 0.24) / 0.18 * 1.5708) : far * (1.0 - 1.15 * smoothstep(0.42, 0.97, u));
	if (surge.y > 0.01) { float g = (y - surge.x) / surge.z, s = surge.y * exp(-g * g) * (0.86 + 0.28 * vn(vec2(y * 1.3, 11.0))); if (s > k) { k = s; u = 0.3; } }
	return vec2(k, u);
}
"""
## A dot of the place: its colour now.
const TONE := """
// (the last water runs over what lies on the sand, not over what stands on it or flies)
uniform float lies = 1.0;
vec3 tone(int n, vec2 w) {
	vec2 p = tile(w);
	int c = int(texelFetch(cold, ivec2(n, 0), 0).r * 255.0 + 0.5);
	float warm = 0.0, lamp = 0.0, near = 99.0, on = 1.0;
	for (int i = 0; i < 6; i++) {
		float d = distance(p, fires[i].xy);
		if (d < near) { near = d; on = d < 7.0 ? fires[i].z : 1.0; }
		warm = max(warm, fires[i].z * (1.0 - (d + 0.7 * (vn(p * 1.9 + fires[i].xy) - 0.5)) / fires[i].w));
	}
	for (int i = 0; i < 3; i++) if (lamps[i].z > 0.0) { vec2 q = p - lamps[i].xy; lamp = max(lamp, lamps[i].z * (1.0 - (length(q) + 0.45 * (vn(p * 2.3 + lamps[i].w) - 0.5)) / lamps[i].w)); }
	if (c != n && on < 0.5 && lamp <= 0.0) n = c;
	vec3 o = mix(texelFetch(tones, ivec2(n, 0), 0).rgb, texelFetch(tones, ivec2(n, 1), 0).rgb, dusk);
	float k = floor(clamp(warm * 1.5, 0.0, 1.0) * 4.0) / 4.0 * (0.34 + 0.42 * dusk);
	// (a lamp that goes about: flat rings of its light, plain to see by day too)
	k = max(k, floor(clamp(lamp * 1.7, 0.0, 1.0) * 3.0 + 0.35) / 3.0 * (0.46 + 0.34 * dusk));
	o = mix(o, o * vec3(1.75, 1.16, 0.7) + vec3(0.10, 0.035, 0.0), k);
	if (n < 55) {
		bool wet = n > 27;
		if (wet) o += flash * vec3(0.3, 0.32, 0.38);
		else o += flash * vec3(0.09, 0.09, 0.12);
		float e = p.x - shore(p.y);
		if (e < 0.0 && banks > 0.5) {
			// (the bank's rim: wet, and the last of each small wave upon it)
			float r = bank(p) + 0.1 * (vn(p * 2.3) - 0.5), lap = 0.16 + 0.13 * sin(clock * 0.8 + p.x * 0.7 + p.y * 0.4);
			if (r < lap) o = mix(o, vec3(0.42, 0.50, 0.55) * mix(1.0, 0.55, dusk), 0.72);
			else if (r < lap + 0.05 && vn(p * 5.0) > 0.35) o = vec3(0.86, 0.88, 0.82) * mix(1.0, 0.7, dusk);
			else if (r < lap + 0.34) o *= 0.84;
		}
		if (tide > -90.0 && lies > 0.5 && e < 0.2) {
			float in_ = tide + 0.5 * vn(vec2(p.y * 1.1, 3.0 + clock * 0.4)) + 0.25 * sin(clock * 2.1 + p.y * 0.8) - p.x;
			if (in_ > 0.0) {
				float b = vn(vec2(p.y * 1.3 - clock * 0.2, p.x * 2.4 - clock * 1.4)), a = vn(vec2(p.y * 4.0, p.x * 5.0 - clock * 1.1));
				vec3 sheet = mix(vec3(0.16, 0.29, 0.35), vec3(0.38, 0.52, 0.49), step(0.55, b)) * mix(1.0, 0.6, dusk);
				o = mix(o, sheet, in_ < 0.35 ? 0.62 : 0.84);
				if (in_ < 0.16 + 0.22 * a && a > 0.28 || b > 0.8 && a > 0.66) o = vec3(0.90, 0.91, 0.84) * mix(1.0, 0.7, dusk);
			}
		}
		if (e < 2.6 && e > -0.9 && lies > 0.5) {
			vec2 r = reach(p.y);
			float in_ = r.x - e;
			if (in_ > 0.0) {
				// (a sheet of water over the sand: the sky in it, the sand's own dark and light through it; at its edge a line of light, broken)
				float up = mix(1.0, 0.55, dusk), a = vn(vec2(p.y * 5.0 + 9.0, e * 7.0 - clock * 0.6)), b = vn(vec2(p.y * 1.3, e * 4.2 + clock * 0.9));
				vec3 sheet = mix(vec3(0.42, 0.47, 0.53), vec3(0.60, 0.67, 0.64), step(0.56, b)) * up;
				o = mix(o, sheet, in_ < 0.3 ? 0.5 : 0.72);
				if (in_ < 0.05 + 0.05 * a && a > 0.3) o = vec3(0.93, 0.93, 0.84) * mix(1.0, 0.72, dusk);
				else if (r.y > 0.42 && in_ < 0.13 && in_ > 0.09 && a > 0.62) o = vec3(0.78, 0.81, 0.78) * up;
			} else if (r.y > 0.42 && in_ > -0.9 && e < 1.1) o *= 0.9; // (where it has just been)
		}
	}
	return o;
}
"""
const GROUND := """
shader_type canvas_item;
render_mode unshaded;
varying vec2 at;
varying flat float strong;
// (of what goes under, nothing below the water's line is seen: COLOR.g 0)
varying flat float cut_;
varying flat float deep;
// (what is drawn into the sand, `marks`: only where the ground shows sand)
uniform sampler2D bare : filter_nearest, repeat_disable;
uniform vec2 bare_from = vec2(0.0);
uniform float marks = 0.0;
//COMMON
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; strong = COLOR.a; cut_ = COLOR.g < 0.5 ? 1.0 : 0.0; deep = MODEL_MATRIX[3].y; }
void fragment() {
	int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	vec2 c = floor(at);
	if (n == 0 || cut_ > 0.5 && c.y > deep + 1.5 * sin(c.x * 0.4) || strong < 0.99 && strong <= fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453)) discard;
	if (marks > 0.5 && texelFetch(bare, ivec2(clamp(floor((tile(c + 0.5) - bare_from) * 8.0), vec2(0.0), vec2(textureSize(bare, 0) - 1))), 0).r < 0.5) discard;
	COLOR = vec4(tone(n, c + 0.5), 1.0);
}
"""
const SEA_HERE := """
shader_type canvas_item;
render_mode unshaded;
varying vec2 at;
//COMMON
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
vec3 ink(float t) {
	// (its tones, dark to light: blue black, bottle green, sea green, the pale break)
	vec3 T[9] = {vec3(0.060, 0.090, 0.165), vec3(0.078, 0.125, 0.205), vec3(0.100, 0.170, 0.245), vec3(0.130, 0.225, 0.290), vec3(0.180, 0.300, 0.340), vec3(0.275, 0.415, 0.410), vec3(0.440, 0.570, 0.500), vec3(0.690, 0.755, 0.590), vec3(0.905, 0.870, 0.680)};
	vec3 D[9] = {vec3(0.045, 0.065, 0.130), vec3(0.055, 0.085, 0.160), vec3(0.070, 0.112, 0.195), vec3(0.088, 0.142, 0.230), vec3(0.112, 0.180, 0.268), vec3(0.150, 0.230, 0.312), vec3(0.205, 0.292, 0.365), vec3(0.280, 0.370, 0.430), vec3(0.380, 0.465, 0.510)};
	int i = int(clamp(floor(t + 0.5), 0.0, 8.0));
	return mix(T[i], D[i], dusk);
}
void fragment() {
	vec2 w = floor(at / 2.0) * 2.0 + 1.0, p = tile(w);
	float d = shore(p.y) - p.x; // (how far out)
	if (d < -0.03) discard;
	float y = p.y;
	// ROLLERS: each a long back that comes in slowly, bowed, of its own length; its back toward the light is pale, its face toward the shore dark
	float bend = 1.5 * vn(vec2(y * 0.11, 1.0)) + 0.5 * vn(vec2(y * 0.33, 5.0)), q = (d + bend + clock * 0.34) / 2.7, n = floor(q), f = q - n;
	float long_ = smoothstep(0.34, 0.62, vn(vec2(y * 0.17 + n * 9.7, n * 1.7))), high = long_ * smoothstep(0.4, 3.0, d);
	float small = vn(vec2(d * 2.6 + clock * 0.5, y * 0.7 - clock * 0.07)), tiny = vn(vec2(d * 6.0 + clock * 0.9, y * 1.7));
	float t = 2.2 + (small - 0.5) * 1.5;
	t += high * (f < 0.16 ? -1.5 : f < 0.28 ? 1.9 : f < 0.62 ? 0.9 - 1.6 * (f - 0.28) : -0.35);
	if (high > 0.5 && f > 0.15 && f < 0.2 && tiny > 0.42) t += 2.2;
	// THE BREAK: far out the light lies on the water, one long band of it, torn into lengths that go with the swell
	float band = 1.0 - abs(d - 7.6 - 1.3 * vn(vec2(y * 0.13, 8.0)) + 0.05 * (y - 40.0)) / 4.2;
	if (band > 0.0) {
		float g = 0.62 * vn(vec2(d * 2.1 + clock * 0.42, y * 0.42)) + 0.38 * vn(vec2(d * 5.2 + clock * 0.8, y * 1.25 + clock * 0.1));
		t += band * 2.0 + (g > 0.72 - 0.26 * band ? 3.0 * band + 0.6 : g > 0.6 - 0.24 * band ? 1.4 * band : 0.0);
	}
	// (beyond it the storm's own shade)
	t -= smoothstep(11.0, 15.0, d) * 1.4;
	// (nearer in it is thin, the sand under it)
	if (d < 1.5) t = mix(t + 2.6, t, smoothstep(0.0, 1.5, d + 0.3 * (small - 0.5)));
	// THE LAST WAVE: a low dark roll, a broken line of light on its lip, that comes in and is spent on the sand
	vec2 r = reach(y);
	if (r.x < 0.0 && r.y < 0.3) {
		float k = d + r.x;
		if (k > -0.02 && k < 0.36) t = k < 0.08 + 0.05 * tiny ? (tiny > 0.33 ? 7.6 : 4.6) : k < 0.2 ? 5.0 : 1.6 + 6.0 * (k - 0.2);
		else if (k <= -0.02 && k > -0.4) t -= 1.0;
	}
	// RINGS where something went under: three or four thin lines of the water's own dashes, wider and fainter
	for (int i = 0; i < 2; i++) if (rings[i].w > 0.0) {
		vec2 g = p - rings[i].xy;
		float R = length(g), age = rings[i].z, k = (R - age * 1.5) / 0.42, m = fract(k), at_ = atan(g.y, g.x);
		if (R < age * 1.5 + 0.2 && R > age * 0.55 && k > -4.0) t += (m < 0.2 && vn(vec2(at_ * 3.5 + floor(k) * 5.0, age * 0.6)) > 0.42 ? 3.0 : m > 0.55 && m < 0.8 ? -0.9 : 0.0) * rings[i].w;
	}
	// ABOUT THE ROCKS it breaks: a collar of foam that breathes, torn, and a second line of it further out
	float foam = 0.0;
	for (int i = 0; i < 3; i++) {
		vec2 g = p - rocks[i].xy;
		float R = length(g) - rocks[i].z, a = atan(g.y, g.x), br = 0.10 * sin(clock * 0.9 + float(i) * 2.0), f1 = vn(vec2(a * 4.0 + float(i) * 7.0, R * 7.0 - clock * 0.5)), f2 = vn(vec2(a * 2.2, clock * 0.35 + float(i)));
		if (R < 0.04 + 0.5 * br + 0.2 * f1) foam = f1 > 0.36 ? 1.0 : 0.6;
		else if (R < 0.34 + br && f1 > 0.66) foam = 0.5;
		else if (R < 0.6 + br && R > 0.5 + br && f2 > 0.45 && f1 > 0.4) foam = 0.45;
	}
	if (banks > 0.5 && abs(p.x - 24.0) < 9.0 && abs(p.y - 92.0) < 7.0) {
		// (about the bank it is shallow, and breaks on it in a torn line)
		float r = -bank(p), br = 0.1 * sin(clock * 0.9 + p.y), f = vn(vec2(p.x * 3.0 + clock * 0.2, p.y * 3.0));
		if (r < 1.7) t = mix(t + 2.2, t, smoothstep(0.0, 1.7, r + 0.3 * (f - 0.5)));
		// (the line of foam comes and goes, torn, long along the waves; a second, thinner, drawn off it)
		float here = vn(vec2(p.x * 0.8 + 5.0, p.y * 0.45 - clock * 0.12)), wide = 0.05 + 0.13 * max(0.0, sin(clock * 0.73 + p.y * 0.5)) * here;
		if (here > 0.32 && r < wide + 0.06 * f && f > 0.24) foam = 0.95;
		else if (here > 0.5 && r > 0.34 + 1.5 * br && r < 0.4 + 1.5 * br && f > 0.45) foam = 0.55;
	}
	vec3 o = ink(t);
	if (foam > 0.0) o = mix(o, vec3(0.86, 0.88, 0.82) * mix(1.0, 0.62, dusk), foam);
	o += flash * vec3(0.12, 0.13, 0.17) * (0.5 + small);
	COLOR = vec4(o, 1.0);
}
"""

## (0 the light lies on the sand, 1 the clouds have closed)
var dusk := 0.0
## (each fire basket: where, 1 it burns, how far its light goes)
var fires := [Vector4(0, 0, 0, 1), Vector4(0, 0, 0, 1), Vector4(0, 0, 0, 1), Vector4(0, 0, 0, 1)]
## (his end: the wave that closes over him: ship_shore's COMMON)
var surge := Vector3(0, 0, 1)
## (where something went under: x, y, how long ago, how strong)
var rings := [Vector4.ZERO, Vector4.ZERO]
var sea_mat: ShaderMaterial
var _lamps: Array = []
## (all the rocks in the surf; the fires of the way, besides his hall's four; their flames)
var _rocks: Array = []
var _far_fires: Array = []
var _flame_of: Array = []
var _pyre := Vector2.INF
var _marks_mat: ShaderMaterial
var _bare: Texture2D
var _bare_im: Image
var _bare_from := Vector2.ZERO
## (the tide, shore_way.gd: how far in it is now)
var tide := -99.0
## (whether lightning may come by itself: a check that measures a picture says no)
var storms := true
var flash := 0.0
var _next := 9.0
var _bolt := -9.0
var _mine: Array = []
var _casts: Array = []
var _things := {}
var _things_tex: Texture2D
var _thing_mat: ShaderMaterial
var _light0 := Color(1.12, 1.09, 1.0)
var _shade0 := Color(0.86, 0.84, 0.99)


## WHO ASKS FOR IT, where the floors are dealt as cards: the card's own laying ("mooring", "shore"), or "prison" for floor 3 as it always was.
## "": nobody deals, the switch alone says (`called`).
static var asked := ""


## (as a floor is about to be laid) What the card says, if one is on: `laying` "mooring" lays this shore, any other the prison.
static func called(dealt: bool, laying: String) -> void:
	asked = "" if not dealt else (laying if laying in ["mooring", "shore"] else "prison")


## The name its laying's files go by: his hall alone, or the whole way.
static func files() -> String:
	if asked in ["mooring", "shore"]:
		return asked
	return "mooring" if WAY and FileAccess.file_exists(HERE + "mooring.solid") else "shore"


## Whether floor 3 is this shore just now.
static func on() -> bool:
	return SHORE and asked != "prison" and FileAccess.file_exists(HERE + files() + ".solid")


static func here(where: String, name: String) -> bool:
	return on() and where == "floor3" and name == files()


func _mat(code: String) -> ShaderMaterial:
	if code == NUMBERS or code == STANDS:
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		var own := GROUND if code == NUMBERS else STANDS.replace("uniform sampler2D tones : filter_nearest;", "//COMMON").replace("//CLOUDED", "") \
				.replace("texelFetch(tones, ivec2(n, ROWS), 0).rgb", "(live > 0 ? texelFetch(tones, ivec2(n, 2), 0).rgb : tone(n, floor(at) + 0.5))")
		m.shader.code = own.replace("//COMMON", COMMON + TONE)
		_mine.append(m)
		return m
	if code == CAST:
		# (a shade lies on wet sand as on dry, and is gone with the light; what is mirrored is broken by the sand's own unevenness)
		var m := super(code.replace("lit * (1.0 - wet * (1.0 - every)) * 0.92", "lit * (0.86 - 0.8 * dusk)").replace("uniform float every = 0.0;", "uniform float every = 0.0;\nuniform float dusk = 0.0;")
				.replace("step(0.5, c.a) * 0.62 * wet", "step(0.5, c.a) * 0.5 * wet").replace("vec4 c = texture(TEXTURE, UV);", "vec4 c = texture(TEXTURE, UV + (water > 0.5 ? vec2(round(1.2 * sin(floor(at.y / 3.0) * 1.1)) * TEXTURE_PIXEL_SIZE.x, 0.0) : vec2(0.0)));"))
		m.set_shader_parameter("wet_by", Vector3(0.56, 0.54, 0.62))
		m.set_shader_parameter("wet_and", Vector3(0.07, 0.07, 0.11))
		_casts.append(m)
		return m
	return super(code)


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	FALL = Vector2(1.95, -0.81)
	in_shade = _shade0
	in_light = _light0
	day_shade = in_shade
	day_light = in_light
	night_cast = Vector3(0.235, 0.215, 0.36)
	day_cast = night_cast
	cloudy = 9.0
	# (a fire gives them its warmth and does not gild them)
	warm_tint = Color(0.2, 0.05, -0.1, 0.0)
	super(place, back, floor_layer)
	# (the shades here are deep: a red circle on the floor, and what is torn into it, lies over them, or nobody sees it in one)
	if main != null and is_instance_valid(main._perils) and main._perils.get_parent() == place and main._perils.get_index() < _cast.get_index():
		place.move_child(_cast, main._perils.get_index())
	var more: Dictionary = head["more"]
	var table := Image.create(256, 3, false, Image.FORMAT_RGB8)
	var none := Image.create(256, 1, false, Image.FORMAT_R8)
	var night: Array = _open(dir + "shared.solid")[0]["night"]
	for i in night.size():
		table.set_pixel(i, 0, Color8(int(night[i][0]), int(night[i][1]), int(night[i][2])))
		var c: Array = more["dusk"][i]
		table.set_pixel(i, 1, Color8(int(c[0]), int(c[1]), int(c[2])))
		none.set_pixel(i, 0, Color8(int(more["cold"][i]), 0, 0))
	for i in LIVE.size():
		table.set_pixel(i + 1, 2, LIVE[i])
	_tones = ImageTexture.create_from_image(table)
	var line := Image.create(more["edge"].size(), 1, false, Image.FORMAT_RF)
	for i in more["edge"].size():
		line.set_pixel(i, 0, Color(float(more["edge"][i]), 0, 0))
	var seen: Dictionary = more["seen"]
	var dots := PackedByteArray()
	for row in more["bare"]:
		for i in row.size():
			var some := PackedByteArray()
			some.resize(int(row[i]))
			some.fill(255 if i % 2 else 0)
			dots.append_array(some)
	_bare_im = Image.create_from_data(int(seen["w"]) * 8, int(seen["h"]) * 8, false, Image.FORMAT_L8, dots)
	_bare = ImageTexture.create_from_image(_bare_im)
	_bare_from = Vector2(float(seen["x"]), float(seen["y"]))
	_thing_mat = _mat(NUMBERS)
	for q in [_thing_mat, _stand_mat]:
		q.set_shader_parameter("lies", 0.0)
	# (the far picture's place is the sea's)
	sea_mat = ShaderMaterial.new()
	sea_mat.shader = Shader.new()
	sea_mat.shader.code = SEA_HERE.replace("//COMMON", COMMON)
	_mine.append(sea_mat)
	_deep[0].polygon = PackedVector2Array([Vector2(-1400, -900), Vector2(1400, -900), Vector2(1400, 900), Vector2(-1400, 900)])
	_deep[0].texture = null
	_deep[0].material = sea_mat
	for m in _mine:
		m.set_shader_parameter("tones", _tones)
		m.set_shader_parameter("cold", ImageTexture.create_from_image(none))
		m.set_shader_parameter("edge", ImageTexture.create_from_image(line))
	_rocks = more.get("rocks", []).map(func(q): return Vector3(q[0], q[1], q[2]))
	_far_fires = more.get("fires", []).map(func(q): return Vector2(q[0], q[1]))
	if more.has("pyre"):
		_pyre = Vector2(more["pyre"][0], more["pyre"][1])
	for m in _casts:
		m.set_shader_parameter("tones", _tones)
	for m in _mine:
		m.set_shader_parameter("banks", 1.0 if more.has("bankMap") else 0.0)
		if more.has("bankMap"):
			m.set_shader_parameter("bankmap", _bank_map(more["bankMap"]))
			m.set_shader_parameter("bank_at", Vector3(more["bankMap"]["x"], more["bankMap"]["y"], more["bankMap"]["k"]))
	_tell()


var _bank_tex: Texture2D
func _bank_map(q: Dictionary) -> Texture2D:
	if _bank_tex == null:
		var im := Image.create(int(q["w"]), int(q["h"]), false, Image.FORMAT_RF)
		for i in q["v"].size():
			im.set_pixel(i % int(q["w"]), i / int(q["w"]), Color(float(q["v"][i]) / 100.0, 0, 0))
		_bank_tex = ImageTexture.create_from_image(im)
	return _bank_tex


func look_data() -> Dictionary:
	var d: Dictionary = super()
	d.erase("waypoint")
	return d


## What his fight uses here (tools/shore_things_bake.ts): {films, pics}, and their sheet, in the place's own numbers.
func things() -> Dictionary:
	if _things.is_empty():
		var two: Array = _open(HERE + "things.solid")
		_things = two[0]
		_things_tex = ImageTexture.create_from_image(_numbers(HERE + "things.solid", two[1], _things["sheet"]["at"]))
	return _things


## What stands about him as he is found (shore_entrance.gd): [its head, its sheet]; let go of when it is over.
var _scene: Array = []
func scene_things() -> Array:
	if _scene.is_empty() and FileAccess.file_exists(HERE + "entrance.solid"):
		var two: Array = _open(HERE + "entrance.solid")
		_scene = [two[0], ImageTexture.create_from_image(_numbers(HERE + "entrance.solid", two[1], two[0]["sheet"]["at"]))]
	return _scene


func scene_done() -> void:
	_scene = []


func scene_cast(water: bool) -> ShaderMaterial:
	return _cast_of(2, _tones, water)


func things_sheet() -> Texture2D:
	things()
	return _things_tex


func things_mat() -> ShaderMaterial:
	return _thing_mat


## (what lies in the sand: prints, furrows, the hole)
func marks_mat() -> ShaderMaterial:
	if _marks_mat == null:
		_marks_mat = _ground_mat.duplicate()
		_marks_mat.set_shader_parameter("marks", 1.0)
		_marks_mat.set_shader_parameter("bare", _bare)
		_marks_mat.set_shader_parameter("bare_from", _bare_from)
		_mine.append(_marks_mat)
	return _marks_mat


## Where a sign or a mark may lie, for boss_signs.gd: [a picture, white where the sand is seen, its first tile, dots a tile].
func sign_floor() -> Array:
	return [_bare, _bare_from, 8.0]


## Whether the sand is seen at a place.
func bare_at(p: Vector2) -> bool:
	var q := Vector2i(((p - _bare_from) * 8.0).floor())
	return _bare_im != null and q.x >= 0 and q.y >= 0 and q.x < _bare_im.get_width() and q.y < _bare_im.get_height() and _bare_im.get_pixel(q.x, q.y).r > 0.5


## (the shade a thing of that sheet throws, `water`: itself in the wet sand)
func thing_cast(water: bool) -> ShaderMaterial:
	return _cast_of(2, _tones, water)


## A lamp's light on the sand for this moment (shorefolk/hulkback.gd asks each picture anew): where, how strong, how broad.
func lamp(at: Vector2, strong: float, wide: float) -> void:
	if _lamps.size() < 3:
		_lamps.append(Vector4(at.x, at.y, strong, wide))


func _tell() -> void:
	var lit := _lamps.duplicate()
	_lamps.clear()
	while lit.size() < 3:
		lit.append(Vector4(0, 0, 0, 1))
	# (the nearest six fires, the nearest three rocks: no more are ever seen at once)
	var me: Vector2 = hero.world if hero != null else Vector2.ZERO
	var near := fires.duplicate()
	for i in _far_fires.size():
		var q: Vector2 = _far_fires[i]
		near.append(Vector4(q.x, q.y, 1.0, 4.4 + 0.25 * sin(_t * 7.0 + i * 2.0) + 0.15 * sin(_t * 17.0 + i)))
	if _pyre != Vector2.INF:
		near.append(Vector4(_pyre.x, _pyre.y, 1.0, 7.6 + 0.4 * sin(_t * 5.0) + 0.25 * sin(_t * 13.0)))
	if near.size() > 6:
		near.sort_custom(func(a, b): return Vector2(a.x, a.y).distance_squared_to(me) < Vector2(b.x, b.y).distance_squared_to(me))
		near.resize(6)
	while near.size() < 6:
		near.append(Vector4(-99, -99, 0, 1))
	var surf := _rocks.duplicate()
	if surf.size() > 3:
		surf.sort_custom(func(a, b): return Vector2(a.x, a.y).distance_squared_to(me) < Vector2(b.x, b.y).distance_squared_to(me))
		surf.resize(3)
	while surf.size() < 3:
		surf.append(Vector3(-99, -99, 0))
	_burn(me)
	for m in _mine:
		m.set_shader_parameter("dusk", dusk)
		m.set_shader_parameter("rocks", surf)
		m.set_shader_parameter("flash", flash)
		m.set_shader_parameter("clock", fposmod(_t, 8600.0))
		m.set_shader_parameter("fires", near)
		m.set_shader_parameter("rings", rings)
		m.set_shader_parameter("surge", surge)
		m.set_shader_parameter("lamps", lit)
		m.set_shader_parameter("tide", tide)
	for m in _casts:
		m.set_shader_parameter("dusk", dusk)


## THE FLAMES of the way's fires (his hall's four are his fight's to draw: he puts them out).
func _burn(me: Vector2) -> void:
	if _far_fires.is_empty() or stands == null:
		return
	var f: Array = things()["films"]["flame"]
	# (the signal fire: seven of them, one over another)
	for i in _far_fires.size() + (7 if _pyre != Vector2.INF else 0):
		if _flame_of.size() <= i:
			var s := Sprite2D.new()
			s.centered = false
			s.region_enabled = true
			s.texture = things_sheet()
			s.material = things_mat()
			stands.add_child(s)
			_flame_of.append(s)
		var s2: Sprite2D = _flame_of[i]
		var big := i - _far_fires.size()
		var at: Vector2 = _far_fires[i] if big < 0 else _pyre + Vector2([0.0, 0.5, -0.45, 0.35, -0.3, 0.1, -0.1][big], [0.0, -0.45, 0.5, -0.3, 0.35, -0.1, 0.1][big]) + Vector2(0.4, 0.4)
		s2.visible = at.distance_to(me) < 22.0
		if not s2.visible:
			continue
		var q: Array = _things["pics"][int(f[0]) + int(_t * 13.0 + i * 3) % int(f[1])]
		var o := Iso.to_screen(at.x, at.y).round()
		s2.region_rect = Rect2(q[0], q[1], q[2], q[3])
		s2.position = Vector2(o.x, o.y + 1.0)
		s2.offset = Vector2(float(q[4]), float(q[5]) - 1.0 - (62.0 if big < 0 else [34.0, 38.0, 44.0, 62.0, 66.0, 88.0, 104.0][big]))


## (the whole way: what moves along it)
var way = null
func prop_opened(i: int) -> void:
	if way == null or not way.opened(i):
		super(i)


func prop_broken(i: int) -> void:
	if way == null or not way.broken(i):
		super(i)


var _heard := false
func _process(dt: float) -> void:
	super(dt)
	if way == null and laying == "mooring" and main != null and main._monsters != null and main.map != null:
		way = load("res://scripts/shore/shore_way.gd").new()
		add_child(way)
		way.begin(self)
	if not _heard and main != null and main.map != null and main._monsters != null and main._monsters.sfx != null and _t > 0.2:
		# (not the prison's stone under the hero, nor its drips: wet sand, and now and then a wave)
		_heard = true
		main.map.set_meta("steps", "moor_step")
		if laying == "mooring":
			main.map.set_meta("crowds", "moor_rats")
		if main._monsters.fx != null:
			# (a plain blow leaves no black cracks with legs in sand, and knocks up sand: fx.gd clean_floor)
			main._monsters.fx.clean_floor = true
			main._monsters.fx.stones = PackedColorArray([Color("#4b4166"), Color("#5f5575"), Color("#7b7186")])
		main._monsters.sfx.ambient([{"name": "moor_wave", "from": 8.0, "to": 11.0, "vol": 1.0}])
	if storms and _t > _next:
		_bolt = _t
		_next = _t + 13.0 + 16.0 * _rand(int(_t), 7)
	var u := _t - _bolt
	flash = 0.0 if u > 0.7 else (1.0 if u < 0.05 else 0.25 if u < 0.13 else 0.85 if u < 0.2 else 0.5 * (1.0 - (u - 0.2) / 0.5))
	# (the clouds shut, the ground goes dark, not they: a shade colder, no more)
	in_light = _light0.lerp(Color(1.0, 1.04, 1.16), dusk) + Color(0.12, 0.13, 0.18, 0) * flash
	in_shade = _shade0.lerp(Color(0.9, 0.94, 1.12), dusk) + Color(0.12, 0.13, 0.18, 0) * flash
	day_light = in_light
	day_shade = in_shade
	_tell()
