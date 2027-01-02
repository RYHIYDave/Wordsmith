## THE SLOT CANYON, the desert's second floor (src/art/canyon_slot.ts made its rock, tools/godot_canyon.ts baked it: assets/canyon/).
## Behind desert.gd DESERT: off, nothing here is ever made (`--desert=1 --place=canyon`; main.gd _build). Its blocks, its packs and its
## chests go by the dunes' (desert.gd), on a level floor.
##   THE ROCK is a picture of numbers, not of colours (rock, light, height, runnel): ROCK_SHADER makes the colours as it draws, so that
##     the sun's shafts light the true wall and floor they fall on, and one picture serves by day and in the rain.
##   THE SHAFTS (`beams`), each a round on the floor and a slanting pillar of light over it: they creep as the sun goes; whoever stands
##     in one is lit by it, whoever is between two is dim.
##   THE PACKS wait the dunes' ways, and three of their own: `hang`, bats high in the dark, down on him as he passes; `shadow`, something
##     large passes over the canyon and the shafts there go out a moment before they come; `wall`, a part of the rock till he is by it.
##   THE FLOOD COMES NEARER with every bend (`gone`, how much of the way is behind him): thunder, then a trickle, then gusts with spray.
##   THE TURN, in the hall (`turn`, its clock): the shafts go out one after another toward him, the hall's own last; a drop; the rain
##     (`dark`), the runnels up the walls (`climb`); then `flood_comes`, once, for whoever rises there.
##   ITS LAYINGS (new_floor.gd deals them: canyon, canyon_n1, canyon_n2; art/canyon_slot.ts PLANS): the hall is one and the same in all.
##     THE FALLS (canyon_n1: land.json `falls`): the bed drops over a worn lip, true height (`at`, as the dunes'): he goes over it by
##       walking on (`_over`), never back up; who was after him comes over behind him (`_follow`), and packs above or below him sleep.
##     THE ARCHES (canyon_n2: `arches`): each a picture of the rock's own numbers over all who walk; clear round him while he is behind
##       or under it; whoever is under one is in the night (`_night`).
##     OPEN SKY (`skies`): no shaft, the floor lit: the glare at the way in, the arches' yards; its edge broken as light on rough stone is.
##   THE BREATH: past the pack that comes off the wall nobody waits; there his flasks are filled (`_breathe`), once. And the turn waits till
##     nobody is after him.
##   NOTHING GLOWS BEHIND THE BUTTONS: rock in the picture's lowest fifth goes down under the path's own light (the shaders' SCREEN_UV), nor does a
##     shaft whose foot is under the picture's edge shine up into it.
##   A PHONE THAT RUNS SLOW is given the plain rock and the shafts painted still (`set_plain`).
extends "res://scripts/desert.gd"

signal flood_comes

## how many shafts may be near the screen at once; how far a shaft leans for each tile it climbs (tiles: to the left, on the screen)
const MOST := 5
const LEAN := Vector2(-0.24, 0.24)
const ZPX := 39.2
## how high the shafts reach, tiles; how far they creep to either side, and how long there and back takes (s)
const HIGH := 11.0
const CREEP := 1.1
const CREEP_FOR := 240.0
## the bats: how high they hang (picture pixels), how near he comes before they drop, how long the drop is
const HANG := 176.0
const DROP_AT := 4.0
const DROP := 0.38
const GOLEM_AT := 6.5
const PEEL := 1.5
const STAND_IN := {"hound": Color(1.75, 1.4, 1.2), "bat": Color(1.3, 1.2, 1.1), "dagger": Color(1.3, 1.2, 1.15), "vulture": Color(1.35, 1.2, 1.05), "qgolem": Color(1.5, 0.98, 0.72), "leech": Color(1.5, 1.2, 0.8)}

var dark := 0.0
var climb := 0.0
var trickle := 0.0
## how fast the runnels run, and which way (the flood spirit draws them back: flood_spirit.gd)
var flow := 1.0
## (rain in sheets: how many times as much of it)
var pour := 1.0
## THE STORM'S OWN DAY (the flood spirit's fight sets them: flood_spirit.gd _lay_in; 0, and the canyon is as it was): how much of a cold
## grey-green light falls in from above and lies on the wet floor; lightning, 1 while it lights the hall
var grey := 0.0
var bolt := 0.0
var _ran := 40.0
## (how far the shafts have gone out before it, 0 to 1: one after another toward the hall, whose own is the last of SHAFTS; `stormer`: the
## spirit (flood_spirit.gd), if it is here, and the turn is its own to make: `_turn` leaves it be)
const SHAFTS := 10
var out := 0.0
var stormer = null
var beams: Array = []
## (the spirit's lamp: where, and how strongly it lights the hall round it)
var lamp := Vector3(0, 0, 0)
var hall := Vector3.ZERO
var gone := 0.0
var turn := -1.0
var plain := false
## (for the checks and pictures: the clocks of the storm and of the turn stand still)
var held := false
var _rock: ShaderMaterial
var _plain_rock: ShaderMaterial
var _rain: ShaderMaterial
var _rain_node: ColorRect
var _mine := {}
var _thunder := 14.0
var _gust := 24.0
var _blow := 0.0
var _drip := 3.0
var _told := 0
var _look_again := 0.0
var _chart_of := PackedByteArray()
var _falls: Array = []
var _arches: Array = []
## (the fall he is going over: from, to, how high at each, how long since)
var _drop := {}
## (those coming over after him: [who, from, when, where to])
var _after: Array = []
## (packs on another step of the bed than his, asleep till he is on theirs)
var _aside := {}
var _step := -1
var _breathed := false


func _init(from := "res://assets/canyon/") -> void:
	super(from)
	keep = 0.45
	hall = Vector3(land["hall"]["x"], land["hall"]["y"], land["hall"]["r"])
	for b in land["beams"]:
		beams.append({"at": Vector2(b[0], b[1]), "home": Vector2(b[0], b[1]), "r": float(b[2]), "k": float(b[3]), "lit": 1.0, "out": 0.0, "wait": 0.0, "seed": float(beams.size())})
	for g in land["skies"]:
		beams.append({"at": Vector2(g[0], g[1]), "home": Vector2(g[0], g[1]), "r": float(g[2]), "k": float(g[3]), "lit": 1.0, "out": 0.0, "wait": 0.0, "seed": 0.0, "sky": true})
	for f in land["falls"]:
		_falls.append({"lip": Vector2(f["lip"][0], f["lip"][1]), "to": Vector2(f["to"][0], f["to"][1]), "half": float(f["half"])})
	for b in beams:
		b["high"] = float(step_of(b["home"])) * float(land["fall"])
	var L := beams.duplicate()
	L.sort_custom(func(a, b): return a["home"].distance_squared_to(Vector2(hall.x, hall.y)) < b["home"].distance_squared_to(Vector2(hall.x, hall.y)))
	for i in L.size():
		L[i]["rank"] = maxi(0, SHAFTS - 1 - i)
	for a in land["arches"]:
		_arches.append({"at": Vector2(a["at"][0], a["at"][1]), "half": float(a["half"]), "box": Rect2(a["x"], a["y"], a["w"], a["h"]), "foot": float(a["foot"]), "node": null, "open": 0.0})


## (the floor is level, but where the bed falls)
func at(x: float, y: float) -> float:
	return 0.0 if _falls.is_empty() else super(x, y)


## How many falls are still below `p`.
func step_of(p: Vector2) -> int:
	return 0 if _falls.is_empty() else roundi(at(p.x, p.y) / (float(land["fall"]) * ZPX))


func shaded(_x: float, _y: float) -> bool:
	return false


const ROCK_SHADER := """
shader_type canvas_item;
uniform sampler2D colours : filter_nearest;
uniform vec4 beam[5];
uniform vec2 hero;
uniform vec3 lamp;
uniform float dark = 0.0;
uniform float climb = 0.0;
uniform float trickle = 0.0;
uniform vec3 hall;
uniform float now = 0.0;
uniform float fall = 0.0;
// (an arch: over whoever walks, clear round him while he is under it or behind: where he is, how open)
uniform float over = 0.0;
uniform vec3 win;
uniform float ran = 0.0;
uniform float grey = 0.0;
uniform float bolt = 0.0;
const float TONES = 12.0;
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float n2(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(r2(i), r2(i + vec2(1.0, 0.0)), f.x), mix(r2(i + vec2(0.0, 1.0)), r2(i + vec2(1.0, 1.0)), f.x), f.y); }
void fragment() {
	vec4 t = texture(TEXTURE, UV);
	if (over > 0.5 && t.a < 0.01) discard;
	float row = floor((t.r * 255.0 + 1.5) / 20.0);
	// (how high the bed is that its height is counted from)
	float bed = floor((t.r * 255.0 - row * 20.0) / 4.0 + 0.5) * fall;
	float tone = t.g * 255.0 / 21.0;
	float z = t.b * 255.0 / 26.0;
	float run = (t.a * 255.0 - 8.0) / 247.0;
	vec2 p = floor(at);
	float dith = (mod(floor(at.x) + floor(at.y), 2.0) - 0.5) * 0.45;
	// (where on the floor, and how high, this dot truly is)
	vec2 q = vec2(p.x / 32.0, (p.y + (z + bed) * 39.2) / 16.0);
	vec2 w = vec2(q.x + q.y, q.y - q.x) * 0.5;
	float cut = row == 9.0 ? 0.35 : 1.0;
	float sun = 0.0;
	float warm = 0.0;
	vec2 wb = w - vec2(-0.24, 0.24) * bed;
	vec2 foot = wb - vec2(-0.24, 0.24) * z;
	for (int i = 0; i < 5; i++) {
		if (beam[i].w <= 0.0) continue;
		vec2 d = foot - beam[i].xy;
		// (its edge a little out of round: no angle is worked out for it)
		float l2 = dot(d, d) + 0.0001;
		float br = abs(beam[i].z);
		float r = br * (1.0 + 0.16 * d.x * d.y / l2 + 0.07 * (d.x * d.x - d.y * d.y) / l2 + 0.05 * sin(d.x * 4.0 / br + beam[i].y));
		float e = sqrt(l2) / r;
		if (beam[i].z < 0.0) {
			// (OPEN SKY: its edge is the rim's far overhead, and breaks on every ledge and stone it falls across)
			if (e > 0.5 && e < 1.4) {
				vec2 g = foot + vec2(z * 0.5, z * 1.1);
				e += 0.44 * (n2(g * 0.75 + 3.0) - 0.5) + 0.24 * (n2(g * 2.3) - 0.5) + 0.12 * (n2(g * vec2(6.0, 6.0) + 9.0) - 0.5) - 0.012 * (tone - 4.0);
			}
			sun = max(sun, beam[i].w * (e < 0.8 ? 1.0 : (e < 0.93 ? 0.66 : (e < 1.04 ? 0.3 : 0.0))));
		} else sun = max(sun, e < 0.86 ? beam[i].w : (e < 1.0 ? beam[i].w * 0.62 : 0.0));
		// (the pool throws its own light up the walls about it)
		vec3 v = vec3(wb - beam[i].xy, z * 0.8);
		warm += beam[i].w * br * 2.9 / (1.0 + dot(v, v) * 0.34 / br);
	}
	float near = (1.5 + 0.8 * grey) * exp(-dot(w - hero, w - hero) / 9.0) * exp(-z * z / 5.0);
	// (in the sun itself the rock's own tones still tell: never bleached to one)
	float l = sun > 0.0 ? tone + 4.6 * sun + 0.6 : tone + min(warm, 3.6) * cut + near * cut;
	vec3 to = vec3(w - lamp.xy, z - 3.0);
	l += lamp.z * 3.2 * cut / (1.0 + dot(to, to) * 0.05);
	// (OLD WATER: slow light sliding over it)
	if (row == 12.0) {
		float s = n2(vec2(w.x * 2.2 + now * 0.22, w.y * 2.2 - now * 0.17)) + n2(vec2(w.x * 4.1 - now * 0.31, w.y * 4.1 + 7.0));
		l += (s > 1.25 ? 1.6 : (s < 0.7 ? -0.8 : 0.0)) * (sun > 0.0 ? 1.0 : 0.6);
	}
	// (nothing behind the buttons brighter than the path: the next row's walls there stay down, from over a man's height up)
	if ((row < 8.0 || row == 9.0) && SCREEN_UV.y > 0.55) l *= 1.0 - 0.7 * smoothstep(1.7, 2.5, z) * smoothstep(0.58, 0.82, SCREEN_UV.y + 0.05 * (n2(q * 0.8) - 0.5));
	vec3 day = texelFetch(colours, ivec2(int(clamp(floor(l + 0.5 + dith), 0.0, TONES - 1.0)), int(row)), 0).rgb;
	float lw = l - 0.4;
	vec3 wet = texelFetch(colours, ivec2(int(TONES) + int(clamp(floor(lw + 0.5 + dith), 0.0, TONES - 1.0)), int(row)), 0).rgb;
	vec3 c = mix(day, wet, dark);
	if (grey > 0.0 || bolt > 0.0) {
		// THE STORM'S DAY: cold, falling in from above: on the floor, on what looks up, less and less up into the dark
		bool flat_ = row == 8.0;
		float sky_ = flat_ ? 1.9 : (row == 9.0 ? 0.55 : 1.15 * smoothstep(9.5, 2.0, z) + 0.3);
		if (flat_) {
			// (it lies on the wet in long broken streaks)
			float lie = n2(vec2(p.x / 92.0 + 0.3 * sin(p.y * 0.05), p.y / 5.0 + now * 0.05)) * 0.62 + n2(vec2(p.x / 27.0 - now * 0.13, p.y / 3.0)) * 0.38;
			sky_ += lie > 0.66 ? 3.1 : (lie > 0.6 ? 1.3 : 0.0);
		}
		float lg = lw + near * 0.6 * grey + sky_ * grey + bolt * (row == 9.0 ? 1.6 : 4.2);
		vec3 g = texelFetch(colours, ivec2(int(TONES) + int(clamp(floor(lg + 0.5 + dith), 0.0, TONES - 1.0)), int(row)), 0).rgb;
		float lum = dot(g, vec3(0.3, 0.55, 0.15));
		g = mix(g, vec3(0.86, 1.06, 0.98) * (lum * 1.12 + 0.012), (flat_ ? 0.62 : 0.3) * grey);
		g = mix(g, vec3(0.84, 0.96, 1.08) * (lum * 1.25 + 0.02), 0.6 * bolt);
		c = mix(c, g, max(grey, bolt));
	}
	// THE RUNNELS: water in the beds of the folds, gathering from the foot up, and running UP
	bool floor_ = row == 8.0;
	bool way = (floor_ && distance(w, hall.xy) > hall.z + 0.6) || row == 11.0;
	if ((climb > 0.0 || (way && trickle > 0.0)) && run > 0.0 && row != 9.0 && row != 10.0 && row != 12.0) {
		float have = way ? 0.3 + 0.7 * trickle : floor_ ? smoothstep(0.0, 0.3, climb) : smoothstep(0.0, 1.0, climb * 10.5 - z);
		float go = floor_ ? 0.0 : z;
		float side = floor(p.x / 9.0);
		float s = fract(go * 0.55 - ran * 1.5 + r2(vec2(side, 3.0)));
		float wide = way ? 0.55 : floor_ ? 0.45 : 0.4 + 0.45 * s;
		if (run > 1.0 - wide * have) {
			float core = (run - (1.0 - wide)) / wide;
			vec3 mud = core > 0.55 ? vec3(0.66, 0.46, 0.36) : vec3(0.42, 0.25, 0.27);
			if (!floor_ && s > 0.86 && core > 0.3) mud = vec3(0.96, 0.86, 0.74);
			else if (!floor_ && s > 0.7 && core > 0.6) mud = vec3(0.82, 0.63, 0.49);
			if (way) {
				// (THE TRICKLE: thin water over the sand, catching what light there is)
				float glint = row == 11.0 ? r2(vec2(floor(p.x / 2.0), floor(p.y / 11.0 - now * 9.0 + 7.0 * r2(vec2(floor(p.x / 2.0), 2.0))))) + 0.12 : r2(vec2(floor(p.x / 14.0 - now * 2.6 + 9.0 * r2(vec2(p.y, 1.0))), p.y));
				mud = mix(c * 0.86 + vec3(0.05, 0.045, 0.10), vec3(0.86, 0.76, 0.74), glint > 0.93 ? 0.7 : 0.0);
			}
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
		if (shine > 0.975 && tone > 3.4) c += vec3(0.10, 0.09, 0.12) * dark;
	}
	float a = 1.0;
	if (over > 0.5) {
		vec2 o = at - win.xy;
		a -= 0.88 * win.z * (1.0 - smoothstep(0.5, 1.0, length(o / vec2(230.0, o.y > 0.0 ? 190.0 : 150.0))));
	}
	COLOR = vec4(c, a);
}
"""
## (THE PLAIN ROCK, for a phone that cannot keep up: its colours only, day and storm; the shafts painted still over it)
const PLAIN_ROCK := """
shader_type canvas_item;
uniform sampler2D colours : filter_nearest;
uniform float dark = 0.0;
uniform float over = 0.0;
uniform vec3 win;
uniform float fall = 0.0;
// (the nearest open sky: where, how wide, how strong)
uniform vec4 sky;
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec4 t = texture(TEXTURE, UV);
	if (over > 0.5 && t.a < 0.01) discard;
	int row = int((t.r * 255.0 + 1.5) / 20.0);
	float tone = t.g * 255.0 / 21.0;
	if (sky.w > 0.0) {
		float z = t.b * 255.0 / 26.0 + floor((t.r * 255.0 - float(row) * 20.0) / 4.0 + 0.5) * fall;
		vec2 q = vec2(at.x / 32.0, (at.y + z * 39.2) / 16.0);
		vec2 d = vec2(q.x + q.y, q.y - q.x) * 0.5 - vec2(-0.24, 0.24) * z - sky.xy;
		if (dot(d, d) + 3.0 * sin(q.x * 3.1) * sin(q.y * 2.3) < sky.z * sky.z * 0.92) tone += 4.4 * sky.w;
	}
	if (row < 8 || row == 9) tone *= 1.0 - 0.7 * smoothstep(1.7, 2.5, t.b * 255.0 / 26.0) * smoothstep(0.58, 0.82, SCREEN_UV.y);
	int l = int(clamp(tone + 0.5, 0.0, 11.0));
	float a = 1.0;
	if (over > 0.5) {
		vec2 o = at - win.xy;
		a -= 0.88 * win.z * (1.0 - smoothstep(0.5, 1.0, length(o / vec2(230.0, o.y > 0.0 ? 190.0 : 150.0))));
	}
	COLOR = vec4(mix(texelFetch(colours, ivec2(l, row), 0).rgb, texelFetch(colours, ivec2(12 + l, row), 0).rgb, dark), a);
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
	// (it comes in over the rim: nothing at its head, whole a little below)
	body *= 1.0 - smoothstep(0.62, 0.97, up);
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
const PLAIN_SHAFT := """
shader_type canvas_item;
render_mode blend_add, unshaded;
uniform vec4 beam;
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	float half_ = beam.z * 45.25;
	float a = (at.x - at.y * 0.392) / half_;
	vec2 q = at / vec2(half_, half_ * 0.5);
	float pool = step(dot(q, q), 1.0) * 0.30;
	float body = step(abs(a), 1.0) * step(at.y, 0.0) * 0.20 * clamp((431.0 + at.y) / 150.0, 0.0, 1.0);
	COLOR = vec4(vec3(1.0, 0.74, 0.42) * max(pool, body) * beam.w, 1.0);
}
"""
const RAIN_SHADER := """
shader_type canvas_item;
render_mode unshaded;
uniform float now = 0.0;
uniform float much = 1.0;
// (1: not rain but spray, blown up the way at him out of the bends)
uniform float blown = 0.0;
varying vec2 at;
uniform vec2 from;
void vertex() { at = VERTEX; }
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
void fragment() {
	vec2 p = floor(at + from);
	if (blown > 0.5) p = vec2(p.y + floor(p.x * 0.22), -p.x);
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


## Laid as the place is built: the rock under everything, the shafts over all that stands.
func lay(ground: Node2D, map) -> void:
	_ground = ground
	_rock = _mat(ROCK_SHADER)
	_plain_rock = _mat(PLAIN_ROCK)
	for m in [_rock, _plain_rock]:
		m.set_shader_parameter("colours", load(DIR + "colours.png"))
	_rock.set_shader_parameter("hall", hall)
	_rock.set_shader_parameter("fall", float(land["fall"]))
	_plain_rock.set_shader_parameter("fall", float(land["fall"]))
	_ground_mat = _rock
	for a in _arches:
		for k in ["full", "plain"]:
			a[k] = (_rock if k == "full" else _plain_rock).duplicate()
			a[k].set_shader_parameter("over", 1.0)
	if not _falls.is_empty():
		Iso.land = self
	for b in beams:
		if b.has("sky"):
			continue
		var n := Polygon2D.new()
		var w: float = b["r"] * 45.25
		var h := HIGH * ZPX
		var lean := 0.48 * 32.0 / 39.2
		n.polygon = PackedVector2Array([Vector2(-w - h * lean, -h), Vector2(w - h * lean, -h), Vector2(w, 0), Vector2(w, w * 0.5), Vector2(-w, w * 0.5), Vector2(-w, 0)])
		b["full"] = _mat(SHAFT_SHADER)
		b["plain"] = _mat(PLAIN_SHAFT)
		n.material = b["full"]
		n.z_index = 1
		n.visible = false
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
	_make_grains()
	_lay_chests(map)


func set_plain(on: bool) -> void:
	plain = on
	_ground_mat = _plain_rock if on else _rock
	for k in _blocks:
		_blocks[k].material = _ground_mat
	for b in beams:
		if b.has("node"):
			b["node"].material = b["plain" if on else "full"]
	for a in _arches:
		if a["node"] is Sprite2D:
			a["node"].material = a["plain" if on else "full"]


# --- the falls ---

## Down the screen: the way every fall goes.
const DOWN := Vector2(0.70710678, 0.70710678)
const DROP_FOR := 0.62

func _over(dt: float) -> void:
	if _falls.is_empty():
		return
	var H: float = float(land["fall"]) * ZPX
	if not _drop.is_empty():
		_drop["t"] += dt
		var k := clampf(_drop["t"] / DROP_FOR, 0.0, 1.0)
		hero.world = (_drop["a"] as Vector2).lerp(_drop["b"], k)
		# (a short leap off the lip, then down: his height over the bed right under him)
		var z: float = _drop["za"] + 62.0 * k - (_drop["za"] - _drop["zb"] + 62.0) * k * k
		hero.fling_lift = maxf(0.0, z - at(hero.world.x, hero.world.y))
		hero.held = maxf(hero.held, 0.05)
		if k >= 1.0:
			hero.fling_lift = 0.0
			_drop = {}
			hero.kick(3.2)
			burst(hero.world, 34, 120.0)
			main.sfx.play("ledge_crumble", -5.0)
	elif hero.alive:
		var way: Vector2 = Iso.screen_dir_to_world(Input.get_vector("move_left", "move_right", "move_up", "move_down") + hero.auto_dir)
		for f in _falls:
			var r: Vector2 = hero.world - f["lip"]
			var p := r.dot(DOWN)
			var u := r.dot(Vector2(DOWN.x, -DOWN.y))
			if absf(u) > f["half"] + 1.2:
				continue
			if p < 0.3 and p > -1.5 and way.dot(DOWN) > 0.35:
				var b: Vector2 = main._free_near(f["to"] + Vector2(DOWN.x, -DOWN.y) * clampf(u, -1.6, 1.6))
				_drop = {"a": hero.world, "b": b, "za": at(hero.world.x, hero.world.y), "zb": at(b.x, b.y), "t": 0.0}
				_call_after(f)
				main.sfx.play("gust", -14.0)
				break
	# (no way back, whatever carries him: set down again where he landed)
	if _drop.is_empty():
		var s := step_of(hero.world)
		if _step >= 0 and s == _step + 1 and hero.alive and hero.world.distance_to(_falls[_falls.size() - s]["lip"]) < 7.0:
			hero.world = main._free_near(_falls[_falls.size() - s]["to"])
			s = _step
		if s != _step:
			_step = s
			_sort_steps()
	_follow(dt, H)


## Who was after him as he went over: they come over too, the nearest first.
func _call_after(f: Dictionary) -> void:
	var L: Array = monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss and not m.held_in and m.state != "sleep" and step_of(m.world) == _step and m.world.distance_to(f["lip"]) < 13.0)
	L.sort_custom(func(a, b): return a.world.distance_squared_to(f["lip"]) < b.world.distance_squared_to(f["lip"]))
	for i in mini(L.size(), 30):
		var m = L[i]
		var side := Vector2(DOWN.x, -DOWN.y)
		var u := clampf((m.world - f["lip"]).dot(side), -2.0, 2.0)
		var lip: Vector2 = f["lip"] + side * u - DOWN * 0.45
		_let_go(m)
		m.held_in = true
		_after.append({"who": m, "from": m.world, "lip": lip, "run": m.world.distance_to(lip) / 7.5, "t": -0.3 - 0.1 * i, "to": main._free_near(f["to"] + side * (u * 1.3) + DOWN * randf_range(-0.2, 1.6))})


## What it was about is dropped: a blow begun above, a throw half flown, would carry it back to where that began (monster.gd _carry_along).
func _let_go(m) -> void:
	m.thrown = {}
	m.cw_lunge = {}
	m._move = -1
	if m.state != "sleep":
		m.state = "chase"


func _follow(dt: float, H: float) -> void:
	for i in range(_after.size() - 1, -1, -1):
		var q: Dictionary = _after[i]
		var m = q["who"]
		if not is_instance_valid(m) or m.dead:
			_after.remove_at(i)
			continue
		q["t"] += dt
		var t: float = q["t"]
		if t < 0.0:
			continue
		if t < q["run"]:
			m.world = (q["from"] as Vector2).lerp(q["lip"], t / q["run"])
			m.face = DOWN
			continue
		var k: float = clampf((t - q["run"]) / 0.5, 0.0, 1.0)
		m.world = (q["lip"] as Vector2).lerp(q["to"], k)
		var z: float = at(q["lip"].x, q["lip"].y) + 40.0 * k - (H + 40.0) * k * k
		m.pop = maxf(0.0, z - at(m.world.x, m.world.y)) / 2.0
		if k >= 1.0:
			m.pop = 0.0
			_let_go(m)
			m.held_in = false
			m.wake_up()
			burst(m.world, 7, 80.0)
			_after.remove_at(i)


## The packs on his own step of the bed wait for him as ever; those above and below it sleep.
func _sort_steps() -> void:
	for id in _aside:
		_packs[id] = _aside[id]
	_aside = {}
	for id in _packs.keys():
		var P: Dictionary = _packs[id]
		if step_of(P["at"]) == _step:
			continue
		if P["out"]:
			# (come over after him, or left behind on a step he has gone from)
			var L: Array = P["all"].filter(func(m): return is_instance_valid(m) and not m.dead and not m.held_in and step_of(m.world) != _step)
			if L.is_empty() or L.size() < P["all"].size():
				continue
			_rest(P)
		_aside[id] = P
		_packs.erase(id)


# --- the arches ---

func _overhead(dt: float) -> void:
	var here := on_screen(hero.world)
	for a in _arches:
		var d: float = hero.world.distance_to(a["at"])
		var path: String = DIR + "a_%d.png" % _arches.find(a)
		if d < 40.0 and a["node"] == null:
			ResourceLoader.load_threaded_request(path)
			a["node"] = false
		if a["node"] is bool and (d < 24.0 or ResourceLoader.load_threaded_get_status(path) == ResourceLoader.THREAD_LOAD_LOADED):
			var n := Sprite2D.new()
			n.texture = ResourceLoader.load_threaded_get(path)
			n.centered = false
			n.material = a["plain" if plain else "full"]
			# (its place among what stands is its near foot's)
			n.position = Vector2(0, a["foot"])
			n.offset = a["box"].position - n.position
			stands.add_child(n)
			a["node"] = n
		if not a["node"] is Sprite2D:
			continue
		if d > 48.0:
			a["node"].queue_free()
			a["node"] = null
			continue
		var behind: bool = here.y < a["foot"] and a["box"].grow_individual(20, 70, 20, 60).has_point(here)
		a["open"] = move_toward(a["open"], 1.0 if behind else 0.0, dt / 0.25)
		a["node"].material.set_shader_parameter("win", Vector3(here.x, here.y - 26.0, a["open"]))


## How deep in the night under an arch `p` is (art/canyon_slot.ts nightAt).
func _night(p: Vector2) -> float:
	var n := 0.0
	for a in _arches:
		var r: Vector2 = p - a["at"]
		n = maxf(n, (1.0 - smoothstep(2.2, 4.1, absf(r.dot(DOWN) + 0.6))) * (1.0 - smoothstep(a["half"] + 1.0, a["half"] + 4.0, absf(r.dot(Vector2(DOWN.x, -DOWN.y))))))
	return n


# --- the breath before the hall ---

## Whether anyone is after him.
func hunted() -> bool:
	return not _after.is_empty() or monsters.list.any(func(m): return is_instance_valid(m) and not m.dead and not m.boss and not m.held_in and m.state != "sleep" and m.world.distance_to(hero.world) < 14.0)


## The door's fight behind him and nobody left of it: his flasks are filled, as between a great boss's phases (act1/colossus.gd).
func _breathe() -> void:
	if _breathed or not hero.alive:
		return
	var d: float = hero.world.distance_to(Vector2(hall.x, hall.y))
	if d > hall.z + 8.5 or hunted():
		return
	_breathed = true
	var loot = monsters.loot
	if loot != null and loot.potions < loot.POTIONS:
		loot.potions = loot.POTIONS
		loot.say("Flasks refilled", preload("res://scripts/act1/colossus.gd").MSG_LIFE)


## Begun once everyone is on the floor: the packs held where they wait.
func begin() -> void:
	var all: Dictionary = land["waits"]
	var theirs := {}
	for id in all:
		if str(all[id]["how"]) in ["open", "over", "under"]:
			theirs[id] = all[id]
	land["waits"] = theirs
	super()
	land["waits"] = all
	_mine = {}
	for m in monsters.list:
		if not is_instance_valid(m) or m.boss or theirs.has(str(m.pack_id)) or not all.has(str(m.pack_id)):
			continue
		var id: int = m.pack_id
		if not _mine.has(id):
			var w: Dictionary = all[str(id)]
			_mine[id] = {"how": str(w["how"]), "at": Vector2(w["x"], w["y"]), "all": [], "t": -1.0}
		_mine[id]["all"].append(m)
		m.held_in = true
		if _mine[id]["how"] == "hang":
			m.pop = HANG / 2.0
		elif _mine[id]["how"] == "wall" and m.kind in ["qgolem", "canyon_golem"]:
			m.set_meta("row_hidden", true)
	if not _falls.is_empty():
		_step = step_of(hero.world)
		_sort_steps()
	_overhead(0.0)


# --- each frame ---

func _process(dt: float) -> void:
	_t += dt
	_ran += dt * flow
	_grain_mat.set_shader_parameter("now", _t)
	if hero == null or not is_instance_valid(hero) or monsters == null:
		return
	_over(dt)
	_stream()
	_overhead(dt)
	_wait_and_wake(dt)
	_wait_mine(dt)
	if not held:
		_come_nearer(dt)
		_breathe()
		_turn(dt)
	_shine(dt)
	_wet()
	if not _falls.is_empty():
		_lift_loot()
	for i in _chests:
		var q: Array = _chests[i]
		if int(q[0]["state"]) != 0 and q[1].region_rect.position.x == 0.0:
			q[1].region_rect.position.x = 56.0
	_slow = maxf(0.0, _slow + (dt if dt > 1.0 / 45.0 else -dt * 2.0))
	if _slow > 3.0 and not plain and not wind_held:
		set_plain(true)


## How strong a shaft is now.
func strength(b: Dictionary) -> float:
	return b["k"] * b["lit"] * (1.0 - clampf(out * (SHAFTS + 1.0) - b["rank"], 0.0, 1.0) if out > 0.0 else 1.0)


func _shine(dt: float) -> void:
	var here: Vector2 = hero.world
	var now := fmod(_t, 512.0)
	var near: Array = []
	var edge_y := INF
	if hero._cam != null:
		edge_y = hero._cam.get_screen_center_position().y + get_viewport().get_visible_rect().size.y / hero._cam.zoom.y / 2.0
	for b in beams:
		# (out a moment as something passes over it: `wait` till it comes, then `out` seconds of dark)
		if b["wait"] > 0.0:
			b["wait"] -= dt
		else:
			b["out"] = maxf(0.0, b["out"] - dt)
		var want := 0.0 if (b["wait"] <= 0.0 and b["out"] > 0.0) or b.has("gone") else 1.0
		b["lit"] = move_toward(b["lit"], want, dt * 5.0)
		if not b.has("sky"):
			var c: float = CREEP * sin(TAU * (_t - 1000.0) / CREEP_FOR + b["seed"]) - CREEP * sin(b["seed"])
			b["at"] = b["home"] + Vector2(c, -c) * 0.7071 * (0.35 if b["r"] > 2.0 else 1.0)
		var k := strength(b)
		# (one whose foot is under the picture's edge does not shine up behind the buttons)
		var foot := on_screen(b["at"])
		b["seen"] = 1.0 - 0.85 * smoothstep(edge_y - 10.0, edge_y + 70.0, foot.y)
		if not b.has("sky"):
			k *= b["seen"]
		var d: float = b["at"].distance_to(here)
		var on := k > 0.01 and d < 27.0
		if b.has("node"):
			b["node"].visible = on
			if on:
				b["node"].position = foot.round()
				b["node"].material.set_shader_parameter("beam", Vector4(b["at"].x, b["at"].y, b["r"], k))
				if not plain:
					b["node"].material.set_shader_parameter("now", now)
		if on:
			near.append([d - b["r"] * 3.0, b])
	near.sort_custom(func(p, q): return p[0] < q[0])
	var list := PackedVector4Array()
	var lit: Array = []
	for i in near.size():
		lit.append(near[i][1])
	for i in MOST:
		if i >= lit.size():
			list.append(Vector4.ZERO)
			continue
		# (where it would meet the lowest bed; open sky is told by a width less than nothing)
		var q: Vector2 = lit[i]["at"] - LEAN * lit[i]["high"]
		list.append(Vector4(q.x, q.y, -lit[i]["r"] if lit[i].has("sky") else lit[i]["r"], strength(lit[i])))
	var mats: Array = [_plain_rock if plain else _rock]
	for a in _arches:
		if a["node"] is Sprite2D:
			mats.append(a["plain" if plain else "full"])
	var sky := Vector4.ZERO
	for b in lit:
		if b.has("sky") and sky.w == 0.0:
			var q: Vector2 = b["at"] - LEAN * b["high"]
			sky = Vector4(q.x, q.y, b["r"], strength(b))
	for m in mats:
		m.set_shader_parameter("dark", dark)
		if plain:
			m.set_shader_parameter("sky", sky)
			continue
		m.set_shader_parameter("beam", list)
		m.set_shader_parameter("hero", here)
		m.set_shader_parameter("lamp", lamp)
		m.set_shader_parameter("climb", climb)
		m.set_shader_parameter("trickle", trickle)
		m.set_shader_parameter("now", now)
		m.set_shader_parameter("ran", fposmod(_ran, 512.0))
		m.set_shader_parameter("grey", grey)
		m.set_shader_parameter("bolt", bolt)
	_light(hero, lit, true)
	for m in monsters.list:
		if is_instance_valid(m) and not m.dead and m.visible:
			_light(m, lit, false)


## Whoever walks: dim in the deep, flaring as a shaft takes him; the hero never dim; who hangs in the dark is all but black.
func _light(who, lit: Array, own: bool) -> void:
	var k := 0.0
	for b in lit:
		var d: float = who.world.distance_to(b["at"]) / b["r"]
		if d < 1.15:
			k = maxf(k, strength(b) * clampf((1.15 - d) / 0.3, 0.0, 1.0))
	var dim := Color(1.06, 1.03, 1.06).lerp(Color(1.5, 1.5, 1.52), grey) if own else Color(1.0, 0.94, 1.06).lerp(Color(0.92, 0.9, 1.06), dark)
	var night := 0.0 if _arches.is_empty() else _night(who.world)
	if night > 0.0:
		dim = dim.lerp(Color(0.86, 0.84, 0.98) if own else Color(0.5, 0.42, 0.66), night)
		k *= 1.0 - night
	if not own and who.held_in and who.pop > 20.0:
		dim = Color(0.62, 0.5, 0.72)
		k = 0.0
	var c := dim.lerp(Color(1.14, 1.06, 0.94) if own else Color(1.75, 1.42, 1.04), k)
	# (the stand-ins are other floors' own: the dark-coated ones lifted off dark rock, the quarry's golem turned to sandstone)
	if not own and STAND_IN.has(who.kind):
		c *= STAND_IN[who.kind]
	who.modulate = Color(c.r, c.g, c.b, who.modulate.a)


func _wet() -> void:
	var much := clampf(dark * 1.4 - 0.4, 0.0, 1.0)
	var spray := 0.0 if _blow <= 0.0 or much > 0.0 else 0.85 * sin(PI * _blow / 1.8)
	_rain_node.visible = much > 0.0 or spray > 0.02
	if not _rain_node.visible or hero._cam == null:
		return
	var see: Vector2 = get_viewport().get_visible_rect().size / hero._cam.zoom + Vector2(8, 8)
	_rain_node.size = see
	_rain_node.position = (hero._cam.get_screen_center_position() - see / 2.0).floor()
	_rain.set_shader_parameter("from", _rain_node.position)
	_rain.set_shader_parameter("now", fmod(_t, 64.0))
	_rain.set_shader_parameter("much", maxf(much * pour, spray))
	_rain.set_shader_parameter("blown", 1.0 if much <= 0.0 else 0.0)


# --- the packs' own ways of waiting ---

func _wait_mine(dt: float) -> void:
	var h: Vector2 = hero.world
	for id in _mine.keys():
		var P: Dictionary = _mine[id]
		var L: Array = P["all"].filter(func(m): return is_instance_valid(m) and not m.dead)
		P["all"] = L
		if L.is_empty():
			_mine.erase(id)
			continue
		if P["t"] < 0.0:
			if h.distance_squared_to(P["at"]) > 900.0 or (_step >= 0 and step_of(P["at"]) != _step):
				continue
			var near := 99.0
			for m in L:
				near = minf(near, m.world.distance_to(h))
			match P["how"]:
				"hang":
					if near < DROP_AT:
						P["t"] = 0.0
						L.sort_custom(func(a, b): return a.world.distance_squared_to(h) < b.world.distance_squared_to(h))
						main.sfx.voice("bat", "aggro")
				"shadow":
					if near < 15.0:
						P["t"] = 0.0
						_pass_over(P["at"])
				"wall":
					if near < GOLEM_AT:
						P["t"] = 0.0
						for m in L:
							if m.kind in ["qgolem", "canyon_golem"]:
								m.set_meta("row_hidden", false)
								m.modulate.a = 0.0
								m.set_meta("from", m.world)
						main.sfx.play("ledge_crumble", 0.0)
						hero.kick(1.6)
			continue
		P["t"] += dt
		var t: float = P["t"]
		var done := true
		match P["how"]:
			"hang":
				for i in L.size():
					var m = L[i]
					if not m.held_in:
						continue
					var k := clampf((t - i * 0.07) / DROP, 0.0, 1.0)
					m.pop = HANG / 2.0 * (1.0 - k * k)
					if k >= 1.0:
						m.pop = 0.0
						m.held_in = false
						m.wake_up()
					else:
						done = false
			"shadow":
				done = t > 1.25
			"wall":
				done = _peel(L, t)
		if done:
			for m in L:
				if m.held_in:
					m.held_in = false
					m.wake_up()
			_packs[id] = {"how": "open", "at": P["at"], "all": L, "out": true}
			_mine.erase(id)


## Something large goes over the canyon: the shafts near `p` go out one after another, and come back.
func _pass_over(p: Vector2) -> void:
	main.sfx.play("gust", -9.0)
	for b in beams:
		if b["home"].distance_to(p) < 17.0 or b["home"].distance_to(hero.world) < 13.0:
			var across: float = (b["home"].x - b["home"].y) - (hero.world.x - hero.world.y)
			b["wait"] = clampf(0.45 - across * 0.02, 0.0, 0.9)
			b["out"] = 0.75


## THE GOLEM comes off the wall: the rock's own colour, then its own, stone running off it; and stands clear.
func _peel(L: Array, t: float) -> bool:
	var k := clampf(t / PEEL, 0.0, 1.0)
	for m in L:
		if not m.kind in ["qgolem", "canyon_golem"] or not m.held_in:
			continue
		m.modulate.a = clampf(k * 2.2, 0.0, 1.0)
		m.pop = 26.0 * (1.0 - k) * (1.0 - k)
		if randf() < 0.55:
			burst(m.world + Vector2(randf_range(-0.7, 0.7), randf_range(-0.7, 0.7)), 5, 70.0)
		if k >= 1.0:
			m.pop = 0.0
			hero.kick(3.0)
			burst(m.world, 40, 130.0)
			main.sfx.play("golem_boulder", 0.0)
	return k >= 1.0


# --- the flood, nearer with every bend ---

func _come_nearer(dt: float) -> void:
	_blow = maxf(0.0, _blow - dt)
	_look_again -= dt
	if _look_again <= 0.0:
		_look_again = 0.3
		var best := 1e9
		var W: Array = land["way"]
		for i in W.size():
			var d: float = hero.world.distance_squared_to(Vector2(W[i][0], W[i][1]))
			if d < best:
				best = d
				gone = float(i) / (W.size() - 1)
	if turn >= 0.0:
		return
	trickle = move_toward(trickle, smoothstep(0.42, 0.95, gone), dt * 0.12)
	_thunder -= dt
	if _thunder <= 0.0:
		_thunder = lerpf(34.0, 9.0, gone) * randf_range(0.8, 1.25)
		main.sfx.play("thunder", lerpf(-24.0, -4.0, gone))
		if gone > 0.35:
			# (stone shaken loose along the wall's foot)
			for i in 3:
				burst(hero.world + Vector2(randf_range(-6, 6), randf_range(-6, 6)), 6, 40.0, 0.3)
		if gone > 0.7:
			hero.kick(0.8)
	if trickle > 0.05:
		_drip -= dt
		if _drip <= 0.0:
			_drip = lerpf(3.5, 0.9, trickle)
			main.sfx.play("step_water", lerpf(-26.0, -13.0, trickle))
	if gone > 0.6:
		_gust -= dt
		if _gust <= 0.0:
			_gust = randf_range(13.0, 22.0)
			_blow = 1.8
			main.sfx.play("gust", lerpf(-10.0, -2.0, gone))


## THE TURN. Its beats, seconds from his step into the middle of the hall.
const OUT_FROM := 0.5
const OUT_EACH := 0.8
const DROP_FALLS := 4.2
const RAIN_AT := 5.3
const CLIMB_AT := 6.4
const COMES_AT := 11.9

func _turn(dt: float) -> void:
	if stormer != null:
		return
	if turn < 0.0:
		if hero.alive and hero.world.distance_to(Vector2(hall.x, hall.y)) < hall.z - 4.2 and not hunted():
			turn = 0.0
			_told = 0
			main.sfx.play("thunder", -8.0)
		return
	turn += dt
	# (one after another, from the way in toward him; the hall's own the last)
	var L: Array = beams.filter(func(b): return b["home"].distance_to(Vector2(hall.x, hall.y)) < 24.0)
	L.sort_custom(func(a, b): return a["home"].distance_squared_to(Vector2(hall.x, hall.y)) > b["home"].distance_squared_to(Vector2(hall.x, hall.y)))
	for i in L.size():
		if turn > OUT_FROM + OUT_EACH * (i + (1.0 if i == L.size() - 1 else 0.0)) and not L[i].has("gone"):
			L[i]["gone"] = true
			main.sfx.play("gust", -12.0)
	if turn > DROP_FALLS and _told == 0:
		_told = 1
		main.sfx.play("step_water", 2.0)
	if turn > RAIN_AT and _told == 1:
		_told = 2
		for b in beams:
			b["gone"] = true
		main.sfx.play("thunder", 0.0)
		hero.kick(1.5)
	if turn > CLIMB_AT + 2.0 and _told == 2:
		_told = 3
		main.sfx.play("surge_wave", -5.0)
	dark = smoothstep(OUT_FROM + 1.0, RAIN_AT + 1.4, turn)
	climb = clampf((turn - CLIMB_AT) / 5.0, 0.0, 1.0)
	trickle = maxf(trickle, climb)
	if turn > COMES_AT and _told == 3:
		_told = 4
		main.sfx.play("colossus_wave", -2.0)
		hero.kick(2.0)
		flood_comes.emit()


## The storm gone and the sun in the hall again, the spirit of the fight he fell in taken away, the one laid again beginning its wait
## (main.gd _retry_wake).
func again() -> void:
	if stormer != null and is_instance_valid(stormer):
		stormer.queue_free()
	stormer = null
	for k in ["out", "dark", "climb", "grey", "bolt"]:
		set(k, 0.0)
	flow = 1.0
	pour = 1.0
	lamp = Vector3.ZERO
	for m in monsters.list:
		if is_instance_valid(m) and m.kind == "flood" and not m.dead:
			m.state = "sleep"
			m.h2._begin(m)


## The small map's colour of tile `i`: rock, floor, and the floor under a shaft.
func chart(i: int, lit: bool) -> Color:
	if _chart_of.is_empty():
		_chart_of.resize(_tw * _th)
		for b in land["beams"]:
			var r := float(b[2]) + 0.4
			for y in range(int(b[1] - r), int(b[1] + r) + 1):
				for x in range(int(b[0] - r), int(b[0] + r) + 1):
					if Vector2(x + 0.5, y + 0.5).distance_to(Vector2(b[0], b[1])) < r:
						_chart_of[y * _tw + x] = 1
	var c := Color("#4a2440") if main.map.tiles[i] == FloorMap.WALL else (Color("#f0c070") if _chart_of[i] == 1 else Color("#94687c"))
	return c if lit else c.darkened(0.32)
