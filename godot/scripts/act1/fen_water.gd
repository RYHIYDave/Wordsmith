## THE FEN'S WATER ANEW (floor 10; the Drowned Eye's fight and entrance): `--eyewater=1`, off. Deep, cold, nearly black. It reads as water by four things only:
##   THE BROKEN DARK MIRROR of what stands in it (the stone's wall here; what stands and what he puts up out of it: `twin`, laid between water and ground);
##   ONE PATH OF MOONLIGHT in long flat strokes, that goes with the eye as the moon's does; RINGS and a thin pale line round what touches it (`touch`);
##   a wet dark band on what stands in it, just above it.
## HIS LIGHT IS HIS EYE: one pool of gold in four steps, at most four tiles wide, that lies where he is and nowhere else.
## solid_place.gd takes SEA in place of its own; the ground gives its water free, so that all of it is one sheet and the mirrors lie on it.
extends RefCounted

static var ON := false
const MOST := 14
## HE DRINKS, the longer way of it: over four seconds from when his mouth is open till it is dry (eye_feast.gd DRINK has the names).
const DRINK := {"split": 0.9, "sink": 5.2, "lie": 6.8, "back": 7.9, "cross": 1.6, "gap": 0.9, "first": 7.45, "second": 7.85, "long": 10.9, "pull": 1.5}
## (how far the water goes down along the stone's wall till it is gone, dots)
const FALLS := 84.0
## How wide his pool is, dots to each side (a tile is 45), and how deep it lies on the water.
const POOL := Vector2(88.0, 46.0)

const SEA := """
uniform sampler2D tones : filter_nearest;
uniform sampler2D net : filter_linear, repeat_enable;
uniform sampler2D bed : filter_nearest;
uniform vec4 glow = vec4(0.0);
uniform vec4 eye = vec4(0.0);
uniform float t = 0.0;
uniform vec2 way = vec2(1.0, 0.0);
uniform ivec4 rows = ivec4(0);
uniform vec2 moon = vec2(0.0);
uniform vec4 stone = vec4(0.0, 0.0, -1.0, 0.0);  // his stone's middle, half its width and depth, in dots; its wall's height is `wall`
uniform float wall = 25.0;
uniform vec4 touch[14];                          // what stands in the water: where, half how wide, how hard it stirs it
uniform int touched = 0;
uniform float sunk = 0.0;                        // how far the water has gone down along the wall, in dots
uniform vec4 drinks = vec4(0.0);                 // his mouth, how hard he draws (0 to 1), how far it has run
float hh(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
float threads(vec2 q) {
	vec2 p = q * vec2(1.0, 1.9);
	return texture(net, (p + vec2(t * 15.0, t * 7.0)) / 640.0).r;
}
int lit(vec2 q, float n) {
	// (what his light falls on beside him: his stone's edge, a post; no further than his pool)
	if (glow.w < 0.03) return 0;
	float g = glow.w - length((q - glow.xy) / vec2(130.0, 74.0)) + (n - 0.42) * 0.1;
	return g < 0.0 ? 0 : g < 0.3 ? 1 : g < 0.6 ? 2 : 3;
}
const vec3 DEEP = vec3(0.018, 0.043, 0.055);
const vec3 LIFT = vec3(0.030, 0.071, 0.084);
const vec3 EDGE = vec3(0.085, 0.170, 0.180);
const vec3 LINE = vec3(0.250, 0.400, 0.400);
const vec3 MOON = vec3(0.700, 0.810, 0.780);
/** (the pool of his light, and he in it) */
vec3 pool(vec2 q, float n, vec3 c) {
	vec2 e = q - glow.xy;
	e.x += floor(sin(q.y * 0.16 + t * 2.1) * 2.2) * 2.0;
	float r = length(e / vec2(88.0, 46.0)) + (n - 0.45) * 0.10, k = glow.w;
	if (r < 0.98 * k) c = r < 0.34 * k ? vec3(1.0, 0.80, 0.34) : r < 0.58 * k ? vec3(0.83, 0.55, 0.15) : r < 0.80 * k ? vec3(0.50, 0.32, 0.10) : vec3(0.20, 0.17, 0.09);
	// (his arms: dark, they trail behind him and wave; seen against his own light and a little beyond it)
	vec2 w = vec2(dot(e, way), dot(e * vec2(1.0, 1.9), vec2(-way.y, way.x))) / 46.0;
	float back = -w.x;
	if (r > 0.42 && r < 1.75 && k > 0.3) {
		float a = atan(e.y * 1.9, e.x), rr = length(e / vec2(88.0, 46.0));
		float s = sin(a * 3.0 + sin(rr * 3.4 - t * 2.3) * 0.75 + 0.6);
		if (s > 0.62 + 0.36 * smoothstep(0.4, 1.7, rr)) c = vec3(0.016, 0.022, 0.030);
	}
	return c;
}
vec3 open_water(vec2 q0, float n, int st) {
	vec2 q = q0;
	float far = 1e6, a = 0.0;
	if (drinks.z > 0.0) {
		// (HE DRINKS: all of it leans round and runs to his mouth, faster and narrower the nearer)
		vec2 d = (q0 - drinks.xy) * vec2(1.0, 1.75);
		far = length(d); a = atan(d.y, d.x);
	}
	vec3 c = DEEP;
	float lens = texture(net, vec2(q.x / 2900.0 + t * 0.002, q.y / 330.0 - t * 0.003)).r;
	if (lens > 0.50) c = LIFT;
	// THE MOON'S PATH: flat strokes, long at its middle, thin and few at its sides
	float R = floor(q.y / 8.0), in_row = q.y - R * 8.0;
	float mid_x = moon.x + 16.0 * sin(R * 0.21 + t * 0.25) , wide = 74.0 + 20.0 * sin(R * 0.087 + 1.0);
	float pick = hh(vec2(R, 3.0)), beat = floor(t * 1.3 + pick * 9.0), len = wide * (0.25 + 0.95 * hh(vec2(R, beat))) , off = (hh(vec2(R + 41.0, beat)) - 0.5) * wide * 0.9;
	if (pick > 0.30 && drinks.z < 0.5) {
		float x = abs(q.x - mid_x - off);
		if (x < len && in_row < (pick > 0.72 ? 4.0 : 2.0)) c = x < len * 0.62 && pick > 0.5 ? MOON : LINE;
	}
	// HIS STONE'S WALL, upside down, broken more the further down; the thin pale line where it stands in the water
	if (stone.z > 0.0) {
		vec2 s = q - stone.xy; float foot = stone.w + wall + sunk, down = s.y - foot;
		// (what the water has left bare of the wall, step by step: wet courses, dark where it stood last, weed hanging from its old line)
		if (sunk > 1.0 && down < 0.0 && s.y > stone.w + wall - 2.0 && abs(s.x) < stone.z - 1.0) {
			float y = s.y - stone.w - wall, course = floor(y / 14.0), sx = s.x + mod(course, 2.0) * 17.0;
			float seam = min(mod(sx, 34.0), mod(y, 14.0));
			c = seam < 2.0 ? vec3(0.045, 0.055, 0.065) : vec3(0.135, 0.150, 0.155) * (0.8 + 0.4 * hh(vec2(floor(sx / 34.0), course)));
			if (down > -13.0) c *= 0.55;
			float w = hh(vec2(floor(s.x / 9.0), 8.0));
			if (w > 0.52 && y < 10.0 + 58.0 * (w - 0.52) * 2.0 * min(1.0, sunk / 40.0)) c = w > 0.76 ? vec3(0.130, 0.190, 0.120) : vec3(0.075, 0.115, 0.085);
			return c;
		}
		float r = floor(down / 4.0), shift = floor(sin(r * 1.7 + t * 1.9) * (1.0 + r * 0.45)) * 2.0;
		if (down >= 0.0 && down < 62.0 && abs(s.x + shift) < stone.z - 2.0 && hh(vec2(r, floor(t * 2.2 + r * 0.37))) > down / 72.0) {
			float seam = hh(vec2(floor((s.x + shift) / 34.0), 5.0));
			c = down < 26.0 ? vec3(0.115, 0.128, 0.145) * (0.80 + 0.40 * seam) : vec3(0.190, 0.196, 0.205);
		}
		vec2 o = abs(vec2(s.x, s.y - (wall + sunk) * 0.5)) - vec2(stone.z, stone.w + (wall + sunk) * 0.5);
		float d = length(max(o, 0.0) * vec2(1.0, 1.6)), bit = hh(vec2(floor((q.x + q.y * 2.0) / 22.0), floor(t * 1.4)));
		if (d > 0.0 && d < 2.5 && bit > 0.22) c = LINE;
		else for (int i = 0; i < 2; i++) { float f = fract(t * 0.16 + float(i) * 0.5), at_ = 6.0 + 40.0 * f; if (abs(d - at_) < 1.2 && hh(vec2(floor((q.x + q.y * 2.0) / 46.0), float(i) + floor(t * 0.16 + float(i) * 0.5))) > 0.35 + 0.6 * f) c = EDGE; }
	}
	// RINGS round all that touches it
	for (int i = 0; i < touched; i++) {
		vec4 T = touch[i]; vec2 e = (q - T.xy) * vec2(1.0, 2.05);
		if (abs(e.x) > T.z + 90.0 || abs(e.y) > T.z + 90.0) continue;
		float d = length(e) - T.z + 1.5 * sin(atan(e.y, e.x) * 5.0 + float(i));
		float bit = hh(vec2(floor(atan(e.y, e.x) * 5.0 + 20.0), float(i)));
		if (d > -1.0 && d < 2.0) { c = bit > 0.2 ? LINE : EDGE; continue; }
		float run = d / (17.0 + 5.0 * T.w) - t * (0.55 + 0.5 * T.w);
		float gone = d / (34.0 + 46.0 * T.w);
		if (d > 0.0 && gone < 1.0 && fract(run) < 0.15 && bit > 0.15 + 0.75 * gone) c = gone < 0.45 ? LINE * 0.8 : EDGE;
	}
	if (glow.w > 0.03 && drinks.z < 0.3) c = pool(q, n, c);
	// HIS EYE in it, looking up
	if (eye.x > 8.0 && eye.y > 0.02 && glow.w > 0.2 && drinks.z <= 0.0) {
		vec2 e = q - glow.xy; e.x += floor(sin(q.y * 0.16 + t * 2.1) * 1.6) * 2.0;
		float R2 = 40.0, y = e.y * 1.6, lid = R2 * 0.74 * eye.y * (1.0 - pow(min(1.0, abs(e.x) / R2), 2.2));
		if (abs(e.x) < R2 && abs(y) < lid) {
			vec2 p = vec2(e.x - eye.w * R2 * 0.26, y);
			c = length(p) < R2 * 0.42 ? vec3(1.0, 0.90, 0.52) : length(p) < R2 * 0.66 ? vec3(0.96, 0.68, 0.20) : vec3(0.70, 0.40, 0.12);
			if (y < -lid + 6.0) c *= 0.6;
			if (abs(p.x) < R2 * 0.17 * (1.0 - pow(min(1.0, abs(p.y) / (R2 * 0.7)), 1.6))) c = vec3(0.03, 0.02, 0.04);
		} else if (abs(e.x) < R2 * 1.22 && abs(y) < lid + 9.0 * (1.0 - abs(e.x) / (R2 * 1.3)) + 3.0) c = vec3(0.045, 0.032, 0.030);
	}
	if (drinks.z > 0.0) {
		// (broad curved streams that wind in to him, each its own tone, narrower the nearer; thin bright threads along their edges, that run)
		float l = log(far + 60.0), nn = drinks.z * smoothstep(1700.0, 420.0, far);
		float turn = a / 6.2831853 + 0.5 + 0.23 * (7.4 - l) + 0.014 * sin(l * 7.0 - drinks.w * 0.6 + a * 2.0);
		float s = turn * 26.0, lane = mod(floor(s), 26.0), in_ = fract(s), k = hh(vec2(lane, 1.0));
		float along = l * (2.3 + k) + drinks.w * (0.62 + 0.35 * k), g = fract(along), cell = floor(along);
		vec3 w = k > 0.62 ? LIFT * 1.35 : k > 0.34 ? LIFT : DEEP;
		float taper = 0.11 * sin(g * 3.1416) * (0.6 + 0.6 * nn);
		if (hh(vec2(lane, cell)) > 0.34 && abs(in_ - 0.5 - 0.22 * (k - 0.5)) < taper) w = hh(vec2(lane, cell + 7.0)) > 0.66 ? MOON * (0.62 + 0.38 * nn) : hh(vec2(lane, cell + 7.0)) > 0.28 ? LINE : EDGE;
		else if (in_ < 0.07) w = EDGE * 0.8;
		if (far < 120.0) w = DEEP * 0.4;
		c = nn > 0.12 ? w : c;
	}
	return c;
}
"""


static func turn_on(v: bool) -> void:
	ON = v
	if v:
		load("res://scripts/act1/eye_feast.gd").DRINK = DRINK


## The dusk's rows with the ground paler and warmer (its own light the moon's; the water's rows are not touched).
static func pale(rows: Array, first_water: int, end: int) -> Array:
	var out: Array = []
	for r in rows:
		var n: Array = []
		for i in r.size():
			var c: Array = r[i]
			if i == 0 or (i >= first_water and i < end):
				n.append(c)
				continue
			var l := (float(c[0]) * 0.3 + float(c[1]) * 0.55 + float(c[2]) * 0.15)
			var q := [lerpf(c[0], l, 0.42) * 1.20 + 6.0, lerpf(c[1], l, 0.42) * 1.17 + 6.0, lerpf(c[2], l, 0.62) * 1.08 + 4.0]
			n.append(q.map(func(v): return clampi(roundi(v), 0, 255)))
		out.append(n)
	return out
