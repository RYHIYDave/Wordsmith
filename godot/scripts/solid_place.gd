## A PLACE MADE SOLID, DRAWN (src/art/solid/ made it, tools/godot_solid.ts baked it: one file a laying, <DIR>/<laying>.solid, and
## <DIR>/shared.solid; docs/audit/2026-12-23/prison/HOW.md says how one is made). It knows no place: a place is a script that says its DIR and
## adds what only it has (prison_anew.gd is the model).
##   IT STANDS IN FOR THE LOOK: main.gd gives it to look.gd as `anew`; the look then lays nothing of its own, and passes on what it is told
##     (a door so far open, a chest opened, an urn broken, the stairs opened).
##   EVERY DOT IS A NUMBER, one byte; one row of colours turns it into the night's or the day's (`tones`).
##   THE DEEP: two pictures laid end to end under everything, each sliding slower than he goes.
##   THE GROUND comes in by blocks round him, read and unpacked off to the side, and goes again behind him.
##   WHAT STANDS is cut into pieces on one sheet, sorted among the figures. What hides him, the nearest monster, or something that lies
##     dropped is seen through in a soft window (as look.gd SEE_ONE: the same rule, one material for all).
##   WHAT MOVES IS IN THE SAME LIGHT: a small picture says of each eighth of a tile whether the light falls on it, how warm it is, whether it is
##     water. He and every monster are tinted by it, throw their own picture as a long shadow where the light falls, and stand upside down in water.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Companions := preload("res://scripts/companions.gd")
const Ahead := preload("res://scripts/portal_ahead.gd")
const NumberedArt := preload("res://scripts/numbered.gd")
const InkArt := preload("res://scripts/ink.gd")
const Twins := preload("res://scripts/body_twins.gd")
## The light's way over the floor for each unit it falls (solid/world.ts AX, AY), the dots of a unit of height, a block's side.
var FALL := Vector2(1.25, -0.52)
const ZPX := 39.2
const BLOCK := 512.0
## (how many of the light picture's dots to a tile)
var FINE := 8.0
## WATER ONE SEES INTO (shared.solid has `sea`; solid/world.ts Skin.sea): its bed is one picture under everything, a light swims over that bed, and
## each dot of the place says how much of it it takes. Where the light is (dots), how far it reaches, how strong; the eye it comes from: half its
## width, how far its lids are open, how wide its pupil (0: none to be seen), where it looks.
var sea := {}
var glow := Vector4(0, 0, 420, 1)
var eye := Vector4(120, 1, 0, 0)
var eye_way := Vector2(1, 0)
var _seas: Array = []

var main = null
var hero = null
var monsters = null
var stands: Node2D
var loot = null
## (where its files are, and which laying: set before `lay`)
var dir := ""
var laying := ""
var by_day := false
## (its traps are drawn by traps.gd out of pictures its `look_data` gives, floors 2 and 3; else they are movers of the place itself, `show_trap`)
var traps_by_look := false
## (ground held ready besides what is round him, in dots: empty, none)
var also := Rect2()
## (figures out of the light and in it; by day)
var in_shade := Color(0.86, 0.87, 1.08)
var in_light := Color(1.24, 1.23, 1.18)
var day_shade := Color(0.96, 0.94, 0.98)
var day_light := Color(1.16, 1.1, 0.98)
## AN OPEN PLACE (shared.solid has `sky`): one far picture of the sky and what lies under it in place of the deep, clouds that run in it, and their
## shadows that run over the place the same way. How thick a cloud must be to throw one; how far they have gone, and how fast, in dots.
var open_sky := false
var cloudy := 0.6
var run := Vector2.ZERO
var run_by := Vector2(58, 11)
## THE CLOCK OF AN OPEN PLACE: every so many seconds a great cloud closes over the whole of it and goes on again (0: never), and stays so long.
var gloom_every := 0.0
var gloom_stays := 6.0
var gloom := 0.0
## (a cloud closed over the whole of it by somebody's doing, 0 to 1: the Headsman's dead edge, headsman_fight_fx.gd)
var closed_over := 0.0
## (where the far picture stands to the glass: its dot at the middle of the screen, and how much of his way it slides)
var sky_at := Vector2(820, 330)
var sky_slides := Vector2(0.035, 0.03)
## (how far the wind lays the flames over, in dots; 0 indoors)
var wind := 0.0
const CLOUDS_WIDE := Vector2(2300, 1150)
## (how it is asked whether a cloud is before the light, `under`: a place may have its own: what throws a shade there may be no cloud)
var clouded := ""
## WIND IN THE LEAVES (the numbers from x up to y are leaves): waves of it go over the place, and what is of those numbers leans a dot with them.
var sways := Vector2i.ZERO
## DUST IN THE AIR: what colour the far picture goes, and how much, as the great cloud (`gloom`) is over everything.
var dusty := Color(0, 0, 0, 0)
## LIGHT OF A SHAPE OF ITS OWN: a picture (1: light) laid over so much of a floor that is baked in the shade: there a row of colours of its own
## (shared.solid `beam`) is taken, and no cloud is felt. x, y its corner, then its size, tiles; how far of it has fallen in yet (0 to 1).
var beam: Image = null
var beam_at := Vector4.ZERO
var beam_in := 1.0
## (its colours, if a place gives them itself: one row for each number of the picture from 1 up; else the one row it was baked with, and the picture knows only 1)
var beam_rows: Array = []
## (so many rows further on are its colours for what STANDS in it, where the place has those: the floor's draw all its tones close together, and a cart in them is a ghost)
var beam_stands := 0
## (a flame's four tones, outermost first)
var burns: Array = LIVE.slice(0, 4)
var _clouds: Image
var _clouds_tex: Texture2D
var _clouded: Array = []
var _marked: Array = []
var sky_more := {}
## A PLACE WITHIN A PLACE (yard_anew.gd: the cell row's inside): laid with nothing beyond it. And whether it rests: not drawn, nothing of it goes.
var bare := false
var rests := false
var _own: Array = []
## (motes and drips only here, tiles; everywhere if it is empty)
var dust_in := Rect2()
## (what a torch's warmth adds to a figure near it)
var warm_tint := Color(0.42, 0.14, -0.22, 0.0)
## (a shadow's colour)
var night_cast := Vector3(0.14, 0.17, 0.35)
var day_cast := Vector3(0.33, 0.29, 0.36)
## How far each of the deep's pictures slides with him (0 with the floor, 1 not at all), and from where.
var deep_far := [0.5, Vector2.ZERO]
var deep_near := [0.26, Vector2.ZERO]

var head := {}
var _path := ""
var _base := 0
var _t := 0.0
var _tones: Texture2D
var _under: Node2D
var _flat: Node2D
var _cast: Node2D
var _air: Node2D
var _deep: Array = []
var _ground_mat: ShaderMaterial
var _stand_mat: ShaderMaterial
var _cast_mats := {}
var _sheet: Texture2D
var _floor: Image
var _floor_tex: Texture2D
var _shades := {}
var _lit := {}
var _flames: Array = []
var _flame_at := Vector2i.ZERO # where on the sheet the flames' eight pictures lie, side by side
var _motes := {}
var _blocks := {}      # Vector2i -> {rect, at, node, asked}
var _ready_blocks: Array = []
var _was_at := Vector2.INF
var _lock := Mutex.new()
var _movers := {}      # "door3" -> {steps: [[Sprite2D]], shown}
var _bins := {}        # what stands, by cells of 256 dots: [rect, depth]
var _wins := PackedVector4Array()
var _wins2 := PackedVector4Array()
var _foe_open := 0.0
var _foe_at := Vector3.ZERO
var _bits: Array = []  # dust and stones thrown: [at, speed, born, lives, size, colour]
var _stair := {}
## (what each flag of the stairs gives as it falls; "": nothing)
var stair_sound := "slam"
var _most := 0         # the most blocks of ground held at once
## (a place whose blocks carry, in 32 rows more, how high every fourth dot is: solid_places.ts `heights`; it gives its own `_ground_mat`)
var heights := false
## (how many dots past the screen a block of the ground is kept once it is in)
var keep_by := 900.0
## (how high up in the light dust still hangs, how much of it there is to a square of eight tiles)
var dust_high := 3.9
var dust_much := 90
## (how many of the motes are drips, and what colour the dust is)
var drips := 0.035
## (what is thrown up where something breaks: its dust, and paler its stones)
var thrown := Color(0.5, 0.52, 0.68)
var dust := Color(0.9, 0.95, 1.0)

const NUMBERS := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
void fragment() {
	int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	COLOR = n == 0 ? vec4(0.0) : vec4(texelFetch(tones, ivec2(n, 0), 0).rgb, 1.0);
}
"""
## (the same under an open sky: the colours' second row is a cloud's shade)
const CLOUDED := """
uniform sampler2D clouds : filter_linear, repeat_enable;
uniform float cloudy = 0.6;
uniform vec2 run = vec2(0.0);
uniform sampler2D beam : filter_nearest;
uniform vec4 beam_at = vec4(0.0);
uniform float beam_in = 1.0;
bool beamed(vec2 w) {
	if (beam_at.z <= 0.0) return false;
	vec2 b = (vec2(w.x / 32.0 + w.y / 16.0, w.y / 16.0 - w.x / 32.0) * 0.5 - beam_at.xy) / beam_at.zw;
	return b.x > 0.0 && b.y > 0.0 && b.x < 1.0 && b.y < beam_in && texture(beam, b).r > 0.001;
}
int beam_row(vec2 w) {
	return int(texture(beam, (vec2(w.x / 32.0 + w.y / 16.0, w.y / 16.0 - w.x / 32.0) * 0.5 - beam_at.xy) / beam_at.zw).r * 255.0 + 0.5);
}
bool under(vec2 w) {
	if (beamed(w)) return false;
	return texture(clouds, (floor(w / 2.0) * 2.0 - run) / vec2(2300.0, 1150.0)).r > cloudy;
}
"""
## (which row of colours a dot of an open place is in)
const OPEN_ROW := "beamed(at) ? 2 + beam_row(at) : under(at) ? 1 : 0"
const NUMBERS_OPEN := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
uniform ivec2 sways = ivec2(0);
uniform float clock = 0.0;
varying vec2 at;
//CLOUDED
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	if (sways.y > 0) {
		float g = sin(at.x * 0.011 + at.y * 0.017 - clock * 1.7) + 0.5 * sin(at.x * 0.043 - at.y * 0.021 - clock * 3.1);
		if (g > 0.35) {
			int m = int(texture(TEXTURE, UV - vec2((g > 1.05 ? 2.0 : 1.0) * TEXTURE_PIXEL_SIZE.x, 0.0)).r * 255.0 + 0.5);
			if ((m >= sways.x && m < sways.y) || (n >= sways.x && n < sways.y)) n = m;
		}
	}
	COLOR = n == 0 ? vec4(0.0) : vec4(texelFetch(tones, ivec2(n, OPEN_ROW), 0).rgb, 1.0);
}
"""
## The far picture: it closes on itself from left to right and ends above and below. Its first numbers are the sky: there torn clouds run, dark
## with an edge of the moon's light, and pass before the moon.
const SKY := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
uniform sampler2D clouds : filter_linear, repeat_enable;
uniform vec2 slid = vec2(0.0);
uniform vec2 moon = vec2(0.0);
uniform int skies = 0;
uniform float gone = 0.0;
uniform float gloom = 0.0;
uniform bool day = false;
uniform vec4 dusty = vec4(0.0);
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	ivec2 s = textureSize(TEXTURE, 0);
	vec2 q = floor(at + slid);
	ivec2 p = ivec2((int(q.x) + s.x * 256) % s.x, clamp(int(q.y), 0, s.y - 1)); // (never the rest of a number below 0: a graphics card may make of it what it likes, and the picture had a seam there)
	int n = int(texelFetch(TEXTURE, p, 0).r * 255.0 + 0.5);
	vec3 c = texelFetch(tones, ivec2(n, 0), 0).rgb;
	if (n <= skies) {
		vec2 g = floor(vec2(p) / 2.0) * 2.0;
		float d = texture(clouds, vec2((g.x - gone) / 896.0, g.y / 330.0)).r;
		float up = texture(clouds, vec2((g.x - gone) / 896.0, (g.y - 9.0) / 330.0)).r;
		float m = clamp(1.0 - distance(g, moon) / 330.0, 0.0, 1.0);
		float thin = 0.54 + 0.05 * m - 0.42 * gloom * m;
		if (d > thin) {
			vec3 dark = day ? mix(vec3(0.60, 0.66, 0.74), vec3(0.80, 0.74, 0.70), floor(m * 5.0) / 5.0) : mix(vec3(0.10, 0.145, 0.275), vec3(0.23, 0.28, 0.40), floor(m * 5.0) / 5.0);
			vec3 edge = day ? mix(vec3(0.90, 0.88, 0.84), vec3(1.0, 0.95, 0.82), m) : mix(vec3(0.19, 0.26, 0.41), vec3(0.88, 0.85, 0.70), floor(m * m * 6.0) / 6.0);
			c = d < thin + 0.035 || (up < thin && d < thin + 0.07) ? edge : d < thin + 0.1 ? mix(dark, edge, 0.3) : dark;
		}
	}
	c = mix(c, dot(c, vec3(0.35, 0.45, 0.2)) * dusty.rgb, dusty.a * gloom);
	COLOR = vec4(c, 1.0);
}
"""
## Water one sees into, and the light that swims in it. `lit`: which row of colours a dot takes by how far off the light is, its edge broken by the
## net it throws; `open_water`: the water's own dot: streaks of the evening on black, or the bed with the net over it, and the eye itself.
const SEA := """
uniform sampler2D tones : filter_nearest;
uniform sampler2D net : filter_linear, repeat_enable;
uniform sampler2D bed : filter_nearest;
uniform vec4 glow = vec4(0.0);
uniform vec4 eye = vec4(0.0);
uniform float t = 0.0;
uniform vec2 way = vec2(1.0, 0.0);
uniform ivec4 rows = ivec4(0);
float threads(vec2 q) {
	vec2 p = q * vec2(1.0, 1.9);
	return min(texture(net, (p + vec2(t * 15.0, t * 7.0)) / 640.0).r, texture(net, (p * 0.86 + vec2(90.0 - t * 12.0, t * 10.0)) / 640.0).r);
}
int lit(vec2 q, float n) {
	if (glow.w < 0.03) return 0;
	float g = glow.w * 1.2 - length((q - glow.xy) / vec2(glow.z, glow.z * 0.54)) + (n - 0.42) * 0.34;
	return g < 0.0 ? 0 : g < 0.32 ? 1 : g < 0.72 ? 2 : 3;
}
vec3 open_water(vec2 q, float n, int st) {
	if (st == 0) {
		// (the evening lying on it: broad still lengths, a little lighter, and here and there one bright thread of sky)
		float far = texture(net, (q + vec2(t * 3.0, 0.0)) / vec2(3300.0, 1100.0)).r;
		vec2 v = q + vec2(0.0, sin(q.x * 0.011 + t * 0.3) * 9.0);
		float s = 0.5 * (texture(net, vec2(v.x / 1900.0 + t * 0.004, v.y / 170.0 - t * 0.006)).r + texture(net, vec2(v.x / 1300.0 - t * 0.003 + 0.37, v.y / 113.0 + 0.2)).r);
		float a = far * 0.55 + s * 0.8;
		return texelFetch(tones, ivec2(rows.z + (s > 0.74 && far > 0.4 ? 6 : a > 0.78 ? 3 : a > 0.44 ? 4 : 5), 0), 0).rgb;
	}
	vec2 e = q - glow.xy;
	e.x += floor(sin(q.y * 0.07 + t * 1.5) * 2.0) * 2.0;
	float R = eye.x, y = e.y * 1.75;
	if (abs(e.x) < R * 1.3 && abs(y) < R * 1.15 && glow.w > 0.02) {
		// (the eye: its lids two dark folds of hide, gold in torn streaks round a slit, water over all of it; with no pupil to be seen it is only a
		// round light, deep down)
		float lid = R * 0.8 * eye.y * (1.0 - pow(abs(e.x) / R, 2.3)), r = length(vec2(e.x, y)) / R;
		int up = n > 0.78 ? 1 : 0;
		if (eye.z <= 0.0) {
			if (r + (n - 0.4) * 0.16 < 0.8 * eye.y) return texelFetch(tones, ivec2(rows.w + (r < 0.42 ? 8 : r < 0.62 ? 7 : 6), 3), 0).rgb;
		} else if (abs(e.x) < R && abs(y) < lid) {
			vec2 p = vec2(e.x - eye.w * R * 0.24, y);
			float c = length(p) / (R * 0.8), a = atan(p.y, p.x);
			if (abs(p.x) < R * eye.z * (1.0 - pow(min(1.0, abs(p.y) / (R * 0.74)), 1.6))) return vec3(0.10, 0.06, 0.12);
			// (streaks of three lengths that run out from the slit, broken where they cross the rings)
			float k = texture(net, vec2(a * 0.95, c * 0.16)).r * 0.6 + (sin(a * 17.0) * sin(a * 7.0 + 1.0)) * 0.3;
			int v = c > 1.0 ? 1 : c > 0.93 ? 0 : c < 0.34 ? (k > 0.3 ? 8 : 7) : c < 0.62 ? (k > 0.45 ? 7 : k > 0.1 ? 6 : 4) : (k > 0.5 ? 6 : k > 0.15 ? 4 : 2);
			// (the brow's shadow lies over the top of it)
			if (y < -lid + R * 0.17) v -= 3;
			else if (y < -lid + R * 0.3) v -= 1;
			return texelFetch(tones, ivec2(rows.w + clamp(v + up, 0, 8), 3), 0).rgb;
		} else if (abs(y) < lid + R * (0.1 + 0.16 * (1.0 - abs(e.x) / (R * 1.3))) && abs(e.x) < R * 1.25) {
			float f = (abs(y) - lid) / R;
			return texelFetch(tones, ivec2(rows.w + clamp((f < 0.045 ? 0 : f < 0.1 ? 3 : 1) + up, 0, 8), f < 0.045 ? 1 : 3), 0).rgb * (f < 0.045 ? 0.55 : 0.8);
		}
	}
	// (what carries it: a great dark body behind it, arms that trail and wave, over the bed and under all else)
	vec2 g = vec2(e.x, y), w = vec2(dot(g, way), dot(g, vec2(-way.y, way.x))) / max(R, 1.0);
	float back = -w.x, dim = 0.0;
	if (R > 20.0 && back > -1.5 && back < 5.2) {
		float body = length(vec2(back - 0.5, w.y * 1.25)) - 1.45;
		float u = w.y - sin(back * 1.7 - t * 2.6) * 0.085 * back;
		float arm = abs(abs(u) - 0.5 * (0.7 + back * 0.12)) - 0.3 * (1.0 - back / 5.2);
		dim = body < 0.0 || (back > 0.6 && (arm < 0.0 || abs(u) < 0.2 * (1.0 - back / 4.4))) ? 1.0 : 0.0;
	}
	vec2 p = floor(q + vec2(sin(q.y * 0.09 + t * 1.6) * 2.5, sin(q.x * 0.05 + t) * 1.5));
	int k = int(floor(p.y / 768.0)), x = int(p.x) - ((k & 1) == 0 ? 0 : 1536);
	int b = int(texelFetch(bed, ivec2(int(mod(float(x) + 0.5, 3072.0)), int(p.y) - k * 768), 0).r * 255.0 + 0.5) - 1;
	b = clamp(b + 1 + (n > 0.78 ? (st == 3 ? 3 : 2) : n > 0.66 ? 1 : 0) - int(dim) * 3, 0, 8);
	return texelFetch(tones, ivec2(rows.w + b, st), 0).rgb * (dim > 0.5 ? 0.8 : 1.0);
}
"""
const SEA_ALL := """
shader_type canvas_item;
render_mode unshaded;
varying vec2 at;
//SEA
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 q = floor(at / 2.0) * 2.0;
	float n = threads(q);
	COLOR = vec4(open_water(q, n, lit(q, n)), 1.0);
}
"""
const NUMBERS_SEA := """
shader_type canvas_item;
render_mode unshaded;
varying vec2 at;
//SEA
// THE STONE BITTEN (act1/eye_feast_draw.gd; none: `bitten` 0): what is gone of it is water. Each bite its middle and half widths, in tiles of the stone;
// `isle` all that is left of it; `mid` the stone's middle, in dots; `dry` how far the water is drunk, 0 to 1, from him outward.
uniform int bitten = 0;
uniform vec4 bites[4];
uniform vec4 isle = vec4(0.0);
uniform vec2 mid = vec2(0.0);
uniform float dry = 0.0;
float out_of(vec4 b, vec2 p) {
	vec2 q = (p - b.xy) / b.zw;
	float f = (atan(q.y, q.x) / 6.2831853 + 0.5) * 11.0;
	return length(q) - 1.0 - 0.13 * (abs(fract(f) * 2.0 - 1.0) - 0.5);
}
bool gone(vec2 p0) {
	vec2 p = (p0 - mid) / vec2(45.2548, 22.6274) + vec2(8.5, 5.5);
	if (p.x < -0.5 || p.x > 17.5 || p.y < -2.4 || p.y > 13.6) return false;
	// (its near face hangs from its near edge; the lines along its other edges go with them)
	p = clamp(p, vec2(0.05), vec2(16.95, 10.95));
	for (int i = 0; i < min(bitten, 4); i++) if (out_of(bites[i], p) < 0.0) return true;
	return isle.z > 0.0 && out_of(isle, p) > 0.0;
}
//PAVED
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	if (n == 0) COLOR = vec4(0.0);
	else {
		vec2 q = floor(at / 2.0) * 2.0;
		float w = threads(q);
		int st = lit(q, w);
		vec3 c = texelFetch(tones, ivec2(n, st), 0).rgb;
		float a = 1.0;
		bool drunk = dry > 0.0 && length((q - mid - vec2(0.0, -330.0)) * vec2(1.0, 1.7)) < dry * 1500.0;
		if (bitten > 0 && gone(floor(at))) {
			vec2 e = floor(at);
			c = open_water(q, w, st);
			// (black water where the stone was; the broken edge's shade on it, and a torn line of its light)
			float under = (e.y - mid.y) / 22.6274 + 5.5;
			if (st == 0 && isle.z <= 0.0) c *= mix(0.6, 1.0, smoothstep(10.6, 13.2, under));
			if (!gone(e - vec2(0.0, 15.0))) c *= 0.45;
			else if (!gone(e - vec2(0.0, 19.0)) && w > 0.4) c = vec3(0.86, 0.6, 0.2);
			if (drunk) a = 0.0;
		} else if (drunk && n >= rows.x && n < rows.x + 27) a = 0.0;
		else if (n >= rows.x && n < rows.x + 27) {
			// (in the water: a shadow on it; a bank under it, a thing mirrored in it, streaks and net over both)
			int k = n - rows.x;
			if (n == rows.z) c = st == 0 ? c : open_water(q, w, st) * 0.72;
			else if (k < 4 && st == 3 && length((q - glow.xy) * vec2(1.0, 1.75)) < eye.x) c = open_water(q, w, st);
			else if (k < 9 && st > 0) c = texelFetch(tones, ivec2(rows.x + min(8, k + (w > 0.8 ? 3 : w > 0.68 ? 1 : 0)), st), 0).rgb;
			else if (k < 18) {
				vec3 o = open_water(q, w, st);
				c = st == 0 ? (o.r > 0.3 && k > 9 ? o : c) : o * 0.88;
			}
		}
		COLOR = vec4(c, a);
	}
}
"""

## (red 0 on a piece: it is coloured by the tones' third row, the live things' own colours: flames, and what a place adds)
## (a window: where, x and y; the depth of what is to be seen; its half width, half height, how far open)
const STANDS := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
uniform vec4 win[6];
uniform vec4 wide[6];
varying vec2 at;
varying flat float deep;
varying flat int live;
//CLOUDED
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; deep = MODEL_MATRIX[3].y; live = COLOR.r < 0.5 ? 1 : 0; }
void fragment() {
	int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	if (n == 0) discard;
	float a = 1.0;
	for (int i = 0; i < 6; i++) {
		if (wide[i].z > 0.0 && deep > win[i].z + 2.0) {
			float q = length((at - win[i].xy) / wide[i].xy);
			// (its rim is no haze: it breaks up in the picture's own dots, two by two, in three steps)
			float rim = ceil(clamp((q - 0.55) / 0.45, 0.0, 1.0) * 3.0) / 4.0;
			ivec2 c = ivec2(floor(at / 2.0));
			int cx = c.x & 1;
			int cy = c.y & 1;
			float grain = (float((cx ^ cy) * 2 + cy) + 0.5) / 4.0;
			if (q < 1.0 && grain > rim) a = min(a, 1.0 - wide[i].z * (1.0 - wide[i].w));
		}
	}
	COLOR = vec4(texelFetch(tones, ivec2(n, ROWS), 0).rgb, a);
}
"""
## A deep's picture laid end to end, held to its own dots.
const DEEP := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
uniform vec2 slid = vec2(0.0);
// (how much of it is there, 0 to 1: dot by dot, where a place has two deeps and he goes from one to the other)
uniform float shown = 1.0;
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	ivec2 s = textureSize(TEXTURE, 0);
	ivec2 p = ivec2(floor(at + slid));
	p = ivec2(mod(vec2(p) + 0.5, vec2(s))); // (never the rest of a number below 0: GLSL ES leaves it to the graphics card)
	int n = int(texelFetch(TEXTURE, p, 0).r * 255.0 + 0.5);
	COLOR = n == 0 || fract(sin(dot(vec2(p / 2), vec2(12.9898, 78.233))) * 43758.5453) >= shown ? vec4(0.0) : vec4(texelFetch(tones, ivec2(n, 0), 0).rgb, 1.0);
}
"""
## (`every` 1: a place without the one light: his shadow falls wherever a lamp throws it, COLOR.g strong; `wet`, `wet2`: how what stands in water or
## in polished stone is coloured)
## A figure's own picture on the floor: `water` 0, its shadow, where the light would fall; 1, itself upside down, where water lies. `sort`: its
## picture is colours (0), numbers with colours of their own `pal` (1), or this place's numbers (2). COLOR.r: how high its ground is.
const CAST := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D ground : filter_nearest;
uniform sampler2D pal : filter_nearest;
uniform vec2 size = vec2(1.0);
uniform float fine = 8.0;
uniform vec3 shade = vec3(0.14, 0.17, 0.35);
uniform float water = 0.0;
uniform int sort = 0;
uniform float every = 0.0;
// (how far under the floor the water lies, dots: solid/world.ts Skin.canal)
uniform float sunk = 0.0;
uniform vec3 wet_by = vec3(0.42, 0.55, 0.85);
uniform vec3 wet_and = vec3(0.02, 0.05, 0.12);
varying vec2 at;
//CLOUDED
varying flat float lift;
varying flat float strong;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; lift = COLOR.r * 100.0 - 50.0; strong = COLOR.g; }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	if (sort == 3) c = texelFetch(pal, ivec2(int(c.r * 255.0 + 0.5), textureSize(pal, 0).y > 1 ? int(c.a * 255.0 + 0.5) : 0), 0);
	else if (sort > 0) { int n = int(c.r * 255.0 + 0.5); c = n == 0 ? vec4(0.0) : vec4(texelFetch(pal, ivec2(n, 0), 0).rgb, 1.0); }
	vec2 w = floor(at) + vec2(0.5, 0.5 + lift - sunk);
	vec2 p = vec2(w.x / 32.0 + w.y / 16.0, w.y / 16.0 - w.x / 32.0) * 0.5;
	int g = int(texture(ground, p * fine / size).r * 255.0 + 0.5);
	float lit = max(every, g >= 128 || BEAMED ? 1.0 : 0.0);
	float wet = (g % 128) >= 64 ? 1.0 : 0.0;
	if (water > 0.5) COLOR = vec4(c.rgb * wet_by + wet_and, step(0.5, c.a) * 0.62 * wet);
	else COLOR = vec4(shade, step(0.5, c.a) * lit * (1.0 - wet * (1.0 - every)) * 0.92 * strong * (DIM));
}
"""


## (THE FEN'S WATER ANEW: the ground gives its own free, so that all of it is the one sheet under it, with the mirrors on it. Black under a bitten edge; and where what stands goes into
## the water, the thin broken line of light there)
const FREE := """
		bool his = false;
		if (laid.w > 0.5) {
			// (WHAT HE BIT OUT OF IT, by whole setts: where one is gone there is the wall of the next still standing up the picture, and under that the water)
			vec2 s = floor(at) - mid;
			if (abs(s.x) < 398.0 && abs(s.y - 10.0) < 142.0) {
				// (its courses stand out a little past its old box: they are of the setts along its edge)
				vec2 e = vec2(clamp(s.x, -383.0, 383.0), max(s.y, -123.0));
				vec3 k = cell(e);
				his = k.r < 0.5 && k.b > 0.5;
				for (int i = 1; i < 23 && k.r < 0.5 && !his; i++) {
					vec3 o = cell(e - vec2(0.0, float(i)));
					if (o.g > 0.5) { his = o.r < 0.5; break; }
				}
				if (his) {
					a = 0.0;
					ivec2 was = sett_at(s / TILE);
					for (int i = 1; i < 20; i++) {
						vec2 o = s - vec2(0.0, float(i));
						ivec2 m = sett_at(o / TILE);
						if (cell(o).r > 0.5) {
							if (i < 18) { a = 1.0; c = gilt(broken(i, m, was.x > m.x, o.x), q, w); }
							else if (hh(vec2(floor((s.x + 0.4 * s.y) / 7.0), floor(t * 1.4))) > (i == 18 ? 0.18 : 0.6)) { a = 1.0; c = i == 18 ? vec3(0.400, 0.380, 0.525) : vec3(0.300, 0.282, 0.430); }
							break;
						}
						was = m;
					}
				}
			}
		}
		if (his) {
		} else if (bitten > 0 && gone(floor(at))) {
			a = 0.0;
			if (abs(at.x - mid.x) < 384.0 && !gone(floor(at) - vec2(0.0, 25.0))) {
				c = vec3(0.10, 0.10, 0.125);
				a = 1.0;
				if (!gone(floor(at) - vec2(0.0, 3.0))) c = vec3(0.36, 0.35, 0.36);
				else if (gone(floor(at) - vec2(0.0, 19.0))) c *= 0.55;
			}
		} else if (n >= rows.x + 9 && n < rows.x + 18) {
			float r = floor(floor(at.y) / 4.0);
			a = hh(vec2(r, floor(t * 2.0 + r * 0.31))) > 0.30 && !drunk ? 1.0 : 0.0;
			c = vec3(0.030, 0.045, 0.052) * (1.0 + 0.42 * float(n - rows.x - 9));
		} else if (laid.w > 0.5 && (n == rows.z + 1 || n == rows.z + 2)) {
			vec2 e = floor(at);
			a = hh(vec2(floor((e.x + 0.4 * e.y) / 7.0), floor(t * 1.4))) > (n == rows.z + 1 ? 0.18 : 0.55) ? 1.0 : 0.0;
			c = n == rows.z + 1 ? vec3(0.400, 0.380, 0.525) : vec3(0.300, 0.282, 0.430);
		} else if (n >= rows.x && n < rows.x + 27) a = 0.0;
		else c = gilt(c, q, w);
		COLOR = vec4(c, a);"""
## (his stone is no box, act1/eye_stone.gd: what is there at a place, dots from its middle; and THE WALL OF A SETT THAT STANDS WHERE ANOTHER WAS BITTEN AWAY, as the painted ones are:
## its left side in the evening's light, layered, its right one dark; `e` dots under its edge)
const WORN := """
const vec2 TILE = vec2(45.2548, 22.6274);
vec3 cell(vec2 s) {
	vec2 p = s / TILE;
	vec3 k = texelFetch(setts, sett_at(p), 0).rgb;
	return abs(p.x) > 8.5 || abs(p.y) > 5.5 ? vec3(0.0, 0.0, k.b) : k;
}
vec3 broken(int e, ivec2 m, bool right, float x) {
	float id = hh(vec2(m) * 1.7 + (right ? 31.0 : 7.0)), low = float(e) + floor(2.0 * hh(vec2(floor(x / 5.0), float(m.x)))), bl = hh(vec2(float(m.x + m.y * 3) + (low > 9.0 ? 40.0 : 0.0), floor(x / 13.0)));
	bool dots = hh(vec2(floor(x / 2.0), float(e))) > 0.45;
	if (right) {
		if (e == 1) return vec3(0.200, 0.196, 0.314);
		if ((e == 4 || e == 9) && dots) return vec3(0.200, 0.196, 0.314);
		if (low < 10.0) return bl > 0.55 ? vec3(0.145, 0.137, 0.247) : vec3(0.098, 0.090, 0.180);
		return bl > 0.45 ? vec3(0.102, 0.149, 0.216) : vec3(0.078, 0.102, 0.173);
	}
	if (e < 3) return e == 1 && id > 0.35 ? vec3(0.545, 0.537, 0.600) : vec3(0.443, 0.439, 0.525);
	if ((e == 5 || e == 10) && dots) return vec3(0.200, 0.196, 0.314);
	if ((e == 6 || e == 11) && dots) return vec3(0.443, 0.439, 0.525);
	if (low < 9.0) return bl > 0.72 ? vec3(0.443, 0.439, 0.525) : bl > 0.36 ? vec3(0.373, 0.373, 0.490) : vec3(0.318, 0.318, 0.459);
	if (low < 15.0) return bl > 0.60 ? vec3(0.318, 0.318, 0.459) : bl > 0.28 ? vec3(0.267, 0.263, 0.380) : vec3(0.200, 0.196, 0.314);
	return bl > 0.5 ? vec3(0.129, 0.208, 0.255) : vec3(0.102, 0.149, 0.216);
}
"""


## The bitten stone (act1/eye_feast_draw.gd): the holes in it, what is left of it; his light, while his fight has it: {at, reach, power, wide}; empty: the place's own.
var feast_light := {}
## (the fen's water anew, act1/fen_water.gd: what is mirrored lies here, on the water and under the ground)
const FenWater := preload("res://scripts/act1/fen_water.gd")
var mirrors: Node2D = null
var _holed := 0


func holes(H: Array, isle: Vector4, mid: Vector2) -> void:
	if _ground_mat == null or (H.is_empty() and isle.z <= 0.0 and _holed == 0):
		return
	_holed = H.size() + (1 if isle.z > 0.0 else 0)
	var four := PackedVector4Array(H)
	four.resize(4)
	_ground_mat.set_shader_parameter("bitten", maxi(H.size(), 1 if isle.z > 0.0 else 0))
	_ground_mat.set_shader_parameter("bites", four)
	_ground_mat.set_shader_parameter("isle", isle)
	_ground_mat.set_shader_parameter("mid", mid)


var _drunk := 0.0
## How far the water is drunk (0 to 1), from him outward: what lies under it is seen (feast_bed).
func drunk(k: float) -> void:
	if k != _drunk and _ground_mat != null:
		_drunk = k
		_ground_mat.set_shader_parameter("dry", k)


## The swamp without its water, laid over the water and under the ground: `p` its picture [texture, its numbers, what is held of it].
func feast_bed(p: Array, mid: Vector2, inks: Texture2D, row: float) -> Node2D:
	var s := Sprite2D.new()
	s.texture = p[0]
	s.centered = false
	s.region_enabled = true
	s.region_rect = Rect2(p[1][1], p[1][2], p[1][3], p[1][4])
	s.position = mid + Vector2(p[1][5], p[1][6])
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = BED if not FenWater.ON else BED_FEN
	m.set_shader_parameter("ink", inks)
	m.set_shader_parameter("row", int(row))
	m.set_shader_parameter("mid", mid)
	m.set_shader_parameter("net", sea["net"])
	s.material = m
	# (a little wider than it was painted: no edge of it is seen)
	if FenWater.ON:
		s.scale.x = 1.015
		s.position.x = mid.x + float(p[1][5]) * 1.015
	var all: Node2D = _deep[0]
	all.get_parent().add_child(s)
	all.get_parent().move_child(s, all.get_index() + 1)
	return s


const BED := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D ink : filter_nearest;
uniform sampler2D net : filter_linear, repeat_enable;
uniform int row = 0;
uniform vec2 mid = vec2(0.0);
uniform float dry = 0.0;
uniform float t = 0.0;
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	vec2 q = floor(at / 2.0) * 2.0;
	float r = length((q - mid - vec2(0.0, -330.0)) * vec2(1.0, 1.7)), far = dry * 1500.0 + 90.0 * texture(net, q / vec2(640.0, 330.0)).r - 60.0;
	if (n == 0 || r > far) discard;
	vec3 c = texelFetch(ink, ivec2(n, row), 0).rgb;
	// (what is left of the water runs down to him in torn threads; its edge, going)
	float a = atan((q.y - mid.y + 330.0) * 1.7, q.x - mid.x), k = texture(net, vec2(a * 5.0, r / 5200.0 + t * 0.12)).r;
	if (r > far - 16.0) c = vec3(0.81, 0.55, 0.13);
	else if (k > 0.84 && r > far - 420.0 + 300.0 * k && dry < 0.995) c = mix(c, vec3(0.2, 0.19, 0.36), 0.8);
	else if (r > far - 80.0) c *= 0.6;
	COLOR = vec4(c, 1.0);
}
"""


## The same with the living water (act1/fen_water.gd). THE DRY BED ENDS WHERE THE WATER DOES, dot for dot: drawn back to him, at the edge of a ring round him; coming again, at
## the lower edge of the painted front that brings it (`front_at` its corner, `foot` how far down it reaches, column by column: tools/eye3d/pack2.py). The ring is that same
## front, bent round. Before the edge the mud is wet and dark, a hand's breadth.
const BED_FEN := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D ink : filter_nearest;
uniform sampler2D net : filter_linear, repeat_enable;
uniform sampler2D waves : filter_nearest;   // the sheet the fronts are on
uniform sampler2D foot : filter_nearest;
uniform int row = 0;
uniform int wave_row = 0;
uniform vec4 strip = vec4(0.0);             // the front whose picture the ring is, where on its sheet; no width: not there
uniform vec2 front_at = vec2(0.0);
uniform float which = -1.0;                 // which front brings the water back; under 0: none
uniform vec2 mid = vec2(0.0);
uniform float dry = 0.0;
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
float foot_(float x, float k) { return floor(texelFetch(foot, ivec2(int(clamp(x, 0.0, 1943.0)), int(k)), 0).r * 255.0 + 0.5); }
void fragment() {
	int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	vec2 q = floor(at);
	if (n == 0) discard;
	vec3 c = texelFetch(ink, ivec2(n, row), 0).rgb;
	float ahead = 1e6;
	if (which >= 0.0) {
		float x = (q.x - front_at.x) / 1.05;
		ahead = q.y - front_at.y - foot_(x, which);
		if (ahead < 0.0) discard;
	} else if (dry < 0.995) {
		vec2 d = (q - mid - vec2(0.0, -200.0)) * vec2(1.0, 1.75);
		float a = atan(d.x, d.y) / 6.2831853 + 0.5, r = length(d), far = 1700.0 * (1.0 - dry), x = floor(a * 1943.0), f = foot_(x, 0.0);
		// (bent, it leans in and out as it does when it runs straight; where the two ends meet, behind him, they are drawn together)
		float lean_ = mix(f, 0.5 * (f + foot_(1943.0 - x, 0.0)), smoothstep(0.90, 1.0, abs(a * 2.0 - 1.0)));
		ahead = floor((r - far) / 1.3 - (lean_ - 100.0));
		if (ahead < 0.0) {
			vec2 s = vec2(x, f + ahead);
			if (strip.z < 1.0 || s.y < 0.0) discard;
			int w = int(texelFetch(waves, ivec2(strip.xy + min(s, strip.zw - 1.0)), 0).r * 255.0 + 0.5);
			if (w == 0) discard;
			c = texelFetch(ink, ivec2(w, wave_row), 0).rgb;
			ahead = 1e6;
		}
	}
	if (ahead < 40.0) {
		// (wet: dark at the edge, torn into the mud's own grain, a few lights in it)
		float g = texture(net, q / vec2(260.0, 120.0)).r, wide = 11.0 + 17.0 * g;
		if (ahead < wide) c = mix(c * vec3(0.40, 0.42, 0.56), vec3(0.075, 0.078, 0.160), ahead < 3.0 ? 0.65 : 0.22);
		else if (ahead < wide + 8.0) c *= vec3(0.70, 0.70, 0.80);
	}
	COLOR = vec4(c, 1.0);
}
"""


# --- its files ---

## Whether laying `name` of the place whose files are in `where` has been made.
static func made(where: String, name: String) -> bool:
	return FileAccess.file_exists(where + name + ".solid") and FileAccess.file_exists(where + "shared.solid")


## The head of a file, and where its pictures begin: [head, base].
static func _open(path: String) -> Array:
	var f := FileAccess.open(path, FileAccess.READ)
	f.seek(4)
	var n := f.get_32()
	var whole := f.get_32()
	return [JSON.parse_string(f.get_buffer(n).decompress(whole, FileAccess.COMPRESSION_GZIP).get_string_from_utf8()), 12 + n]


## One of a file's pictures, a byte a dot.
static func _numbers(path: String, base: int, at: Array) -> Image:
	var f := FileAccess.open(path, FileAccess.READ)
	f.seek(base + int(at[0]))
	var i := Image.new()
	i.load_webp_from_buffer(f.get_buffer(int(at[1])))
	i.convert(Image.FORMAT_R8)
	return i


## The same two, if they were not read ahead (portal_ahead.gd).
static func name_of(path: String, at: Array) -> String:
	return "dots %s %d" % [path, int(at[0])]


static func _dots(path: String, base: int, at: Array) -> Image:
	return Ahead.have(name_of(path, at), _numbers.bind(path, base, at))


static func _dots_in(path: String, base: int, at: Array) -> Image:
	return await Ahead.ready(name_of(path, at), _numbers.bind(path, base, at))


func _mat(code: String) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	if not sea.is_empty() and (code == NUMBERS or code == STANDS or code == SEA_ALL):
		if code == STANDS:
			code = code.replace("uniform sampler2D tones : filter_nearest;", "//SEA").replace("ROWS", "live > 0 ? 4 : row").replace("	float a = 1.0;", "	vec2 q = floor(vec2(at.x, mix(at.y, deep, 0.75)) / 2.0) * 2.0;\n	int row = lit(q, threads(floor(at / 2.0) * 2.0));\n	float a = 1.0;")
		m.shader.code = (NUMBERS_SEA if code == NUMBERS else code).replace("//CLOUDED", "").replace("//SEA", FenWater.SEA if FenWater.ON else SEA)
		if FenWater.ON:
			# (its strokes dot by dot)
			m.shader.code = m.shader.code.replace("floor(at / 2.0) * 2.0", "floor(at)").replace("float n = threads(q);\n	COLOR = vec4(open_water(q, n, lit(q, n)), 1.0);", "COLOR = vec4(sheet(q), 1.0);")
		if FenWater.ON and code == NUMBERS:
			# (the ground gives its water free: all of it is the one sheet under it, with the mirrors on it; black under a bitten edge)
			m.shader.code = m.shader.code.replace("float w = threads(q);", "float w = 0.36;").replace("		COLOR = vec4(c, a);", FREE).replace("//PAVED", WORN)
		m.set_shader_parameter("tones", _tones)
		m.set_shader_parameter("net", sea["net"])
		m.set_shader_parameter("bed", sea["bed"])
		if FenWater.ON:
			m.set_shader_parameter("strokes", FenWater.strokes())
		m.set_shader_parameter("rows", Vector4i(int(sea["at"]["sunk"]), int(sea["at"]["mirror"]), int(sea["at"]["sea"]), int(sea["at"]["bed"])))
		_seas.append(m)
		return m
	var clouds := open_sky and (code == STANDS or code == NUMBERS or code == CAST)
	if open_sky and code == NUMBERS:
		code = NUMBERS_OPEN
	# (a light of a shape of its own is asked after only where the place has one: the others' shaders are as they were, and as their scripts know them)
	var shaped := clouds and clouded == "" and beam != null
	# (and it stands in that light or out of it by its foot, in one light all over: by each dot of it, the light on the floor behind it would be drawn across it)
	var open_row := OPEN_ROW.replace("beamed(at) ? 2 + beam_row(at)", "beamed(vec2(at.x, deep)) ? %d" % (3 + beam_stands)) if code == STANDS and beam_stands > 0 else OPEN_ROW
	m.shader.code = code.replace("//CLOUDED", (clouded if clouded != "" else CLOUDED) if clouds else "").replace("ROWS", "live > 0 ? 2 : (%s)" % (open_row if shaped else "under(at) ? 1 : 0") if clouds else "live > 0 ? 2 : 0") \
			.replace("OPEN_ROW", OPEN_ROW if shaped else "under(at) ? 1 : 0").replace("BEAMED", "beamed(at)" if shaped else "false").replace("DIM", "under(at) ? 0.3 : 1.0" if clouds else "1.0")
	if not code.contains("uniform vec3 shade"):
		m.set_shader_parameter("tones", _tones)
	if clouds:
		m.set_shader_parameter("clouds", _clouds_tex)
		m.set_shader_parameter("cloudy", cloudy)
		_clouded.append(m)
		if beam != null:
			m.set_shader_parameter("beam", ImageTexture.create_from_image(beam))
		if sways != Vector2i.ZERO and code == NUMBERS_OPEN:
			m.set_shader_parameter("sways", sways)
	return m


## What the look knows of the place now that it lays nothing (look.gd `anew`).
func look_data() -> Dictionary:
	var d := {"items": [], "doors": [], "props": [], "stairs": [], "lights": [], "pic_lights": {}, "vignette": 0.12}
	# (main.gd lays the floor's traps and its waypoint only if its look knows of them: whatever the map has, it is told of)
	var map = main.map if main != null else null
	if map != null and not map.hazards.is_empty():
		d["traps"] = {"steps": 6, "spots": [], "spikes": []}
	if map != null and map.waypoint is Dictionary:
		d["waypoint"] = {"wx": float(map.waypoint["x"]), "wy": float(map.waypoint["y"])}
	return d


# --- laid out ---

## Laid under and among what main.gd has built: `place`, the node all of it is in; `back`, its lowest layer; `flats`, what lies on the floor.
func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	var sh: Array = await Ahead.ready("head " + dir + "shared.solid", _open.bind(dir + "shared.solid"))
	open_sky = sh[0].has("sky") and not bare
	# (its rows: its colours; under an open sky, a cloud's shade; the live things' own; a light's of a shape of its own, where the place has one)
	var first: Array = _first(sh[0])
	var live_row: Array = [[0, 0, 0]] + (burns + LIVE.slice(4)).map(func(c): return [c.r8, c.g8, c.b8])
	_tones = _colours([first, sh[0]["cloud_day" if by_day else "cloud"] if open_sky else first, live_row] + ((beam_rows if not beam_rows.is_empty() else [sh[0]["beam"]]) if sh[0].has("beam") else []))
	if sh[0].has("sea"):
		# (four rows of its own, by how far off the light is; the live things' after them)
		_tones = _colours(sh[0]["rows"].slice(0, 4) + [live_row])
		sea = {"at": sh[0]["sea"]}
		for f in ["net", "bed"]:
			sea[f] = ImageTexture.create_from_image(await _dots_in(dir + "shared.solid", sh[1], sh[0][f]["at"]))
		var all := Polygon2D.new()
		# (wide enough for a picture drawn back and leaned, as on the boss's stone)
		all.polygon = PackedVector2Array([Vector2(-1500, -1000), Vector2(1500, -1000), Vector2(1500, 1000), Vector2(-1500, 1000)])
		all.material = _mat(SEA_ALL)
		place.add_child(all)
		place.move_child(all, back.get_index())
		_deep.append(all)
		if FenWater.ON:
			mirrors = Node2D.new()
			place.add_child(mirrors)
			place.move_child(mirrors, all.get_index() + 1)
	_path = dir + laying + ".solid"
	var own: Array = await Ahead.ready("head " + _path, _open.bind(_path))
	head = own[0]
	_base = own[1]
	if open_sky:
		await _lay_sky(place, back, sh)
	await Ahead.breath("the sky")
	FINE = float(head["floor"].get("fine", 8))
	for f in [] if open_sky or bare or not sea.is_empty() else ["far", "near"]:
		var s := Polygon2D.new()
		s.polygon = PackedVector2Array([Vector2(-900, -520), Vector2(900, -520), Vector2(900, 520), Vector2(-900, 520)])
		s.texture = ImageTexture.create_from_image(await _dots_in(dir + "shared.solid", sh[1], sh[0][f]["at"]))
		s.material = _mat(DEEP)
		place.add_child(s)
		place.move_child(s, back.get_index() + _deep.size())
		_deep.append(s)
	await Ahead.breath("the deep")
	_materials()
	await Ahead.breath("its colours")
	_under = Node2D.new()
	_flat = Node2D.new()
	floor_layer.add_child(_under)
	floor_layer.add_child(_flat)
	_cast = Node2D.new()
	place.add_child(_cast)
	place.move_child(_cast, stands.get_index())
	_air = Node2D.new()
	_air.z_index = 2
	_air.draw.connect(_draw_air)
	place.add_child(_air)
	for b in head["blocks"]:
		_blocks[Vector2i(int(b[0] / BLOCK), int(b[1] / BLOCK))] = {"at": [b[2], b[3]], "node": null, "asked": false}
	_sheet = ImageTexture.create_from_image(await Ahead.aside(func(): return _with_live(_sheet_with(_dots(_path, _base, head["sheet"]["at"])))))
	await Ahead.breath("its sheet")
	_floor = await _dots_in(_path, _base, head["floor"]["at"])
	_floor_tex = ImageTexture.create_from_image(_floor)
	for p in head["pieces"]:
		_own.append(_piece(p, stands))
		_bin(p)
		await Ahead.breath("what stands")
	for m in head["movers"]:
		var steps: Array = []
		for st in m["steps"]:
			var pics: Array = []
			for p in st["pics"]:
				var s := _piece(p, stands if st["stand"] else _flat)
				s.visible = false
				pics.append(s)
			steps.append(pics)
		var key := "%s%d" % [m["kind"], int(m["i"])]
		_movers[key] = {"steps": steps, "shown": -1, "at": Vector2(m["x"], m["y"]), "shadow": null}
		if m["kind"] != "stair":
			_show(key, 0)
		# (a door as it stands: a boss's gate is open till he comes in)
		if m["kind"] == "door" and main != null and main.map != null and int(m["i"]) < main.map.doors.size():
			show_door(int(m["i"]), float(main.map.doors[int(m["i"])]["open"]))
		if m["kind"] == "prop" and not m["steps"].is_empty():
			_prop_shadow(_movers[key])
		await Ahead.breath("what moves")
	_make_flames()
	head.erase("pieces")
	head.erase("blocks")
	head.erase("movers")
	await Ahead.breath("its flames")
	await _ground_near()


## The place's own colours, as the file has them.
func _first(sh: Dictionary) -> Array:
	return sh["day" if by_day else "night"]


static func _colours(rows: Array) -> Texture2D:
	var i := Image.create(256, rows.size(), false, Image.FORMAT_RGB8)
	for y in rows.size():
		for x in rows[y].size():
			i.set_pixel(x, y, Color8(int(rows[y][x][0]), int(rows[y][x][1]), int(rows[y][x][2])))
	return ImageTexture.create_from_image(i)


func _lay_sky(place: Node2D, back: Node2D, sh: Array) -> void:
	_clouds = await _dots_in(dir + "shared.solid", sh[1], sh[0]["clouds"]["at"])
	_clouds_tex = ImageTexture.create_from_image(_clouds)
	var s := Polygon2D.new()
	s.polygon = PackedVector2Array([Vector2(-900, -520), Vector2(900, -520), Vector2(900, 520), Vector2(-900, 520)])
	s.texture = ImageTexture.create_from_image(await _dots_in(dir + "shared.solid", sh[1], sh[0]["far"]["at"]))
	s.material = _mat(SKY)
	s.material.set_shader_parameter("tones", _colours([sh[0]["sky"]["day" if by_day else "night"]]))
	s.material.set_shader_parameter("clouds", _clouds_tex)
	s.material.set_shader_parameter("moon", Vector2(sh[0]["sky_more"]["moon"][0], sh[0]["sky_more"]["moon"][1]))
	s.material.set_shader_parameter("skies", int(sh[0]["sky_more"]["skies"]))
	s.material.set_shader_parameter("day", by_day)
	s.material.set_shader_parameter("dusty", Vector4(dusty.r, dusty.g, dusty.b, dusty.a))
	place.add_child(s)
	place.move_child(s, back.get_index())
	_deep.append(s)
	sky_more = sh[0]["sky_more"]


## How thick a cloud must be just now to throw its shade.
func cloud_at() -> float:
	return (cloudy * (1.0 - gloom) - 0.01 * gloom) * (1.0 - closed_over) - 0.01 * closed_over


## Whether a light of its own shape falls on a place of the floor.
func beamed(w: Vector2) -> bool:
	if beam_at.z <= 0.0:
		return false
	var b := (w - Vector2(beam_at.x, beam_at.y)) / Vector2(beam_at.z, beam_at.w)
	return b.x > 0.0 and b.y > 0.0 and b.x < 1.0 and b.y < minf(1.0, beam_in) and beam.get_pixel(int(b.x * beam.get_width()), int(b.y * beam.get_height())).r > 0.001


## Whether a cloud is before the light at a place of the screen's own dots.
func under_cloud(at: Vector2) -> bool:
	if _clouds == null:
		return false
	if beamed(Iso.to_world(at)):
		return false
	var q := (at - run) / CLOUDS_WIDE * Vector2(_clouds.get_size())
	return _clouds.get_pixel(posmod(int(q.x), _clouds.get_width()), posmod(int(q.y), _clouds.get_height())).r > cloud_at()


## What of the place is marked (solid/world.ts `tag`) is not drawn while `hidden`.
func hide_marked(hidden: bool) -> void:
	for s in _marked:
		s.visible = not hidden


## It rests, or wakes: what lies, what stands, what burns and what moves of it not drawn while it does (its ground stays unpacked).
func rest(v: bool) -> void:
	rests = v
	for n in [_under, _flat, _cast, _air] + _deep + _own + _flames.map(func(f): return f[1]):
		n.visible = not v
	for m in _movers.values():
		for i in m["steps"].size():
			for s in m["steps"][i]:
				s.visible = i == int(m["shown"]) and not v
	if v:
		for k in _shades:
			for s in _shades[k]:
				s.queue_free()
		_shades.clear()


## The waypoint wakes (look.gd passes it on): a place that has one draws it. A warp on it comes as play_variant("warp").
func way_woken() -> void:
	pass


## (a place may put more on the sheet under what is on it, so that it is drawn with the rest in one go)
func _sheet_with(i: Image) -> Image:
	return i


## What this place holds in the picture memory at the most, told in megabytes (a byte a dot): for the checks.
func held() -> String:
	var ground := _most * BLOCK * BLOCK / 1048576.0
	var sheet := _sheet.get_width() * _sheet.get_height() / 1048576.0
	var light := _floor.get_width() * _floor.get_height() / 1048576.0
	var deeps := 0.0
	for n in _deep[0].get_parent().get_children():
		if n is Polygon2D and n.texture != null and n.texture.get_width() == 1536:
			deeps += 1536 * 768 / 1048576.0
	return "%.1f MB held (ground %d blocks %.1f, what stands %.1f, the light %.1f, the deep %.1f)" % [ground + sheet + light + deeps, _most, ground, sheet, light, deeps]


## (what its ground and what stands are drawn with; a place may have its own)
func _materials() -> void:
	_ground_mat = _mat(NUMBERS)
	_stand_mat = _mat(STANDS)


## A piece of the sheet where it belongs: [sheet x, y, wide, high, screen x, y, depth].
func _piece(p: Array, on: Node2D) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = _sheet
	s.centered = false
	s.region_enabled = true
	s.region_rect = Rect2(p[0], p[1], p[2], p[3])
	if on == stands:
		s.position = Vector2(0, float(p[6]) * Iso.HH)
		s.material = _stand_mat
	else:
		s.material = _ground_mat
	s.offset = Vector2(p[4], p[5]) - s.position
	s.set_meta("anew", true)
	on.add_child(s)
	if p.size() > 7 and int(p[7]) & 1:
		_marked.append(s)
	return s


## Whether something that stands before it hides what is at `at` (the screen's own dots, `foot`: how deep it stands): two in five or more of the points `about` it.
## The sheet is asked of the picture memory: for a scene's making ready, not for every frame.
var _sheet_seen: Image
func hides(at: Vector2, foot: float, about: Array) -> bool:
	if _sheet_seen == null:
		_sheet_seen = _sheet.get_image()
	var n := 0
	for d: Vector2 in about:
		var q := at + d
		for e in _bins.get(Vector2i(floori(q.x / 256.0), floori(q.y / 256.0)), []):
			var p: Array = e[2]
			if e[1] > foot + 1.0 and e[0].has_point(q) and _sheet_seen.get_pixel(int(p[0] + q.x - p[4]), int(p[1] + q.y - p[5])).r > 0.0:
				n += 1
				break
	return n * 5 >= about.size() * 2


func _bin(p: Array) -> void:
	var r := Rect2(p[4], p[5], p[2], p[3])
	for y in range(floori(r.position.y / 256.0), floori(r.end.y / 256.0) + 1):
		for x in range(floori(r.position.x / 256.0), floori(r.end.x / 256.0) + 1):
			var k := Vector2i(x, y)
			if not _bins.has(k):
				_bins[k] = []
			_bins[k].append([r, float(p[6]) * Iso.HH, p])


## The ground's blocks: those near the screen in, those far from it gone. `now`: all that are seen at once, waited for.
func _stream(now := false) -> void:
	var see := Rect2(_mid() - Vector2(660, 320), Vector2(1320, 640)) if hero != null else Rect2()
	if now and hero != null:
		see = Rect2(Iso.to_screen(hero.world.x, hero.world.y) - Vector2(700, 380), Vector2(1400, 760))
	var ask := see.grow(300.0)
	var keep := see.grow(keep_by)
	# (`also`: somewhere the camera is about to go)
	for k in _blocks:
		var b: Dictionary = _blocks[k]
		var r := Rect2(Vector2(k) * BLOCK, Vector2(BLOCK, BLOCK))
		if b["node"] == null and (now or not b["asked"]) and (r.intersects(see if now and b["asked"] else ask) or r.intersects(also)):
			b["asked"] = true
			if now:
				_block_in(k, _numbers(_path, _base, b["at"]))
			else:
				_unpacking.append(WorkerThreadPool.add_task(_unpack.bind(k, b["at"])))
		elif b["node"] != null and not r.intersects(keep) and not r.intersects(also):
			b["node"].queue_free()
			b["node"] = null
			b["asked"] = false
	for i in range(_unpacking.size() - 1, -1, -1):
		if WorkerThreadPool.is_task_completed(_unpacking[i]):
			WorkerThreadPool.wait_for_task_completion(_unpacking[i])
			_unpacking.remove_at(i)
	_lock.lock()
	var got := _ready_blocks
	_ready_blocks = []
	_lock.unlock()
	for g in got:
		_block_in(g[0], g[1])
	_most = maxi(_most, _under.get_child_count())


## (the unpacking still under way, on other threads: it is this place's own `_unpack` that runs there. A place let go of in the midst of it was freed under it: as it leaves the game it waits for them)
var _unpacking: Array = []
func _notification(what: int) -> void:
	if what == NOTIFICATION_EXIT_TREE:
		for id: int in _unpacking:
			preload("res://scripts/wait_beside.gd").done(id)
		_unpacking.clear()


## The ground he will stand on, all that is seen of it: in one go; under the portal's light unpacked aside, all of them together.
func _ground_near() -> void:
	if not Ahead.cut or hero == null:
		_stream(true)
		return
	var see := Rect2(Iso.to_screen(hero.world.x, hero.world.y) - Vector2(700, 380), Vector2(1400, 760)).grow(300.0)
	var asked := 0
	for k in _blocks:
		var b: Dictionary = _blocks[k]
		if b["node"] == null and not b["asked"] and Rect2(Vector2(k) * BLOCK, Vector2(BLOCK, BLOCK)).intersects(see):
			b["asked"] = true
			asked += 1
			_unpacking.append(WorkerThreadPool.add_task(_unpack.bind(k, b["at"]), true))
	while asked > 0:
		_lock.lock()
		var g = _ready_blocks.pop_front()
		_lock.unlock()
		if g != null:
			_block_in(g[0], g[1])
			asked -= 1
			await Ahead.breath("its ground")
		else:
			await Ahead.a_frame()
	_stream(true)


func _unpack(k: Vector2i, at: Array) -> void:
	var i := _dots(_path, _base, at)
	_lock.lock()
	_ready_blocks.append([k, i])
	_lock.unlock()


func _block_in(k: Vector2i, i: Image) -> void:
	# (asked for before he was set down here, and unpacked twice: once is enough)
	if _blocks[k]["node"] != null:
		return
	var s := Sprite2D.new()
	s.texture = ImageTexture.create_from_image(i)
	s.centered = false
	if heights:
		s.region_enabled = true
		s.region_rect = Rect2(0, 0, BLOCK, BLOCK)
	s.position = Vector2(k) * BLOCK
	s.material = _ground_mat
	_under.add_child(s)
	_blocks[k]["node"] = s
	_most = maxi(_most, _under.get_child_count())


# --- what the look is told ---

func _show(key: String, k: int) -> void:
	var m = _movers.get(key)
	if m == null or m["shown"] == k:
		return
	for i in m["steps"].size():
		for s in m["steps"][i]:
			s.visible = i == k and not rests
	m["shown"] = k


## The floor's trap `i` (traps.gd): spikes `down`, about to come (`warn`, how far through) or `up` so far; or a plate, trodden or not.
## Its pictures are the mover "trap<i>": spikes, 0 down, 1 and 2 as they are about to come, up to its last, high; a plate, 0 and trodden 1.
func show_trap(i: int, beat: String, k: float, pressed: bool) -> void:
	var m = _movers.get("trap%d" % i)
	if m == null:
		# (a trap nobody sees must never pass unnoticed)
		if not _missed.has(i):
			_missed[i] = true
			push_error("solid_place.gd: %s has no picture for its trap %d" % [laying, i])
		return
	var most: int = m["steps"].size() - 1
	if beat == "":
		_show("trap%d" % i, 1 if pressed else 0)
	elif beat == "up":
		_show("trap%d" % i, clampi(ceili(k * most), 0, most))
	else:
		_show("trap%d" % i, (2 if int(_t * 14.0) % 2 == 0 else 1) if beat == "warn" else 0)


var _missed := {}


func has_door(i: int) -> bool:
	return _movers.has("door%d" % i)


## Door `i` so far open: 0 shut, 1 open.
func show_door(i: int, open: float) -> void:
	var m = _movers.get("door%d" % i)
	if m != null:
		_show("door%d" % i, clampi(roundi(open * (m["steps"].size() - 1)), 0, m["steps"].size() - 1))


func prop_opened(i: int) -> void:
	_show("prop%d" % i, 1)


func prop_broken(i: int) -> void:
	_show("prop%d" % i, 1)
	var m = _movers.get("prop%d" % i)
	if m == null:
		return
	if m["shadow"] != null:
		m["shadow"].visible = false
	_burst(Iso.to_screen(m["at"].x, m["at"].y) - Vector2(0, 14), 14, 90.0)


## A state of the place `k` of the way there (the cave out of a boss's hall as it opens): a mover of that name, step by step, dust at each.
func show_variant(name: String, k: float) -> void:
	var m = _movers.get(name + "0")
	if m == null:
		return
	var n := clampi(roundi(k * (m["steps"].size() - 1)), 0, m["steps"].size() - 1)
	if n == m["shown"]:
		return
	if n > maxi(0, int(m["shown"])) and hero != null:
		hero.kick(5.0)
		for i in 3:
			_burst(Iso.to_screen(m["at"].x, m["at"].y) + Vector2((i - 1) * 40.0, (i - 1) * 20.0 - 40.0), 16, 130.0)
	_show(name + "0", n)


## THE WAYPOINT (its dais is of the place itself): motes that rise from it, and the column of light as he goes and comes (0.25: its second half).
var _dais: Node2D
var _dais_warp := -1.0
func play_variant(name: String, from := 0.0, _loop := false) -> void:
	if name == "warp":
		_dais_warp = from


func has_variant(name: String) -> bool:
	return _movers.has(name + "0")


func clear_variant(_name: String) -> void:
	pass


func _lay_dais(at: Vector2) -> void:
	_dais = Node2D.new()
	_dais.position = Vector2(0, (at.x + at.y + 0.3) * Iso.HH)
	_dais.set_meta("anew", true)
	_dais.draw.connect(_draw_dais.bind(Iso.to_screen(at.x, at.y) - _dais.position))
	stands.add_child(_dais)


func _draw_dais(at: Vector2) -> void:
	if _dais_warp >= 0.0:
		var f := int(_dais_warp * 20.0)
		var wide: float = [4.0, 20.0, 40.0, 72.0, 66.0, 40.0, 18.0, 8.0, 4.0][mini(f, 8)]
		for q in [[1.0, Color("#0e6a80")], [0.8, Color("#22c4d8")], [0.5, Color("#a8fff4")], [0.28, Color.WHITE]]:
			var w: float = roundf(wide * float(q[0]) / 2.0)
			_dais.draw_rect(Rect2(at + Vector2(-w, -210.0 + w * 0.5), Vector2(w * 2.0, 210.0 - w * 0.5)), q[1])
		return
	for i in 14:
		var u := fposmod(_t * (0.22 + 0.16 * _rand(i, 1)) + _rand(i, 2), 1.0)
		var a := _rand(i, 3) * TAU + _t * 0.3
		var p := at + Vector2(cos(a) * 26.0, sin(a) * 13.0 - 62.0 * u)
		_dais.draw_rect(Rect2(p.round(), Vector2(2, 4 if i % 3 == 0 else 2)), Color(0.5, 1.0, 0.98, (1.0 - u) * 0.95))


## THE STAIRS OPEN at place `k`: the floor's flags break loose one after another and fall into the dark, down onto the steps under them.
## (Pieces that move, not a film: the picture is the stairwell alone; the flags are the floor's own, cut out of it here.)
const FLAGS := 8
func stair_opened(k: int) -> void:
	var m = _movers.get("stair%d" % k)
	if m == null or hero == null or main == null:
		return
	var st: Dictionary = main.map.stairs[k]
	var way_x: bool = str(st["way"]) == "x"
	var o := Vector2(float(st["x"]), float(st["y"]))
	var size := Vector2(2.4, 1.25) if way_x else Vector2(1.25, 2.4)
	var hole := Polygon2D.new()
	hole.polygon = PackedVector2Array([Iso.to_screen(o.x, o.y), Iso.to_screen(o.x + size.x, o.y), Iso.to_screen(o.x + size.x, o.y + size.y), Iso.to_screen(o.x, o.y + size.y)])
	hole.color = Color("#12122c")
	hole.clip_children = CanvasItem.CLIP_CHILDREN_AND_DRAW
	_flat.add_child(hole)
	for s in m["steps"][0]:
		s.get_parent().remove_child(s)
		hole.add_child(s)
		s.visible = true
	var flags: Array = []
	for n in FLAGS:
		var a := float(n / 2) / (FLAGS / 2)
		var b := float(n % 2) / 2.0
		var p := o + (Vector2(a * size.x, b * size.y) if way_x else Vector2(b * size.x, a * size.y))
		var q := Vector2(size.x / (FLAGS / 2), size.y / 2.0) if way_x else Vector2(size.x / 2.0, size.y / (FLAGS / 2))
		var f := Polygon2D.new()
		f.polygon = PackedVector2Array([Iso.to_screen(p.x, p.y), Iso.to_screen(p.x + q.x, p.y), Iso.to_screen(p.x + q.x, p.y + q.y), Iso.to_screen(p.x, p.y + q.y)])
		var mid := Iso.to_screen(p.x + q.x / 2.0, p.y + q.y / 2.0)
		var key := Vector2i((mid / BLOCK).floor())
		var at: Dictionary = _blocks.get(key, {})
		if at.get("node") != null:
			f.texture = at["node"].texture
			f.texture_offset = -Vector2(key) * BLOCK
			f.material = _ground_mat
		else:
			f.color = Color("#2b3560")
		hole.add_child(f)
		flags.append({"node": f, "mid": mid, "goes": 0.35 + n * 0.3 + 0.12 * _rand(n, 5), "gone": false})
	_stair = {"t": 0.0, "flags": flags, "hole": hole}


func _step_stair(dt: float) -> void:
	if _stair.is_empty():
		return
	_stair["t"] += dt
	var t: float = _stair["t"]
	var left := 0
	for f in _stair["flags"]:
		var u: float = t - float(f["goes"])
		var n: Polygon2D = f["node"]
		if u < 0.0:
			left += 1
			# (it works loose: shaken, a little more each moment)
			n.position = Vector2(roundf(sin(t * 61.0 + f["goes"] * 9.0)), 0) if u > -0.4 else Vector2.ZERO
			continue
		if not f["gone"]:
			f["gone"] = true
			hero.kick(4.0 + 3.0 * _rand(int(f["goes"] * 100.0), 2))
			if main.sfx != null and stair_sound != "":
				main.sfx.play(stair_sound, -6.0)
			_burst(f["mid"], 16, 120.0)
		n.position = Vector2(0, 900.0 * u * u).round()
		n.modulate.a = 1.0
		n.visible = u < 0.45
		if n.visible:
			left += 1
	if left == 0:
		for f in _stair["flags"]:
			f["node"].queue_free()
		_stair = {}


# --- the light on what moves ---

## Of a place on the floor: whether the light falls on it, how warm it is, whether it is water.
func at_floor(w: Vector2) -> Color:
	var x := int(w.x * FINE)
	var y := int(w.y * FINE)
	if _floor == null or x < 0 or y < 0 or x >= _floor.get_width() or y >= _floor.get_height():
		return Color(0, 0, 0)
	var n := int(_floor.get_pixel(x, y).r * 255.0 + 0.5)
	if beamed(w):
		return Color(1.0, 0.0, 0.0)
	return Color((0.25 if open_sky and under_cloud(Iso.to_screen(w.x, w.y)) else 1.0) if n >= 128 else 0.0, (n % 64) / 63.0, 1.0 if n % 128 >= 64 else 0.0)


func _mid() -> Vector2:
	return (get_viewport().get_canvas_transform().affine_inverse() * (get_viewport_rect().size * 0.5)).round()


func _process(dt: float) -> void:
	_t += dt
	if hero == null or not is_instance_valid(hero) or _under == null:
		return
	if rests:
		_step_stair(dt)
		return
	# (set down far off all at once, waked elsewhere or carried over: the ground there waited for, or he stands over nothing till it is unpacked)
	_stream(_was_at != Vector2.INF and hero.world.distance_squared_to(_was_at) > 64.0)
	_was_at = hero.world
	var mid := _mid()
	if open_sky:
		run += run_by * dt
		if gloom_every > 0.0:
			var u := fposmod(_t, gloom_every) - (gloom_every - gloom_stays - 6.0)
			gloom = smoothstep(0.0, 3.0, u) * (1.0 - smoothstep(gloom_stays + 3.0, gloom_stays + 6.0, u))
		for m in _clouded:
			m.set_shader_parameter("run", run.round())
			m.set_shader_parameter("cloudy", cloud_at())
			m.set_shader_parameter("beam_at", beam_at)
			m.set_shader_parameter("beam_in", beam_in)
			m.set_shader_parameter("clock", _t)
		_deep[0].material.set_shader_parameter("gloom", gloom)
		_deep[0].position = mid
		_deep[0].material.set_shader_parameter("slid", (sky_at + mid * sky_slides).round())
		_deep[0].material.set_shader_parameter("gone", _t * 9.0 + 300.0)
	if not sea.is_empty():
		_deep[0].position = mid
		for m in _seas:
			m.set_shader_parameter("glow", glow)
			m.set_shader_parameter("eye", eye)
			m.set_shader_parameter("way", eye_way)
			m.set_shader_parameter("t", fposmod(_t, 4300.0))
			if FenWater.ON:
				m.set_shader_parameter("moon", mid + Vector2(-452.0, 0.0))
	for i in 0 if open_sky or bare or not sea.is_empty() else 2:
		var d: Array = deep_near if i == 1 else deep_far
		_deep[i].position = mid
		_deep[i].material.set_shader_parameter("slid", (mid * (1.0 - float(d[0])) + d[1]).round())
	_windows(dt)
	var seen := {}
	_light_one(hero, dt, seen)
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and not m.dead and m.seen and m.is_visible_in_tree() and m.world.distance_squared_to(hero.world) < 500.0:
				_light_one(m, dt, seen)
	# (the Ranger's animals, painted anew, stand in the place's light and throw their shades as he does: companions.gd COMPANIONS_ANEW)
	if Companions.COMPANIONS_ANEW and main != null and main.get("_companions") != null:
		for p in main._companions.pets:
			if p["sprite"] != null and is_instance_valid(p["sprite"]) and p["sprite"].get_parent() != null:
				_light_one(p["sprite"], dt, seen)
	# (who stands by the hero and is in no list of the floor's own: the new Necromancer's dead, heroes/necromancer_new_dead.gd)
	if hero.kit != null and hero.kit.has_method("in_light"):
		for q in hero.kit.in_light():
			_light_one(q, dt, seen)
	for k in _shades.keys():
		if not seen.has(k):
			for s in _shades[k]:
				s.queue_free()
			_shades.erase(k)
			_lit.erase(k)
	var n := int(_t * 9.0)
	for f in _flames:
		var on: bool = absf(f[0].x - mid.x) < 760.0 and absf(f[0].y - mid.y) < 420.0
		f[1].visible = on
		if on:
			f[1].region_rect.position.x = _flame_at.x + 21 * ((n + int(f[2])) % 8)
	_step_stair(dt)
	if _dais != null:
		if _dais_warp >= 0.0:
			_dais_warp += dt
			if _dais_warp > 0.45:
				_dais_warp = -1.0
		_dais.queue_redraw()
	_air.queue_redraw()


## (what he throws his shadow with: his picture's sort is told by the material it is drawn with)
func _cast_mat(spr: Sprite2D, water: bool) -> ShaderMaterial:
	# (the list its numbers are looked up in, if its pictures are numbers: numbered.gd)
	var pal = NumberedArt.list(spr.material)
	# (or a list that goes with the sheet itself: ink.gd)
	var tex := Twins.thrown(spr)
	if pal == null and InkArt.listed(tex):
		return _cast_of(3, InkArt.sheet_of(tex).get_meta(&"ink_list"), water)
	return _cast_of(1 if pal != null else 0, pal, water)


func _cast_of(sort: int, pal, water: bool) -> ShaderMaterial:
	var key := "%d_%d%s" % [sort, pal.get_instance_id() if pal != null else 0, "w" if water else ""]
	if not _cast_mats.has(key):
		var m := _mat(CAST)
		m.set_shader_parameter("ground", _floor_tex)
		m.set_shader_parameter("size", Vector2(_floor.get_size()))
		m.set_shader_parameter("sort", sort)
		m.set_shader_parameter("fine", FINE)
		m.set_shader_parameter("water", 1.0 if water else 0.0)
		if pal != null:
			m.set_shader_parameter("pal", pal)
		m.set_shader_parameter("shade", day_cast if by_day else night_cast)
		# (it looks a sheet's list up itself: ink.gd looks_up)
		m.set_meta(&"looks_up", true)
		_cast_mats[key] = m
	return _cast_mats[key]


## How a thing's height and breadth lie on the floor in this light.
func _laid(foot: Vector2, water: bool, w: Vector2) -> Transform2D:
	if water:
		return Transform2D(Vector2(1, 0), Vector2(0, -1), foot)
	var f := _fall_at(w)
	return Transform2D(_breadth_at(w, f), Vector2(-(f.x - f.y) * 32.0, -(f.x + f.y) * 16.0) / ZPX, foot)


## (a place lit from within has a way of its own at each spot)
func _fall_at(_w: Vector2) -> Vector2:
	return FALL


func _breadth_at(_w: Vector2, _f: Vector2) -> Vector2:
	return Vector2(-0.37, 0.45)


## How much of the light is on one who stands here, 0 to 1: at his feet, his middle, his head.
func _light_at(w: Vector2) -> float:
	var k := 0.0
	for z in [0.05, 0.7, 1.3]:
		k += at_floor(w + FALL * float(z)).r / 3.0
	return k


## One figure in this light: its tint, its shadow, itself in the water.
func _light_one(m, dt: float, seen: Dictionary) -> void:
	var spr: Sprite2D = m._sprite
	if spr == null or not spr.visible or spr.texture == null:
		return
	var id: int = m.get_instance_id()
	seen[id] = true
	var k := _light_at(m.world)
	var here := at_floor(m.world)
	var want: Color = (day_shade if by_day else in_shade).lerp(day_light if by_day else in_light, k) + warm_tint * here.g + more_light(m)
	if not door_lights.is_empty():
		want += _by_door(m.world)
	var now: Color = _lit.get(id, want)
	now = now.lerp(want, minf(1.0, dt * 12.0))
	_lit[id] = now
	spr.modulate = Color(now.r, now.g, now.b, spr.modulate.a)
	if not _shades.has(id):
		var two: Array = []
		for i in 2:
			var s := Sprite2D.new()
			_cast.add_child(s)
			two.append(s)
		_shades[id] = two
	var lift: float = main.map.lift_at(m.world.x, m.world.y) if main != null and main.map != null else 0.0
	var foot := Iso.to_screen(m.world.x, m.world.y) - Vector2(0, lift)
	var home: Transform2D = Transform2D(0.0, -foot) * (_cast.global_transform.affine_inverse() * spr.global_transform)
	var up: bool = m != hero and _aloft(m) and not _sat(m) or uncast.has(m)
	for i in 2:
		var s: Sprite2D = _shades[id][i]
		s.visible = spr.modulate.a > 0.5 and not up
		if i == 0 and here.b < 0.5 and at_floor(m.world + Vector2(1.2, 1.2)).b < 0.5:
			s.visible = false
		if not s.visible:
			# (its last picture let go of: a boss's scene must not lie in memory for a shadow nobody sees)
			s.texture = null
			continue
		s.material = _cast_mat(spr, i == 0)
		# (his body and his weapon, not the swipe painted beside them: body_twins.gd)
		s.texture = Twins.thrown(spr)
		s.region_enabled = spr.region_enabled
		s.region_rect = spr.region_rect
		s.hframes = spr.hframes
		s.vframes = spr.vframes
		s.frame = spr.frame
		s.offset = spr.offset
		s.centered = spr.centered
		s.flip_h = spr.flip_h
		s.self_modulate = Color(0.5 + lift / 100.0, 1, 1)
		s.transform = _laid(foot, i == 0, m.world) * home
	# (THE HEROES FIRST: one who falls clear of where he stood: first/first.gd)
	if m == hero and hero.first != null and hero.first.shows():
		hero.first.fallen(_shades[id], _laid(Vector2.ZERO, false, m.world), foot, home)


## What else lights a figure in this place.
func more_light(_m) -> Color:
	return Color(0, 0, 0, 0)


## A light that comes out of an open door here (act1/hold_gate.gd): each says how much of it falls on one who stands at a place.
var door_lights: Array = []


func _by_door(w: Vector2) -> Color:
	var k := 0.0
	for d in door_lights:
		k = maxf(k, d.on(w))
	return Color(0.46, -0.16, 0.12, 0.0) * k


## (those who throw no shadow now: act1/wolf_ground.gd, whoever stands in its fog)
var uncast: Array = []


## A chest's, an urn's shadow: once, till it is broken.
func _prop_shadow(m: Dictionary) -> void:
	if m["steps"].is_empty() or m["steps"][0].is_empty():
		return
	var from: Sprite2D = m["steps"][0][0]
	var w: Vector2 = m["at"]
	var lift: float = main.map.lift_at(w.x, w.y) if main != null and main.map != null else 0.0
	var foot := Iso.to_screen(w.x, w.y) - Vector2(0, lift)
	var s := Sprite2D.new()
	s.texture = _sheet
	s.centered = false
	s.region_enabled = true
	s.region_rect = from.region_rect
	s.offset = from.offset
	s.material = _cast_of(2, _tones, false)
	s.self_modulate = Color(0.5 + lift / 100.0, 1, 1)
	s.transform = _laid(foot, false, w) * Transform2D(0.0, from.position - foot)
	_cast.add_child(s)
	m["shadow"] = s


## (one up on a wall or a roof, floor 2's wall climbers: nothing is opened to show it, and it throws no shadow on the floor)
static func _sat(m) -> bool:
	var h2 = m.get("h2")
	return h2 != null and h2.has_method("sat") and h2.sat()


static func _aloft(m) -> bool:
	var h2 = m.get("h2")
	# (`shadeless`: what it stands on takes no shadow: the Mist Wolf's fog)
	return h2 != null and (h2.has_method("aloft") and h2.aloft(m) or h2.has_method("shadeless") and h2.shadeless())


# --- seen through ---

## Whether something that stands is before `at` (dots), at depth `y`, over a box so wide and high round it.
func _hidden(at: Vector2, y: float, half: Vector2) -> bool:
	var r := Rect2(at - half, half * 2.0)
	for cy in range(floori(r.position.y / 256.0), floori(r.end.y / 256.0) + 1):
		for cx in range(floori(r.position.x / 256.0), floori(r.end.x / 256.0) + 1):
			for e in _bins.get(Vector2i(cx, cy), []):
				if e[1] > y + 2.0 and r.intersects(e[0]):
					return true
	return false


## (a place of low things in the open, floor 6's hall: what hides nobody is drawn whole; else his window is always there)
var whole_things := false
var _his_open := 1.0


## The windows of this frame: his own, the nearest hidden monster's, and those of what lies dropped or stands shut behind a wall.
func _windows(dt: float) -> void:
	var at: Array = []
	var wide: Array = []
	var hp := Iso.to_screen(hero.world.x, hero.world.y)
	at.append(Vector4(hp.x, hp.y - 30.0, hero.position.y, 0))
	if whole_things:
		_his_open = move_toward(_his_open, 1.0 if _hidden(hp - Vector2(0, 30), hero.position.y, Vector2(16, 28)) else 0.0, dt / 0.2)
	wide.append(Vector4(132, 118, _his_open, 0.17))
	var best := INF
	var foe = null
	if monsters != null:
		for m in monsters.list:
			# (none for one that waits inside a wall: floor 2's wall climbers)
			if is_instance_valid(m) and not m.dead and m.seen and m.visible and (main == null or main.map == null or main.map.walkable(floori(m.world.x), floori(m.world.y))) and not _aloft(m):
				var d: float = m.position.distance_squared_to(hp)
				if d < minf(best, 490000.0) and _hidden(m.position - Vector2(0, 36), m.position.y, Vector2(18, 26)):
					best = d
					foe = m
	_foe_open = move_toward(_foe_open, 1.0 if foe != null else 0.0, dt / 0.2)
	if foe != null:
		_foe_at = Vector3(foe.position.x, foe.position.y - 36.0, foe.position.y)
	at.append(Vector4(_foe_at.x, _foe_at.y, _foe_at.z, 0))
	wide.append(Vector4(62, 80, _foe_open, 0.17))
	var by: Array = []
	if loot != null and is_instance_valid(loot):
		for d in loot._drops:
			if d.get("node") != null and is_instance_valid(d["node"]) and d["node"].is_visible_in_tree() and d.get("at") is Vector2:
				by.append(d["at"])
	if stands.map != null:
		for p in stands.map.props:
			if str(p.get("kind", "")) == "chest" and int(p.get("state", 1)) == 0:
				by.append(Vector2(float(p["x"]), float(p["y"])))
		# (a door still shut, near him)
		for d in stands.map.doors:
			if str(d["kind"]) == "door" and float(d["open"]) < 0.6 and not (d["way"] as Array).is_empty():
				var t := int(d["way"][0])
				var w := Vector2(t % stands.map.w + 0.8, t / stands.map.w + 0.8)
				if w.distance_squared_to(hero.world) < 60.0:
					by.append(w)
	var near_by: Array = []
	for w in by:
		var s := Iso.to_screen(w.x, w.y)
		if s.distance_squared_to(hp) < 490000.0:
			near_by.append([s.distance_squared_to(hp), s])
	near_by.sort_custom(func(a, b): return a[0] < b[0])
	for n in near_by:
		if at.size() >= 6:
			break
		if _hidden(n[1] - Vector2(0, 12), n[1].y + 6.0, Vector2(14, 12)):
			at.append(Vector4(n[1].x, n[1].y - 18.0, n[1].y + 6.0, 0))
			wide.append(Vector4(56, 52, 1.0, 0.17))
	while at.size() < 6:
		at.append(Vector4.ZERO)
		wide.append(Vector4(1, 1, 0, 1))
	_stand_mat.set_shader_parameter("win", at)
	_stand_mat.set_shader_parameter("wide", wide)


# --- what burns, and what floats in the light ---

## (the live things' own colours, the tones' second row: the flames' four first; what a place adds after them)
const LIVE := [Color("#b03a20"), Color("#f6882e"), Color("#ffd67a"), Color("#fffce8"), Color("#1c1626"), Color("#5a4a4c"), Color("#f0a040"), Color("#ffd070"), Color("#fff4cc"), Color("#ffffff")]


## The sheet with the live things' pictures under its last row, so that they are drawn in one go with what stands about them.
func _with_live(sheet: Image) -> Image:
	var out := Image.create(sheet.get_width(), mini(4096, sheet.get_height() + 34), false, Image.FORMAT_R8)
	out.blit_rect(sheet, Rect2i(Vector2i.ZERO, sheet.get_size()), Vector2i.ZERO)
	_flame_at = Vector2i(0, out.get_height() - 33)
	_live(out, _flame_at)
	return out


## A flame of torn tongues: eight pictures, made once, laid on the sheet at `at` side by side.
func _live(sheet: Image, at: Vector2i) -> void:
	for n in 8:
		var i := Image.create(20, 32, false, Image.FORMAT_R8)
		for c in 4:
			var wide: int = [8, 6, 4, 2][c]
			var high: float = [27.0, 19.0, 12.0, 6.0][c]
			for x in range(-wide, wide, 2):
				var h := roundf(high * (1.0 - absf(x + 1) / (wide + 1.0)) * (0.55 + 0.75 * _rand(x + 40, n)) / 2.0) * 2.0 + 2.0
				var lean := int(roundf(_rand(n, 3) * 2.0 - 1.0 + wind * (0.35 + 0.65 * _rand(n, 5)))) * 2
				i.fill_rect(Rect2i(10 + x, 30 - int(h * 0.55), 2, int(h * 0.55) + 2), Color8(c + 1, 0, 0))
				i.fill_rect(Rect2i(10 + x + lean, 30 - int(h), 2, int(h * 0.5)), Color8(c + 1, 0, 0))
				if absf(lean) > 2:
					i.fill_rect(Rect2i(10 + x + lean / 2, 30 - int(h * 0.72), 2, int(h * 0.3)), Color8(c + 1, 0, 0))
		sheet.blit_rect(i, Rect2i(0, 0, 20, 32), at + Vector2i(21 * n, 0))


## The flames that burn within so many dots of a place on the screen (a boss's scene puts them out for its while).
func fires_near(at: Vector2, by: float) -> Array:
	return _flames.filter(func(f): return f[0].distance_to(at) < by).map(func(f): return f[1])


func _make_flames() -> void:
	for l in head["lamps"]:
		var at := Iso.to_screen(l[0], l[1]) - Vector2(0, float(l[2]) * ZPX)
		var s := Sprite2D.new()
		s.centered = false
		s.texture = _sheet
		s.material = _stand_mat
		s.self_modulate = Color(0, 1, 1)
		s.region_enabled = true
		s.region_rect = Rect2(_flame_at, Vector2(20, 32))
		s.scale = Vector2.ONE * (1.0 if float(l[3]) > 0.8 else 0.5)
		s.position = Vector2(0, (float(l[0]) + float(l[1]) + 0.3) * Iso.HH)
		s.offset = ((at - s.position - Vector2(10, 28) * s.scale) / s.scale).round()
		s.set_meta("anew", true)
		stands.add_child(s)
		s.set_meta("at", at)
		_flames.append([at, s, _rand(int(at.x), int(at.y)) * 8.0])


static func _rand(a: int, b: int) -> float:
	return fposmod(sin(a * 12.9898 + b * 78.233) * 43758.5453, 1.0)


## (the motes of a square of eight tiles, those that hang where the light goes through: [place, height, one's own number])
func _motes_of(c: Vector2i) -> Array:
	if not _motes.has(c):
		var out: Array = []
		for i in dust_much:
			var s := c.x * 7919 + c.y * 104729 + i
			var p := Vector2(c.x + _rand(s, 1), c.y + _rand(s, 2)) * 8.0
			var z := 0.2 + dust_high * _rand(s, 3)
			if at_floor(p + FALL * z).r > 0.5 and (not dust_in.has_area() or (dust_in.has_point(p) and main.map.walkable(floori(p.x), floori(p.y)))):
				out.append([p, z, _rand(s, 4)])
		_motes[c] = out
	return _motes[c]


## Dust that turns in the light, and a drip that flashes as it falls through it; and what has been thrown up.
func _draw_air() -> void:
	var here := Vector2i((hero.world / 8.0).floor())
	var mid := _mid()
	for cy in range(here.y - 3, here.y + 4) if not open_sky and sea.is_empty() else []:
		for cx in range(here.x - 3, here.x + 4):
			for m in _motes_of(Vector2i(cx, cy)):
				var r: float = m[2]
				var at := Iso.to_screen(m[0].x, m[0].y)
				if absf(at.x - mid.x) > 700.0 or absf(at.y - mid.y) > 520.0:
					continue
				if r > 1.0 - drips:
					var z := fposmod(_t * 0.7 + r * 90.0, 1.6) * 5.0
					if z < 4.6:
						_air.draw_rect(Rect2((at - Vector2(0, maxf(0.0, 4.0 - z) * ZPX)).round(), Vector2(2, 10 if z < 4.0 else 2)), Color(0.86, 0.95, 1.0, 0.9))
					continue
				# (each goes slowly round, and shows its bright side by turns)
				var u := _t * (0.2 + 0.3 * r) + r * 60.0
				at += Vector2(cos(u) * 9.0, sin(u) * 5.0 - float(m[1]) * ZPX)
				var big := 2.0 if r > 0.4 else 1.0
				_air.draw_rect(Rect2(at.round(), Vector2(big, big)), Color(dust, 0.18 + 0.6 * maxf(0.0, sin(u * 3.0))))
	# (a chest not yet opened glints now and then, in the dark as in the light)
	if stands.map != null:
		for p in stands.map.props:
			if str(p.get("kind", "")) == "chest" and int(p.get("state", 1)) == 0:
				var at := Iso.to_screen(float(p["x"]), float(p["y"]))
				if absf(at.x - mid.x) < 660.0 and absf(at.y - mid.y) < 330.0:
					var u := fposmod(_t * 0.45 + float(p["x"]) * 0.37, 1.0) * 6.0
					if u < 1.0:
						at += Vector2(-8.0 + 16.0 * u, -34.0 - main.map.lift_at(float(p["x"]), float(p["y"]))).round()
						var s := roundf(5.0 * sin(u * PI)) * 2.0
						_air.draw_rect(Rect2(at - Vector2(s / 2.0, 1), Vector2(s, 2)), Color("#fff0c0"))
						_air.draw_rect(Rect2(at - Vector2(1, s / 2.0), Vector2(2, s)), Color("#fff0c0"))
	var left: Array = []
	for b in _bits:
		var u: float = _t - b[2]
		if u < b[3]:
			left.append(b)
			var s: float = b[4] * (1.0 + 1.5 * u / b[3])
			_air.draw_rect(Rect2(((b[0] + b[1] * u + Vector2(0, 90.0 * u * u) - Vector2(s, s) / 2.0) / 2.0).round() * 2.0, Vector2(s, s).snapped(Vector2(2, 2))), Color(b[5], b[5].a * (1.0 - u / b[3])))
	_bits = left


## Dust and stones thrown up at a place.
func _burst(at: Vector2, n: int, fast: float) -> void:
	for i in n:
		var r := _rand(int(at.x) + i * 7, int(_t * 60.0) + i)
		var q := _rand(int(at.y) + i * 13, i)
		var dust := i % 3 != 0
		_bits.append([at + Vector2((r - 0.5) * 30.0, (q - 0.5) * 14.0), Vector2((r - 0.5) * fast, -fast * (0.3 + 0.7 * q) * (0.5 if dust else 1.0)), _t, 0.5 + 0.5 * q, 6.0 if dust else 3.0, Color(thrown, 0.45) if dust else thrown.lightened(0.3)])


## All of it drawn on this layer of the screen (look.gd set_cull: the hall of a stronghold drawn in its stead while he is in it).
func on_layer(v: int) -> void:
	for n in _own + _deep + [_under, _flat, _cast, _air, _dais] + _flames.map(func(f): return f[1]):
		if n != null and is_instance_valid(n):
			n.visibility_layer = v
	for m in _movers.values():
		for st in m["steps"]:
			for s in st:
				s.visibility_layer = v
