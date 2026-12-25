## THE FEN'S WATER AS THE OWNER PICKED IT (floor 10; the Drowned Eye's fight and entrance; docs/audit/2026-12-24/eye-look/approved.jpg), on with EYE_FIGHT. Violet dusk in
## long level strokes (`strokes`, tools/eye3d/sea.py), weed adrift; whatever stands in it stands in it upside down (eye_feast_draw.gd `twin`), has rings round it and a
## thin line at its edge (`touch`).
## HIS LIGHT IS HIS EYE: over the water (`lamp`) its gold lies on it, deep green far off, gold near, torn on the ripples; under it (`glow`) it shines up through it.
## HE DRINKS (`drinks`): strokes, rings and weed all run to his mouth, and the level falls down the stone's side (`sunk`).
## solid_place.gd takes SEA in place of its own; the ground gives its water free, so that all of it is one sheet and the mirrors lie on it.
extends RefCounted

static var ON := false
const MOST := 14
## HE DRINKS in three great gulps: over four seconds from when his mouth is open till it is dry (eye_feast.gd DRINK has the names).
const DRINK := {"split": 0.9, "sink": 5.2, "lie": 6.8, "back": 7.9, "cross": 1.6, "gap": 0.9, "first": 7.45, "second": 7.85, "long": 10.9, "pull": 3.1}
## (how far the water goes down along the stone's wall till it is gone, dots)
const FALLS := 84.0

const SEA := """
uniform sampler2D tones : filter_nearest;
uniform sampler2D net : filter_linear, repeat_enable;
uniform sampler2D bed : filter_nearest;
uniform sampler2D strokes : filter_nearest, repeat_enable;
uniform vec4 glow = vec4(0.0);
uniform vec4 eye = vec4(0.0);
uniform vec4 lamp = vec4(0.0);                   // his eye over the water: lengths from the stone's middle; w how bright
uniform float falls = 1.0;                       // how much of that comes to the water (0: his eye lies on the stone, the stone has it all)
uniform float t = 0.0;
uniform vec2 way = vec2(1.0, 0.0);
uniform ivec4 rows = ivec4(0);
uniform vec2 moon = vec2(0.0);
uniform vec4 stone = vec4(0.0, 0.0, -1.0, 0.0);  // his stone's middle, half its width and depth, in dots; its wall's height is `wall`
uniform float wall = 25.0;
uniform float whole = 1.0;                       // 0: only an island of it is left
uniform vec4 touch[14];                          // what stands in the water: where, half how wide, how hard it stirs it (over 1.5: he, and how much wider than deep)
uniform int touched = 0;
uniform float solid = 0.0;                       // 1: nothing is bitten out of the stone
uniform int cut = 0;                             // what is bitten out of it (eye_feast_draw.gd: tiles of the stone)
uniform vec4 cuts[4];
uniform float sunk = 0.0;                        // how far the water has gone down along the wall, in dots
uniform vec4 rings[12];                          // RINGS OF LIGHT that run out from him and his arm: where, how far, how strong (0: none)
uniform vec4 hill = vec4(0.0);                   // the water lifted over him: where, how high (dots; under 0: a hollow), how much of his light is in it
uniform vec2 hill_r = vec2(1.0);                 // how far it goes across and toward us
uniform vec4 drinks = vec4(0.0);                 // his mouth, how hard he draws (0 to 1), how far it has run
#include "res://scripts/act1/eye_stone.gdshaderinc"
#include "res://scripts/act1/eye_rose.gdshaderinc"
uniform vec4 sears = vec4(0.0);                  // where his laser burns: a second light, pink, as `lamp`
const vec3 DUSK[9] = vec3[](vec3(0.094, 0.082, 0.184), vec3(0.114, 0.102, 0.216), vec3(0.145, 0.129, 0.259), vec3(0.180, 0.165, 0.306), vec3(0.227, 0.208, 0.361), vec3(0.282, 0.263, 0.420), vec3(0.353, 0.329, 0.494), vec3(0.447, 0.420, 0.580), vec3(0.541, 0.518, 0.651));
const vec3 WEED[9] = vec3[](vec3(0.071, 0.110, 0.165), vec3(0.094, 0.165, 0.204), vec3(0.125, 0.235, 0.235), vec3(0.173, 0.314, 0.259), vec3(0.243, 0.400, 0.275), vec3(0.345, 0.494, 0.298), vec3(0.486, 0.596, 0.337), vec3(0.651, 0.706, 0.424), vec3(0.839, 0.839, 0.604));
const vec3 GOLD[27] = vec3[](vec3(0.078, 0.133, 0.227), vec3(0.086, 0.161, 0.247), vec3(0.098, 0.196, 0.271), vec3(0.114, 0.227, 0.290), vec3(0.141, 0.267, 0.306), vec3(0.188, 0.314, 0.322), vec3(0.267, 0.369, 0.337), vec3(0.384, 0.439, 0.361), vec3(0.533, 0.533, 0.408), vec3(0.098, 0.180, 0.251), vec3(0.129, 0.224, 0.267), vec3(0.180, 0.275, 0.278), vec3(0.259, 0.329, 0.286), vec3(0.369, 0.388, 0.290), vec3(0.502, 0.463, 0.298), vec3(0.659, 0.557, 0.322), vec3(0.808, 0.675, 0.384), vec3(0.925, 0.808, 0.541), vec3(0.227, 0.220, 0.227), vec3(0.329, 0.282, 0.227), vec3(0.455, 0.353, 0.224), vec3(0.596, 0.443, 0.227), vec3(0.737, 0.545, 0.243), vec3(0.863, 0.655, 0.282), vec3(0.953, 0.765, 0.361), vec3(0.992, 0.863, 0.510), vec3(1.000, 0.945, 0.737));
const vec3 WALL[9] = vec3[](vec3(0.098, 0.090, 0.180), vec3(0.145, 0.137, 0.247), vec3(0.200, 0.196, 0.314), vec3(0.267, 0.263, 0.380), vec3(0.345, 0.341, 0.447), vec3(0.435, 0.431, 0.514), vec3(0.553, 0.545, 0.592), vec3(0.698, 0.682, 0.690), vec3(0.863, 0.835, 0.808));
const vec3 LAMP[9] = vec3[](vec3(0.329, 0.165, 0.188), vec3(0.510, 0.251, 0.196), vec3(0.690, 0.361, 0.204), vec3(0.847, 0.502, 0.243), vec3(0.949, 0.651, 0.329), vec3(1.000, 0.784, 0.463), vec3(1.000, 0.878, 0.620), vec3(1.000, 0.941, 0.784), vec3(1.000, 0.980, 0.910));
float hh(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
float threads(vec2 q) {
	vec2 p = q * vec2(1.0, 1.9);
	return texture(net, (p + vec2(t * 15.0, t * 7.0)) / 640.0).r;
}
/** How much of his eye's light comes to a flat place, as painted: 0 to about 1. */
float shone_by(vec4 l, vec2 q, float high) {
	if (l.w < 0.01) return 0.0;
	vec2 d = (q - stone.xy) / 1.202;
	vec3 v = (l.xyz - vec3(d.x, high, (d.y + high * 0.8660254) * 2.0)) / 44.0;
	float d2 = max(0.6, dot(v, v));
	return d2 > 900.0 ? 0.0 : max(0.0, v.y) * inversesqrt(d2) / d2 * 65.86 * l.w;
}
float shone(vec2 q, float high) { return shone_by(lamp, q, high); }
int lit(vec2 q, float n) {
	// (from under the water only what stands beside him has some of his light; from over it: `gilt`)
	int a = 0;
	// (never on the stone, not on its rim, not on its wall, not in its cracks: the owner's word of 25 December, "I don't like that the glow from the eye shows through the platform")
	if (stone.z > 0.0 && abs(q.x - stone.x) < stone.z + 4.0 && q.y - stone.y > -stone.w - 4.0 && q.y - stone.y < stone.w + wall + 2.0) return 0;
	if (glow.w > 0.03) {
		float e = glow.w - length((q - glow.xy) / vec2(150.0, 84.0)) + (n - 0.42) * 0.1;
		a = max(a, e < 0.0 ? 0 : e < 0.3 ? 1 : e < 0.6 ? 2 : 3);
	}
	return a;
}
/** HIS GOLD on what stands: a dot of the place's own ink, lit as the approved picture's stone is: a tone or two lighter, its colour gone over to his. */
const vec3 HIS[27] = vec3[](vec3(0.094, 0.133, 0.196), vec3(0.125, 0.188, 0.227), vec3(0.173, 0.251, 0.259), vec3(0.243, 0.322, 0.282), vec3(0.329, 0.400, 0.306), vec3(0.447, 0.494, 0.329), vec3(0.588, 0.596, 0.376), vec3(0.745, 0.722, 0.494), vec3(0.886, 0.839, 0.651), vec3(0.157, 0.165, 0.188), vec3(0.243, 0.235, 0.204), vec3(0.361, 0.322, 0.212), vec3(0.494, 0.416, 0.227), vec3(0.627, 0.510, 0.251), vec3(0.761, 0.612, 0.290), vec3(0.878, 0.722, 0.369), vec3(0.953, 0.824, 0.502), vec3(0.988, 0.922, 0.690), vec3(0.275, 0.196, 0.173), vec3(0.400, 0.282, 0.173), vec3(0.549, 0.384, 0.188), vec3(0.698, 0.494, 0.212), vec3(0.831, 0.604, 0.243), vec3(0.933, 0.714, 0.306), vec3(0.988, 0.816, 0.408), vec3(1.000, 0.894, 0.573), vec3(1.000, 0.957, 0.784));
vec3 gilt(vec3 c, vec2 q, float n) {
	if (lamp.w < 0.01 && sears.w < 0.01 || stone.z < 0.0) return c;
	// (each of the paving's setts takes it whole, so that its border runs along the joints)
	vec2 d = q - stone.xy, s = floor(vec2(d.x + 2.0 * d.y, d.x - 2.0 * d.y) / 33.0);
	vec2 o = stone.xy + vec2((s.x + s.y + 1.0) * 16.5, (s.x - s.y) * 8.25);
	if (laid.w > 0.5) {
		// (the very setts that are painted: eye_stone.gd)
		s = vec2(sett_at(d / vec2(45.2548, 22.6274)));
		vec2 w = (s + 0.5 - laid.xy) / laid.z;
		o = stone.xy + vec2((w.x - w.y) * 32.0, (w.x + w.y) * 16.0);
	}
	vec2 on = abs(d.x) < stone.z && abs(d.y) < stone.w ? o : q;
	float one = shone(on, 0.0), two = shone_by(sears, on, 0.0), pink = two > one ? 1.0 : rose;
	float g = log2(1.0 + 9.0 * max(one, two)) / 6.3 + (hh(s + 40.0) - 0.5) * 0.045;
	// (it falls ON his stone from over it, on the nearest setts, as in the picture the owner said yes to: never a sheet of it, as if it came through)
	int z = g > 0.565 ? 2 : g > 0.49 ? 1 : g > 0.365 ? 0 : -1;
	if (z < 0) return c;
	int k = clamp(int(dot(c, vec3(0.3, 0.59, 0.11)) * 14.5) + z + 1, 0, 8);
	return mix(c * 1.08, rosy(HIS[z * 9 + k] * mix(1.0, 0.76, pink), pink), (z == 2 ? 0.62 : z == 1 ? 0.54 : 0.40) * mix(1.0, 0.66, pink));
}
/** (the ground's own water: never seen, it lies free over the one sheet) */
vec3 open_water(vec2 q0, float n, int st) { return DUSK[3]; }
/** Whether the stone is still there at a place of its edge (dots from its middle). */
bool stands(vec2 s) {
	vec2 p = clamp(s / vec2(45.2548, 22.6274) + vec2(8.5, 5.5), vec2(0.05), vec2(16.95, 10.95));
	for (int i = 0; i < min(cut, 4); i++) if (length((p - cuts[i].xy) / cuts[i].zw) < 1.06) return false;
	return true;
}
/** Whether his stone's paving, or its landing, lies at a place (dots from its middle). */
bool top(vec2 s) {
	vec2 p = s / vec2(45.2548, 22.6274);
	if (abs(p.x) < 1.1 && p.y > 5.0) return p.y < 9.1;
	if (abs(p.x) > 8.5 || abs(p.y) > 5.5 || !sett(p)) return false;
	p += vec2(8.5, 5.5);
	for (int i = 0; i < min(cut, 4); i++) if (length((p - cuts[i].xy) / cuts[i].zw) < 1.06) return false;
	return true;
}
/** How high the water stands at a place, dots: he lifts it from under, broad and low; it has no edge. */
float swell(vec2 p) {
	vec2 e = (p - hill.xy) / hill_r;
	float d = dot(e, e);
	return d >= 1.0 ? 0.0 : hill.z * (1.0 - d) * (1.0 - d);
}
/** THE WATER, all of it. */
vec3 sheet(vec2 q0) {
	// (under his whole stone nobody sees it)
	if (solid > 0.5 && abs(q0.x - stone.x) < stone.z - 6.0 && abs(q0.y - stone.y) < stone.w - 6.0 && sett((q0 - stone.xy) / vec2(45.2548, 22.6274))) return DUSK[1];
	float slope = 0.0, within = 0.0;
	if (abs(hill.z) > 0.5 && abs(q0.x - hill.x) < hill_r.x && abs(q0.y - hill.y) < hill_r.y * 2.0) {
		// (which place of it is seen here: the hill hides what lies behind it)
		float b = q0.y;
		for (int i = 0; i < 7; i++) b = q0.y + swell(vec2(q0.x, b));
		q0.y = floor(b + 0.5);
		vec2 g_ = vec2(swell(q0 + vec2(5.0, 0.0)) - swell(q0 - vec2(5.0, 0.0)), swell(q0 + vec2(0.0, 5.0)) - swell(q0 - vec2(0.0, 5.0))) / 10.0;
		slope = 1.5 * g_.x + 0.62 * g_.y;
		vec2 e_ = (q0 - hill.xy) / hill_r;
		within = max(0.0, 1.0 - dot(e_, e_));
		within *= within;
	}
	vec2 q = q0;
	q.x += floor(2.4 * sin(q0.y * 1.75 + t * 0.9) + 1.7 * sin(q0.y * 0.61 + 1.0 - t * 0.6) + 0.5);
	vec2 s0 = q + vec2(t * 5.0, 0.0);
	float ripple = 0.0, line = 0.0, pull = 0.0, far = 1e6;
	vec3 T = texture(strokes, (floor(s0) + 0.5) / vec2(1024.0, 512.0)).rgb;
	// (THE LEVEL'S OWN WATER, the owner's word of 25 December: "It needs to be whatever color the water is in the rest of the level". The evening in broad still
	// lengths, a bright thread here and there: solid_place.gd `open_water`, the same net, the same thresholds)
	float far_ = texture(net, (q0 + vec2(t * 3.0, 0.0)) / vec2(3300.0, 1100.0)).r;
	vec2 vv = q0 + vec2(0.0, sin(q0.x * 0.011 + t * 0.3) * 9.0);
	float len_ = 0.5 * (texture(net, vec2(vv.x / 1900.0 + t * 0.004, vv.y / 170.0 - t * 0.006)).r + texture(net, vec2(vv.x / 1300.0 - t * 0.003 + 0.37, vv.y / 113.0 + 0.2)).r);
	float lie_ = far_ * 0.55 + len_ * 0.8;
	int calm = len_ > 0.74 && far_ > 0.4 ? 5 : lie_ > 0.78 ? 4 : lie_ > 0.44 ? 3 : 2;
	if (drinks.z > 0.0) {
		// (HE DRINKS: every stroke turns to his mouth and runs in, faster the nearer; rings close on it one after another)
		vec2 d = (q0 - drinks.xy) * vec2(1.0, 1.9);
		far = length(d);
		float a = atan(d.y, d.x) + 0.55 * (1.0 - smoothstep(60.0, 1100.0, far)), l = log(max(far, 40.0));
		pull = drinks.z * smoothstep(1500.0, 260.0, far);
		vec3 R = texture(strokes, vec2(l * 0.62 + drinks.w * 0.085, floor(a / 6.2831853 * 512.0 * 2.0) / 512.0)).rgb;
		if (hh(floor(q0 / 6.0)) < pull * 1.6) T = R;
		float run = fract(l * 2.3 + drinks.w * 0.33);
		ripple += pull * (run < 0.16 ? 0.34 : run < 0.30 ? -0.22 : 0.0);
	}
	// RINGS round all that touches it, and the thin line at its edge
	for (int i = 0; i < touched; i++) {
		vec4 c = touch[i];
		vec2 e = (q0 - c.xy) * vec2(1.0, c.w > 1.5 ? c.w : 1.9);
		if (abs(e.x) > c.z + 260.0 || abs(e.y) > c.z + 260.0) continue;
		float d = length(e) - c.z;
		if (abs(d) < 12.0 && c.w < 1.5) {
			float a = atan(e.y, e.x);
			d += 2.0 * sin(a * 5.0 + float(i));
			if (d > -3.0 && d < 1.5 && hh(vec2(floor(a * 14.0 + 50.0), float(i))) > 0.12) line = 1.0;
		}
		if (d > 0.0 && c.w < 1.5) ripple += 0.42 * c.w * sin(d * 0.165 - t * 2.6) * exp(-d * 0.0125);
	}
	// (each ring a thin broken line made of the water's own short level dashes, one or two dots high, gone in places, stronger near and far than at its sides;
	// round his arm's foot a broad crest besides)
	float ring = 0.0, dash = 0.0, hollow = 0.0;
	for (int i = 0; i < 12; i++) {
		vec4 c = rings[i];
		bool soft = c.w > 1.99;
		if (soft) c.w -= 2.0;
		if (c.w <= 0.02) continue;
		vec2 e = (q0 - c.xy) * vec2(1.0, 2.15);
		if (abs(e.x) > c.z + 30.0 || abs(e.y) > c.z + 30.0) continue;
		float wide = 7.0 + c.z * 0.020, a = atan(e.y, e.x), d = length(e) - c.z - 5.0 * sin(a * 3.0 + float(i)) - 3.0 * sin(a * 7.0 - float(i) * 2.0) - (T.r - 0.5) * 16.0;
		{
			float long_ = 9.0 + 13.0 * hh(vec2(q0.y, float(i) + 3.0)), cell = floor((q0.x + 40.0 * hh(vec2(q0.y, float(i)))) / long_);
			vec2 m = vec2((cell + 0.5) * long_ - 40.0 * hh(vec2(q0.y, float(i))) - c.x, e.y);
			float b = atan(m.y, m.x), from = length(m) - c.z - 5.0 * sin(b * 3.0 + float(i)) - 3.0 * sin(b * 7.0 - float(i) * 2.0), id = hh(vec2(cell, q0.y + float(i) * 17.0));
			float there = smoothstep(0.24, 0.50, texture(net, vec2(b * 0.55 + float(i) * 0.37, float(i) * 0.21)).r) * (0.30 + 0.70 * abs(sin(b)));
			if (abs(from) < (c.w > 0.45 ? 2.1 : 1.25) && id < 1.35 * there) dash = max(dash, c.w * (0.65 + 0.5 * id));
			else if (from < -2.0 && from > -8.0) hollow = max(hollow, c.w * there);
		}
		if (!soft) continue;
		if (abs(d) > wide * 2.4) continue;
		float here = smoothstep(0.20, 0.52, texture(net, vec2(a * 0.42 + float(i) * 0.37, c.z * 0.0011 + float(i) * 0.21)).r);
		ring += c.w * here * (exp(-d * d / (wide * wide)) - 0.55 * exp(-(d + wide * 1.7) * (d + wide * 1.7) / (wide * wide)));
	}
	float moved = ripple + slope + 1.15 * ring - 0.42 * hollow;
	float o = mix((T.r * 2.0 - 1.0) * 0.45 + (len_ - 0.55) * 1.7, T.r * 2.0 - 1.0, pull) + moved;
	float tear = (T.b - 0.5) * 6.0;
	int k = clamp(pull > 0.05 ? int((0.41 + 0.48 * o) * 9.0) : calm + int(floor(moved * 3.4 + 0.5)), 1, 8);
	vec3 c = DUSK[k];
	// HIS GOLD on it: green at its rim, gold at its heart, torn by the strokes and the rings
	float g = lamp.w * falls < 0.01 ? 0.0 : log2(1.0 + 12.0 * falls * shone(q0, -24.0 - sunk * 0.9)) / 4.6;
	float gb = sears.w < 0.01 ? 0.0 : log2(1.0 + 12.0 * shone_by(sears, q0, -24.0)) / 4.6, pink = gb > g ? 1.0 : rose;
	g = max(g, gb);
	// (never so near that it is one flat pale sheet: the strokes stay)
	g = min(g, 0.74);
	vec2 e = q0 - glow.xy;
	e.x += floor(sin(q0.y * 0.16 + t * 2.1) * 2.2);
	float r = length(e / vec2(196.0, 104.0));
	if (glow.w > 0.03 && drinks.z < 0.3) g = max(g, glow.w * (0.98 - 0.82 * r));
	// (his light comes through the lifted water from under it, most where it is thinnest over him)
	g = max(g, hill.w * smoothstep(0.12, 1.0, within) * 0.78);
	// (gold on them where his light falls, further out than on the still water)
	if (g > 0.02) g += 0.30 * max(0.0, ring) * smoothstep(0.02, 0.16, g);
	// (his gold lies in the same long wavy lengths, torn at their ends, never in stripes)
	vec2 vg = q0 + vec2(0.0, sin(q0.x * 0.021 + t * 0.7) * 6.0 + 9.0 * texture(net, q0 / vec2(700.0, 420.0) + vec2(t * 0.01, 0.0)).r);
	float og = 1.9 * (0.5 * (texture(net, vec2(vg.x / 1050.0 + t * 0.008, vg.y / 205.0 - t * 0.012)).r + texture(net, vec2(vg.x / 760.0 - t * 0.006, vg.y / 128.0 + 0.4)).r) - 0.55) + moved;
	og = mix(og, o, pull);
	float gg = g + 0.17 * og + 0.030 * tear;
	int band = gg > 0.72 ? 2 : gg > 0.50 ? 1 : gg > 0.29 || g > 0.36 ? 0 : -1;
	if (band >= 0 && g > 0.05) {
		float lo = band == 2 ? 0.72 : band == 1 ? 0.52 : 0.31, base = band == 2 ? 0.50 : band == 1 ? 0.36 : 0.24;
		c = rosy(GOLD[band * 9 + clamp(int((base + 0.44 * og + 0.70 * (gg - lo) / 0.5) * 9.0), 0, 8)] * mix(1.0, 0.84, pink), pink);
	} else if (T.g > 0.80) c = mix(c, WEED[clamp(int((0.26 + 0.50 * o) * 9.0 + 1.0), 0, 8)], 0.78);
	if (dash > 0.05) {
		int l = clamp(int(4.9 + 4.6 * dash), 5, 8);
		c = mix(c, g > 0.10 ? rosy(GOLD[(g > 0.34 ? 18 : 9) + min(8, l + 1)], pink) : (l > 6 ? vec3(0.655, 0.627, 0.784) : DUSK[8]), 0.55 + 0.45 * smoothstep(0.1, 0.5, dash));
	}
	// HIS STONE'S WALL: where the water has left it, wet courses and weed from its old line; under it, itself upside down
	if (stone.z > 0.0 && whole > 0.5) {
		vec2 s = q0 - stone.xy;
		float foot = stone.w + wall + sunk, down = s.y - foot;
		if (sunk > 1.0 && down < 0.0 && stands(vec2(s.x, stone.w)) && s.y > stone.w + wall - 2.0 && abs(s.x) < stone.z - 1.0) {
			float y = s.y - stone.w - wall, course = floor(y / 14.0), sx = s.x + mod(course, 2.0) * 17.0;
			float id = hh(vec2(floor(sx / 34.0), course)), up = mod(y, 14.0);
			int w = min(mod(sx, 34.0), up) < 1.5 ? 0 : up < 3.0 ? 4 : id > 0.66 ? 3 : id > 0.25 ? 2 : 1;
			c = WALL[down > -13.0 ? max(0, w - 1) : w];
			float h = hh(vec2(floor(s.x / 5.0), 8.0));
			if (h > 0.55 && y < 8.0 + 66.0 * (h - 0.55) * 2.2 * min(1.0, sunk / 40.0)) c = WEED[h > 0.8 ? 4 : h > 0.66 ? 3 : 2];
			return c;
		}
		float shift = floor(2.4 * sin(down * 0.44 + t * 1.3) * (0.7 + down * 0.03) + 0.5);
		if (laid.w > 0.5) {
			// (worn as it is: under each piece of its wall that is left stands that piece, torn into the water's own short lengths)
			if (abs(s.x) < stone.z + 4.0 && s.y > 17.0 - stone.w && s.y < stone.w + 142.0) {
				float r = floor(q0.y / 2.0), sway_ = floor(2.2 * sin(q0.y * 0.40 + t * 1.3) + 1.3 * sin(q0.y * 0.17 - t * 0.9) + 0.5), long_ = 13.0 + 26.0 * hh(vec2(r, 9.0));
				float id = hh(vec2(floor((q0.x + 60.0 * hh(vec2(r, 4.0))) / long_), r + floor(t * 1.5 + 7.0 * hh(vec2(r, 2.0))) * 17.0));
				for (int i = 0; i < 12; i++) {
					float e = 18.0 + 3.2 * float(i);
					if (!top(vec2(s.x + sway_, s.y - e))) continue;
					float d_ = (e - 18.0) / 38.0;
					if (id > d_ * 0.95) c = mix(c, WALL[id > 0.80 ? 2 : id > 0.42 ? 1 : 0], 0.60 - 0.22 * d_);
					break;
				}
			}
		} else if (down >= 0.0 && down < 58.0 && stands(vec2(s.x, stone.w)) && abs(s.x + shift) < stone.z - 2.0 && hh(vec2(floor(down / 2.0), floor(t * 1.7 + floor(down / 2.0) * 0.37))) > down / 70.0) {
			vec3 w = WALL[down < 26.0 ? (hh(vec2(floor((s.x + shift) / 34.0), 5.0)) > 0.5 ? 2 : 1) : 4];
			c = c * 0.45 + w * 0.55;
		}
		vec2 b = abs(vec2(s.x, s.y - (wall + sunk) * 0.5)) - vec2(stone.z, stone.w + (wall + sunk) * 0.5);
		float d = length(max(b, 0.0) * vec2(1.0, 1.6));
		if (laid.w < 0.5 && d > 0.0 && d < 1.8 && stands(s) && hh(vec2(floor((q0.x + q0.y * 2.0) / 22.0), floor(t * 1.4))) > 0.16) line = 1.0;
	}
	if (line > 0.0) c = c * 0.35 + (g > 0.4 ? rosy(vec3(1.0, 0.91, 0.667), pink) : vec3(0.44, 0.416, 0.573)) * 0.65;
	if (far < 116.0 && drinks.z > 0.0) c = far < 96.0 + 14.0 * T.r ? DUSK[0] * 0.55 : c;
	// HIS EYE in it: never more than a glow, its bright heart, and the line in it (the owner, 25 December: "more obscured under the water. Like it's just a glow in the
	// water, then the center of the eye, the line"): no lids, no white. The water's own lengths run over it and tear its edge
	if (eye.x > 8.0 && eye.y > 0.02 && glow.w > 0.12 && drinks.z <= 0.0) {
		vec2 v = q0 - glow.xy;
		v.x += floor(sin(q0.y * 0.085 + t * 1.7) * 1.7 + 0.8 * sin(q0.y * 0.23 - t * 1.4) + 0.5);
		float R = 43.0 * (0.55 + 0.45 * eye.y);
		vec2 p = vec2(v.x - eye.w * 15.0, v.y * 1.55);
		float q1 = length(p) / R + 0.20 * og + 0.10 * (T.b - 0.5) * 2.0, a = atan(p.y, p.x);
		// (dark lengths of the water drift over it: it is never seen bare)
		int over_ = clamp(int(1.5 - 5.2 * og), 0, 3);
		if (q1 < 1.45) {
			// (from its white heart outward in steps, fibres in it seen as through dirty glass)
			int l = q1 < 0.30 ? 8 : q1 < 0.52 ? 7 : q1 < 0.74 ? 6 : q1 < 0.95 ? 5 : q1 < 1.18 ? 4 : 3;
			if (q1 > 0.44 && q1 < 0.95 && sin(a * 19.0 + 3.0 * sin(a * 5.0)) > 0.72) l -= 1;
			l = max(1, l - over_);
			c = mix(c, LAMP[l], (q1 < 0.95 ? 0.92 : q1 < 1.18 ? 0.62 : 0.34) * smoothstep(0.0, 0.5, eye.y) * min(1.0, glow.w * 2.2));
			float half_ = R * eye.z * (1.0 - pow(min(1.0, abs(p.y) / (R * 0.98)), 1.7));
			if (eye.z > 0.008 && abs(p.x) < max(half_, abs(p.y) < R * 0.9 ? 1.1 : 0.0)) c = mix(c, vec3(0.055, 0.035, 0.095), 0.93);
		}
	}
	return c;
}
"""


static var _strokes: ImageTexture = null
static func strokes() -> ImageTexture:
	if _strokes == null:
		_strokes = ImageTexture.create_from_image(Image.create_from_data(1024, 512, false, Image.FORMAT_RGB8, FileAccess.get_file_as_bytes("res://assets/eye_feast/sea.bin").decompress(1024 * 512 * 3, FileAccess.COMPRESSION_BROTLI)))
	return _strokes


static func turn_on(v: bool) -> void:
	ON = v
	if v:
		load("res://scripts/act1/eye_feast.gd").DRINK = DRINK
