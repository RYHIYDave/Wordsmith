## THE RIFT, HOW IT LOOKS (its name in files only; players are shown none): a tear in the world, another place showing through. How it
## plays: rift_play.gd. BEHIND ITS SWITCH, OFF (`--rift=1`).
##   THE CRACK (`Rip`): a crooked break standing in the air, a little taller than he is; through it a sliver of the other place by day,
##     which lies as a stripe of light over this floor and moves; its sand or its snow trickles out of its foot.
##   THE TEAR (`tear`): the floor broken open in a circle, `R` tiles from its middle. Inside it the other place's ground
##     (assets/rift/<place>_ground.png). ITS RIM IS THIS FLOOR'S OWN STONE: whole slabs of it gone at the edge, those that are left
##     cracked apart with the light in the cracks; and the slabs that went hang over the break, tilted, some turned right over, each still
##     carrying its own piece of this floor (the floor's picture is taken once as he comes near: `_take_floor`).
##   THE OTHER LIGHT: it lies over this floor, stopped by whatever stands (`_shade`: worked out once, off the game's thread, from what is
##     solid round it), on the sides of the walls that face it, and stands up between the hanging stones with the dust in it.
##   ITS WIND blows its sand or its snow out over the floor, in streaks and in low drifts.
##   THE RIM IS NEVER STILL: it is flung outward where life is taken near it (`surge`), its stones sink as it draws in (`closing`), and
##     shudder when it is nearly shut (`shudder`).
##   SHUT (`rest`): the light goes last; the stones lie where they fell, crooked, and a drift of the other place stays with them.
##     THEY LIE STILL. His words, 28 Dec 2026, of level 11: “The groundswell that cracks the pavement and a bunch of raiders run in is very cool but it left some jiggle rocks at the
##     end that looked very weird.” The rim's shudder as it is nearly shut was never put out where it shut by itself, and the fallen stones went on shivering with it for good. It goes
##     out with the light now, before the first of them falls (`calm`); and none lies, nor any of the drift, where this floor has no ground under it (`has_ground`).
##   WHAT THE FLOOR STANDS THERE is hidden while the circle is over it, and shown again as it draws back past it.
## WHAT IT COSTS: one picture of the floor (1088 x 544) and one of the light (192 x 192, a byte a dot); two quads on the floor, each two to
## ten looks into pictures a dot; one mesh of stones in 14 pieces (so that they sort with who stands among them), one of light, one of
## grains: 17 draws, moved by their shaders. No look back at the screen.
extends Node2D

static var RIFT := false

const Iso := preload("res://scripts/iso.gd")
const DIR := "res://assets/rift/"
## (tiles: it is never wider)
const MOST := 7.5
## (picture pixels to a tile's length stood upright)
const UP := 39.0
## (how far from its middle its light and its picture of the floor reach, tiles)
const REACH := 12.0
const SNAP := Vector2(1088, 544)
## THE PLACES' LOOKS (assets/rift/<place>_ground, _window, _stands, _chest .png, <place>.json): what stands about in each ([its picture,
## tiles from the middle]); what blows there (`air`: which way it goes over the floor, tiles; how high it hangs, picture pixels; how
## quick; how long a grain is; near and far); its light on this floor (`light`), how strong (`gain`), what is left in its shadow
## (`shade`); how far its drifts run (`drift`), how the air shakes over it (`heat`), how much of a dark floor's dark it lifts (`sun`).
const LOOKS := {
	"mere": {
		"stands": [["pine0", -4.0, -3.2], ["pine1", -5.0, -1.1], ["pine2", -2.7, -4.3], ["ice2", 0.7, -4.6], ["ice1", -4.4, 2.3], ["ice0", 4.0, -2.9]],
		"air": {"wind": Vector2(3.4, -1.2), "high": 150.0, "fall": 0.5, "quick": 1.3, "long": 1.3, "near": Color(1.0, 1.0, 1.0), "far": Color(0.80, 0.90, 0.98)},
		"light": Color(0.46, 0.68, 1.16), "gain": 1.0, "shade": Color(0.42, 0.50, 0.80), "drift": 1.0, "heat": 0.0, "sun": 0.9, "glow": Color(0.50, 0.74, 1.0),
		"grain": [Color("#ffffff"), Color("#dbeaf4"), Color("#9cc2dc")]},
	"dunes": {
		"stands": [],
		"air": {"wind": Vector2(6.0, -1.8), "high": 64.0, "fall": 0.25, "quick": 2.4, "long": 3.0, "near": Color(1.0, 0.92, 0.70), "far": Color(0.88, 0.69, 0.42)},
		"light": Color(1.45, 1.08, 0.62), "gain": 3.9, "shade": Color(0.50, 0.40, 0.52), "drift": 1.0, "heat": 1.0, "sun": 1.0, "glow": Color(1.0, 0.80, 0.46),
		"grain": [Color("#f6d999"), Color("#e0b26c"), Color("#c48f5a")]},
}
const SECTORS := 14
const STONES := 84
const SHAFTS := 46
const GRAINS := 340

## The rim at angle `a`, tiles in or out of its radius: ragged, the same in every shader here.
const RIM_FN := """
uniform float R = 5.0;
uniform float tear_seed = 0.0;
uniform float shake = 0.0;
// (where it is flung outward: each the way it lies, how wide, how far)
uniform vec4 surges[5];
// (where its guardian breaks through: the way it lies, how far)
uniform vec3 breach = vec3(1.0, 0.0, 0.0);
// (where this floor has ground, a bit a tile, 16 rows of 16 round it; and where in them its middle is)
uniform int has_ground[16];
uniform vec2 ground_from = vec2(8.0);
float ground_at(vec2 w) {
	ivec2 t = ivec2(floor(w + ground_from));
	if (t.x < 0 || t.y < 0 || t.x > 15 || t.y > 15) return 0.0;
	return float((has_ground[t.y] >> t.x) & 1);
}
float broken(vec2 u) { return breach.z * smoothstep(0.80, 0.97, dot(u, breach.xy)); }
float rim(float a) {
	vec2 u = vec2(cos(a), sin(a));
	float out_by = shake * sin(a * 9.0 + TIME * 47.0) * 0.12;
	for (int i = 0; i < 5; i++) {
		if (surges[i].w > 0.0) out_by += surges[i].w * smoothstep(surges[i].z, 1.0, dot(u, surges[i].xy));
	}
	return R + out_by + 1.5 * broken(u) + min(R * 0.12, 1.0) * (0.34 * sin(a * 5.0 + tear_seed) + 0.24 * sin(a * 11.0 + tear_seed * 2.3) + 0.15 * sin(a * 23.0 + tear_seed * 4.1));
}
"""
## THE LIGHT ON THIS FLOOR: the floor's own picture again, in the other place's light where nothing stands between, in its shade behind what does.
const LIT_SHADER := "shader_type canvas_item;\n" + RIM_FN + """
uniform sampler2D floor_pic : filter_nearest, repeat_disable;
uniform sampler2D shade_pic : filter_linear, repeat_disable;
uniform sampler2D grain : filter_linear, repeat_enable;
uniform vec3 light = vec3(1.0);
uniform vec3 shade = vec3(0.5);
uniform float gain = 2.0;
uniform float glow = 1.0;
uniform float far = 6.4;
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	vec2 p = floor(at) + 0.5;
	vec2 w = vec2(p.y / 16.0 + p.x / 32.0, p.y / 16.0 - p.x / 32.0) * 0.5;
	float d = length(w);
	float e = max(0.0, d - rim(atan(w.y, w.x)));
	vec4 f = texture(floor_pic, p / vec2(1088.0, 544.0) + 0.5);
	float open_to = texture(shade_pic, w / 24.0 + 0.5).r;
	// (never even: it comes between the hanging stones, and sways with them)
	float a = atan(w.y, w.x);
	float bars = 0.74 + 0.42 * texture(grain, vec2(a * 1.6 + 0.02 * sin(TIME * 0.9), 0.3)).r + 0.20 * sin(a * 31.0 + sin(TIME * 0.7) * 0.8) * smoothstep(0.0, 1.2, e);
	float near = pow(clamp(1.0 - e / far, 0.0, 1.0), 1.35) * glow;
	// (gone before the floor's picture ends)
	near *= smoothstep(11.8, 8.6, d);
	float k = near * open_to * bars;
	vec3 c = f.rgb * mix(vec3(1.0), shade, (1.0 - open_to) * min(1.0, near * 2.2)) * mix(vec3(1.0), light * gain, clamp(k, 0.0, 1.0)) + light * 0.09 * k * (1.0 - f.rgb);
	// (in steps, as the floor itself is painted)
	COLOR = vec4(c, f.a * smoothstep(0.02, 0.30, near + (texture(grain, w * 0.35).r - 0.5) * 0.06));
}
"""
## THE BREAK: the other place inside, whole slabs gone at the edge, those left cracked apart, the light in the cracks; its drifts.
const GROUND_SHADER := "shader_type canvas_item;\n" + RIM_FN + """
uniform sampler2D place : filter_nearest, repeat_disable;
uniform sampler2D grain : filter_linear, repeat_enable;
uniform vec2 place_size = vec2(780.0, 390.0);
uniform vec3 light = vec3(1.0);
uniform vec3 g0 : source_color;
uniform vec3 g1 : source_color;
uniform vec3 g2 : source_color;
uniform vec2 wind = vec2(1.0, 0.0);
uniform float drift = 1.0;
uniform float heat = 0.0;
uniform float glow = 1.0;
// (0 torn open; 1 shut, only a drift of it left lying)
uniform float left = 0.0;
varying vec2 at;
void vertex() { VERTEX *= clamp((R + 4.4) / 11.9, 0.0, 1.0); at = VERTEX; }
vec2 h2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.xx + p.yx) * p.xy); }
vec3 sand_at(vec2 w, float lift) {
	float r = texture(grain, vec2(dot(w, normalize(wind)) * 0.10, dot(w, vec2(-wind.y, wind.x)) * 0.55 / length(wind))).r + (texture(grain, w * 0.9).r - 0.5) * 0.35 + lift;
	return r > 0.60 ? g0 : (r > 0.40 ? g1 : g2);
}
void fragment() {
	vec2 p = floor(at) + 0.5;
	vec2 w = vec2(p.y / 16.0 + p.x / 32.0, p.y / 16.0 - p.x / 32.0) * 0.5;
	float d = length(w);
	float n1 = texture(grain, w * 0.11).r - 0.5;
	float n2 = texture(grain, w * 0.52 + 0.3).r - 0.5;
	float e = d - rim(atan(w.y, w.x));
	vec4 c = vec4(0.0);
	if (left > 0.0) {
		// (what stays: a low drift, thin at its edge, its lee side in shade)
		float r = d + n1 * 2.6 + n2 * 0.9;
		float over = 2.1 - r;
		if (over > 0.0) {
			c = vec4(sand_at(w, clamp(over * 0.10, 0.0, 0.22) - 0.10 + 0.16 * step(0.0, dot(w, vec2(-0.7, -0.7)))), 1.0);
			if (over < 0.07) c.rgb = g2 * 0.72;
		} else if (over > -0.9 && texture(grain, w * 2.3).r > 0.60 - over * 0.16) c = vec4(g1, 1.0);
		c.a *= left * ground_at(w);
	}
	if (left < 1.0) {
		// (the slabs of this floor: where the seams between them run, and which slab this is)
		vec2 q = w * 1.45;
		vec2 b = floor(q);
		vec2 mine = vec2(0.0);
		float m1 = 9.0;
		for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
			vec2 o = b + vec2(float(i), float(j));
			vec2 r = o + 0.27 + 0.46 * h2(o + 17.0) - q;
			float l = dot(r, r);
			if (l < m1) { m1 = l; mine = r; }
		}
		float seam = 9.0;
		for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
			vec2 o = b + vec2(float(i), float(j));
			vec2 r = o + 0.27 + 0.46 * h2(o + 17.0) - q;
			vec2 v = r - mine;
			if (dot(v, v) > 0.0001) seam = min(seam, dot(0.5 * (mine + r), normalize(v)));
		}
		vec2 mid = (q + mine) / 1.45;
		float me = length(mid) - rim(atan(mid.y, mid.x));
		bool gone = me < 0.42 || e < -0.15;
		float wide = 0.15 * smoothstep(1.35, 0.35, me) * (0.35 + 1.3 * texture(grain, w * 0.23 + 0.6).r);
		vec4 t = vec4(0.0);
		if (gone) {
			vec2 hp = p + heat * vec2(floor(1.6 * sin(p.y * 0.11 + TIME * 4.0) + 0.5), 0.0);
			t = texture(place, hp / place_size + 0.5);
			if (t.a < 0.5 || max(abs(hp.x) * 2.0 - place_size.x, abs(hp.y) * 2.0 - place_size.y) > -2.0) t = vec4(sand_at(w, 0.0), 1.0);
			// (it lies deeper than this floor: the broken edge's shade falls on it on the side the light comes from)
			vec2 up = w + vec2(-0.20, -0.34);
			vec2 uq = up * 1.45;
			vec2 ub = floor(uq);
			vec2 um = vec2(0.0);
			float ul = 9.0;
			for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
				vec2 o = ub + vec2(float(i), float(j));
				vec2 r = o + 0.27 + 0.46 * h2(o + 17.0) - uq;
				float l = dot(r, r);
				if (l < ul) { ul = l; um = r; }
			}
			um = (uq + um) / 1.45;
			if (e > -1.6 && length(um) - rim(atan(um.y, um.x)) > 0.42 && length(up) - rim(atan(up.y, up.x)) > -0.15) t.rgb *= vec3(0.50, 0.44, 0.56);
			t.rgb *= 1.0 + 0.16 * smoothstep(1.0, 0.0, d / R);
		} else if (seam < wide) {
			// (a crack: its lit wall, then the light in it)
			t = vec4(vec3(0.045, 0.035, 0.06), 0.92);
			if (wide - seam > 0.075) t = vec4(g2 * (0.55 + 0.35 * glow), 1.0);
		}
		// (its drifts, run out over this floor the way its wind goes)
		if (!gone && drift > 0.0) {
			vec2 wn = normalize(wind);
			float along = dot(w / max(d, 0.01), wn);
			float fingers = texture(grain, vec2(dot(w, vec2(-wn.y, wn.x)) * 0.17, dot(w, wn) * 0.09 - TIME * 0.010)).r;
			float far = drift * (0.10 + 1.5 * smoothstep(-0.3, 1.0, along)) * smoothstep(0.36, 0.66, fingers) - n2 * 1.5 + n1 * 0.8;
			if (me < far) t = vec4(sand_at(w, -0.04), 1.0);
			else if (me < far + 1.1 && texture(grain, w * 2.1).r > 0.55 + (me - far) * 0.15) t = vec4(g1, 0.9);
		}
		t.a *= 1.0 - left;
		c = vec4(mix(c.rgb, t.rgb, t.a), max(c.a, t.a));
	}
	COLOR = c;
}
"""
## A HANGING STONE. Its points: VERTEX (across and along it, tiles), UV (how thick there, tiles; which face: 1 its top, 0 its underside, 2
## and more a side, the way it faces in turns), COLOR (its own angle; how far out it hangs; two numbers of its own).
const STONE_SHADER := "shader_type canvas_item;\n" + RIM_FN + """
uniform sampler2D floor_pic : filter_nearest, repeat_disable;
uniform sampler2D grain : filter_linear, repeat_enable;
uniform vec2 stood = vec2(0.0);
uniform vec3 light = vec3(1.0);
uniform vec3 rock = vec3(0.3);
uniform float gain = 2.0;
uniform float lit = 1.0;
uniform float home = 6.2;
uniform float closing = 0.0;
// (0 still whole floor; 1 hanging where they stopped)
uniform float flung = 1.0;
// (0 hanging; 1 all of them down, each in its own time)
uniform float fall = 0.0;
// (somebody stands behind them here: seen through)
uniform float clear = 0.0;
varying vec2 of_floor;
varying vec3 n;
varying vec3 k;
varying vec2 way;
vec3 turned(vec3 v, vec3 ax, float t) { return v * cos(t) + cross(ax, v) * sin(t) + ax * dot(ax, v) * (1.0 - cos(t)); }
void vertex() {
	float a = COLOR.r * 6.2831853;
	float off = COLOR.g * 1.9 - 0.45;
	float r1 = COLOR.b;
	float r2 = COLOR.a;
	vec2 dir = vec2(cos(a), sin(a));
	vec3 v = vec3(VERTEX, UV.x);
	of_floor = dir * (home + off) + VERTEX;
	// (fewer of them as it draws in: each sinks and drops when there is no more room for it)
	float room = smoothstep(0.0, 0.14, clamp(R / 5.6, 0.22, 1.0) - fract(r2 * 7.31 + r1 * 3.7) * 0.92);
	float inner = 1.0 - clamp((off + 0.45) / 1.9, 0.0, 1.0);
	float mine = clamp(fall * 2.2 - fract(r1 * 5.3 + r2 * 3.1) * 1.2, 0.0, 1.0);
	float down = max(mine, closing * 0.35 * inner);
	// (thrown from under his feet: out fast, a little past, and stopped)
	float o = clamp(flung * 1.35 - 0.35 * r1, 0.0, 1.0);
	// (no pow: of a number below 0 GLSL leaves it to the graphics card)
	float went = o <= 0.0 ? 0.0 : 1.0 + (o - 1.0) * (o - 1.0) * (2.2 * (o - 1.0) + 1.2);
	float near = clamp((dir.x + dir.y) * 0.85, 0.0, 1.0);
	float high = mix(0.16, 1.55, r1 * (0.35 + 0.65 * inner)) + 0.05 * sin(TIME * (0.8 + r2) + r1 * 40.0) + shake * 0.06 * sin(TIME * 40.0 + r1 * 90.0);
	high *= mix(1.0, 0.24, near);
	high += broken(dir) * (0.7 + 1.5 * r2);
	high += sin(3.14159 * o) * (1.3 + 2.4 * r2);
	high = mix(high, 0.03, down * down) * room;
	// (tipped away from the break, the innermost furthest: some right over)
	float tip = mix(0.22, 1.25 + 1.5 * step(0.72, r2), inner * (0.35 + 0.65 * r2)) * (r1 > 0.5 ? 1.0 : -0.75);
	tip = mix(tip, (r2 - 0.5) * 0.55, down) + 0.07 * sin(TIME * (0.6 + r1 * 0.7) + r2 * 50.0) * (1.0 - mine) + (1.0 - went) * (4.0 + 5.0 * r2) * (r1 > 0.5 ? 1.0 : -1.0);
	vec3 ax = normalize(vec3(-dir.y, dir.x, 0.35 * (r1 - 0.5)));
	float size = room * clamp(R / 5.0, 0.62, 1.05) * step(0.001, o);
	v = turned(v, ax, tip) * size;
	float face = UV.y;
	vec3 m = face == 1.0 ? vec3(0.0, 0.0, 1.0) : (face == 0.0 ? vec3(0.0, 0.0, -1.0) : vec3(cos((face - 2.0) * 6.2831853), sin((face - 2.0) * 6.2831853), 0.0));
	n = turned(m, ax, tip);
	if (dot(n, vec3(0.612, 0.612, 0.5)) <= 0.0) v = vec3(0.0);
	vec2 mid = dir * mix(home * (0.10 + 0.45 * r2), rim(a) + off * mix(0.9, 1.0, inner), went);
	// (one that comes down where there is no ground goes on down, and is gone)
	float lost = mine * mine * (1.0 - ground_at(mid));
	high -= 1.6 * lost;
	vec2 w = mid + v.xy * (1.0 - lost);
	v.z *= 1.0 - lost;
	VERTEX = floor(vec2((w.x - w.y) * 32.0, (w.x + w.y) * 16.0 - (high + v.z) * 39.0) - stood + 0.5);
	k = vec3(face, UV.x, r1);
	way = dir;
}
void fragment() {
	vec4 f = texture(floor_pic, vec2((of_floor.x - of_floor.y) * 32.0, (of_floor.x + of_floor.y) * 16.0) / vec2(1088.0, 544.0) + 0.5);
	vec3 own = f.a > 0.5 ? f.rgb : rock;
	if (k.x != 1.0) {
		// (its broken sides and its underside: the rock under the floor, in beds)
		float bed = texture(grain, vec2(of_floor.x + of_floor.y, k.y * 3.0 + k.z * 7.0) * vec2(0.35, 1.0)).r;
		own = rock * (0.62 + 0.75 * floor(bed * 4.0) / 4.0);
	}
	// (the other place's light comes from inside the break and from below)
	float l = max(0.0, dot(n, normalize(vec3(-way * 0.86, 0.30))));
	float under = max(0.0, -n.z) * 0.55;
	float g = floor(clamp(l + under, 0.0, 1.0) * 5.0 + 0.5) / 5.0;
	// (and what stands in this floor's own light is seen by it: its top the brightest)
	float day = k.x == 1.0 ? 1.0 : (k.x == 0.0 ? 0.55 : 0.70);
	COLOR = vec4(own * (day * (0.84 + 0.18 * gain * lit) + light * g * 0.48 * gain * lit) + light * g * 0.035 * gain * lit, 1.0 - 0.80 * clear);
}
"""
## THE FLOOR SWELLING before it breaks: its own picture lifted in a dome, its slabs coming apart, the light in the cracks. VERTEX: tiles from
## the middle.
const DOME_SHADER := "shader_type canvas_item;\n" + """
uniform sampler2D floor_pic : filter_nearest, repeat_disable;
uniform vec3 light = vec3(1.0);
uniform vec3 g0 : source_color;
uniform float k = 0.0;
uniform float gain = 2.0;
varying vec2 w;
varying float slope;
vec2 h2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.xx + p.yx) * p.xy); }
void vertex() {
	w = VERTEX;
	float d = length(w) / 3.3;
	float up = pow(max(0.0, 1.0 - d * d), 1.5);
	slope = dot(normalize(w + 0.001), vec2(-0.707, -0.707)) * d * (1.0 - d) * 2.4;
	VERTEX = vec2((w.x - w.y) * 32.0, (w.x + w.y) * 16.0 - up * k * k * 34.0 + sin(TIME * 70.0 + d * 9.0) * 1.2 * k * up);
}
void fragment() {
	float d = length(w) / 3.3;
	vec4 f = texture(floor_pic, floor(vec2((w.x - w.y) * 32.0, (w.x + w.y) * 16.0)) / vec2(1088.0, 544.0) + 0.5);
	vec2 q = w * 1.45;
	vec2 b = floor(q);
	vec2 mine = vec2(0.0);
	float m1 = 9.0;
	for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
		vec2 o = b + vec2(float(i), float(j));
		vec2 r = o + 0.27 + 0.46 * h2(o + 17.0) - q;
		float l = dot(r, r);
		if (l < m1) { m1 = l; mine = r; }
	}
	float seam = 9.0;
	for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
		vec2 o = b + vec2(float(i), float(j));
		vec2 r = o + 0.27 + 0.46 * h2(o + 17.0) - q;
		vec2 v = r - mine;
		if (dot(v, v) > 0.0001) seam = min(seam, dot(0.5 * (mine + r), normalize(v)));
	}
	// (each slab tipped its own way, so that it is stone coming apart and no net)
	vec2 own = h2(floor((q + mine) * 7.0) + 3.0) - 0.5;
	float wide = 0.17 * k * k * smoothstep(1.0, 0.1, d) * (0.35 + 1.3 * h2(b + 5.0).x);
	vec3 c = f.rgb * (1.0 + slope * k + (own.x + own.y) * 0.55 * k + 0.25 * k + light * gain * 0.10 * k * (1.0 - d));
	if (seam < wide) c = seam > wide - 0.03 ? vec3(0.05, 0.04, 0.06) : g0 * (0.55 + 0.6 * k);
	COLOR = vec4(c, f.a * step(d, 1.0) * step(0.02, k));
}
"""
## THE LIGHT STOOD UP between the stones: each shaft VERTEX (across it, how high up it 0 to 1), COLOR (its angle, wide, high, own number).
const SHAFT_SHADER := "shader_type canvas_item;\nrender_mode blend_add;\n" + RIM_FN + """
uniform sampler2D grain : filter_linear, repeat_enable;
uniform vec3 glow : source_color;
uniform float lit = 1.0;
uniform float tall = 1.0;
varying vec3 k;
varying float way_far;
void vertex() {
	float a = COLOR.r * 6.2831853;
	vec2 dir = vec2(cos(a), sin(a));
	float s = VERTEX.y;
	float size = clamp(R / 5.0, 0.35, 1.1);
	float wide = (0.16 + 0.55 * COLOR.g * COLOR.g) * size * (1.0 + 0.5 * s);
	vec2 w = dir * (rim(a) + 0.35 + s * 0.55) + vec2(-dir.y, dir.x) * VERTEX.x * wide;
	float high = (60.0 + 120.0 * COLOR.b) * size * (tall + 1.6 * broken(dir)) * (0.86 + 0.14 * sin(TIME * (0.5 + COLOR.a) + COLOR.a * 40.0));
	VERTEX = vec2((w.x - w.y) * 32.0, (w.x + w.y) * 16.0 - s * high);
	k = vec3(UV.x, s, COLOR.a);
	// (those at the near side are seen through: fainter)
	way_far = (1.0 - 0.62 * clamp((dir.x + dir.y) * 0.7, 0.0, 1.0)) * (1.0 + 1.3 * broken(dir)) * (0.8 + 0.2 * tall);
}
void fragment() {
	float dust = texture(grain, vec2(k.x * 0.35 + k.z * 9.0, k.y * 0.9 - TIME * 0.05)).r;
	float motes = step(0.80, texture(grain, vec2(k.x * 1.4 + k.z * 5.0, k.y * 3.2 - TIME * 0.09)).r);
	float a = pow(1.0 - k.y, 1.5) * smoothstep(1.0, 0.55, abs(k.x)) * (0.25 + 0.75 * smoothstep(0.35, 0.65, dust));
	a = floor(a * 6.0 + 0.5) / 6.0;
	COLOR = vec4(glow, (a * 0.42 + motes * a * 0.4) * lit * way_far);
}
"""
## ITS GRAINS, snow or sand: each VERTEX (where in the circle, tiles), UV (its corner), COLOR (its own numbers). They blow out over the rim.
const SNOW_SHADER := "shader_type canvas_item;\n" + RIM_FN + """
uniform vec2 wind = vec2(1.1, -1.1);
uniform float high_most = 170.0;
uniform float falls = 1.0;
uniform float quick = 1.0;
uniform float long = 1.0;
uniform float lit = 1.0;
uniform vec3 near_tint : source_color;
uniform vec3 far_tint : source_color;
varying vec4 tint;
void vertex() {
	float fall = fract(COLOR.r + TIME * quick * (0.16 + 0.22 * COLOR.g));
	float high = mix(COLOR.b, 1.0 - fall, falls) * high_most * (0.35 + 0.65 * COLOR.a);
	vec2 w = VERTEX * clamp(R / 7.5, 0.0, 1.0) * 1.05 + wind * (fall - 0.32) + 0.1 * vec2(sin(TIME * 2.0 + COLOR.b * 40.0), cos(TIME * 1.7 + COLOR.b * 30.0));
	float size = COLOR.g > 0.93 ? 4.0 : (COLOR.g > 0.5 ? 3.0 : 2.0);
	float e = length(w) - rim(atan(w.y, w.x));
	vec2 along = normalize(vec2((wind.x - wind.y) * 32.0, (wind.x + wind.y) * 16.0 + 0.01));
	vec2 c = (UV - 0.5) * vec2(size * (1.0 + (long - 1.0) * 1.6 * COLOR.a), size);
	VERTEX = floor(vec2((w.x - w.y) * 32.0, (w.x + w.y) * 16.0 - high)) + along * c.x + vec2(-along.y, along.x) * c.y;
	tint = vec4(COLOR.g > 0.5 ? near_tint : far_tint, lit * smoothstep(0.0, 0.12, fall) * (1.0 - smoothstep(0.80, 1.0, fall)) * (1.0 - smoothstep(0.6, 2.8, e)));
}
void fragment() { COLOR = tint; }
"""
static var _shaders := {}
static var _grain: Texture2D = null

var main
var world := Vector2.ZERO
var R := 5.0:
	set(v):
		R = clampf(v, 0.0, MOST)
		_sized()
var seed_n := 1.0
## Which of LOOKS shows through.
var place := "mere"
## Its light, 0 out to 1: it goes last.
var glow := 1.0
var _mats: Array = []
var _ground: Polygon2D
var _lit: Polygon2D
var _stones: Array = []
var _shafts: MeshInstance2D
var _snow: MeshInstance2D
var _dome: MeshInstance2D = null
var _back := 0.0
var _breach := Vector3(1, 0, 0)
var _stood: Array = []
var _faces: Array = []   # [what stands in its light, its own self_modulate, how much of the light reaches it, its tile's distance]
## (what the floor's look stands on each tile within reach: tile -> [its nodes]; those hidden now, each with whether it was seen)
var _on_tile := {}
var _hid := {}
var _surges: Array = []
var _hid_at := -1.0
var _lit_at := -1.0
## (the floor's picture and the light's, taken as he comes near: `ready_for`)
var pics: Pics = null


static func shader(name: String, code: String) -> ShaderMaterial:
	if not _shaders.has(name):
		var s := Shader.new()
		s.code = code
		_shaders[name] = s
	var m := ShaderMaterial.new()
	m.shader = _shaders[name]
	return m


## A small picture of noise that meets itself at its edges (made once), its darkest 0 and its lightest 1.
static func grain() -> Texture2D:
	if _grain == null:
		var n := FastNoiseLite.new()
		n.seed = 7
		n.frequency = 0.045
		n.fractal_octaves = 3
		_grain = ImageTexture.create_from_image(n.get_seamless_image(128, 128))
	return _grain


## THE FLOOR'S OWN PICTURE round `at`, taken once by a second eye that sees the floor alone, and WHERE THE LIGHT REACHES from there (192 x
## 192, 24 tiles across): both asked for as he comes near, so that nothing waits as it tears open.
class Pics extends Node:
	const N := 192
	var at := Vector2.ZERO
	var main
	var floor_pic: Texture2D = null
	var light_pic: Texture2D = null
	var light := PackedByteArray()
	var rock := Color(0.3, 0.27, 0.29)
	var _eye: SubViewport
	var _job := -1
	var _solid := PackedByteArray()

	func _ready() -> void:
		var L = main.look
		if L != null and is_instance_valid(L) and DisplayServer.get_name() != "headless":
			for n in [L.floor_layer, L.flat_layer]:
				if n != null and is_instance_valid(n):
					_shown_to(n)
			var up: Node = L.floor_layer
			while up is CanvasItem:
				up.visibility_layer |= 1 << 10
				up = up.get_parent()
			_eye = SubViewport.new()
			_eye.size = Vector2i(SNAP)
			_eye.world_2d = main.get_viewport().find_world_2d()
			_eye.canvas_cull_mask = 1 << 10
			_eye.transparent_bg = true
			_eye.disable_3d = true
			add_child(_eye)
			# (dot for dot, whatever size the place itself is shown at)
			_eye.canvas_transform = Transform2D(0.0, SNAP / 2.0 - Iso.to_screen(at.x, at.y).round()) * L.floor_layer.get_global_transform().affine_inverse()
			_eye.render_target_update_mode = SubViewport.UPDATE_DISABLED
			floor_pic = _eye.get_texture()
		var map = main.map
		# (the rock under the floor: the prison's grey, the mountain's tan, the city's pale stone)
		rock = Color(0.30, 0.27, 0.31) if int(map.depth) <= 5 else (Color(0.52, 0.35, 0.25) if int(map.depth) <= 10 else Color(0.42, 0.40, 0.42))
		_solid.resize(26 * 26)
		for y in 26:
			for x in 26:
				var tx := floori(at.x) - 13 + x
				var ty := floori(at.y) - 13 + y
				var on: bool = tx >= 0 and ty >= 0 and tx < map.w and ty < map.h
				_solid[y * 26 + x] = 1 if on and (map.tiles[ty * map.w + tx] == 2 or (map.tiles[ty * map.w + tx] == 1 and map.walk[ty * map.w + tx] == 0)) else 0
		_job = WorkerThreadPool.add_task(_work)

	## (looked at once a moment after it is asked for, when the floor's pieces there are in hand; and again as it rips)
	var _wait := 6

	func _process(_dt: float) -> void:
		_wait -= 1
		if _wait == 0:
			again()
			set_process(false)

	func again() -> void:
		if _eye != null:
			for n in [main.look.floor_layer, main.look.flat_layer]:
				if n != null and is_instance_valid(n):
					_shown_to(n)
			_eye.render_target_update_mode = SubViewport.UPDATE_ONCE

	func _shown_to(n: Node) -> void:
		if n is CanvasItem:
			n.visibility_layer |= 1 << 10
		for c in n.get_children():
			_shown_to(c)

	## (from each place toward three points of the break: how many of them it sees over what is solid)
	func _work() -> void:
		var out := PackedByteArray()
		out.resize(N * N)
		var o := at - Vector2(floorf(at.x) - 13.0, floorf(at.y) - 13.0) * 1.0
		for y in N:
			for x in N:
				var w := Vector2(x + 0.5 - N / 2.0, y + 0.5 - N / 2.0) / 8.0
				var d := w.length()
				if d < 5.0 or d > 12.0:
					out[y * N + x] = 255
					continue
				var side := Vector2(-w.y, w.x) / d
				var seen := 0
				for s in [-2.6, -1.3, 0.0, 1.3, 2.6]:
					var to: Vector2 = side * s
					var step: Vector2 = (to - w).normalized() * 0.3
					var p := w
					var clear := true
					# (what it stands on itself does not shade it: a wall's own foot is lit)
					for i in 40:
						p += step
						if p.length() < 5.2:
							break
						if i > 0 and _solid[clampi(floori(p.y + o.y), 0, 25) * 26 + clampi(floori(p.x + o.x), 0, 25)] != 0:
							clear = false
							break
					if clear:
						seen += 1
				out[y * N + x] = 51 * seen
		_worked.call_deferred(out)

	func _worked(out: PackedByteArray) -> void:
		light = out
		light_pic = ImageTexture.create_from_image(Image.create_from_data(N, N, false, Image.FORMAT_R8, out))

	func at_light(w: Vector2) -> float:
		if light.is_empty():
			return 1.0
		return light[clampi(int((w.y + 12.0) * 8.0), 0, N - 1) * N + clampi(int((w.x + 12.0) * 8.0), 0, N - 1)] / 255.0

	func _exit_tree() -> void:
		if _job >= 0:
			WorkerThreadPool.wait_for_task_completion(_job)
			_job = -1


## The circle torn open at `at`, `r` tiles from its middle, on the floor `M` has laid.
func tear(M, at: Vector2, r: float) -> void:
	main = M
	world = at
	position = Iso.to_screen(at.x, at.y)
	seed_n = fposmod(at.x * 1.7 + at.y * 2.9, TAU)
	M._place.add_child(self)
	M._place.move_child(self, M._perils.get_index())
	var L: Dictionary = LOOKS[place]
	var light := Vector3(L["light"].r, L["light"].g, L["light"].b)
	var half := REACH * sqrt(2.0) * Vector2(32, 16)
	if pics != null and pics.floor_pic != null:
		_lit = Polygon2D.new()
		_lit.polygon = PackedVector2Array([-half, Vector2(half.x, -half.y), half, Vector2(-half.x, half.y)])
		var lm := shader("lit", LIT_SHADER)
		lm.set_shader_parameter("floor_pic", pics.floor_pic)
		lm.set_shader_parameter("shade_pic", pics.light_pic)
		lm.set_shader_parameter("grain", grain())
		lm.set_shader_parameter("light", light)
		lm.set_shader_parameter("shade", Vector3(L["shade"].r, L["shade"].g, L["shade"].b))
		lm.set_shader_parameter("gain", L["gain"])
		_lit.material = lm
		add_child(_lit)
		_mats.append(lm)
	_ground = Polygon2D.new()
	_ground.polygon = PackedVector2Array([-half, Vector2(half.x, -half.y), half, Vector2(-half.x, half.y)])
	var gm := shader("ground", GROUND_SHADER)
	gm.set_shader_parameter("place", load(DIR + place + "_ground.png"))
	gm.set_shader_parameter("grain", grain())
	gm.set_shader_parameter("light", light)
	gm.set_shader_parameter("heat", L["heat"])
	gm.set_shader_parameter("drift", L["drift"])
	gm.set_shader_parameter("wind", L["air"]["wind"])
	for i in 3:
		gm.set_shader_parameter("g%d" % i, L["grain"][i])
	_ground.material = gm
	add_child(_ground)
	_mats.append(gm)
	for i in SECTORS:
		var s := MeshInstance2D.new()
		var stm := shader("stone", STONE_SHADER)
		stm.set_shader_parameter("floor_pic", pics.floor_pic if pics != null else null)
		stm.set_shader_parameter("grain", grain())
		stm.set_shader_parameter("light", light)
		stm.set_shader_parameter("gain", L["gain"])
		stm.set_shader_parameter("home", minf(MOST, 6.2))
		var c: Color = pics.rock if pics != null else Color(0.3, 0.26, 0.26)
		stm.set_shader_parameter("rock", Vector3(c.r, c.g, c.b))
		s.mesh = _stone_mesh(i)
		s.material = stm
		main._monsters.stands.add_child(s)
		RenderingServer.canvas_item_set_custom_rect(s.get_canvas_item(), true, Rect2(-half * 1.5, half * 3.0))
		_stones.append(s)
		_mats.append(stm)
	_shafts = MeshInstance2D.new()
	_shafts.mesh = _shaft_mesh()
	var sh := shader("shaft", SHAFT_SHADER)
	sh.set_shader_parameter("grain", grain())
	sh.set_shader_parameter("glow", L["glow"])
	_shafts.material = sh
	_shafts.z_index = 51
	add_child(_shafts)
	_mats.append(sh)
	_snow = MeshInstance2D.new()
	_snow.mesh = _snow_mesh()
	var sm := shader("snow", SNOW_SHADER)
	for q in [["wind", "wind"], ["high_most", "high"], ["falls", "fall"], ["quick", "quick"], ["long", "long"], ["near_tint", "near"], ["far_tint", "far"]]:
		sm.set_shader_parameter(q[0], L["air"][q[1]])
	_snow.material = sm
	_snow.z_index = 51
	add_child(_snow)
	_mats.append(sm)
	# (their points are the shaders' to place: always drawn while the circle may be seen)
	for n in [_shafts, _snow]:
		RenderingServer.canvas_item_set_custom_rect(n.get_canvas_item(), true, Rect2(-half * 1.5, half * 3.0))
	var under := PackedInt32Array()
	under.resize(16)
	var from := Vector2i(floori(world.x) - 8, floori(world.y) - 8)
	for y in 16:
		for x in 16:
			var q := from + Vector2i(x, y)
			if q.x >= 0 and q.y >= 0 and q.x < main.map.w and q.y < main.map.h and main.map.tiles[q.y * int(main.map.w) + q.x] == 1:
				under[y] |= 1 << x
	for m in _mats:
		m.set_shader_parameter("tear_seed", seed_n)
		m.set_shader_parameter("has_ground", under)
		m.set_shader_parameter("ground_from", world - Vector2(from))
	_stand_things()
	_find_faces()
	R = r


func _exit_tree() -> void:
	for s in _stood:
		if is_instance_valid(s[0]):
			s[0].queue_free()
	_stood = []
	for s in _stones:
		if is_instance_valid(s):
			s.queue_free()
	_stones = []
	glow = 0.0
	_light_faces()
	R = 0.0
	_hide_in()


func _sized() -> void:
	for m in _mats:
		m.set_shader_parameter("R", R)
	for i in _stones.size():
		if is_instance_valid(_stones[i]):
			var a := (i + 0.5) * TAU / SECTORS
			var p := Iso.to_screen(cos(a) * (R + 0.3), sin(a) * (R + 0.3)).round()
			_stones[i].position = position + p
			_stones[i].material.set_shader_parameter("stood", p)
	for s in _stood:
		if is_instance_valid(s[0]):
			s[0].visible = float(s[1]) < R - 0.75
	if absf(R - _hid_at) > 0.1:
		_hide_in()
	if absf(R - _lit_at) > 0.15:
		_light_faces()


## Its light, `v` (0 to 1), on everything it lies on.
func shine(v: float) -> void:
	glow = v
	for q in [[_lit, "glow"], [_ground, "glow"], [_shafts, "lit"], [_snow, "lit"]]:
		if q[0] != null:
			q[0].material.set_shader_parameter(q[1], v)
	for s in _stones:
		if is_instance_valid(s):
			s.material.set_shader_parameter("lit", v)
	_light_faces()


func _tell_stones(what: String, v) -> void:
	for s in _stones:
		if is_instance_valid(s):
			s.material.set_shader_parameter(what, v)


## THE FLOOR SWELLS (0 to 1) before it breaks; nothing of it once it has.
func swell(k: float) -> void:
	if k <= 0.0:
		if _dome != null:
			_dome.queue_free()
			_dome = null
		return
	if _dome == null:
		if pics == null or pics.floor_pic == null:
			return
		var v := PackedVector2Array([Vector2.ZERO])
		var ix := PackedInt32Array()
		for i in 12:
			for j in 36:
				v.append(Vector2.from_angle(j * TAU / 36.0) * 3.3 * (i + 1) / 12.0)
				var o := 1 + i * 36 + j
				var n := 1 + i * 36 + (j + 1) % 36
				if i == 0:
					ix.append_array([0, o, n])
				else:
					ix.append_array([o - 36, o, n, o - 36, n, n - 36])
		var uv := PackedVector2Array()
		uv.resize(v.size())
		var col := PackedColorArray()
		col.resize(v.size())
		col.fill(Color.WHITE)
		_dome = MeshInstance2D.new()
		_dome.mesh = _mesh(v, uv, col, ix)
		var L: Dictionary = LOOKS[place]
		var m := shader("dome", DOME_SHADER)
		m.set_shader_parameter("floor_pic", pics.floor_pic)
		m.set_shader_parameter("light", Vector3(L["light"].r, L["light"].g, L["light"].b))
		m.set_shader_parameter("gain", L["gain"])
		m.set_shader_parameter("g0", L["grain"][0])
		_dome.material = m
		add_child(_dome)
		RenderingServer.canvas_item_set_custom_rect(_dome.get_canvas_item(), true, Rect2(-300, -200, 600, 400))
	_dome.material.set_shader_parameter("k", k)


## Its stones thrown out (0 whole floor, 1 hanging), and its light with them: over-bright and high as they fly.
func fling(k: float, flash: float) -> void:
	_tell_stones("flung", k)
	_shafts.material.set_shader_parameter("tall", 1.0 + 1.0 * flash)


## THE FAR RIM BROKEN OPEN at angle `a`, `k` (0 to 1): its stones up and out of the way, the light behind.
func break_at(a: float, k: float) -> void:
	_breach = Vector3(cos(a), sin(a), k)
	for m in _mats:
		m.set_shader_parameter("breach", _breach)


## NO STONE BEFORE A FACE: the near stones go clear where he or one of `list` stands behind them.
func give_way(dt: float, hero, list: Array) -> void:
	for i in _stones.size():
		var s = _stones[i]
		if not is_instance_valid(s):
			continue
		var want := 0.0
		var n := 0
		for m in [hero] + list:
			if not is_instance_valid(m):
				continue
			var d: Vector2 = m.position - s.position
			# (behind them, as near as a body is high, and as wide as these stones lie)
			if absf(d.x) < 26.0 + R * 9.0 and d.y < 4.0 and d.y > -58.0:
				want = 1.0
				break
		var now := move_toward(float(s.get_meta("clear", 0.0)), want, dt * 5.0)
		if now != float(s.get_meta("clear", 0.0)):
			s.set_meta("clear", now)
			s.material.set_shader_parameter("clear", now)


## Its shudder goes out (`k` 1: as strong as it was; 0: none of it, for good).
var _shook := 0.0
func calm(k: float) -> void:
	for m in _mats:
		m.set_shader_parameter("shake", _shook * k)


## THE STONES FALL (0 to 1), each in its own time.
func drop(k: float) -> void:
	_tell_stones("fall", k)


## SHUT, how far (0 to 1): a drift of the other place left lying among the stones that fell.
func rest(k: float) -> void:
	_ground.material.set_shader_parameter("left", k)
	if k >= 1.0:
		calm(0.0)
		_tell_stones("clear", 0.0)
		for n in [_lit, _shafts, _snow]:
			if n != null:
				n.visible = false
		set_process(false)


## What stands in reach of its light: its sprites, and how much of the light comes to each.
func _find_faces() -> void:
	if main.look == null or not is_instance_valid(main.look):
		return
	var near := {}
	for y in range(floori(world.y - REACH), ceili(world.y + REACH)):
		for x in range(floori(world.x - REACH), ceili(world.x + REACH)):
			near[y * int(main.map.w) + x] = true
	var S: Dictionary = main.look.stands_on(near)
	for t in S:
		var w := Vector2(int(t) % int(main.map.w) + 0.5, floorf(float(t) / main.map.w) + 0.5) - world
		var d := w.length()
		if d < 0.1 or d > REACH:
			continue
		# (what comes to the side of it that faces the break)
		var to: float = pics.at_light(w - w / d * 1.1) if pics != null else 1.0
		for n in S[t]:
			if n is CanvasItem:
				_faces.append([n, n.self_modulate, to, d])


func _light_faces() -> void:
	_lit_at = R
	var L: Dictionary = LOOKS[place]
	for q in _faces:
		if not is_instance_valid(q[0]):
			continue
		var k: float = pow(clampf(1.0 - maxf(0.0, float(q[3]) - R) / 6.4, 0.0, 1.0), 1.5) * float(q[2]) * glow
		var c: Color = L["light"]
		var own: Color = q[1]
		var by: float = lerpf(1.0, 1.0 + (float(L["gain"]) - 1.0) * 0.62, k)
		q[0].self_modulate = Color(own.r * lerpf(1.0, c.r, k) * by, own.g * lerpf(1.0, c.g, k) * by, own.b * lerpf(1.0, c.b, k) * by, own.a)


func _process(dt: float) -> void:
	# (its own light, thrown into a dark floor: look.gd spot, holes in the dark as wide as the light goes)
	if main != null and is_instance_valid(main) and main.look != null and R > 0.3 and glow > 0.0:
		var c := position / 2.0
		for q in [[4.6, 0.85], [2.6, 1.0], [1.2, 1.0]]:
			main.look.spot(c, (R + q[0]) * 22.6, LOOKS[place]["sun"] * q[1] * glow)
	if _surges.is_empty():
		return
	for g in _surges:
		g["t"] += dt
	_surges = _surges.filter(func(g): return g["t"] < 0.75)
	var out: Array = []
	for g in _surges:
		var k: float = g["t"] / 0.75
		# (it breaks out there, and runs along the rim both ways as it dies down)
		out.append(Vector4(cos(g["a"]), sin(g["a"]), lerpf(0.992, 0.80, sqrt(k)), g["by"] * minf(1.0, k * 7.0) * (1.0 - k) * (1.0 - k)))
	while out.size() < 5:
		out.append(Vector4.ZERO)
	for m in _mats:
		m.set_shader_parameter("surges", out)


## The rim is flung outward from where it lies at angle `a`, `by` tiles at first.
func surge(a: float, by: float) -> void:
	if _surges.size() >= 5:
		_surges.pop_front()
	_surges.append({"a": a, "t": 0.0, "by": by})


## How hard it is drawing shut (0 to 1: its stones sinking), and how it shudders (0 to 1).
func strain(closing: float, shudder: float) -> void:
	_shook = shudder
	for s in _stones:
		if is_instance_valid(s):
			s.material.set_shader_parameter("closing", closing)
	for m in _mats:
		m.set_shader_parameter("shake", shudder)


## What the floor's own look stands within the circle hidden; what it no longer covers shown again.
func _hide_in() -> void:
	_hid_at = R
	if main == null or not is_instance_valid(main) or main.look == null or not is_instance_valid(main.look):
		return
	if _on_tile.is_empty():
		var near := {}
		var reach := MOST + 0.8
		for y in range(floori(world.y - reach), ceili(world.y + reach)):
			for x in range(floori(world.x - reach), ceili(world.x + reach)):
				near[y * int(main.map.w) + x] = true
		_on_tile = main.look.stands_on(near)
		_on_tile[-1] = []
	for t in _on_tile:
		var at := Vector2(int(t) % int(main.map.w) + 0.5, floorf(float(t) / main.map.w) + 0.5)
		var inside: bool = R > 0.0 and at.distance_to(world) < R + 0.8
		if inside == _hid.has(t):
			continue
		if inside:
			_hid[t] = true
		else:
			_hid.erase(t)
		for n in _on_tile[t]:
			if is_instance_valid(n):
				if inside:
					n.set_meta("rift_was", n.visible or n.get_meta("fog", false))
					n.set_meta("hid", true)
					n.visible = false
				else:
					n.set_meta("hid", false)
					n.visible = bool(n.get_meta("rift_was", true)) and not n.get_meta("fog", false) and not n.get_meta("blank", false)


func rim_at(a: float) -> float:
	return R + minf(R * 0.12, 1.0) * (0.34 * sin(a * 5.0 + seed_n) + 0.24 * sin(a * 11.0 + seed_n * 2.3) + 0.15 * sin(a * 23.0 + seed_n * 4.1))


## What stands about in the other place, at its far side. Seen only while the circle reaches them.
func _stand_things() -> void:
	var J: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DIR + place + ".json"))
	var tex: Texture2D = load(DIR + place + "_stands.png")
	for q in LOOKS[place]["stands"]:
		var b: Array = J["stands"][q[0]]
		var s := Sprite2D.new()
		s.texture = tex
		s.region_enabled = true
		s.region_rect = Rect2(b[0], b[1], b[2], b[3])
		s.centered = false
		s.offset = -Vector2(b[4], b[5])
		s.position = Iso.to_screen(world.x + q[1], world.y + q[2])
		main._monsters.stands.add_child(s)
		_stood.append([s, Vector2(q[1], q[2]).length()])


## The stones of the rim's sector `n`: broken slabs, five to seven corners each, thick or thin; the great ones nearest the break, crumbs furthest.
func _stone_mesh(n: int) -> ArrayMesh:
	var rng := RandomNumberGenerator.new()
	rng.seed = 90 + n
	var v := PackedVector2Array()
	var uv := PackedVector2Array()
	var col := PackedColorArray()
	var ix := PackedInt32Array()
	var many := STONES / SECTORS
	var list: Array = []
	for i in many:
		var a := (n + (i + rng.randf_range(0.1, 0.9)) / many) / SECTORS
		var off := pow(rng.randf(), 1.3)
		list.append([a, off, rng.randf(), rng.randf(), lerpf(0.60, 0.17, off) * rng.randf_range(0.75, 1.2)])
	# (a few crumbs with them)
	for i in 3:
		list.append([(n + rng.randf()) / SECTORS, rng.randf(), rng.randf(), rng.randf(), rng.randf_range(0.06, 0.12)])
	list.sort_custom(func(p, q): return (cos(p[0] * TAU) + sin(p[0] * TAU)) * (5.0 + p[1] * 1.9) < (cos(q[0] * TAU) + sin(q[0] * TAU)) * (5.0 + q[1] * 1.9))
	for q in list:
		var corners := rng.randi_range(5, 7)
		var thick: float = clampf(q[4] * rng.randf_range(0.42, 0.75), 0.05, 0.34)
		var P: Array = []
		var turn := rng.randf() * TAU
		var narrow := rng.randf_range(0.62, 1.0)
		for k in corners:
			var u := turn + (k + rng.randf_range(-0.28, 0.28)) * TAU / corners
			P.append((Vector2(cos(u), sin(u) * narrow) * q[4] * rng.randf_range(0.82, 1.1)).rotated(turn))
		var c := Color(q[0], q[1], q[2], q[3])
		var put := func(p: Vector2, z: float, face: float) -> int:
			v.append(p)
			uv.append(Vector2(z, face))
			col.append(c)
			return v.size() - 1
		# (its sides, then its two faces: those turned away are not drawn at all)
		for k in corners:
			var p0: Vector2 = P[k]
			var p1: Vector2 = P[(k + 1) % corners]
			var out := (p1 - p0).orthogonal()
			if out.dot(p0 + p1) < 0.0:
				out = -out
			var face := 2.0 + fposmod(out.angle() / TAU, 1.0) * 0.999
			var j: int = put.call(p0, 0.0, face)
			put.call(p1, 0.0, face)
			put.call(p1 * 0.9, -thick, face)
			put.call(p0 * 0.9, -thick, face)
			ix.append_array([j, j + 1, j + 2, j, j + 2, j + 3])
		for top in [true, false]:
			var j0 := v.size()
			for k in corners:
				put.call(P[k] if top else P[k] * 0.9, 0.0 if top else -thick, 1.0 if top else 0.0)
			for k in range(1, corners - 1):
				ix.append_array([j0, j0 + k, j0 + k + 1])
	return _mesh(v, uv, col, ix)


func _shaft_mesh() -> ArrayMesh:
	var rng := RandomNumberGenerator.new()
	rng.seed = 23
	var v := PackedVector2Array()
	var uv := PackedVector2Array()
	var col := PackedColorArray()
	var ix := PackedInt32Array()
	for i in SHAFTS:
		var c := Color((i + rng.randf()) / SHAFTS, rng.randf(), rng.randf(), rng.randf())
		var base := v.size()
		for k in 7:
			for side in [-1.0, 1.0]:
				v.append(Vector2(side, k / 6.0))
				uv.append(Vector2(side, 0.0))
				col.append(c)
		for k in 6:
			var o := base + k * 2
			ix.append_array([o, o + 1, o + 2, o + 1, o + 3, o + 2])
	return _mesh(v, uv, col, ix)


func _snow_mesh() -> ArrayMesh:
	var rng := RandomNumberGenerator.new()
	rng.seed = 5
	var v := PackedVector2Array()
	var uv := PackedVector2Array()
	var col := PackedColorArray()
	var ix := PackedInt32Array()
	for i in GRAINS:
		var at := Vector2.from_angle(rng.randf() * TAU) * MOST * sqrt(rng.randf())
		var c := Color(rng.randf(), rng.randf(), rng.randf(), rng.randf())
		var o := v.size()
		for q in [Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1)]:
			v.append(at)
			uv.append(q)
			col.append(c)
		ix.append_array([o, o + 1, o + 2, o, o + 2, o + 3])
	return _mesh(v, uv, col, ix)


static func _mesh(v: PackedVector2Array, uv: PackedVector2Array, col: PackedColorArray, ix: PackedInt32Array) -> ArrayMesh:
	var A := []
	A.resize(Mesh.ARRAY_MAX)
	A[Mesh.ARRAY_VERTEX] = v
	A[Mesh.ARRAY_TEX_UV] = uv
	A[Mesh.ARRAY_COLOR] = col
	A[Mesh.ARRAY_INDEX] = ix
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, A)
	return m


## THE CRACK STANDING IN THE AIR: `tall` picture pixels from its foot to its top, `wide` at its widest, its foot `off` above the floor.
## Small, it is what he finds; torn wide, what lets the guardian through. The air round it is broken as a pane is: pieces of the other
## place's day hang loose beside it, each a little out of true. No line round it but its own dark thickness.
class Rip extends Node2D:
	const STEPS := 10
	const DEEP := Color("#0b0912")
	var tall := 122.0
	var wide := 34.0
	var off := 6.0
	## (how far its loose pieces stand off it)
	var curl := 14.0
	var glow := 0.8
	## (how near he is, 0 to 1: it shivers)
	var stir := 0.0
	var t := 0.0
	var place := "mere"
	var _win: Texture2D
	var _floor_light: Node2D
	var _grains: Array = []
	var _run := 0.0

	func _ready() -> void:
		_win = load("res://assets/rift/%s_window.png" % place)
		texture_repeat = CanvasItem.TEXTURE_REPEAT_DISABLED
		_floor_light = Node2D.new()
		_floor_light.material = preload("res://scripts/figure_glow.gd").added()
		_floor_light.z_index = 51
		_floor_light.draw.connect(_draw_light)
		add_child(_floor_light)

	func _process(dt: float) -> void:
		t += dt
		_run += dt * 34.0
		while _run >= 1.0:
			_run -= 1.0
			var from := randf()
			_grains.append({"p": Vector2(_mid(1.0 - from * 0.35) + randf_range(-3, 3), 0.0), "z": off + from * 0.35 * tall, "v": Vector2(randf_range(4, 26), randf_range(-1, 7)), "vz": 0.0, "t": 0.0, "s": randf_range(2, 3.6), "c": randi() % 3})
		for g in _grains:
			g["t"] += dt
			if g["z"] > 0.0:
				g["vz"] -= 420.0 * dt
				g["z"] = maxf(0.0, g["z"] + g["vz"] * dt)
				g["p"] += g["v"] * dt
		_grains = _grains.filter(func(g): return g["t"] < 1.3)
		queue_redraw()
		_floor_light.queue_redraw()

	func _n(i: int, j: int) -> float:
		return fposmod(sin(i * 12.9898 + j * 78.233) * 43758.5453, 1.0)

	## Where its middle runs at `u` from its top (0) to its foot (1): crooked, in straight breaks.
	func _mid(u: float) -> float:
		var k := pow(u, 0.8) * 4.6 + 0.3
		var i := floori(k)
		return lerpf(_n(i, 71) - 0.5, _n(i + 1, 71) - 0.5, k - i) * minf(tall * 0.30, 40.0) * (1.0 - 0.35 * u) + (_n(i, int(t * 22.0) % 97) - 0.5) * 7.0 * stir * stir

	## Its two edges at step `i` from its top: broken straight from step to step.
	func _edge(i: int) -> Array:
		var u := float(i) / STEPS
		var y := -off - tall * (1.0 - u)
		var w := wide * 0.5 * (1.15 - absf(u - 0.52) * 1.9) * (0.66 + 0.75 * _n(i, 8))
		if i == 0:
			w = 0.0
		var m := _mid(u)
		return [Vector2(m - w * (0.62 + 0.76 * _n(i, 1)), y + 5.0 * (_n(i, 3) - 0.5)).round(), Vector2(m + w * (0.62 + 0.76 * _n(i, 2)), y + 5.0 * (_n(i, 4) - 0.5)).round()]

	func _uv(p: Vector2) -> Vector2:
		return Vector2(clampf((0.40 if place == "mere" else 0.72) + p.x / 256.0, 0.0, 1.0), clampf((0.66 if place == "mere" else 0.52) + (p.y + off + tall * 0.42) / 384.0 * (1.0 if tall > 180.0 else (1.9 if place == "mere" else 1.0)), 0.0, 1.0))

	func _pane(pts: PackedVector2Array, by := Vector2.ZERO, tone := Color.WHITE) -> void:
		var uv := PackedVector2Array()
		var c := PackedColorArray()
		for p in pts:
			uv.append(_uv(p + by))
			c.append(tone)
		draw_primitive(pts, c, uv, _win)

	func _draw() -> void:
		var L: Array = []
		var Q: Array = []
		for i in STEPS + 1:
			var e := _edge(i)
			L.append(e[0])
			Q.append(e[1])
		# (its thickness: the dark the air is broken through, on the side away from the light)
		for i in STEPS:
			for side in 2:
				var E: Array = L if side == 0 else Q
				var thick := Vector2((-1.0 if side == 0 else 1.0) * (1.0 + 3.6 * _n(i, 11 + side)) * clampf(wide / 34.0, 0.5, 2.4), 1.0)
				draw_primitive(PackedVector2Array([E[i], E[i + 1], E[i + 1] + thick, E[i] + thick * (0.3 if i == 0 else 1.0)]), PackedColorArray([DEEP, DEEP, DEEP, DEEP]), PackedVector2Array())
		for i in STEPS:
			_pane(PackedVector2Array([L[i], Q[i], Q[i + 1], L[i + 1]]))
		# (loose pieces of that day beside it, turned a little: three corners each, their dark side under them)
		for i in 11:
			var u := 0.10 + 0.80 * _n(i, 21)
			var way := -1.0 if i % 2 == 0 else 1.0
			var e: Vector2 = (L if way < 0.0 else Q)[clampi(roundi(u * STEPS), 0, STEPS)]
			var c := e + Vector2(way * (7.0 + curl * (0.4 + _n(i, 22))), (4.0 + 5.0 * stir) * sin(t * (0.7 + _n(i, 23)) * (1.0 + 5.0 * stir) + i * 2.0))
			var s := (4.0 + 10.0 * _n(i, 24)) * clampf(tall / 122.0, 0.5, 1.8)
			var a := _n(i, 25) * TAU + 0.12 * sin(t * 0.9 + i)
			var P := PackedVector2Array()
			for j in 3:
				P.append((c + Vector2.from_angle(a + j * TAU / 3.0 + 0.5 * _n(i, 26 + j)) * s * (0.55 + 0.8 * _n(i, 30 + j)) * Vector2(0.75, 1.25)).round())
			draw_colored_polygon(PackedVector2Array([P[0] + Vector2(way, 2), P[1] + Vector2(way, 2), P[2] + Vector2(way, 2)]), DEEP)
			_pane(P, Vector2(way * 22.0, 8.0), Color(0.92, 0.92, 0.95))
		var G: Array = LOOKS[place]["grain"]
		# (what has run out of its foot: a small heap, and more running)
		var foot := Vector2(_mid(1.0) + 7.0, 2.0)
		for q in [[2, 25.0, 9.0], [1, 22.0, 7.5], [0, 13.0, 4.5]]:
			var P := PackedVector2Array()
			for j in 16:
				var a := j * TAU / 16.0
				P.append((foot + Vector2(cos(a) * q[1] * (0.85 + 0.3 * _n(j, 41)) - (4.0 if q[0] == 0 else 0.0), sin(a) * q[2] * (0.85 + 0.3 * _n(j, 42)) - (9.0 - q[2]) * 0.6)).round())
			draw_colored_polygon(P, G[q[0]])
		for g in _grains:
			draw_rect(Rect2((g["p"] + Vector2(0, -g["z"])).round(), Vector2(g["s"], g["s"]).ceil()), Color(G[g["c"]], clampf((1.3 - g["t"]) * 4.0, 0.0, 1.0)))

	## THE STRIPE OF DAY it throws over this floor: narrow at its foot, wider as it goes, swinging slowly; its own shape in it, crooked; and a
	## little of it on the air close by.
	func _draw_light() -> void:
		var c: Color = LOOKS[place]["glow"]
		var foot := Vector2(_mid(1.0), 0.0)
		var a := 0.52 + 0.16 * sin(t * 0.55)
		var long := 330.0 * clampf(tall / 122.0, 0.6, 1.5)
		var dir := Vector2(cos(a), sin(a) * 0.72)
		var side := Vector2(-0.42, 0.5)
		var n := 10
		# (the crack's own crooked shape, laid out long)
		for i in n:
			var P: Array = []
			for j in [i, i + 1]:
				var k := float(j) / n
				var w := (3.0 + 15.0 * sin(PI * clampf(k * 0.86 + 0.10, 0.0, 1.0))) * (0.65 + 0.7 * _n(j, 51)) * clampf(wide / 34.0, 0.8, 2.0)
				P.append([foot + dir * long * k + side * (_n(j, 52) - 0.5) * 34.0 * minf(1.0, k * 3.0), w, 0.85 * glow * pow(1.0 - k, 0.7)])
			var c0 := Color(c, P[0][2] * (1.0 - 0.35 * stir * _n(3, int(t * 17.0) % 89)))
			var c1 := Color(c, P[1][2])
			_floor_light.draw_primitive(PackedVector2Array([P[0][0] - side * P[0][1], P[0][0] + side * P[0][1], P[1][0] + side * P[1][1], P[1][0] - side * P[1][1]]), PackedColorArray([c0, c0, c1, c1]), PackedVector2Array())
		var tex: Texture2D = preload("res://scripts/figure_glow.gd").tex()
		var size := Vector2(wide + tall * 0.75, tall * 1.25)
		_floor_light.draw_texture_rect(tex, Rect2(Vector2(0, -off - tall * 0.45) - size / 2.0, size), false, Color(c, 0.26 * glow))
