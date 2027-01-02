## THE SALT FLAT, the desert's last floor (src/art/salt_flat.ts and salt_worm.ts painted it, tools/godot_salt.ts baked it: assets/salt/).
## Behind DESERT: off, nothing here is ever made (`--desert=1` for its pictures; main.gd _build, the place "salt").
##   THE MIRROR: the flat is one picture of the evening sky, drawn by one shader over what the screen shows: upright above the horizon,
##     turned over below it, sliding slowly as he goes. EVERY FIGURE IS DRAWN ONCE MORE under its own feet, turned over, from the
##     picture it is already showing (`_draw_mirror`): one more plain picture each, nothing painted or loaded twice. The worm alone has
##     pictures of his own for the water: his underside.
##   THE SALT, where the water has gone: patches laid over the mirror, so that nothing shows in them.
##   RINGS go out over it from every step; the WARNING breaks it in a line; where he comes up it is SHATTERED: each a sheet that shows
##     the same sky out of its place, so none of them needs the screen read back.
extends Node2D

## PICTURES FIRST: off until the yes.
static var DESERT := false
## A PLAINER WATER for a weak phone (`--plainsky=1`): the same sky, held still, no breath in the water and no threads of light on it.
static var PLAIN_SKY := false
## HIS FIGHT (`--saltfight=1`, with DESERT; and `--only=boss --floor=25`): the flat with him alone on it, fighting (salt_boss.gd). Off, the
## place is as it was: the horde standing in for the desert's own, and his moves only for the checks.
static var FIGHT := false

const Iso := preload("res://scripts/iso.gd")
const Ink := preload("res://scripts/salt_ink.gd")
const InkArt := preload("res://scripts/ink.gd")
const Worm := preload("res://scripts/salt_worm.gd")
const Deep := preload("res://scripts/salt_deep.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const DIR := "res://assets/salt/"
const RINGS := 96
const RING_LIFE := 1.5
const RING_W := 150.0

var hero = null
var monsters = null
var flats: Node2D
var stands: Node2D
var sfx = null
var land := {}
## Him: his moves (salt_worm.gd).
var worm = null
var far := 640.0
## The line that comes toward him under the water: where its head is (tiles), which way it goes, how long it is behind; {} none.
var wake := {}
## Where the mirror is broken: {at, wide, t (since), heal (how long its mending takes, 0 not yet), h (mending since)}; its water slows.
var broken: Array = []
## Where it swells before he comes: {at, long, t, node}.
var _bulges: Array = []
## (his fight:) him under the mirror; the salt that lies now {at, pic, flip, node, k (how far it has dried), big}; the places told before
## a blow {at, to, r, secs, t}; how fast his time runs (Stilling, a chill).
var deep = null
var salts: Array = []
var tells: Array = []
var pace := 1.0
## (he has fallen: the picture on him till he is dust, then back on the hero)
var ended := false
## HIS ENTRANCE (boss_cines/saltworm.gd): its stage, while it plays; where the hero stood as he came up in it (the fight goes on from there;
## INF, none); the hero without a reflection, from then till he is dust; the lake made still and clear round a place.
var stage = null
var scene_done := Vector2.INF
var alone := false
var calm := 0.0
var calm_at := Vector2.ZERO
## (one swell of light over the lake: how far out, how bright, from where)
var wave_r := 0.0
var wave_k := 0.0
var wave_at := Vector2.ZERO
var _back = null
var _salt_n: Node2D
var _tell_n: Node2D
var _salt_img := {}
var _t := 40.0
var _mats: Array = []
var _sky: Node2D
var _mirror: Node2D
var _him: Node2D
var _marks: Node2D
var _wake_n: Node2D
var _rings: MultiMesh
var _next := 0
var _walkers := {}
var _far_things: Array = []
var _drops: Node2D
var _glow: Node2D

## The sky as the water shows it at a place on the ground (or above the horizon, as it is), the same in every sheet.
const SKY := """
shader_type canvas_item;
uniform sampler2D sky : filter_nearest, repeat_enable;
uniform sampler2D inks : filter_nearest;
uniform float far = 640.0;
uniform vec2 slid = vec2(0.0);
uniform float now = 0.0;
varying vec2 wp;
void vertex() { wp = VERTEX; }
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
// (the sky's picture, one byte a dot, `v` dots up from the horizon)
vec3 air(float x, float v) {
	return texelFetch(inks, ivec2(int(textureLod(sky, vec2(x / 2048.0, 1.0 - clamp(v, 0.5, 1279.5) / 1280.0), 0.0).r * 255.0 + 0.5), 0), 0).rgb;
}
vec3 water(vec2 p) {
	return air(p.x - slid.x, max(p.y - far, 1.0) - slid.y + 0.5) * vec3(0.87, 0.82, 0.92);
}
"""

const GROUND := """
uniform bool plain = false;
uniform float calm = 0.0;
uniform vec2 calm_at = vec2(0.0);
// (the lake quiet and lit round a place: no cloud lies there, one soft light going down into dusk)
vec3 quiet(vec3 c, vec2 p) {
	float k = calm * (1.0 - smoothstep(150.0, 380.0, length((p - calm_at) * vec2(1.0, 1.5))));
	if (k <= 0.0) return c;
	float g = clamp((p.y - calm_at.y) / 260.0 + 0.45, 0.0, 1.0);
	g = floor(g * 9.0 + r2(p)) / 9.0;
	return mix(c, mix(vec3(0.70, 0.50, 0.63), vec3(0.42, 0.32, 0.55), g), floor(k * 12.0 + r2(p.yx)) / 12.0);
}
uniform vec2 wave_at = vec2(0.0);
uniform float wave = 0.0;
uniform float wave_k = 0.0;
// (one swell of light going out over the lake: its front torn by the water, lying in level streaks, a long glow dying behind it)
vec3 lit_wave(vec3 c, vec2 p) {
	if (wave_k <= 0.0) return c;
	vec2 q = p - wave_at;
	float row = floor(p.y / 4.0);
	float d = length(q * vec2(1.0, 2.0)) + 16.0 * sin(atan(q.y * 2.0, q.x) * 7.0 + wave * 0.013) + 10.0 * sin(p.x * 0.031 + row * 2.4) + 44.0 * (r2(vec2(row, floor((p.x + row * 37.0) / 46.0))) - 0.5);
	float back = wave - d;
	if (back < 0.0) return c;
	float k = exp(-back / 34.0) + 0.34 * exp(-back / 130.0);
	k = floor(clamp(k * wave_k, 0.0, 1.0) * 6.0 + 0.7 * r2(floor(p / 2.0))) / 6.0;
	return mix(c, mix(vec3(0.98, 0.56, 0.70), vec3(1.0, 0.95, 0.90), k), k * 0.92);
}
void fragment() {
	vec2 p = floor(wp) + 0.5;
	if (plain) {
		COLOR = vec4(p.y < far ? air(p.x - slid.x, far - p.y) : water(p), 1.0);
	} else if (p.y < far) {
		COLOR = vec4(air(p.x - slid.x, far - p.y), 1.0);
	} else {
		float d = p.y - far;
		// (the water all but still: a breath of it, more toward the eye)
		float amp = min(1.0, d / 90.0) * 1.6;
		p.x += floor(amp * sin(p.y * 0.23 + now * 0.9) + 0.6 * amp * sin(p.y * 0.71 - now * 1.4) + 0.5);
		vec3 c = water(p);
		// (threads of light lying on it, short and level, that come and go: it is water, not a floor)
		vec2 g = vec2(floor(p.x / 38.0 + r2(vec2(floor(p.y / 3.0), 7.0)) * 9.0), floor(p.y / 3.0));
		float on = r2(g + floor(now * 0.5 + r2(g)) * 3.0);
		if (on > 0.985 && fract(p.x / 38.0 + r2(vec2(g.y, 7.0)) * 9.0) < 0.35 + 0.4 * r2(g.yx) && mod(p.y, 3.0) < 1.0) c = min(c * 1.32 + 0.03, vec3(1.0));
		// (the horizon's own line, and the far salt under it, white and thin)
		if (d < 2.0) c = vec3(0.42, 0.31, 0.44);
		else if (d < 60.0 && r2(vec2(floor((p.x + 9000.0) / 90.0 + r2(vec2(floor(d / 2.0), 3.0)) * 7.0), floor(d / 2.0))) > 0.86) c = mix(c, vec3(0.96, 0.89, 0.82), 0.6);
		COLOR = vec4(lit_wave(quiet(c, p), p), 1.0);
	}
}
"""

## A figure as the water shows it: turned over by how it is drawn, dimmed, drawn out in level slivers. COLOR.r: how broken (0 still).
const MIRROR := """
shader_type canvas_item;
uniform float now = 0.0;
varying flat vec4 how;
varying vec2 at;
void vertex() { how = COLOR; at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
float r1(float p) { p = fract(p * 0.1031); p *= p + 33.33; return fract(p * (p + p)); }
void fragment() {
	float row = floor(at.y / 2.0);
	float px = 1.3 * sin(row * 0.55 + now * 2.1) + 0.9 * sin(row * 1.3 - now * 3.0);
	px += how.r * 34.0 * (r1(row * 0.5 + floor(now * 9.0)) - 0.5) * step(0.25, r1(row + 3.0));
	vec2 uv = UV + vec2(floor(px + 0.5) * TEXTURE_PIXEL_SIZE.x, 0.0);
	if (uv.x < REGION_RECT.x || uv.x > REGION_RECT.x + REGION_RECT.z) discard;
	vec4 c = texture(TEXTURE, uv);
	if (c.a < 0.1) discard;
	COLOR = vec4(mix(c.rgb, vec3(0.42, 0.30, 0.46), 0.26) * vec3(0.86, 0.8, 0.9), c.a * how.a * (1.0 - 0.35 * how.r));
}
"""

## One ring going out over the water: a thread of light on the side toward the sun, a thread of shade on the other.
const RING := """
shader_type canvas_item;
uniform float now = 0.0;
varying flat vec4 what;
varying vec2 q;
void vertex() { what = INSTANCE_CUSTOM; q = VERTEX - vec2(75.0, 37.5); }
void fragment() {
	float age = (now - what.x) / 1.5;
	if (age < 0.0 || age > 1.0) discard;
	vec2 p = floor(q) + 0.5;
	float r = length(vec2(p.x, p.y * 2.0));
	float at = what.y * (0.18 + 0.82 * sqrt(age));
	// (seen flatter than it is round, its thread is as thick up and down as across)
	float thick = 1.0 + 0.9 * abs(p.y * 2.0) / max(r, 1.0);
	float off = abs(r - at), two = abs(r - at * 0.58);
	float k = off < thick ? 1.0 : (two < thick * 0.8 && age < 0.55 ? 0.55 : 0.0);
	if (k == 0.0) discard;
	float side = dot(p / max(length(p), 1.0), vec2(-0.55, -0.83));
	if (abs(side) < 0.12) discard;
	COLOR = vec4(side > 0.0 ? vec3(1.0, 0.92, 0.82) : vec3(0.2, 0.14, 0.34), k * what.z * (side > 0.0 ? 0.7 : 0.6) * (1.0 - age * age));
}
"""

## THE WARNING: the line of him coming under the water: `tip` and `dir` on the floor, `len` tiles behind it. It is the lake itself, lifted: a
## V of water with the sky still lying in it, drawn up over its two sides, which curl over; foam in broken dots along them; the water behind
## him heaved in cross waves. (The crystals of his back that cut through at its point are pictures of their own: `_draw_fins`.)
const WAKE := """
uniform vec2 tip;
uniform vec2 dir;
uniform float len = 9.0;
float nz(vec2 p) {
	vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(r2(i), r2(i + vec2(1, 0)), f.x), mix(r2(i + vec2(0, 1)), r2(i + vec2(1, 1)), f.x), f.y);
}
// (how far along him, and how far to a side, a dot of the screen is; how far out from the middle of the side's crest)
vec3 where(vec2 p) {
	vec2 f = (vec2(p.x / 32.0 + p.y / 16.0, p.y / 16.0 - p.x / 32.0) * 0.5) - tip;
	float along = -dot(f, dir), over = dot(f, vec2(-dir.y, dir.x));
	float arm = 0.3 + 0.34 * max(along, 0.0) + 0.22 * (nz(vec2(along * 1.1 - now * 1.5, sign(over) * 9.0)) - 0.5) * smoothstep(0.0, 2.0, along);
	return vec3(along, over, abs(over) - arm);
}
float high(vec2 p) {
	vec3 w = where(p);
	float life = (1.0 - smoothstep(len * 0.35, len, w.x)) * smoothstep(-0.55, 0.35, w.x);
	// (its sides: steep without, where they curl; long within)
	float side = exp(-pow(w.z / (w.z > 0.0 ? 0.2 : 0.62), 2.0));
	float cross_w = sin((w.x + 0.5 * w.y * w.y / (0.6 + max(w.x, 0.0) * 0.4)) * 4.6 - now * 8.0) * (1.0 - smoothstep(-0.5, 0.0, w.z));
	return life * (side + 0.24 * cross_w + 0.16 * (nz(p * vec2(0.06, 0.16) + vec2(-now * 1.5, now)) - 0.5)) + 0.9 * exp(-2.6 * (w.x * w.x + w.y * w.y));
}
void fragment() {
	vec2 p = floor(wp) + 0.5;
	vec3 w = where(p);
	if (w.x < -1.0 || w.x > len || w.z > 0.8) discard;
	float h = high(p);
	vec2 g = vec2(high(p + vec2(3.0, 0.0)) - h, high(p + vec2(0.0, 2.0)) - h);
	// (the sky lies in it still, drawn up over what is lifted)
	vec3 c = water(p + vec2(g.x * 80.0, g.y * 70.0 - h * 58.0));
	float lit = dot(-g, vec2(-0.62, -0.78)) * 9.5 + 0.2 * (r2(p) - 0.5);
	if (lit > 0.75) c = mix(c, vec3(0.98, 0.80, 0.84), 0.62);
	else if (lit > 0.34) c = mix(c, vec3(0.86, 0.62, 0.78), 0.4);
	else if (lit > 0.14) c = mix(c, vec3(0.74, 0.54, 0.76), 0.2);
	else if (lit < -0.7) c = mix(c, vec3(0.15, 0.10, 0.31), 0.72);
	else if (lit < -0.3) c = mix(c, vec3(0.19, 0.13, 0.36), 0.48);
	else if (lit < -0.12) c = mix(c, vec3(0.22, 0.15, 0.40), 0.24);
	// (under the curl, its own shade on the still water)
	float run = 1.0 - w.x / len;
	if (w.z > 0.16 && w.z < 0.18 + 0.5 * run && w.x > -0.1) c = mix(c, vec3(0.12, 0.07, 0.26), 0.72 * sqrt(run));
	// (foam: broken dots along the crest, thrown off it, thick by him and gone behind)
	vec2 cell = floor(p / 2.0);
	float torn = nz(vec2(w.x * 3.4 - now * 2.4, sign(w.y) * 7.0));
	float foam = (1.0 - smoothstep(0.02, 0.2, abs(w.z - 0.05))) * smoothstep(0.2, 0.5, torn) * (0.35 + 1.0 * run);
	foam = max(foam, 0.42 * run * (1.0 - smoothstep(0.0, 0.6, abs(w.z + 0.12))) * torn);
	foam = max(foam, 1.1 * exp(-5.0 * (w.x * w.x + w.y * w.y)) * nz(p * 0.2 + now * 3.0));
	if (r2(cell + floor(now * 7.0) * 0.37) < foam * 0.8 && w.x > -0.6) c = r2(cell + 5.0) > 0.3 ? vec3(1.0, 0.97, 0.95) : vec3(0.88, 0.80, 0.90);
	// (toward its end only a shiver of the picture that lies there)
	COLOR = vec4(c, 1.0 - step(1.0 - smoothstep(len * 0.7, len, w.x), r2(cell + 3.0)) * step(len * 0.7, w.x));
}
"""

## THE MIRROR BROKEN round a place, each piece of it showing another piece of the sky, its edges white.
const SHATTER := """
uniform vec2 mid;
uniform float wide = 6.0;
// (how far it has run out, 0 to 1; how far it has mended)
uniform float grown = 1.0;
uniform float whole = 0.0;
// (his last phase: it stays open; black water to `open` tiles, what burns in him lighting its edge)
uniform float open = 0.0;
void fragment() {
	vec2 p = floor(wp) + 0.5;
	vec2 f = (vec2(p.x / 32.0 + p.y / 16.0, p.y / 16.0 - p.x / 32.0) * 0.5) - mid;
	float a = atan(f.y, f.x) / 6.28318 * 17.0;
	float n = floor(a), u = a - n;
	float cut = 0.3 * (r2(vec2(mod(n, 17.0), 5.0)) - 0.5);
	float bent = u + cut * sin(length(f) * 1.1);
	if (bent < 0.0) { n -= 1.0; bent += 1.0; } else if (bent > 1.0) { n += 1.0; bent -= 1.0; }
	n = mod(n, 17.0);
	float r = length(f) * cos((u - 0.5) * 0.37) + 0.5 * (r2(vec2(n, 1.0)) - 0.5);
	float ring = 1.6, inside = 0.0, i = 0.0;
	for (int j = 0; j < 5; j++) { float nx = ring * (1.42 + 0.3 * r2(vec2(n, float(j) + 9.0))); if (r < ring) break; inside = ring; ring = nx; i += 1.0; }
	float reach = wide * (0.62 + 0.38 * r2(vec2(n, 2.0)));
	if (r > reach * grown) discard;
	// (its pieces go under one by one, the furthest first; those that are left rock on the water)
	if (whole > 0.0 && r2(vec2(n, i + 11.0)) * 0.55 + 0.45 * (1.0 - r / wide) < whole) discard;
	float rock = sin(now * 2.3 + 7.0 * r2(vec2(n, i + 3.0)));
	vec2 h = vec2(r2(vec2(n, i)), r2(vec2(i + 4.0, n))) - 0.5;
	vec3 c = water(p + h * vec2(420.0, 300.0) + vec2(5.0, 9.0) * rock * (1.0 - 0.6 * whole));
	c *= 0.78 + 0.5 * r2(vec2(n + 3.0, i));
	float edge = min(min(bent, 1.0 - bent) * r * 0.37, min(ring - r, r - inside));
	float pale = 1.0 - 0.55 * r / wide;
	if (edge < 0.035) c = mix(c, vec3(1.0, 0.95, 0.87), pale);
	else if (edge < 0.075) c = mix(c, vec3(0.16, 0.11, 0.27), 0.7 * pale);
	// (the hole itself, black water)
	if (r < 1.55 * (1.0 - whole)) c = vec3(0.09, 0.06, 0.17);
	if (open > 0.0) {
		float R = open + 0.35 * (r2(vec2(n, 21.0)) - 0.5) + 0.06 * sin(now * 3.0 + n);
		float glow = 0.75 + 0.25 * sin(now * 4.0 + n * 1.7);
		if (r < R - 0.16) {
			c = mix(vec3(0.07, 0.04, 0.15), vec3(0.30, 0.05, 0.24), 0.55 * smoothstep(R - 1.1, R, r) * glow);
			if (r2(floor(p / vec2(9.0, 2.0)) + floor(now * 2.0)) > 0.985) c = vec3(0.72, 0.20, 0.44);
		} else if (r < R) c = r < R - 0.08 ? vec3(1.0, 0.31, 0.54) * glow : vec3(1.0, 0.80, 0.55) * glow;
	}
	COLOR = vec4(c, 1.0);
}
"""


## THE MIRROR SWELLING where he is about to come: the sky in it drawn up over a dome, lit on the sun's side, and at the last cracked.
const BULGE := """
uniform vec2 mid;
uniform float k = 0.0;
void fragment() {
	vec2 p = floor(wp) + 0.5;
	vec2 d = vec2(p.x - mid.x, (p.y - mid.y) * 2.0);
	float R = 128.0 * (0.55 + 0.45 * k), r = length(d);
	if (r > R) discard;
	float u = r / R, up = sqrt(1.0 - u * u);
	vec2 n = d / max(r, 1.0);
	vec3 c = water(p - vec2(n.x, n.y * 0.5) * u * up * 120.0 * k - vec2(0.0, 60.0 * k * up));
	float lit = dot(n, vec2(-0.66, -0.75)) * u;
	if (lit > 0.55) c = mix(c, vec3(1.0, 0.95, 0.86), 0.75 * k);
	else if (lit > 0.3) c = mix(c, vec3(1.0, 0.9, 0.8), 0.32 * k);
	else if (lit < -0.45) c *= mix(vec3(1.0), vec3(0.5, 0.45, 0.62), k);
	if (u > 0.93) c = mix(c, vec3(1.0, 0.95, 0.88), 0.7 * k);
	float a = atan(d.y, d.x) / 6.28318 * 11.0;
	float w = fract(a + 0.22 * sin(r * 0.11 + floor(a) * 2.0)) - 0.5;
	if (k > 0.5 && abs(w) * r * 0.57 < 1.4 && u < (k - 0.5) * 2.2 * (0.6 + 0.4 * r2(vec2(floor(a), 4.0)))) c = vec3(1.0, 0.97, 0.92);
	COLOR = vec4(c, 1.0);
}
"""

## SALT DRYING OUT: white and crackling, from its middle to its edge, its plates coming one after another.
const DRY := """
shader_type canvas_item;
uniform float now = 0.0;
uniform float k = 0.0;
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
void fragment() {
	vec4 c = textureLod(TEXTURE, UV, 0.0);
	if (c.a < 0.5) discard;
	vec2 p = floor(UV / TEXTURE_PIXEL_SIZE);
	float r = length((UV - 0.5) * 2.0) * 0.72 + 0.26 * r2(floor(p / vec2(22.0, 11.0))) + 0.06 * r2(floor(p / 2.0));
	float in_by = k * 1.12 - r;
	if (in_by < 0.0) discard;
	// (its dark lines first, then white over it, then as it lies)
	if (in_by < 0.05) c.rgb = vec3(1.0, 0.98, 0.94);
	else if (k < 1.0) c.rgb = mix(c.rgb, vec3(1.0, 0.97, 0.93), 0.55 * (1.0 - smoothstep(0.05, 0.4, in_by)) + (r2(floor(p / 3.0) + floor(now * 14.0)) > 0.985 ? 0.8 : 0.0));
	COLOR = c;
}
"""


func _init(_from := "") -> void:
	land = JSON.parse_string(FileAccess.get_file_as_string(DIR + "land.json"))
	far = land["far"]


func _exit_tree() -> void:
	Folk.on_water = false
	if _tomb != null:
		_tomb.gone()
	Ink.drop_all()


func _made(code: String) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = code
	if code.begins_with(SKY):
		m.set_shader_parameter("sky", Ink.sheet("sky"))
		m.set_shader_parameter("inks", load(DIR + "sky_inks.png"))
		m.set_shader_parameter("far", far)
	_mats.append(m)
	return m


## Laid as the place is built: the sky, what the water shows, the rings, the salt over them.
func lay(ground: Node2D, _map = null) -> void:
	_sky = Node2D.new()
	_sky.material = _made(SKY + GROUND)
	_sky.material.set_shader_parameter("plain", PLAIN_SKY)
	_sky.draw.connect(func(): _sky.draw_rect(_seen(), Color.WHITE))
	ground.add_child(_sky)
	if FIGHT:
		deep = Deep.new()
		ground.add_child(deep)
		deep.begin(_made(SKY + "uniform sampler2D worm_inks : filter_nearest;\n" + Deep.LOOK), load(DIR + "worm_inks.png"), JSON.parse_string(FileAccess.get_file_as_string(DIR + "worm_inks.json")))
	# (the pyramid far off, and itself in the water: they go with the sky, not with the floor)
	for up in [true, false]:
		var s := Sprite2D.new()
		s.texture = load(DIR + "pyramid.png")
		s.centered = false
		s.flip_v = not up
		if not up:
			s.material = _made(MIRROR)
			s.modulate = Color(0.32, 1, 1, 0.62)
		s.set_meta("at", Vector2(150, far - 70.0 if up else far + 7.0))
		ground.add_child(s)
		_far_things.append(s)
	_marks = Node2D.new()
	ground.add_child(_marks)
	_wake_n = Node2D.new()
	_wake_n.material = _made(SKY + WAKE)
	_wake_n.draw.connect(func():
		if not wake.is_empty():
			_wake_n.draw_colored_polygon(_wedge(), Color.WHITE))
	ground.add_child(_wake_n)
	_mirror = Node2D.new()
	_mirror.material = _made(MIRROR)
	_mirror.draw.connect(_draw_mirror)
	ground.add_child(_mirror)
	_him = Node2D.new()
	_him.material = _made(MIRROR)
	_him.draw.connect(func() -> void:
		if hero != null and is_instance_valid(hero) and hero.is_visible_in_tree() and not alone and hero._sprite != null and hero._sprite.visible:
			_turned(hero, hero._sprite, _him))
	ground.add_child(_him)
	# (the hero's own cyan light lying on the water round him)
	_glow = Node2D.new()
	_glow.material = Glow.added()
	_glow.draw.connect(func(): _glow.draw_texture_rect(Glow.tex(), Rect2(-150, -75, 300, 150), false, Color(0.16, 0.86, 0.94, 0.3)))
	ground.add_child(_glow)
	_make_rings(ground)
	_salt_n = Node2D.new()
	ground.add_child(_salt_n)
	for p in land["patches"]:
		# (where he is fought the salt is what dries out as he is fought: `dry`)
		if FIGHT and Vector2(p[1], p[2]).distance_to(_his_place()) < 27.0:
			continue
		var s := Sprite2D.new()
		s.texture = load(DIR + "salt_%d.png" % int(p[0]))
		s.position = Iso.to_screen(p[1], p[2]).round()
		_salt_n.add_child(s)
		salts.append({"at": Vector2(p[1], p[2]), "pic": int(p[0]), "flip": false, "node": s, "k": 1.0})
	_tell_n = Node2D.new()
	_tell_n.draw.connect(_draw_tells)
	ground.add_child(_tell_n)
	for i in FINS.size():
		var fin := Node2D.new()
		fin.material = _made(FIN)
		fin.material.set_shader_parameter("worm_inks", load(DIR + "worm_inks.png"))
		var wj: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DIR + "worm_inks.json"))
		fin.material.set_shader_parameter("gems", Vector2(wj["rose"][0], wj["violet"][1]))
		fin.draw.connect(_draw_fin.bind(fin, i))
		fin.visible = false
		stands.add_child(fin)
		_fins.append(fin)
	_drops = Node2D.new()
	_drops.draw.connect(_draw_drops)
	flats.add_child(_drops)
	worm = Worm.new()
	add_child(worm)
	worm.begin(self, hero, sfx)


## The line's own wedge on the ground, and a little round it: nothing else of the screen is worked out for it.
func _wedge() -> PackedVector2Array:
	var d: Vector2 = wake["dir"]
	var s := d.orthogonal()
	var far_end: Vector2 = wake["tip"] - d * float(wake["len"])
	var w := 1.6 + 0.38 * float(wake["len"])
	var out := PackedVector2Array()
	for p in [wake["tip"] + d * 1.0 + s * 1.3, wake["tip"] + d * 1.0 - s * 1.3, far_end - s * w, far_end + s * w]:
		out.append(Iso.to_screen(p.x, p.y))
	return out


## What the screen shows, on the ground's own picture pixels.
func _seen() -> Rect2:
	var c := _cam()
	# (as much as the camera shows, however far back it is: his entrance, a wide phone)
	var half := Vector2(720, 420)
	if hero != null and is_instance_valid(hero) and hero.is_inside_tree() and hero._cam != null:
		half = half.max(get_viewport_rect().size / hero._cam.zoom / 2.0 + Vector2(70, 70))
	return Rect2(c - half, half * 2.0)


func _cam() -> Vector2:
	if hero == null or not is_instance_valid(hero) or not hero.is_inside_tree():
		return Vector2(0, far)
	return (hero._cam.get_screen_center_position() as Vector2).round()


func _process(dt: float) -> void:
	_t += dt
	var c := _cam()
	# (near the horizon the water holds the sky exactly; further out it goes along with him, three parts in four)
	var slid := Vector2(roundf(c.x * 0.86), roundf(maxf(0.0, c.y - far - 340.0) * 0.75)) if not PLAIN_SKY else Vector2(roundf(c.x), roundf(maxf(0.0, c.y - far - 340.0)))
	for m in _mats:
		m.set_shader_parameter("now", _t)
		m.set_shader_parameter("slid", slid)
	_sky.material.set_shader_parameter("calm", calm)
	_sky.material.set_shader_parameter("calm_at", calm_at)
	_sky.material.set_shader_parameter("wave", wave_r)
	_sky.material.set_shader_parameter("wave_k", wave_k)
	_sky.material.set_shader_parameter("wave_at", wave_at)
	for s in _far_things:
		s.position = s.get_meta("at") + Vector2(slid.x, 0)
	if not wake.is_empty():
		_wake_n.material.set_shader_parameter("tip", wake["tip"])
		_wake_n.material.set_shader_parameter("dir", wake["dir"])
		_wake_n.material.set_shader_parameter("len", wake["len"])
	if hero != null and is_instance_valid(hero):
		_walked(hero, 0.36)
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and not m.dead and m.kind != "saltworm" and m.kind != "vulture" and m.kind != "bat" and not m.held_in and m.kind != "salt_worm" and m.is_visible_in_tree() and m.position.distance_squared_to(c) < 810000.0:
				_walked(m, m.r)
	_step_packs()
	if _tomb != null:
		_tomb.step(dt)
	worm.step(dt * pace)
	_step_fins()
	if deep != null:
		deep.step(dt * pace)
	_step_tells(dt * pace)
	_step_salt(dt)
	_climb(dt)
	if ended and not alone:
		calm = move_toward(calm, 0.0, dt * 0.8)
	if ended and hero != null and is_instance_valid(hero):
		hero.lean = hero.lean.move_toward(Vector2(10, -70) if worm.busy("death") else Vector2.ZERO, 90.0 * dt).round()
	_mend(dt)
	for n in [_sky, _wake_n, _mirror, _drops]:
		n.queue_redraw()


# --- what the water shows ---

## (the desert's own, whose sheets are numbers: a node for each kind of them, that knows its colours: saltfolk/salt_colours.gd)
const Colours := preload("res://scripts/saltfolk/salt_colours.gd")
const Folk := preload("res://scripts/dunefolk/folk.gd")
var _mirrors := {}
var _shown_in := {}

func _mirror_of(kind: String) -> Node2D:
	if not _mirrors.has(kind):
		var n := Node2D.new()
		n.material = Colours.mirrored(kind.trim_prefix("tomb_"), self, "res://assets/tombfolk" if kind.begins_with("tomb_") else Folk.dir_of(kind))
		n.draw.connect(func():
			for m in _shown_in.get(kind, []):
				if is_instance_valid(m):
					_turned(m, m._sprite, n)
			n.draw_set_transform_matrix(Transform2D.IDENTITY))
		_mirror.get_parent().add_child(n)
		_mirror.get_parent().move_child(n, _mirror.get_index() + 1)
		_mirrors[kind] = n
	return _mirrors[kind]


func _draw_mirror() -> void:
	_him.queue_redraw()
	var see := _seen()
	_shown_in.clear()
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and m._sprite != null and m._sprite.visible and see.has_point(m.position):
				if m._sprite.material != null and m._sprite.material.has_meta("figure"):
					if not (m.h2 != null and m.h2.has_method("unmirrored") and m.h2.unmirrored(m)):
						if not _shown_in.has(m.kind):
							_shown_in[m.kind] = []
						_shown_in[m.kind].append(m)
				elif not m.dead:
					_turned(m, m._sprite)
	for k in _shown_in:
		_mirror_of(k)
	for k in _mirrors:
		_mirrors[k].queue_redraw()
	_glow.visible = not alone
	if hero != null and is_instance_valid(hero) and hero._sprite != null and hero._sprite.texture != null:
		InkArt.dress(_him, hero._sprite.texture)
	if hero != null and is_instance_valid(hero) and hero.is_visible_in_tree() and not alone:
		var p: Vector2 = hero.position
		_glow.position = p
		_mirror.draw_set_transform_matrix(Transform2D(Vector2(1, 0), Vector2(0, -1), p))
		var how := Color(shiver(hero.world), 1, 1, 0.8)
		hero.tails.draw_on(_mirror, 0.0, -hero._lift, false, 2.0, how)
		# (his body by a node of its own: his sheets are numbers, read through their list of colours: ink.gd)
		if hero._sprite.texture != null:
			_him.queue_redraw()
		_mirror.draw_set_transform_matrix(Transform2D(Vector2(1, 0), Vector2(0, -1), p))
		hero.tails.draw_on(_mirror, 0.0, -hero._lift, true, 2.0, how)
	_mirror.draw_set_transform_matrix(Transform2D.IDENTITY)


## One figure turned over at its own feet, from the picture it is showing now.
func _turned(who, s: Sprite2D, on: Node2D = null) -> void:
	if on == null:
		on = _mirror
	if s.texture == null:
		return
	var flip := Vector2(-1.0 if s.flip_h else 1.0, 1.0)
	var over := Transform2D(Vector2(1, 0), Vector2(0, -1), who.position) * Transform2D(0.0, s.scale, 0.0, s.position)
	var size: Vector2 = s.region_rect.size if s.region_enabled else s.texture.get_size()
	var o := s.offset
	if s.flip_h:
		over = over * Transform2D(Vector2(-1, 0), Vector2(0, 1), Vector2(2.0 * o.x + size.x, 0))
	on.draw_set_transform_matrix(over)
	var how := Color(shiver(who.world), 1, 1, 0.8 * s.self_modulate.a)
	if s.region_enabled:
		on.draw_texture_rect_region(s.texture, Rect2(o, size), s.region_rect, how)
	else:
		on.draw_texture(s.texture, o, how)


## How broken the water is at a place, 0 to 1: near the line that comes, and where the mirror is shattered.
func shiver(p: Vector2) -> float:
	var k := 0.0
	if not wake.is_empty():
		var f: Vector2 = p - wake["tip"]
		var along := -f.dot(wake["dir"])
		var side := absf(f.dot((wake["dir"] as Vector2).orthogonal()))
		if along > -2.5 and along < float(wake["len"]):
			k = clampf(1.0 - (side - 0.6 - 0.27 * maxf(along, 0.0)) / 1.6, 0.0, 1.0) * clampf(1.0 + minf(along, 0.0) / 2.5, 0.0, 1.0)
	for b in broken:
		if b["heal"] == 0.0 or b["h"] < b["heal"] * 0.6:
			k = maxf(k, clampf(1.3 - p.distance_to(b["at"]) / float(b["wide"]), 0.0, 1.0))
	return k


# --- the rings ---

func _make_rings(ground: Node2D) -> void:
	_rings = MultiMesh.new()
	_rings.transform_format = MultiMesh.TRANSFORM_2D
	_rings.use_custom_data = true
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = PackedVector2Array([Vector2(0, 0), Vector2(RING_W, 0), Vector2(RING_W, RING_W / 2), Vector2(0, RING_W / 2)])
	a[Mesh.ARRAY_INDEX] = PackedInt32Array([0, 1, 2, 0, 2, 3])
	var q := ArrayMesh.new()
	q.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
	_rings.mesh = q
	_rings.instance_count = RINGS
	for i in RINGS:
		_rings.set_instance_custom_data(i, Color(-1000, 0, 0, 0))
	var n := MultiMeshInstance2D.new()
	n.multimesh = _rings
	n.material = _made(RING)
	ground.add_child(n)


## A ring from (x, y), begun `ago` seconds ago, going out to `size` picture pixels.
func ring(p: Vector2, size := 60.0, ago := 0.0, strong := 1.0) -> void:
	_rings.set_instance_transform_2d(_next, Transform2D(0.0, (Iso.to_screen(p.x, p.y) - Vector2(RING_W, RING_W / 2) / 2.0).round()))
	_rings.set_instance_custom_data(_next, Color(_t - ago, minf(size, 72.0), strong, 0))
	_next = (_next + 1) % RINGS


func _walked(who, r: float) -> void:
	var id: int = who.get_instance_id()
	var w = _walkers.get(id)
	if w == null:
		_walkers[id] = who.world
		return
	var d: float = who.world.distance_to(w)
	if d < 0.45 + r:
		return
	if d < 2.5:
		ring(who.world, 26.0 + r * 48.0)
	_walkers[id] = who.world


# --- the mirror broken, and mending ---

## The mirror broken round `p`, `wide` tiles out: it runs out in a tenth of a second and stays till it is told to `heal`.
func shatter(p: Vector2, wide: float) -> Dictionary:
	var n := Node2D.new()
	n.material = _made(SKY + SHATTER)
	n.material.set_shader_parameter("mid", p)
	n.material.set_shader_parameter("wide", wide)
	n.material.set_shader_parameter("grown", 0.0)
	var o := Iso.to_screen(p.x, p.y)
	n.draw.connect(func(): n.draw_rect(Rect2(o - Vector2(wide * 46.0, wide * 23.0), Vector2(wide * 92.0, wide * 46.0)), Color.WHITE))
	_marks.add_child(n)
	_marks.move_child(n, broken.size())
	var b := {"at": p, "wide": wide, "node": n, "t": 0.0, "heal": 0.0, "h": 0.0, "open": 0.0}
	broken.append(b)
	return b


func heal(b, long: float) -> void:
	if b != null and b["heal"] == 0.0:
		if keep:
			b["stay"] = true
			# (so many at once: the oldest mends)
			var stay := broken.filter(func(q): return q.get("stay", false) and q["heal"] == 0.0)
			if stay.size() > OPEN_MOST:
				stay[0]["heal"] = 2.5
			return
		b["heal"] = long


## (his last phase:) what breaks stays broken, black and burning at its edge; how many at once.
var keep := false
const OPEN_MOST := 9


## The round of open water a break has come to, tiles.
static func open_of(b: Dictionary) -> float:
	return float(b["open"]) * (1.0 if b["heal"] == 0.0 else maxf(0.0, 1.0 - 1.6 * b["h"] / b["heal"]))


## Whether open water lies at a place (salt over it holds).
func sunk(p: Vector2) -> bool:
	return broken.any(func(b): return p.distance_to(b["at"]) < open_of(b) - 0.1) and salt_at(p) == null


## All of it whole again.
func mend_all(long: float) -> void:
	keep = false
	for b in broken:
		if b["heal"] == 0.0:
			b["heal"] = long


## THE HERO HAS FALLEN AND WAKES AT ITS EDGE (main.gd _retry_wake): the flat still and whole, him gone down, nothing of the fight left. What
## he took he has: the hero wakes with no reflection, if it had been taken.
func again() -> void:
	if stage != null and is_instance_valid(stage):
		stage.end()
	stage = null
	scene_done = Vector2.INF
	worm.clear()
	worm.let_go(["spent", "death"])
	untell()
	for s in salts.duplicate():
		unsalt(s)
	mend_all(0.4)
	for b in _bulges.duplicate():
		_drop(b["node"])
	_bulges.clear()
	deep.want = 0.0
	pace = 1.0
	calm = 0.0
	wave_k = 0.0
	if hero != null and is_instance_valid(hero):
		hero.lean = Vector2.ZERO
		hero.surge_k = 1.0


## The mirror swelling at `p`, `long` seconds till it breaks.
func bulge(p: Vector2, long: float) -> void:
	var n := Node2D.new()
	n.material = _made(SKY + BULGE)
	var o := Iso.to_screen(p.x, p.y).round()
	n.material.set_shader_parameter("mid", o)
	n.draw.connect(func(): n.draw_rect(Rect2(o - Vector2(130, 65), Vector2(260, 130)), Color.WHITE))
	_marks.add_child(n)
	_bulges.append({"node": n, "long": long, "t": 0.0})


func _mend(dt: float) -> void:
	for b in broken.duplicate():
		b["t"] += dt
		b["node"].material.set_shader_parameter("grown", minf(1.0, 0.25 + b["t"] / 0.13))
		if b.get("stay", false):
			b["open"] = move_toward(b["open"], float(b["wide"]) * 0.42, dt * 0.9)
			b["node"].material.set_shader_parameter("open", open_of(b))
		if b["heal"] > 0.0:
			b["h"] += dt
			b["node"].material.set_shader_parameter("whole", b["h"] / b["heal"])
			if b["h"] >= b["heal"]:
				_drop(b["node"])
				broken.erase(b)
	for b in _bulges.duplicate():
		b["t"] += dt
		b["node"].material.set_shader_parameter("k", clampf(b["t"] / b["long"], 0.0, 1.0) ** 1.4)
		# (held till he is through it: no moment of whole water between)
		if b["t"] >= b["long"] + 0.07:
			_drop(b["node"])
			_bulges.erase(b)


func _drop(n) -> void:
	_mats.erase(n.material)
	n.queue_free()


## How much the water slows whoever wades there: 1 not at all.
func slow_at(p: Vector2) -> float:
	for b in broken:
		if p.distance_to(b["at"]) < float(b["wide"]) * 0.6 * (1.0 if b["heal"] == 0.0 else 1.0 - b["h"] / b["heal"]):
			return 0.6
	return 1.0


## Water thrown up off the crests of the line that comes.
## THE CRYSTALS OF HIS BACK, cut out of his picture under the mirror, standing out of the water behind the line's point.
const FINS := [[Rect2(268, 5, 125, 118), 0.55], [Rect2(452, 15, 112, 112), 2.0], [Rect2(628, 20, 110, 104), 3.3]]
const FIN := """
shader_type canvas_item;
uniform sampler2D worm_inks : filter_nearest;
uniform vec2 gems;
uniform float now = 0.0;
void fragment() {
	float v = floor(textureLod(TEXTURE, UV, 0.0).r * 255.0 + 0.5);
	bool gem = v >= gems.x && v <= gems.y;
	if (!gem) {
		// (his crystals' own dark line, not his plates')
		vec2 e = TEXTURE_PIXEL_SIZE;
		float n = 0.0;
		for (int i = 0; i < 4; i++) { float q = floor(textureLod(TEXTURE, UV + e * vec2(i == 0 ? 1.0 : (i == 1 ? -1.0 : 0.0), i == 2 ? 1.0 : (i == 3 ? -1.0 : 0.0)), 0.0).r * 255.0 + 0.5); if (q >= gems.x && q <= gems.y) n += 1.0; }
		if (n < 0.5) discard;
		COLOR = vec4(0.13, 0.08, 0.24, COLOR.a);
	} else {
		vec3 c = texelFetch(worm_inks, ivec2(int(v), 0), 0).rgb;
		COLOR = vec4(c * (1.0 + 0.18 * sin(now * 7.0 + UV.x * 60.0)), COLOR.a);
	}
}
"""
var _fins: Array = []


func _step_fins() -> void:
	for i in _fins.size():
		var fin: Node2D = _fins[i]
		var back: float = FINS[i][1]
		fin.visible = not wake.is_empty() and float(wake["len"]) > back + 1.6
		if fin.visible:
			var p: Vector2 = wake["tip"] - (wake["dir"] as Vector2) * back
			fin.position = Iso.to_screen(p.x, p.y).round()
			fin.queue_redraw()


func _draw_fin(fin: Node2D, i: int) -> void:
	var t: Texture2D = Ink.sheet("worm_deep")
	var r: Rect2 = FINS[i][0]
	# (up and down as he swims; what is under the water is not drawn)
	var up := roundf(r.size.y * (0.66 + 0.12 * sin(_t * 5.0 - i * 1.1)) * clampf((float(wake["len"]) - float(FINS[i][1]) - 1.6) / 1.4, 0.2, 1.0))
	var src := Rect2(r.position, Vector2(r.size.x, up))
	fin.draw_texture_rect_region(t, Rect2(Vector2(-roundf(r.size.x / 2.0), -up), src.size), src)
	fin.draw_set_transform(Vector2.ZERO, 0.0, Vector2(1, -1))
	fin.draw_texture_rect_region(t, Rect2(Vector2(-roundf(r.size.x / 2.0), -up), src.size), src, Color(1, 1, 1, 0.3))
	fin.draw_set_transform(Vector2.ZERO)
	var w := r.size.x * 0.46
	for k in 26:
		var u := fmod(k * 0.618 + _t * (0.7 + 0.5 * fmod(k * 0.37, 1.0)), 1.0)
		fin.draw_rect(Rect2((Vector2(lerpf(-w, w, fmod(k * 0.754, 1.0)), 3.0 + 7.0 * fmod(k * 0.29, 1.0) - 16.0 * u * (1.0 - u) * 2.0)).round(), Vector2(3, 2) if k % 3 else Vector2(2, 2)), Color("#fff6f0") if k % 4 else Color("#d9c6e2"))


func _draw_drops() -> void:
	if wake.is_empty():
		return
	var d: Vector2 = wake["dir"]
	for i in 90:
		var h := fmod(i * 0.618034, 1.0)
		var g := fmod(i * 0.754878, 1.0)
		var u := fmod(_t * (1.1 + h) + g * 7.0, 1.0)
		var along := h * h * float(wake["len"]) * 0.7 - 0.3
		var p: Vector2 = wake["tip"] - d * along + d.orthogonal() * (g - 0.5) * (1.2 + 0.4 * along)
		var s := (Iso.to_screen(p.x, p.y) - Vector2(0, (26.0 + 34.0 * g) * (1.0 - 0.5 * h) * 4.0 * u * (1.0 - u))).round()
		_drops.draw_rect(Rect2(s, Vector2.ONE * (3.0 if i % 5 == 0 else 2.0)), Color("#fff6f0") if i % 3 else Color("#e2bcd2"))


# --- the hero's reflection comes back ---

## (he is dust: it climbs up out of the deep to the hero's feet; stands, and looks at him; and from then on does as he does)
const CLIMB := 1.05
const LOOKS := 0.6
var _back_t := 0.0

func _climb(dt: float) -> void:
	if not ended or not alone or hero == null or not is_instance_valid(hero) or not hero.alive:
		return
	if _back == null:
		if worm.moves.any(func(q): return q["kind"] == "death" and q["t"] < Worm.BULGE + 2.35 + Worm.LIT + 1.0):
			return
		_back = preload("res://scripts/salt_twin.gd").new()
		_back.material = _made(preload("res://scripts/boss_cines/saltworm.gd").twin_water(MIRROR))
		deep.get_parent().add_child(_back)
		deep.get_parent().move_child(_back, deep.get_index() + 1)
		_back.begin(hero)
		_back_t = 0.0
		if sfx != null:
			sfx.play("singing_stones", -8.0)
	_back_t += dt
	var u := clampf(_back_t / CLIMB, 0.0, 1.0)
	_back.at = hero.world
	_back.deep = roundf(190.0 * pow(1.0 - u, 1.6))
	_back.clear = lerpf(0.1, 0.94, minf(1.0, u * 1.25))
	_back.pace = 20.0 if u < 1.0 else 0.0
	# (up toward the hero, its back to us; then round, and at us)
	_back.way = Vector2(-0.7071, -0.7071) if u < 1.0 else Vector2(0.7071, 0.7071)
	_back.step(dt)
	calm = move_toward(calm, 0.9 if _back_t < CLIMB + LOOKS else 0.0, dt * 2.0)
	calm_at = hero.position + Vector2(0, 40)
	if fmod(_back_t, 0.3) < dt:
		ring(hero.world, 40.0 + 30.0 * u)
	if _back_t >= CLIMB + LOOKS:
		_mats.erase(_back.material)
		_back.queue_free()
		_back = null
		alone = false


# --- his fight: the salt ---

func _his_place() -> Vector2:
	var p: Array = land["spots"]["open"]
	return Vector2(p[0], p[1])


## The patch of bare salt at a place, or null (by its own picture: its edge is ragged). One still drying does not hold yet.
func salt_at(p: Vector2):
	var o := Iso.to_screen(p.x, p.y)
	for s in salts:
		if s["k"] < 0.7:
			continue
		var img: Image = _img(s["pic"])
		var q: Vector2 = o - Iso.to_screen(s["at"].x, s["at"].y).round()
		if s["flip"]:
			q.x = -q.x
		q += Vector2(img.get_size()) / 2.0
		if q.x >= 0.0 and q.y >= 0.0 and q.x < img.get_width() and q.y < img.get_height() and img.get_pixelv(Vector2i(q)).a > 0.5:
			return s
	return null


## Whether any salt lies within `r` of a place: he cannot come up there.
func salted(p: Vector2, r := 1.6) -> bool:
	for i in 9:
		if salt_at(p + (Vector2.from_angle(i * TAU / 8.0) * r if i < 8 else Vector2.ZERO)) != null:
			return true
	return false


func _img(pic: int) -> Image:
	if not _salt_img.has(pic):
		var im: Image = (load(DIR + "salt_%d.png" % pic) as Texture2D).get_image()
		if im.is_compressed():
			im.decompress()
		_salt_img[pic] = im
	return _salt_img[pic]


## A new patch dries out at `p`.
func dry(p: Vector2, pic := 1, flip := false) -> void:
	var s := Sprite2D.new()
	s.texture = load(DIR + "salt_%d.png" % pic)
	s.flip_h = flip
	s.position = Iso.to_screen(p.x, p.y).round()
	s.material = _made(DRY)
	_salt_n.add_child(s)
	salts.append({"at": p, "pic": pic, "flip": flip, "node": s, "k": 0.0})
	if sfx != null:
		sfx.play("crystal", -9.0)


## A patch gone.
func unsalt(s: Dictionary) -> void:
	if s["node"].material != null:
		_mats.erase(s["node"].material)
	s["node"].queue_free()
	salts.erase(s)


func _step_salt(dt: float) -> void:
	for s in salts:
		if s["k"] < 1.0:
			s["k"] = minf(1.0, s["k"] + dt / 1.9)
			s["node"].material.set_shader_parameter("k", s["k"])
			if s["k"] >= 1.0:
				_mats.erase(s["node"].material)
				s["node"].material = null


# --- his fight: the places told before a blow ---

## A blow will fall on the round `r` tiles about `at` (or all along to `to`) in `secs`.
func tell(at: Vector2, r: float, secs: float, to := Vector2.INF) -> Dictionary:
	var q := {"at": at, "to": to, "r": r, "secs": secs, "t": 0.0}
	tells.append(q)
	return q


func untell() -> void:
	tells.clear()


func _step_tells(dt: float) -> void:
	for q in tells.duplicate():
		q["t"] += dt
		if q["t"] >= q["secs"] + 0.12:
			tells.erase(q)
	_tell_n.queue_redraw()


## The outline of a told place, `r` tiles round it (seen flat: twice as wide as it is deep).
func _round(q: Dictionary, r: float) -> PackedVector2Array:
	var out := PackedVector2Array()
	var a := Iso.to_screen(q["at"].x, q["at"].y)
	var w := Vector2(r * 45.255, r * 22.627)
	if q["to"] == Vector2.INF:
		for i in 40:
			out.append((a + Vector2.from_angle(i * TAU / 40.0) * w).round())
		return out
	var d: Vector2 = (q["to"] - q["at"]).normalized()
	for e in [[q["to"], -PI / 2.0], [q["at"], PI / 2.0]]:
		for i in 17:
			var p: Vector2 = e[0] + d.rotated(e[1] + i * PI / 16.0) * r
			out.append(Iso.to_screen(p.x, p.y).round())
	return out


## Pink and gold, his: its whole size from the first, a brighter one filling it till the blow; dark under its edge, so that it is read on
## the white salt as on the water.
func _draw_tells() -> void:
	for q in tells:
		var u: float = clampf(q["t"] / q["secs"], 0.0, 1.0)
		var come := clampf(q["t"] / 0.12, 0.0, 1.0)
		var last: float = q["secs"] - q["t"]
		var beat := 1.0 if last < 0.3 and int(_t * 20.0) % 2 == 0 else 0.0
		var rim := _round(q, q["r"])
		_tell_n.draw_colored_polygon(rim, Color(0.42, 0.02, 0.22, 0.34 * come))
		if u > 0.04:
			_tell_n.draw_colored_polygon(_round(q, q["r"] * u), Color(1.0, 0.31, 0.54, 0.3 + 0.25 * beat))
		var loop := rim.duplicate()
		loop.append(rim[0])
		_tell_n.draw_polyline(loop, Color(0.2, 0.02, 0.14, 0.8 * come), 7.0)
		_tell_n.draw_polyline(loop, Color("#ff4f8a") if beat == 0.0 else Color("#fff0a0"), 3.0)
		var gold := _round(q, q["r"] * 0.9)
		for i in range(0, gold.size() - 1, 2):
			_tell_n.draw_line(gold[i], gold[i + 1], Color(1.0, 0.78, 0.42, 0.85 * come), 2.0)


# --- THE PACKS (tools/godot_salt_packs.ts; land.json `waits`: how each waits) ---

## (so near him a pack of its kind wakes, tiles: the young far off, for they are seen to come over the open water; the heaps not till he is
## among them; the posts from as far as they are heard; any of them as soon as one is struck)
const WAKES := {"swim": 17.0, "heap": 4.6, "post": 15.0, "open": 13.0}
const AWAKE_MOST := 46
const GIVE_UP := 27.0
var _packs := {}
## THE PYRAMID'S OWN among them, their swarms (saltfolk/guests.gd).
var _tomb = null
## (his fight begun: the flat is his; none of the packs is in it)
var hushed := false


func begin() -> void:
	Folk.on_water = true
	_packs.clear()
	var W: Dictionary = land.get("waits", {})
	for m in monsters.list:
		if not is_instance_valid(m) or m.boss or not W.has(str(m.pack_id)):
			continue
		if not _packs.has(m.pack_id):
			var w: Dictionary = W[str(m.pack_id)]
			_packs[m.pack_id] = {"how": str(w["how"]), "all": [], "out": false}
		_packs[m.pack_id]["all"].append(m)
		m.held_in = true
	for P in _packs.values():
		_set_posts(P)
	if _packs.values().any(func(P): return P["all"].any(func(m): return str(m.kind).begins_with("tomb_"))):
		_tomb = load("res://scripts/saltfolk/guests.gd").new(self)
		for P in _packs.values():
			var L: Array = P["all"].filter(func(m): return m.kind == "tomb_scarab")
			for i in range(0, L.size(), 6):
				_tomb.swarm(L.slice(i, i + 6))


## Two of a cultists' pack stand at the post, side by side to it.
func _set_posts(P: Dictionary) -> void:
	if P["how"] != "post":
		return
	var n := 0
	for m in P["all"]:
		if m.kind == "salt_cultist" and n < 2 and not m.elite and not m.champion:
			m.h2.a1["post"] = true
			n += 1


func _step_packs() -> void:
	if monsters == null or hero == null or _packs.is_empty():
		return
	var h: Vector2 = hero.world
	if hushed != _his_fight():
		hushed = not hushed
		if hushed:
			for P in _packs.values():
				_rest(P)
	if hushed:
		return
	var awake := 0
	for m in monsters.list:
		if is_instance_valid(m) and not m.dead and not m.held_in and m.state != "sleep":
			awake += 1
	for id in _packs:
		var P: Dictionary = _packs[id]
		P["all"] = P["all"].filter(func(m): return is_instance_valid(m) and not m.dead)
		if P["all"].is_empty():
			continue
		var near := 99.0
		var hurt := false
		for m in P["all"]:
			near = minf(near, m.world.distance_to(h))
			hurt = hurt or m.life < m.max_life
		if P["out"]:
			if near > GIVE_UP:
				awake -= P["all"].size()
				_rest(P)
			continue
		if near > float(WAKES[P["how"]]) and not (hurt and near < 13.0):
			continue
		if awake + P["all"].size() > AWAKE_MOST and near > 4.0:
			continue
		P["out"] = true
		awake += P["all"].size()
		for m in P["all"]:
			m.held_in = false
			m.wake_up()


func _his_fight() -> bool:
	for m in monsters.list:
		if is_instance_valid(m) and m.kind == "saltworm":
			return not m.dead and m.h2 != null and m.h2._begun
	return false


## A pack gives him up, where it is.
func _rest(P: Dictionary) -> void:
	P["out"] = false
	for m in P["all"]:
		if is_instance_valid(m) and not m.dead:
			m.state = "sleep"
			m.held_in = true
			if m.kind == "salt_crab" and m.h2.a1["go"] != "bare":
				m.h2.a1["go"] = "heap"
