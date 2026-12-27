## WHAT HIS FIGHT DOES TO HIS HALL (censor_anew.gd, off): shows what act2/censor_light.gd says of the light. It is the hall of marble faces' (faces_anew.gd,
## floor 15 painted anew, main.gd `prison_anew`): what of it is asked for is asked for by name, and in a hall that has none of it (today's library) only
## what he himself looks like is done. It harms nobody and changes no rule.
##   FROM HIS FIRST SECOND THE GALLERIES SINK INTO SHADE (`cgal`), a third of their light, cold, nothing white, and the busts on the floor with them; what comes
##     out of it is who acts: a face that opens its eyes. He and the light on the floor are the brightest things there.
##   THE DAY ON HIS FLOOR IS ONE GREAT CLEAR SHAPE (`_window`): his window's five panes, a pointed arch, and the bars between them; nobody's shadow in it.
##   HE IS LIT BY THE WORD IN HIS BRUSH, from its side; and struck he is white only where the blade lands (`LIT`).
##   A SHAFT STRUCK OUT: its strip goes off the floor, hair by hair; the last, and the other windows run black and it is dark.
##   IN THE GROUND'S OWN SHADER, and that of what stands (`_teach`): the dark; the faces' beams, in whose strips every dot has the tone it has by day; the
##     Hush's grey, and the lee of each bust where the colour stays; the flood, but where it is dry.
##   AS HE DIES the day comes back, every struck face is clean, and he comes off in flakes (`FLAKED`).
##   GONE, he is his own edge alone, and that only where the hero's light falls on it (`EDGE`).
extends Node

const Light := preload("res://scripts/act2/censor_light.gd")
const Marks := preload("res://scripts/act2/censor_fight_marks.gd")
const Anew := preload("res://scripts/censor_anew.gd")
const Iso := preload("res://scripts/iso.gd")
const INK := "res://assets/monsters/censor_anew_ink.png"
const NIGHT := Color(0.5, 0.55, 0.78)
## IN THE LIGHT (censor_anew.gd IN_LIGHT): the dark of his hall is WET SLATE: what the day's shade is multiplied by there; and one who stands in it.
const SLATE := Color(1.03, 1.18, 1.42)
const STANDS_IN := Color(0.9, 0.95, 1.12)
const LIGHTS := "res://assets/monsters/censor_anew_lights.png"
var m
var _whole: Image = null
var _gone := [0.0, 0.0, 0.0, 0.0, 0.0]
var _ink: Array = []
var _panes_left: Array = []
var _next := 0.0
var _taught := {}
var _mats: Array = []
var _shade0 = null
var _light0 = null
var _ghost: Sprite2D
var _flaked: ShaderMaterial
var _panes_were := {}
var _day_back := false
var _gal := 0.0
var _show := 0.0
var _warned := Vector4.ZERO
var _lit: ShaderMaterial
var _told := false

const KNOWS := """
uniform float cdark = 0.0;
uniform float cgal = 0.0;
uniform vec3 cnight = vec3(0.5, 0.55, 0.78);
uniform vec4 cbeam[3];
uniform vec3 cwide[3];
uniform vec4 cgrey = vec4(0.0);
uniform vec3 clee[4];
uniform vec4 cflood = vec4(0.0);
uniform float cwet = 0.0;
uniform float cday = 0.0;
uniform float cshow = 0.0;
// (whom each look meets first: where he stands, z 1; about him it lies in a pool, broken stone by stone)
uniform vec4 cstop[3];
// (HIS END: where he stands, z how strong the light of all the looks on him)
uniform vec4 cend = vec4(0.0);
// (A GREAT WAVE IS COMING: where he stands, z how far on its warning is (0 to 1), w which: 1 the flood, 2 the Hush)
uniform vec4 cwarn = vec4(0.0);
float c_h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float c_n(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(c_h(i), c_h(i + vec2(1.0, 0.0)), f.x), mix(c_h(i + vec2(0.0, 1.0)), c_h(i + vec2(1.0, 1.0)), f.x), f.y);
}
// how far `f` is from `o`, the same for all of a stone (stones as the round floor has them: rings, and joints across)
float c_stone(vec2 f, vec2 o, float rag) {
	vec2 m = f - vec2(33.0, 32.0);
	float r = length(m), ring_ = floor(r / 0.58);
	float cell = floor(atan(m.y, m.x) * max(ring_, 1.0) * 0.62 + 0.5 * mod(ring_, 2.0));
	return distance(f, o) + rag * (c_h(vec2(ring_, cell)) - 0.5);
}
float c_pool(vec2 f) {
	for (int i = 0; i < 3; i++) if (cstop[i].z > 0.0 && cwide[i].z > 0.3 && c_stone(f, cstop[i].xy, 0.62) < 1.6 * cstop[i].z) return 1.0;
	return 0.0;
}
float c_lit(vec2 f) {
	float o = 0.0;
	if (f.x < 20.0 || f.x > 46.0 || f.y < 19.0 || f.y > 44.0) return 0.0;
	for (int i = 0; i < 3; i++) {
		if (cwide[i].z <= 0.0) continue;
		vec2 d = f - cbeam[i].xy;
		float u = dot(d, cbeam[i].zw);
		float v = abs(d.x * cbeam[i].w - d.y * cbeam[i].z);
		// (a look ends torn, stone by stone, no ruler's line)
		if (cwet > 0.0 && u > 14.6 + 2.2 * c_n(vec2((d.x * cbeam[i].w - d.y * cbeam[i].z) * 3.4 + 20.0, 5.0)) + 0.35 * c_h(vec2(floor((d.x * cbeam[i].w - d.y * cbeam[i].z) * 9.0), 2.0))) continue;
		if (u > 0.2 && u < 17.0 && v < mix(cwide[i].x, cwide[i].y, u / 17.0) * cwide[i].z) o = 1.0;
	}
	if (cwet > 0.0 && o < 0.5 && c_pool(f) > 0.5) o = 1.0;
	return o;
}
// (THE LEE OF A BUST before the Hush out of `at`: 1 in it. Torn, as his ink is: no ruler's line)
float c_lee(vec2 f, vec2 o_) {
	f += 0.42 * vec2(c_n(f * 2.1) - 0.5, c_n(f * 2.1 + 9.0) - 0.5) + 0.2 * vec2(c_n(f * 6.0 + 4.0) - 0.5, c_n(f * 6.0) - 0.5);
	vec2 d = f - o_;
	float r = length(d);
	for (int i = 0; i < 4; i++) if (clee[i].z > 0.0 && r > clee[i].y && r < clee[i].y + 3.8 && abs(sin((atan(d.y, d.x) - clee[i].x) * 0.5)) < clee[i].z * 0.5) return 1.0;
	return 0.0;
}
// (the grey stops there IN DROPS of ink, of all sizes, no line: 0 none, 1 a drop, 2 the light on it; `k` how far on, each in its own time)
float c_drops(vec2 f, vec2 o_, float k) {
	float all_ = c_lee(f + vec2(0.55, 0.0), o_) + c_lee(f - vec2(0.55, 0.0), o_) + c_lee(f + vec2(0.0, 0.55), o_) + c_lee(f - vec2(0.0, 0.55), o_);
	if (all_ < 0.5 || all_ > 3.5) return 0.0;
	vec2 cell = floor(f / 0.3);
	for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
		vec2 c = cell + vec2(float(x), float(y));
		float h = c_h(c + 3.0), g = c_h(c + 17.0);
		if (h > 0.72 || k < 0.15 + 0.6 * g) continue;
		vec2 o = (c + 0.2 + 0.6 * vec2(c_h(c + 5.0), c_h(c + 9.0))) * 0.3;
		if (c_lee(o, o_) > 0.5 || c_lee(o + vec2(0.34, 0.0), o_) + c_lee(o - vec2(0.34, 0.0), o_) + c_lee(o + vec2(0.0, 0.34), o_) + c_lee(o - vec2(0.0, 0.34), o_) < 0.5) continue;
		float big = 0.05 + 0.17 * g * g, d = distance(f, o);
		if (d < big) return big > 0.11 && d > big * 0.45 && (f.x - o.x) + (f.y - o.y) < -big * 0.75 ? 2.0 : 1.0;
	}
	return 0.0;
}
vec3 c_lee_lit(vec3 c, float k) { return min(mix(c, c * vec3(1.14, 1.22, 1.34) + vec3(0.0, 0.008, 0.016), k), max(c, vec3(0.86, 0.88, 0.9))); }
bool c_in(vec2 f) { return f.x > 20.0 && f.x < 46.0 && f.y > 19.0 && f.y < 44.0; }
vec3 c_look(vec3 c, vec2 f, float day, float beam, float floor_) {
	bool under_ = false;
	if (cwet > 0.0 && floor_ > 0.5 && cflood.w > 0.0 && beam < 0.5 && day < 0.5 && c_in(f)) {
		// (THE FLOOD LIES: black, and not flat: long lines of its own way round him, dark blue; its edge at whatever is dry stands up a little and holds the light)
		vec2 d = f - cflood.xy;
		float r = length(d), a = atan(d.y, d.x);
		// (as it runs off it parts, and the stones are there again)
		float left = c_n(f * 1.7 + 3.0) * 0.7 + 0.3 * c_n(f * 5.0);
		if (r < cflood.z && left > (1.0 - cflood.w) * 1.05 - 0.02) {
			under_ = true;
			// (A MIRROR, NOT A HOLE: the pale slate of his hall lies in it, torn by long black strokes that run round him as it ran, thick here, thin there, and here and there a hard light. So one sees who stands in it)
			float q = r * 1.3 - TIME * 0.55 + 0.7 * sin(a * 5.0 + r * 0.7) + 0.4 * sin(a * 13.0 - r);
			float n1 = c_h(vec2(floor(q), 3.0)), run_ = fract(a * max(r, 1.0) * 0.13 + n1 * 7.0 + TIME * 0.03);
			float big_ = c_n(f * 0.62 + vec2(n1 * 0.7, TIME * 0.1)), off = abs(fract(q) - 0.5) + 0.22 * (c_n(vec2(a * r * 2.6, q * 3.0)) - 0.5);
			float ink_ = (0.04 + 0.4 * smoothstep(0.38, 0.72, big_)) * smoothstep(0.0, 0.16, run_) * smoothstep(1.0, 0.7, run_);
			c = off < ink_ ? vec3(0.03, 0.04, 0.08) : (off > 0.4 && big_ < 0.5 ? vec3(0.27, 0.355, 0.52) : vec3(0.225, 0.3, 0.455));
			if (off < 0.07 && run_ > 0.3 && run_ < 0.52 && n1 > 0.35) c = vec3(0.48, 0.59, 0.75);
			float dry_ = max(max(c_lit(f + vec2(0.16, 0.0)), c_lit(f - vec2(0.16, 0.0))), max(c_lit(f + vec2(0.0, 0.16)), c_lit(f - vec2(0.0, 0.16))));
			if (dry_ > 0.5) c = c_n(f * 6.0) > 0.42 ? vec3(0.66, 0.74, 0.82) : vec3(0.13, 0.18, 0.29);
		}
	}
	if (under_) return c;
	if (cwarn.z > 0.0 && floor_ > 0.5 && c_in(f) && (cwarn.w < 1.5 || cgrey.w <= 0.0 || distance(f, cgrey.xy) > cgrey.z)) {
		// (the ground it will take darkens stone by stone, ink standing in the joints)
		float k = cwarn.z, out_ = 0.0;
		vec2 m = f - vec2(33.0, 32.0);
		float ring_ = floor(length(m) / 0.58), cell = floor(atan(m.y, m.x) * max(ring_, 1.0) * 0.62 + 0.5 * mod(ring_, 2.0)), r_ = c_h(vec2(ring_, cell));
		if (cwarn.w > 1.5) {
			// (THE HUSH: the colour goes out of them; behind a bust it stays, and lies there a little lighter)
			if (c_lee(f, cwarn.xy) > 0.5) c = c_lee_lit(c, smoothstep(0.05, 0.6, k));
			else if (r_ < k * 1.5) c = vec3(dot(c, vec3(0.3, 0.55, 0.15)) * mix(0.62, 1.06, cwet));
			float q_ = c_drops(f, cwarn.xy, k);
			if (q_ > 0.5) return q_ > 1.5 ? vec3(0.4, 0.5, 0.62) : vec3(0.02, 0.024, 0.05);
		} else {
			// (THE FLOOD: round what stays dry burns a rim: dull, pink, gold at the last)
			float safe_ = max(beam, day);
			for (int i = 0; i < 4 && safe_ > 0.5; i++) {
				vec2 g = f + 0.17 * vec2(i < 2 ? (i == 0 ? 1.0 : -1.0) : 0.0, i > 1 ? (i == 2 ? 1.0 : -1.0) : 0.0);
				if (max(c_lit(g), sunny(g) ? 1.0 : 0.0) < 0.5) out_ = 1.0;
			}
			// (the dark of his hall is as deep as it may be already: the stones only turn cold, or nobody is seen on them)
			if (safe_ < 0.5 && r_ < k * 1.5) c = mix(c, mix(vec3(0.05, 0.045, 0.1) + 0.32 * c, vec3(0.035, 0.035, 0.05) + 0.72 * c * vec3(0.96, 0.95, 0.92), cdark * cwet), min(1.0, (k * 1.5 - r_) * 4.0));
			if (out_ > 0.5 && k > 0.12 + 0.3 * c_n(f * 2.6)) {
				vec3 b = mix(vec3(0.75, 0.13, 0.42), vec3(1.0, 0.31, 0.54), smoothstep(0.2, 0.5, k));
				return mix(b, vec3(1.0, 0.82, 0.44), smoothstep(0.74, 0.8, k));
			}
		}
	}
	if (cgal > 0.0) {
		float near_ = 0.0;
		for (int i = 0; i < 3; i++) if (cwide[i].z > 0.0 && distance(f, cbeam[i].xy) < 1.7) near_ = cwide[i].z;
		// (a third of their light gone, no more: whoever fights at the hall's edge was before a black picture)
		float sink = floor_ > 0.5 ? (c_in(f) ? 0.0 : mix(0.66, 0.48, cwet)) : mix(0.5, 0.38, cwet) * (1.0 - near_);
		// (in the dark, wet: the rows of faces one step under the floor, no more)
		if (cwet > 0.0) sink = mix(sink, floor_ > 0.5 ? (c_in(f) ? 0.0 : 0.4) : 0.34 * (1.0 - near_), cwet * cdark);
		// (while the shafts stand in the air, he striking at them, the rows of faces are out of the shade again, pale: one sees what he runs over; each shaft that goes takes of it)
		if (cshow > 0.0 && (floor_ < 0.5 || !c_in(f))) sink *= 1.0 - 0.9 * cshow;
		vec3 cold = vec3(dot(c, vec3(0.3, 0.55, 0.15))) * vec3(0.86, 0.95, 1.2);
		c = mix(c, min(mix(c, cold, 0.45) * (1.0 - sink), mix(vec3(0.34, 0.37, 0.48), vec3(0.66, 0.68, 0.74), cshow)), cgal * step(0.01, sink));
	}
	if (cwet <= 0.0 && floor_ > 0.5 && cflood.w > 0.0 && beam < 0.5 && day < 0.5) {
		vec2 d = f - cflood.xy;
		float r = length(d);
		if (r < cflood.z && r > (1.0 - cflood.w) * cflood.z && f.x > 20.0 && f.x < 46.0 && f.y > 19.0 && f.y < 44.0) {
			// (wet and still running: short bright creases round about him, broken, no two rows alike)
			float crease = r * 1.6 - TIME * 0.7;
			float n1 = fract(sin(floor(crease) * 91.7) * 4375.85);
			float len = fract(atan(d.y, d.x) * r * 0.42 + n1 * 7.0 + TIME * 0.05);
			float bend = 0.5 + 0.22 * sin(atan(d.y, d.x) * 9.0 + n1 * 20.0);
			float off = abs(fract(crease) - bend);
			float on = step(len, 0.16 + 0.22 * n1);
			return on > 0.5 && off < 0.035 ? vec3(0.42, 0.5, 0.64) : (on > 0.5 && off < 0.12 ? vec3(0.06, 0.08, 0.15) : vec3(0.022, 0.026, 0.055));
		}
	}
	if (cwet > 0.0 && beam > 0.5) c = max(c, vec3(0.3, 0.3, 0.3)) * vec3(1.06, 1.0, 0.84) * (c_pool(f) > 0.5 ? 1.3 : 0.9);
	c *= mix(vec3(1.0), cnight, cdark * (1.0 - max(beam, day * 0.8)));
	if (beam > 0.5 && cwet <= 0.0) c *= vec3(1.12, 1.04, 0.86);
	// (HE IS DEAD, AND IT IS DAY IN THE HALL: all of it lighter, and warm; on the floor widest where the window's day lies)
	// (as his page ends: the shade stays blue and deep, and the light goes on over the floor. Beside his great window the day falls through the next one too: the same bars, the same strokes, to where he fell)
	if (cday > 0.0 && floor_ > 0.5 && day < 0.5 && c_in(f) && sunny(f - vec2(0.0, 9.7)) && cday * 1.25 > 0.2 + c_n(f * 1.4)) c = min(c * vec3(3.1, 2.8, 2.2), max(c, vec3(0.72, 0.73, 0.69)));
	else if (cday > 0.0) c = mix(c, min(c * (floor_ > 0.5 ? vec3(1.2, 1.16, 1.06) : vec3(1.3, 1.26, 1.16)), max(c, vec3(0.8, 0.8, 0.76))), cday * (1.0 - 0.8 * day));
	if (cend.z > 0.0 && floor_ > 0.5) {
		// (three hard steps of light on the stones about him, as wide as he is high)
		float q = c_stone(f, cend.xy, 0.5);
		float g_ = dot(c, vec3(0.33));
		vec3 warm = q < 1.15 ? vec3(1.0, 0.97, 0.86) * (0.86 + 0.3 * g_) : (q < 1.85 ? vec3(0.86, 0.77, 0.55) * (0.72 + 0.7 * g_) : vec3(0.56, 0.5, 0.4) * (0.7 + 0.9 * g_));
		if (q < 2.6) c = mix(c, min(warm, vec3(1.0, 0.98, 0.9)), cend.z);
	}
	if (cgrey.w > 0.0) {
		vec2 d = f - cgrey.xy;
		float r = length(d);
		if (r < cgrey.z) {
			float keep = 0.0;
			for (int i = 0; i < 4; i++) {
				if (clee[i].z > 0.0 && r > clee[i].y && r < clee[i].y + 4.5 && abs(sin((atan(d.y, d.x) - clee[i].x) * 0.5)) < clee[i].z * 0.5) keep = 1.0;
			}
			if (cwet > 0.0 && floor_ > 0.5 && c_in(f)) {
				keep = c_lee(f, cgrey.xy);
				float q_ = c_drops(f, cgrey.xy, 1.0);
				if (keep > 0.5) c = c_lee_lit(c, cgrey.w);
				if (q_ > 0.5) return mix(c, q_ > 1.5 ? vec3(0.4, 0.5, 0.62) : vec3(0.02, 0.024, 0.05), cgrey.w);
			}
			// (ash, not soot: the colour goes, the light stays)
			c = mix(c, vec3(dot(c, vec3(0.3, 0.55, 0.15))) * vec3(0.86, 0.86, 0.87) * (cwet > 0.0 ? 1.42 : 1.0), cgrey.w * (1.0 - keep));
		}
	}
	return c;
}
// THE STONES ARE WET (`cwet`, as dark as it is): along a joint the lip of the next stone catches the light, here and there; and what light there is lies in them once more
// below itself, in short strokes that a joint breaks. `t`: this dot's tone, `over`: that of the dot above it (0 to 8); `w`: the dot.
vec3 c_shine(vec3 c, vec2 f, vec2 w, int t, int over, float lit_) {
	float k = cwet * cdark;
	if (k <= 0.0 || lit_ > 0.5 || !c_in(f)) return c;
	bool joint = over < t, ink_ = cflood.w > 0.4 && distance(f, cflood.xy) < cflood.z;
	float wetter = c_n(f * 0.62 + 7.0);
	if (!ink_ && joint && c_n(f * 2.3) > 0.34) c = mix(c, vec3(0.42, 0.53, 0.7), k * (wetter > 0.5 ? 0.85 : 0.45));
	// (the further from the middle of his round floor, the less light is left, ring by ring of the paving)
	float far_ = distance(f, vec2(33.0, 32.0)) + 0.5 * c_n(f * 0.8);
	if (!ink_) c *= 1.0 + k * (far_ < 4.6 ? 0.14 : (far_ < 8.4 ? 0.04 : (far_ < 11.6 ? -0.1 : -0.22)));
	// (long lying ripples of it, that hang together, not dots)
	float dash = 1.0 - c_n(vec2(w.x / 15.0 + 3.0 * sin(floor(w.y / 2.0) * 0.21), floor(w.y / 2.0) * 0.55 - TIME * 0.9)), wob = 0.05 * sin(w.y * 0.45 + TIME * 1.3);
	for (int i = 1; i <= 4; i++) {
		float s = float(i) * 0.42;
		vec2 g = f - vec2(s + wob, s - wob);
		float day = c_in(g) && sunny(g) ? 1.0 : 0.0, look = day > 0.5 ? 0.0 : c_lit(g);
		if (day + look > 0.5 && dash < 0.6 - 0.09 * float(i) + (ink_ ? 0.07 : 0.0)) {
			c = mix(c, day > 0.5 ? vec3(0.62, 0.7, 0.76) : vec3(0.86, 0.76, 0.52), k * (0.58 - 0.09 * float(i)));
			break;
		}
	}
	// (an open face's eyes, straight below where they burn)
	for (int i = 0; i < 3; i++) if (cwide[i].z > 0.0) {
		vec2 d = f - cbeam[i].xy;
		float down = (d.x + d.y) * 0.5, off = abs(d.x - d.y) * 0.5;
		if (down > 0.5 && down < 2.6 && off < 0.34 - 0.07 * down && dash < 0.55) c = mix(c, vec3(1.0, 0.86, 0.55), k * cwide[i].z * (0.75 - 0.22 * down));
	}
	return c;
}
"""
const FLAKED := """
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform vec2 foot = vec2(0.0);
uniform float gone = 0.0;
uniform float dry = 0.0;
uniform float own = 0.0;
uniform sampler2D lights : filter_nearest, repeat_disable;
void fragment() {
	if (cut_off(world)) discard;
	if (own > 0.0) {
		// (IN THE LIGHT: eaten from the fan down, in flakes of a few dots; along the edge it goes along, the paint is lifted and cracked; under it he is still whole)
		int n_ = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
		vec4 o = texelFetch(ink, ivec2(n_, 0), 0);
		vec2 w_ = world - foot, g_ = floor(w_ / vec2(5.0, 4.0) + vec2(0.35 * sin(w_.y * 0.7), 0.0));
		float r_ = fract(sin(dot(g_, vec2(12.9898, 78.233))) * 43758.5453), big_ = fract(sin(dot(floor((w_ + vec2(9.0, 7.0) * vec2(r_ - 0.5, fract(r_ * 7.0) - 0.5) + vec2(4.0 * sin(w_.y * 0.3), 0.0)) / vec2(17.0, 13.0)), vec2(39.3, 11.1))) * 4375.85);
		float left_ = clamp(-w_.y / 146.0, 0.0, 1.0) + 0.1 * (r_ - 0.5) + 0.13 * (big_ - 0.5) + 0.07 * w_.x / 40.0 + 0.012 * max(0.0, abs(w_.x) - 22.0) * step(-34.0, w_.y);
		float edge_ = 1.12 - gone * 1.3 - left_;
		if (edge_ < 0.0) discard;
		vec3 wet_ = min(texelFetch(lights, ivec2(n_, 1), 0).rgb * 1.1, vec3(1.0)), dry_ = texelFetch(lights, ivec2(n_, 2), 0).rgb;
		vec3 q_ = mix(wet_, dry_ * (0.94 + 0.2 * r_), step(big_ * 0.7 + 0.3 * left_, dry));
		if (gone > 0.0 && edge_ < 0.12) q_ = r_ < 0.34 ? vec3(0.05, 0.05, 0.07) : min(q_ * 1.35 + 0.04, vec3(1.0));
		COLOR = vec4(q_, o.a * tint.a);
	} else {
	int no = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	vec4 c = texelFetch(ink, ivec2(no, 0), 0);
	vec2 at = world - foot;
	// (in plates, no two alike: he cracks along their edges, then they are gone from the head down)
	vec2 g = at / vec2(17.0, 21.0), cell = floor(g), mine = cell;
	float d1 = 9.0, d2 = 9.0;
	for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
		vec2 k = cell + vec2(float(x), float(y));
		vec2 o = k + fract(sin(vec2(dot(k, vec2(127.1, 311.7)), dot(k, vec2(269.5, 183.3)))) * 43758.5453);
		float d = distance(g, o);
		if (d < d1) { d2 = d1; d1 = d; mine = k; } else if (d < d2) d2 = d;
	}
	float r = fract(sin(dot(mine, vec2(12.9898, 78.233))) * 43758.5453);
	float high = clamp(-(mine.y * 21.0 + 10.0) / 142.0, 0.0, 1.0);
	if (gone * 1.25 > (1.0 - high) + 0.22 * r) discard;
	c.rgb = mix(c.rgb, mix(vec3(dot(c.rgb, vec3(0.33))), c.rgb, 0.7) + 0.05 + 0.05 * r, dry);
	// (the cracks run down him from the head: a fine line, its lower lip in the light)
	float edge = d2 - d1;
	if (dry * 1.5 - 0.5 * (1.0 - high) > 0.4 * r) c.rgb = edge < 0.055 ? vec3(0.02, 0.022, 0.04) : (edge < 0.1 && g.y > mine.y + 0.5 ? mix(c.rgb, vec3(0.72, 0.68, 0.58), 0.55) : c.rgb);
	COLOR = c * tint;
	}
}
"""
## (`torch`: where the brush's head is, how strong; `torch_c` its colour; `hit`: where he was struck last, how far off it is white, how much)
const LIT := """
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform vec3 torch = vec3(0.0);
uniform vec3 torch_c = vec3(1.0);
uniform vec4 hit = vec4(0.0);
uniform float rim = 0.0;
// (IN THE LIGHT: `own`: how much his colours are the dark hall's own, `ink` is then given so, and no tint lies on them; `look`: a face looks at him: how strong (w), from which
// side of him on the screen (x: -1 its left, 1 its right), where his middle is (y), his foot (z))
uniform float own = 0.0;
uniform vec4 look = vec4(0.0);
float edge_h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
uniform sampler2D lights : filter_nearest, repeat_disable;
#define AIR(o) (texture(TEXTURE, UV + e * (o)).r < 0.002)
void fragment() {
	if (cut_off(world)) discard;
	vec4 c = texelFetch(ink, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0);
	// (ink that is in the air has numbers of its own, the same colours: tools/censor_anew_again_bake.ts)
	bool thrown = texture(TEXTURE, UV).r > 0.5;
	// (the hall's dark is not on him: he is seen first in it)
	c *= vec4(mix(max(tint.rgb, vec3(0.95, 0.98, 1.08) * step(0.01, rim)), vec3(1.0), own), tint.a);
	if (look.w > 0.0) {
		// (half of him: its edge runs down his folds, no line)
		float y_ = floor((look.z - world.y) / 2.0), fold = 5.0 * sin(y_ * 0.13) + 3.0 * sin(y_ * 0.31 + 1.0) + (fract(sin(floor(y_ / 6.0) * 91.7) * 4375.85) - 0.5) * 5.0;
		if ((world.x - look.y) * look.x > fold - 3.0 && fract(sin(dot(floor(world / 2.0), vec2(12.9898, 78.233))) * 43758.5453) < look.w * 1.5) c.rgb = texelFetch(lights, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 1), 0).rgb;
	}
	if (rim > 0.0 && c.a > 0.5 && !thrown) {
		// (a cold light along his edge from above, two of the phone's dots broad; his folds a little out of the black)
		vec2 e = TEXTURE_PIXEL_SIZE;
		// (not on what is thin, nor on the ink he throws: that stays black)
		bool one = (AIR(vec2(-2.0, -2.0)) && !AIR(vec2(9.0, 5.0)) && !AIR(vec2(16.0, 6.0))) || (AIR(vec2(2.0, -2.0)) && !AIR(vec2(-9.0, 5.0)) && !AIR(vec2(-16.0, 6.0)));
				c.rgb = mix(c.rgb, vec3(0.7, 0.84, 1.0), one ? 0.8 * rim : 0.0);
		c.rgb += vec3(0.015, 0.022, 0.045) * rim;
	}
	if (own > 0.0 && c.a > 0.5 && !thrown) {
		// (IN THE LIGHT: a broken white edge all round him, so that he stands off his own ink, black on black. Not on what is thin, nor on the ink he throws)
		vec2 e = TEXTURE_PIXEL_SIZE;
		bool edge_ = false;
		for (int i = 0; i < 8 && !edge_; i++) {
			vec2 d = i < 4 ? vec2(i < 2 ? (i == 0 ? 1.0 : -1.0) : 0.0, i > 1 ? (i == 2 ? 1.0 : -1.0) : 0.0) : vec2(i % 2 == 0 ? 0.8 : -0.8, i < 6 ? 0.8 : -0.8);
			if (AIR(d * 2.0)) edge_ = !AIR(-d * 7.0) && !AIR(-d * 13.0) && !AIR(-d * 18.0);
		}
		if (edge_) {
			// (it breaks where a fold turns away: long pieces, no two alike, fast to him and not to the picture)
			vec2 q = floor((world - look.yz) / vec2(9.0, 11.0) + vec2(0.0, 0.5 * sin((world.x - look.y) * 0.11)));
			float r_ = edge_h(q);
			c.rgb = mix(c.rgb, r_ > 0.34 ? vec3(0.9, 0.95, 1.0) : vec3(0.36, 0.47, 0.64), own * (r_ > 0.34 ? 0.92 : (r_ > 0.14 ? 0.7 : 0.0)));
		}
	}
	c.rgb = mix(c.rgb, struck.rgb, struck.a);
	vec2 at = floor(world / 2.0) * 2.0;
	if (torch.z > 0.0 && c.a > 0.5) {
		// (in three flat steps, strongest on the edge that looks at it)
		vec2 to = torch.xy - at;
		float d = length(to);
		vec2 way_ = to / max(d, 1.0);
		float open_ = 1.0 - step(0.002, texture(TEXTURE, UV + way_ * TEXTURE_PIXEL_SIZE * 5.0).r);
		float k = clamp(1.0 - d / 118.0, 0.0, 1.0) * torch.z;
		k = floor(k * (1.0 + 0.9 * open_) * 4.0 + 0.5) / 4.0;
		c.rgb += torch_c * k * (0.2 + 0.55 * open_ + 0.5 * dot(c.rgb, vec3(0.33)));
	}
	if (hit.w > 0.0) {
		float r = distance(at, hit.xy) + 5.0 * sin(at.x * 0.9) * sin(at.y * 1.3);
		if (r < hit.z) c.rgb = mix(c.rgb, r < hit.z * 0.55 ? vec3(1.0) : vec3(0.78, 0.86, 0.95), hit.w);
	}
	COLOR = c;
}
"""
const EDGE := """
uniform vec2 hero = vec2(0.0);
void fragment() {
	vec2 px = TEXTURE_PIXEL_SIZE * 1.0;
	float here = step(0.002, texture(TEXTURE, UV).r);
	vec2 to = normalize(hero - world);
	float past = step(0.002, texture(TEXTURE, UV + to * px * 2.0).r);
	float k = clamp(1.0 - distance(hero, world) / 290.0, 0.0, 1.0);
	COLOR = vec4(0.42, 0.93, 1.0, here * (1.0 - past) * min(1.0, k * 1.5) * 0.85);
}
"""


func _place():
	var main = m.mgr.main if m.mgr != null else null
	var P = main.get("prison_anew") if main != null else null
	return P if P != null and is_instance_valid(P) and P.get("_sun_img") != null and P.get("_panes") != null and P.get("_all_mats") != null else null


## THE GROUND AND WHAT STANDS LEARN OF IT: a few lines more in their shaders (once, as he comes into the world: nobody waits for it in the fight).
func _teach(P) -> void:
	for M in P._all_mats:
		if _taught.has(M.get_instance_id()):
			continue
		_taught[M.get_instance_id()] = true
		var c: String = M.shader.code
		if c.contains("COLOR = n == 0 ? vec4(0.0) : vec4(texelFetch(tones, ivec2(n, 0), 0).rgb, 1.0);") and c.contains("vec2 f = vec2(w.x / 32.0"):
			c = c.replace("void vertex()", KNOWS + "void vertex()")
			c = c.replace("COLOR = n == 0 ? vec4(0.0) : vec4(texelFetch(tones, ivec2(n, 0), 0).rgb, 1.0);", """
	float beam = c_lit(f);
	int own = n;
	int tt = max(n - 1, 0) % 9;
	bool sun_ = sunny(f);
	bool flat_ = n > 0 && (n - tt - 1 == int(rows.x) || n - tt - 1 == int(rows.z) - 1);
	if (beam > 0.5 && n > 0 && tt < 5) n += min(4, 8 - tt);
	// (the day that came by the other windows is baked into the numbers: it goes with the rest)
	vec3 got = texelFetch(tones, ivec2(n, 0), 0).rgb;
	if (n > 0 && n == own && (n - 1) % 9 >= 5 && !sun_ && beam < 0.5) got = mix(got, texelFetch(tones, ivec2(shaded(n), 0), 0).rgb, max(cdark, cgal));
	vec3 out_ = c_look(got, f, flat_ && sun_ ? 1.0 : 0.0, beam, 1.0);
	if (cwet > 0.0) out_ = c_shine(out_, f, w, tt, max(int(texture(TEXTURE, UV - vec2(0.0, TEXTURE_PIXEL_SIZE.y)).r * 255.0 + 0.5) - 1, 0) % 9, max(beam, sun_ ? 1.0 : 0.0));
	COLOR = n == 0 ? vec4(0.0) : vec4(out_, 1.0);""")
			_mats.append(M)
		elif c.contains("COLOR = vec4(texelFetch(tones, ivec2(n, row), 0).rgb, a);") and c.contains("deep"):
			c = c.replace("void vertex()", KNOWS + "void vertex()")
			c = c.replace("COLOR = vec4(texelFetch(tones, ivec2(n, row), 0).rgb, a);", """vec2 g = vec2(deep / 16.0 + at.x / 32.0, deep / 16.0 - at.x / 32.0) * 0.5;
	COLOR = vec4(row == 1 ? texelFetch(tones, ivec2(n, row), 0).rgb : c_look(mix(texelFetch(tones, ivec2(n, 0), 0).rgb, texelFetch(tones, ivec2(max(n - 1, 0) % 9 >= 5 ? shaded(n) : n, 0), 0).rgb, max(cdark, cgal)), g, 0.0, 0.0, 0.0), a);""")
			_mats.append(M)
		else:
			continue
		M.shader.code = c
	for d in P._deep:
		var c: String = d.material.shader.code
		if not c.contains("cdark"):
			c = c.replace("void vertex()", "uniform float cdark = 0.0;\nvoid vertex()").replace("ivec2(n, 0), 0).rgb, 1.0);", "ivec2(n, 0), 0).rgb * (1.0 - 0.45 * cdark), 1.0);")
			d.material.shader.code = c
			_mats.append(d.material)


func _tell(L) -> void:
	var bm := PackedVector4Array()
	var bw := PackedVector3Array()
	for i in 3:
		if i < L.beams.size():
			var b: Dictionary = L.beams[i]
			var g: Vector2 = Light.GROUPS[int(b["g"])][0]
			bm.append(Vector4(g.x, g.y, b["dir"].x, b["dir"].y))
			bw.append(Vector3(Light.BEAM["near"], Light.BEAM["far"], Light.lies(b)))
		else:
			bm.append(Vector4.ZERO)
			bw.append(Vector3.ZERO)
	var gr := Vector4.ZERO
	var lees := PackedVector3Array()
	var warn := _warns()
	if not L.grey.is_empty() or warn.w > 1.5:
		var c_at := Vector2(warn.x, warn.y) if L.grey.is_empty() else L.grey["at"] as Vector2
		if not L.grey.is_empty():
			gr = Vector4(L.grey["at"].x, L.grey["at"].y, L.grey["r"], L.grey["k"])
		# (of the four groups nearest the hero)
		var near: Array = range(Light.GROUPS.size()).filter(func(g): return Light.whole(g))
		var h: Vector2 = m.mgr.hero.world
		near.sort_custom(func(a, b): return h.distance_squared_to(Light.GROUPS[a][0]) < h.distance_squared_to(Light.GROUPS[b][0]))
		for i in mini(4, near.size()):
			var d: Vector2 = Light.GROUPS[near[i]][0] - c_at
			if not Light.whole(near[i]):
				continue
			var broad: float = 1.05 if Light.GROUPS[near[i]].size() < 3 else float(Light.GROUPS[near[i]][2])
			lees.append(Vector3(d.angle(), d.length(), minf(0.9, 2.0 * broad / maxf(1.0, d.length()))))
	while lees.size() < 4:
		lees.append(Vector3.ZERO)
	var fl := Vector4.ZERO
	if not L.flood.is_empty():
		fl = Vector4(L.flood["at"].x, L.flood["at"].y, L.flood["r"], L.flood["k"])
	for M in _mats:
		M.set_shader_parameter("cdark", L.dark)
		M.set_shader_parameter("cgal", _gal)
		M.set_shader_parameter("cbeam", bm)
		M.set_shader_parameter("cwide", bw)
		M.set_shader_parameter("cgrey", gr)
		M.set_shader_parameter("clee", lees)
		M.set_shader_parameter("cflood", fl)
		if Anew.IN_LIGHT:
			M.set_shader_parameter("cwet", 1.0)
			M.set_shader_parameter("cwarn", warn)
			M.set_shader_parameter("cshow", _show)
			M.set_shader_parameter("cstop", _stops(L))
			M.set_shader_parameter("cend", _end_at(L))
			M.set_shader_parameter("cday", smoothstep(1.7, 2.8, float(L.over)))
			M.set_shader_parameter("cnight", Vector3(SLATE.r, SLATE.g, SLATE.b))


## Which of his great waves is coming, how far on its warning is.
func _warns() -> Vector4:
	var A = m.h2.act
	if m.dead:
		# (he fell in the middle of it: the ground lets go of it stone by stone, as it took it)
		_warned.z = move_toward(_warned.z, 0.0, get_process_delta_time() / 0.5)
		return _warned if _warned.z > 0.0 else Vector4.ZERO
	_warned = _warning(A)
	return _warned


func _warning(A) -> Vector4:
	if not Anew.IN_LIGHT:
		return Vector4.ZERO
	# (the wave runs: before it the ground stays as it was told, till it is there)
	var L = m.h2.light
	for q in [[L.flood, 1.0], [L.grey, 2.0]]:
		if not q[0].is_empty() and float(q[0]["k"]) >= 1.0 and float(q[0]["r"]) < 17.0:
			return Vector4(q[0]["at"].x, q[0]["at"].y, 1.0, q[1])
	if A == null or m.state != "act":
		return Vector4.ZERO
	var a: Dictionary = m.h2.acts()[A["i"]]
	var which: float = {"cens:flood": 1.0, "cens:hush": 2.0}.get(str(a["id"]), 0.0)
	# (and for the moment between his blow and the wave's own first step: the hall was light again for one picture)
	var k := float(A["t"]) / float(a["hit"])
	return Vector4(m.world.x, m.world.y, minf(k, 1.0), which) if which > 0.0 and float(A["t"]) < float(a["hit"]) + 0.12 else Vector4.ZERO


## BOTH IN THE PICTURE, always (IN THE LIGHT; hero.gd look_want): the hero and he, whole, the brush over his head too; the picture goes to one side as little as it must, and further off
## only where they are too far apart for one picture. As he calls the flood it takes in all of his hall. Clear of the bars above, of the buttons below.
const SEE := {"left": 96.0, "right": 96.0, "top": 74.0, "low": 74.0, "least": 0.6, "flood": 0.7}
var _eye_at := Vector2.INF
## (the checks: the picture theirs)
var eye_off := false
func _eye(L, dt: float) -> void:
	var h = m.mgr.hero
	if h == null or not is_instance_valid(h) or h.scene_on or m.waits or m.cine != null or m.state == "sleep" or not h.alive or (m.dead and float(L.over) > 8.5) or h.world.distance_to(m.world) > 26.0:
		_eye_at = Vector2.INF
		return
	var V: Vector2 = m.get_viewport_rect().size
	var c: Vector2 = h.position + Vector2(0, -24)
	var A = m.h2.act
	var flood: bool = not m.dead and (not L.flood.is_empty() and float(L.flood["k"]) > 0.5 or (A != null and int(A["i"]) == m.h2.I_FLOOD))
	var box := Rect2(h.position + Vector2(-26, -66), Vector2(52, 74))
	if not m.h2.hid:
		box = box.merge(m.h2.eye_box(m) if m.h2.has_method("eye_box") else Rect2(m.position + Vector2(-62, -164.0 - float(m.h2.high) * 2.0), Vector2(124, 176)))
	var z := 1.0
	var at := c
	var room := SEE.merged(m.h2.eye_room(), true) if not m.dead and m.h2.has_method("eye_room") else SEE
	if flood:
		z = SEE["flood"]
		at = Iso.to_screen(33.0, 31.5) + Vector2(0, -34)
	else:
		z = clampf(minf((V.x - room["left"] - room["right"]) / box.size.x, (V.y - room["top"] - room["low"]) / box.size.y), room["least"], 1.0)
		z = 1.0 if z > 0.97 else z
	var lo := Vector2(box.end.x - (V.x * 0.5 - room["right"]) / z, box.end.y - (V.y * 0.5 - room["low"]) / z)
	var hi := Vector2(box.position.x + (V.x * 0.5 - room["left"]) / z, box.position.y + (V.y * 0.5 - room["top"]) / z)
	for ax in 2:
		at[ax] = clampf(at[ax], lo[ax], hi[ax]) if lo[ax] <= hi[ax] else (lo[ax] + hi[ax]) / 2.0
	# (eased before the hero's own camera eases it once more: never a jerk)
	var want := at - c
	_eye_at = want if _eye_at == Vector2.INF else _eye_at.lerp(want, 1.0 - exp(-dt * 4.5))
	if _eye_at.length() > 0.6:
		h.look_want = _eye_at
	h.look_zoom_want = z


## WHAT IS HEARD OF HIS END (docs/audit/2026-12-25/sounds/censor/HOW.md): the brush on the floor, he comes off in flakes, the last of him falls, six words go home, each higher.
## [seconds after the last blow, what, how loud, dB]
const HEARD := [[0.4, "censor_brush_falls", -6.0], [1.85, "censor_dry", -4.5], [3.75, "censor_heap", -7.5], [4.0, "censor_word_home_a", -9.5], [4.36, "censor_word_home_b", -9.5],
	[4.72, "censor_word_home_c", -9.5], [5.08, "censor_word_home_d", -9.5], [5.44, "censor_word_home_e", -9.5], [5.8, "censor_word_home_f", -9.5]]
var _heard_to := 0
func _sounds(L) -> void:
	while _heard_to < HEARD.size() and float(L.over) >= float(HEARD[_heard_to][0]):
		m.mgr.sfx.play(HEARD[_heard_to][1], HEARD[_heard_to][2])
		_heard_to += 1


## Whoever stands in his dark hall stands in its wet floor once more, and deeper in the flood; a face's look lights whom it falls on.
func _wet(P, L) -> void:
	var fl := 0.0
	if not L.flood.is_empty():
		fl = float(L.flood["k"]) if m.mgr.hero.world.distance_to(L.flood["at"]) < float(L.flood["r"]) or m.world.distance_to(L.flood["at"]) < float(L.flood["r"]) else 0.0
	P.on_hero = Color(0.55, 0.5, 0.42, 0.0) * L.dark
	P.whet = L.dark * lerpf(0.62, 1.0, fl)
	var bm := PackedVector4Array()
	var bw := PackedVector3Array()
	for i in 3:
		var b = L.beams[i] if i < L.beams.size() else null
		bm.append(Vector4(Light.GROUPS[int(b["g"])][0].x, Light.GROUPS[int(b["g"])][0].y, b["dir"].x, b["dir"].y) if b != null else Vector4.ZERO)
		bw.append(Vector3(Light.BEAM["near"], Light.BEAM["far"], Light.lies(b)) if b != null else Vector3.ZERO)
	for c in P._cast_mats.values():
		c.set_shader_parameter("whet", P.whet)
		c.set_shader_parameter("cbeam", bm)
		c.set_shader_parameter("cwide", bw)
	if not P.look_way.is_valid():
		P.look_way = func(w: Vector2) -> Vector2:
			if is_instance_valid(m) and not m.dead:
				for b in L.beams:
					if Light.along(b, w, 0.2) >= 0.0:
						return b["dir"]
			return Vector2.ZERO
	if not P.looked.is_valid():
		P.looked = func(w: Vector2) -> bool: return is_instance_valid(m) and not m.dead and L.lit(w)


## Whom each look meets first, he or the hero: it stops there (kept with it: `stop`, how far along; `at`, where; censor_fight_marks.gd _beam).
func _stops(L) -> PackedVector4Array:
	var out := PackedVector4Array()
	for i in 3:
		var to := Vector4.ZERO
		if i < L.beams.size():
			var b: Dictionary = L.beams[i]
			b.erase("stop")
			var who: Array = [m.mgr.hero.world] if m.mgr.hero.alive else []
			if not m.dead and not m.h2.hid and float(m.h2.high) < 6.0:
				who.append(m.world)
			for w: Vector2 in who:
				var u: float = Light.along(b, w, 0.12)
				if u >= 0.0 and u < float(b.get("stop", INF)):
					b["stop"] = u
					b["at"] = w
			if b.has("stop"):
				# (it falls about him as wide as it goes, a moment after it finds him)
				b["pool"] = move_toward(float(b.get("pool", 0.0)), 1.0, get_process_delta_time() / 0.14)
				to = Vector4(b["at"].x, b["at"].y, float(b["pool"]) * Light.lies(b), 0.0)
			else:
				b["pool"] = 0.0
		out.append(to)
	return out


## The place his picture's foot is at as he dies (the last blow has thrown it a little), and how strong the light on it.
func _end_at(L) -> Vector4:
	if not m.dead or float(L.over) < 0.0:
		return Vector4.ZERO
	var q: Vector2 = m._sprite.global_position
	return Vector4((q.x / 32.0 + q.y / 16.0) / 2.0, (q.y / 16.0 - q.x / 32.0) / 2.0, smoothstep(0.5, 1.15, float(L.over)) * (1.0 - smoothstep(2.9, 3.9, float(L.over))), 0.0)


## HIS LIST OF COLOURS AS IT IS NOW: the day's, the dark hall's, or on the way from the one to the other (all of him, and himself in the wet floor).
static var _two: Array = []
var _inks: ImageTexture = null
var _inks_k := -1.0
func _colours(k: float) -> Texture2D:
	if _two.is_empty():
		_two = [(load(INK) as Texture2D).get_image(), (load(LIGHTS) as Texture2D).get_image()]
	k = snappedf(k, 0.05)
	if k != _inks_k:
		_inks_k = k
		var img := Image.create(256, 1, false, Image.FORMAT_RGBA8)
		for i in 256:
			var a: Color = _two[0].get_pixel(i, 0)
			var b: Color = _two[1].get_pixel(i, 0)
			img.set_pixel(i, 0, Color(a.lerp(b, k), a.a))
		if _inks == null:
			_inks = ImageTexture.create_from_image(img)
		else:
			_inks.update(img)
	return _inks


## Whose look is on him, and from which side: [strength, side].
func _look_on(L) -> Vector2:
	# (up on the rows he stands in the very shaft he is striking out: it falls on him from our left till it is gone, and between two of them he is dark)
	var A = m.h2.act
	if A != null and int(A["i"]) == m.h2.I_LIGHT and int(A.get("ph", 0)) == 1 and A.has("order") and int(A["n"]) < A["order"].size():
		var left: float = 1.0 - _gone[int(A["order"][int(A["n"])])]
		if left > 0.0:
			return Vector2(minf(1.0, left * 1.4) * L.shown, -1.0)
	for b in L.beams:
		var o := Light.lies(b)
		var d: Vector2 = m.world - Light.GROUPS[int(b["g"])][0]
		if o > 0.3 and absf(d.cross(b["dir"])) < lerpf(float(Light.BEAM["near"]), float(Light.BEAM["far"]), d.length() / float(Light.BEAM["long"])) + 0.25 and d.dot(b["dir"]) > 0.2:
			return Vector2(o, -1.0 if Iso.to_screen(d.x, d.y).x >= 0.0 else 1.0)
	return Vector2.ZERO


func _process(dt: float) -> void:
	if m == null or not is_instance_valid(m):
		queue_free()
		return
	if m.h2 == null or m.h2.get("light") == null:
		return
	var L = m.h2.light
	if m.dead and float(L.over) >= 0.0:
		# (he fell with the flood standing: it falls with him)
		if m.has_meta("flood_wall"):
			m.get_meta("flood_wall").queue_free()
			m.remove_meta("flood_wall")
		L.over += dt
		# (dying he turns to us, all the faces about him: an eighth at a time, no whirl; from then on he stays so)
		# (what he leaves is not seen before his end has played)
		if Anew.IN_LIGHT and float(L.over) < 0.3 and m.mgr.loot != null:
			# (held as the loot holds it itself, loot.gd boss_drops, but for as long as his end is)
			for d in m.mgr.loot._drops:
				var n = d.get("node")
				if n != null and is_instance_valid(n) and not n.has_meta("censor_end") and d["at"].distance_to(m.world) < 7.0:
					n.set_meta("censor_end", true)
					n.visible = false
					d["held"] = true
					d["age"] = float(L.over) - m.h2.quiet()
		if Anew.IN_LIGHT and float(L.over) < 0.75:
			m.face = m.face.rotated(clampf(m.face.angle_to(Vector2(1, 1)), -5.0 * dt, 5.0 * dt)).normalized()
		L.step(dt, m.world, false)
		if float(L.over) > 1.3:
			for b in L.beams:
				if float(b["shut"]) < 0.0:
					b["shut"] = 0.0
		if float(L.over) > 1.6:
			L.beams = []
		if Anew.IN_LIGHT:
			_sounds(L)
	_self(L)
	if Anew.IN_LIGHT:
		if not eye_off:
			_eye(L, dt)
		# (on his wet slate the hero's blows leave no cracks with legs: beside his ink they were spiders. Off again as the floor is left: fx.gd)
		var F = m.mgr.main.get("fx") if m.mgr.main != null else null
		if F != null and is_instance_valid(F) and not F.clean_floor:
			F.clean_floor = true
			F.stones = PackedColorArray([Color("#39455f"), Color("#53617f"), Color("#7486a4")])
	var P = _place()
	if P == null:
		return
	_teach(P)
	if _whole == null:
		_whole = _torn(P._sun_img) if Anew.IN_LIGHT else _window(P._sun_img)
		_draw_strips(P)
	_gal = move_toward(_gal, 1.0 if not m.waits and not m.dead and m.cine == null else 0.0, dt / (1.0 if not m.dead else 2.0))
	# (shadows on his lit floor are pale: what is black there is ink)
	for c in P._cast_mats.values():
		c.set_shader_parameter("shade", Vector3(0.14, 0.17, 0.35).lerp(Vector3(0.42, 0.45, 0.52), _gal * (1.0 if not Anew.IN_LIGHT else 1.0 - L.dark)))
	if _shade0 == null:
		_shade0 = P.in_shade
		_light0 = P.in_light
	P.in_shade = (_shade0 as Color).lerp((_shade0 as Color) * (STANDS_IN if Anew.IN_LIGHT else NIGHT.lerp(Color.WHITE, 0.45)), L.dark)
	if Anew.IN_LIGHT:
		_wet(P, L)
		# (the pool of ink he stands in is his ring: shadows.gd draws none)
		if not m.has_meta("own_ring"):
			m.set_meta("own_ring", true)
	if not m.dead:
		_show = move_toward(_show, float(L.shown) * (0.25 + 0.75 * L.shafts.reduce(func(a, b): return a + float(b), 0.0) / Light.SHAFTS), dt / 0.5)
	elif _gal <= 0.0:
		# (he fell as the shafts stood in the air: the rows of faces come out of the shade with the day, they do not drop into it for a picture first)
		_show = 0.0
	_tell(L)
	if m.dead:
		_day(P, L, dt)
		return
	_strips(P, L, dt)
	if L.night:
		if _panes_were.is_empty():
			for q in P._panes:
				_panes_were[q["q"][0]] = float(q["k"])
			_panes_left = P._panes.filter(func(q): return float(q["k"]) <= 0.0 and q["mid"].distance_to(m.world) < 24.0)
			_panes_left.sort_custom(func(a, b): return a["mid"].distance_squared_to(m.world) < b["mid"].distance_squared_to(m.world))
			_panes_left = _panes_left.slice(0, 8)
		_next -= dt
		if _next <= 0.0 and not _panes_left.is_empty():
			_next = 0.35
			_panes_left.pop_front()["k"] = 0.01
	elif not _panes_were.is_empty():
		_clears(P, dt)


## THE LIGHT IS BACK (act2/censor_sculptures.gd `_dawn`): the ink runs off the other windows too, those it was not on before he struck out the light. (The hall's own clock lets it run on, faces_anew.gd `_blind`, and tells its
## shaders of it while it does.)
func _clears(P, dt: float) -> void:
	_panes_left = []
	var on := false
	for q in P._panes:
		if _panes_were.get(q["q"][0], 1.0) == 0.0 and float(q["k"]) > 0.0:
			q["k"] = float(q["k"]) - dt / 0.8 - dt / 2.2
			if float(q["k"]) <= 0.02:
				q["k"] = 0.0
			else:
				on = true
	if not on:
		_panes_were = {}
		P._tell_all()


## The strips of the day on the floor: those of shafts struck out go, a hair of the brush at a time.
func _strips(P, L, dt: float) -> void:
	var was: Array = _gone.duplicate()
	for i in Light.SHAFTS:
		_gone[i] = move_toward(_gone[i], 1.0 - float(L.shafts[i]), dt / 0.4)
	if was == _gone and not _moved(P):
		return
	_draw_strips(P)


## Whether the day has gone on so far over the floor that the busts' shades in it are laid anew (a few times a minute).
var _sun_at := Vector2.INF
func _moved(P) -> bool:
	return Anew.IN_LIGHT and P._sun_now.w > 0.0 and _gone.any(func(g): return g < 1.0) and _sun_at.distance_to(Vector2(P._sun_now.x, P._sun_now.y)) > 0.12


## HIS WINDOW ON THE FLOOR: five panes side by side, a pointed arch over all of them, broad bars between and one across. Nothing else.
static func _window(was: Image) -> Image:
	var W: int = was.get_width()
	var H: int = was.get_height()
	var img := Image.create(W, H, false, Image.FORMAT_R8)
	for y in H:
		# (0 at its foot, 1 at its point)
		var v := (y + 0.5) / H
		var half := 0.5 if v < 0.55 else 0.5 * sqrt(maxf(0.0, 1.0 - pow((v - 0.55) / 0.45, 2.0)))
		if absf(v - 0.55) < 0.011 or v < 0.02 or v > 0.985:
			continue
		for x in W:
			var u := (x + 0.5) / W
			if absf(u - 0.5) > half - 0.01:
				continue
			var pane := fposmod(u * Light.SHAFTS, 1.0)
			if pane > 0.05 and pane < 0.95:
				img.set_pixel(x, y, Color(1, 0, 0))
	return img


## THE DAY AS HIS PAGE HAS IT (IN THE LIGHT): the hall's own, his great window with its bars, his brush's strokes lying over the glass and their shade over the floor; its rim torn.
static func _torn(was: Image) -> Image:
	var W: int = was.get_width()
	var H: int = was.get_height()
	var img: Image = was.duplicate()
	for y in H:
		# (from either side of it as far as its glass goes, a hair of the brush at a time, some long)
		var v := (y + 0.5) / H
		var half := W * (0.5 if v < 0.7 else 0.5 * sqrt(maxf(0.0, 1.0 - pow((v - 0.7) / 0.3, 2.0))))
		for sd in 2:
			var h := _h1(y / 2, 31 + sd)
			var bite := int(2.0 + 5.0 * _h1(y / 9, 41 + sd) + (15.0 * h if _h1(y / 2, 51 + sd) > 0.72 else 4.0 * h))
			img.fill_rect(Rect2i(maxi(0, int(W * 0.5 - half)) if sd == 0 else mini(W, int(W * 0.5 + half)) - bite, y, bite, 1), Color(0, 0, 0))
	for x in W:
		var h := _h1(x / 2, 61)
		img.fill_rect(Rect2i(x, 0, 1, int(3.0 + 9.0 * _h1(x / 11, 62) + (22.0 * h if _h1(x / 2, 63) > 0.7 else 5.0 * h))), Color(0, 0, 0))
	return img


static func _h1(i: int, j: int) -> float:
	return fposmod(sin(float(i) * 127.1 + float(j) * 311.7 + 74.7) * 43758.5453, 1.0)


## THE BUSTS' OWN SHADES IN IT: each bust that stands in the light throws its post, its shoulders and its head, away from the window, longer than it is high.
const LONGER := 1.7
func _bust_shades(P, img: Image) -> void:
	var S: Vector4 = P._sun_now
	# (things throw shadows of their own: act2/censor_busts.gd)
	if S.w <= 0.0 or Light.GROUPS[0].size() > 2:
		return
	var W: int = img.get_width()
	var H: int = img.get_height()
	var w: float = W / float(P._sun["w"])
	var h: float = H / float(P._sun["h"])
	for g in Light.GROUPS:
		for f in g[1]:
			var zz := (float(f[0]) - S.x) / 1.25
			var x := (float(f[1]) + 0.52 * zz - S.y) * w + W * 0.5
			var y := (zz - S.z) * h
			var tall := float(f[2]) * LONGER * h
			if x < -20.0 or x > W + 20.0 or y > H or y + tall < 0.0:
				continue
			# (row by row from its foot out: a post, the breast on it, a neck, a head)
			for n in int(tall):
				var u := n / tall
				var b := 0.13 if u < 0.42 else (0.17 + 0.17 * sin(PI * minf(1.0, (u - 0.42) / 0.36)) if u < 0.72 else (0.1 if u < 0.77 else 0.17 * sqrt(maxf(0.0, 1.0 - pow((u - 0.88) / 0.12, 2.0)))))
				img.fill_rect(Rect2i(int(x - b * w), int(y + n), maxi(1, int(2.0 * b * w)), 1), Color(0, 0, 0))


func _draw_strips(P) -> void:
	var W: int = _whole.get_width()
	var H: int = _whole.get_height()
	var img: Image = _whole.duplicate()
	for i in Light.SHAFTS:
		if _gone[i] <= 0.0:
			continue
		var x0 := int(W * float(i) / Light.SHAFTS)
		var x1 := int(W * float(i + 1) / Light.SHAFTS)
		for y in range(0, H, 3 if not Anew.IN_LIGHT else 2):
			var hair := fposmod(sin(y * 12.9898 + i) * 43758.5453, 1.0)
			if Anew.IN_LIGHT:
				# (it takes a real piece of the day: what is left beside it has the edge of a dry brush)
				var e0 := x0 + (int(9.0 * (_h1(y / 2, 71 + i) - 0.5) + 8.0 * (_h1(y / 16, 81 + i) - 0.5)) if i > 0 else 0)
				var e1 := x1 + (int(9.0 * (_h1(y / 2, 72 + i) - 0.5) + 8.0 * (_h1(y / 16, 82 + i) - 0.5)) if i < Light.SHAFTS - 1 else 0)
				var n := int((e1 - e0) * clampf(_gone[i] * 1.5 - 0.5 * hair, 0.0, 1.0)) if _gone[i] < 1.0 else e1 - e0
				if n > 0:
					img.fill_rect(Rect2i(e0, y, n, mini(2, H - y)), Color(0, 0, 0))
				continue
			var run := int((x1 - x0) * clampf(_gone[i] * 1.5 - 0.5 * hair, 0.0, 1.0)) if _gone[i] < 1.0 else x1 - x0
			if run > 0:
				img.fill_rect(Rect2i(x0, y, run, mini(3, H - y)), Color(0, 0, 0))
	if Anew.IN_LIGHT:
		_bust_shades(P, img)
		_sun_at = Vector2(P._sun_now.x, P._sun_now.y)
	P._sun_img = img
	(P._sun_pic as ImageTexture).update(img)


## IT IS DAY AGAIN: the ink lets go of everything.
func _day(P, L, dt: float) -> void:
	var t: float = L.over
	if not _told and t > 0.5:
		_told = true
		var faces: Array = P._drip.filter(func(f): return Vector2(float(f[0]), float(f[1])).distance_to(m.world) < 15.0)
		faces.shuffle()
		for i in mini(44, faces.size()):
			var f: Array = faces[i]
			var o := Vector2(float(f[0]), float(f[1]))
			P._falls.append({"a": Vector3(o.x + 0.2, o.y + 0.2, float(f[2])), "b": Vector3(o.x + 0.8, o.y + 0.8, 0.0), "t": -0.03 * i, "n": 9})
	_clean(P, smoothstep(0.55, 1.7, t))
	# (and stands in the air of it, shaft beside shaft)
	if Anew.IN_LIGHT:
		L.shown = maxf(move_toward(L.shown, 0.0, dt / 0.7), smoothstep(1.9, 2.8, t) * (1.0 - smoothstep(6.0, 9.0, t)) * 0.8)
	if t > 1.7 and _gone.any(func(g): return g > 0.0):
		for i in Light.SHAFTS:
			_gone[i] = maxf(0.0, _gone[i] - dt / 0.8)
		_draw_strips(P)
	if t > 1.7 and not _day_back:
		_day_back = true
		for q in P._panes:
			if _panes_were.has(q["q"][0]) and q["mid"].distance_to(m.world) < 26.0:
				q["k"] = 0.0
		P._tell_all()


## Every number of the place that is ink, `k` of the way to the marble under it.
func _clean(P, k: float) -> void:
	if k <= 0.0 or _ink.size() == 1:
		return
	var img: Image = P._tones.get_image()
	var r: Dictionary = P.head["more"]["rows"]
	if _ink.is_empty():
		for i in 9:
			_ink.append([img.get_pixel(int(r["ink"]) + 1 + i, 0), img.get_pixel(int(r["marble"]) + 1 + i, 0)])
	for i in 9:
		img.set_pixel(int(r["ink"]) + 1 + i, 0, (_ink[i][0] as Color).lerp(_ink[i][1], k))
	(P._tones as ImageTexture).update(img)
	if k >= 1.0:
		_ink = [0]


## What he himself looks like: gone, his edge; dead, dry and in flakes.
func _self(L) -> void:
	var s: Sprite2D = m._sprite
	if s == null or m.art == null or m.art.name != Anew.DRAWN:
		return
	var st = s.get_meta("strokes") if s.has_meta("strokes") else null
	if st != null and is_instance_valid(st):
		# (his drawn page has nothing hanging in the air about him: IN THE LIGHT they are not there)
		st.visible = not m.h2.hid and not Anew.IN_LIGHT
		if st._back != null:
			st._back.visible = st.visible
	if m.h2.hid:
		# (his own picture is hidden: this is his edge, as the one he would show has it)
		if _ghost == null:
			_ghost = Sprite2D.new()
			_ghost.material = Anew.All.ink(load(INK), EDGE)
			m.add_child(_ghost)
		_ghost.visible = true
		_ghost.texture = s.texture
		_ghost.offset = s.offset
		_ghost.scale = s.scale
		_ghost.position = s.position
		_ghost.centered = s.centered
		_ghost.flip_h = s.flip_h
		_ghost.material.set_shader_parameter("hero", Iso.to_screen(m.mgr.hero.world.x, m.mgr.hero.world.y) - Vector2(0, 40))
	elif _ghost != null:
		_ghost.visible = false
	if not m.dead:
		if _lit == null:
			_lit = Anew.All.ink(load(INK), LIT)
			s.material = _lit
		var H = m.h2.held
		var k := 0.0
		if H != null and float(H["in"]) <= 0.0:
			k = 0.85 + 0.15 * sin(m.h2.clock * 19.0) + (0.5 if float(H["glow"]) > 0.0 else 0.0)
			var col: Color = Marks.Word.colour(H["w"])
			if float(H["glow"]) > 0.0:
				col = col.lerp(Color.WHITE, 0.4)
			_lit.set_shader_parameter("torch_c", Vector3(col.r, col.g, col.b))
		var b: Vector2 = m.to_global(s.position + Anew.brush(m) + Vector2(0, 0)) if H != null else Vector2.ZERO
		_lit.set_shader_parameter("torch", Vector3(b.x, b.y, k))
		if Anew.IN_LIGHT:
			_lit.set_shader_parameter("ink", _colours(L.dark))
			_lit.set_shader_parameter("lights", load(LIGHTS))
			_lit.set_shader_parameter("own", L.dark)
			var on := _look_on(L)
			_lit.set_shader_parameter("look", Vector4(on.y, m.global_position.x, m.global_position.y, on.x))
		_lit.set_shader_parameter("rim", 0.0 if Anew.IN_LIGHT else _gal * L.dark)
		# (where the blade lands: on his side that is toward the hero, at the hero's own height: a third of him at the most)
		var since: float = m.struck_t
		var from: Vector2 = Iso.to_screen(m.mgr.hero.world.x, m.mgr.hero.world.y) - m.position
		var at: Vector2 = m.to_global(s.position + Vector2(clampf(from.x * 0.6, -20.0, 20.0), clampf(from.y * 0.35, -10.0, 8.0) - 46.0))
		_lit.set_shader_parameter("hit", Vector4(at.x, at.y, 23.0, clampf(1.0 - since / 0.13, 0.0, 1.0)))
	if m.dead and float(L.over) >= 0.0:
		if _flaked == null:
			_flaked = Anew.All.ink(load(INK), FLAKED)
			s.material = _flaked
		if Anew.IN_LIGHT:
			_flaked.set_shader_parameter("own", 1.0)
			_flaked.set_shader_parameter("lights", load(LIGHTS))
		_flaked.set_shader_parameter("foot", s.global_position if Anew.IN_LIGHT else Iso.to_screen(m.world.x, m.world.y))
		_flaked.set_shader_parameter("dry", smoothstep(1.5, 2.4, float(L.over)))
		_flaked.set_shader_parameter("gone", clampf((float(L.over) - Marks.FLAKES[0]) / (Marks.FLAKES[1] - Marks.FLAKES[0]), 0.0, 1.0))
		if float(L.over) > Marks.FLAKES[1] + 0.05:
			s.visible = false
