## WHAT THE CANTOR'S VOICE DOES TO THE SAND OF HIS GORGE (CANTOR_FIGHT: act1/cantor_fight.gd): drawn, and what of it strikes the hero where. One node under perils.gd, run by a mark of its own
## ("cantorf:all", act1/marks.gd), so on the game's own clock.
##   ON THE GROUND  one shader (GROUND), a small rectangle a thing: the sand hopping (circle, lane, cone), the plate's pattern, the ridges a voice leaves, the dust drawn in. The
##                  patterns are three small maps of how high the sand lies (assets/act1/cantor_plates.png), the same the rules read.
##   STANDING       bursts, the front's pieces, stones: small pictures (cantor_sand.png; tools/bake_cantor_sand.py), among what stands.
##   THE SUN        a veil over the picture, from half his life: his pipes are the lamp, and the hero keeps his own light.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const FloorMap := preload("res://scripts/floor_map.gd")
const A1 := preload("res://scripts/act1/act1.gd")
const SHEET := "res://assets/act1/cantor_sand.png"
const DUSK := "res://assets/act1/cantor_sand_dusk.png"
const PLATES := "res://assets/act1/cantor_plates.png"
## (the bell's own way in the toll, off his figure (src/art/cantor_fight.ts placesAt): [when, before him, to his left (tiles), up (dots)], the bell and then the staff's middle)
const PATH := [[0.6,-2.89,-0.34,144,-1.82,0.02,116],[0.6167,-2.82,-0.33,148,-1.8,0.02,118],[0.6333,-2.75,-0.33,151,-1.77,0.02,119],[0.65,-2.66,-0.33,154,-1.73,0.02,121],[0.6667,-2.57,-0.33,157,-1.69,0.02,122],[0.6833,-2.41,-0.33,161,-1.6,0.02,125],[0.7,-2.17,-0.34,166,-1.45,0.02,128],[0.7167,-1.84,-0.35,172,-1.24,0.01,131],[0.7333,-1.43,-0.37,177,-0.97,0,135],[0.75,-0.96,-0.4,182,-0.66,-0.01,137],[0.7667,-0.42,-0.43,184,-0.3,-0.02,139],[0.7833,0.14,-0.46,184,0.08,-0.04,139],[0.8,0.7,-0.5,182,0.48,-0.06,138],[0.8167,1.24,-0.53,178,0.86,-0.07,135],[0.8333,1.97,-0.58,166,1.38,-0.1,126],[0.85,3.16,-0.67,130,2.2,-0.15,100],[0.8667,4.09,-0.77,70,2.83,-0.2,60],[0.8833,4.27,-0.83,21,3,-0.24,26],[0.9,4.24,-0.84,3,3,-0.25,13],[0.9167,4.25,-0.84,2,3.01,-0.25,13],[0.9333,4.27,-0.84,2,3.02,-0.25,12],[0.95,4.28,-0.84,1,3.03,-0.25,12]]
const SAND: Array[Color] = [Color8(74, 44, 44), Color8(112, 68, 54), Color8(150, 96, 68), Color8(184, 126, 88), Color8(212, 158, 112), Color8(236, 192, 144), Color8(252, 226, 184)]
const LIGHT: Array[Color] = [Color8(214, 44, 100), Color8(255, 112, 132), Color8(255, 184, 128), Color8(255, 240, 190)]
const HOPS := 0
const LANE := 1
const CONE := 2
const PLATE := 3
const ARCS := 4
const DRAWN := 5
const ROWS := 6
const ALL := 7
const WALL := 8
const WITHIN := 9
## HIS SIGN IS SOUND IN SAND (`_sign`): the gorge's floor is a drum's skin with sand on it, and where the blow will fall THE SAND JUMPS: single grains first, then the whole skin of it in quick little
## fountains, knee-high, thickest in the middle, ragged at the edge; the bare darker rock shows between. The grains catch pink as they rise, gold in the last quarter. No line, no patch. Its ground is the
## blow's own, to the numbers it is reckoned with (`within`). The bell: rings of it close in, and the bell's shade grows. The shout: low ripples race ahead of it to the wall. The song: all between the
## ridges boils, they lie still. A singer: the ridge before it trembles and crumbles away down its lane. All at once: everything, but the path of a voice that is gone, and the lee of a fallen stone.
const SIGN := 10
const DARK := 0.86

const GROUND := """
shader_type canvas_item;
uniform int mode = 0;
uniform sampler2D ground : filter_linear, repeat_disable;
uniform sampler2D plates : filter_linear, repeat_disable;
uniform vec4 box;            // the ground's map: its corner, how many tiles across
uniform vec2 c;              // the middle of it, tiles
uniform vec2 way = vec2(1.0, 0.0);
uniform vec4 a;              // by mode
uniform float k = 1.0;       // how much of it is there
uniform float t = 0.0;
uniform vec4 gaps = vec4(-9.0);
uniform float gap = 0.0;
uniform float broad = 0.0;    // (arcs: no farther to either side of their way than this, tiles)
uniform vec4 lee[6];         // behind a stone: which way, from how far, how far to either side
uniform vec3 sand[7] : source_color;
uniform int shape = 0;       // the sign's: 0 round, 1 a lane, 2 a wedge, 3 a pattern's bare ground, 4 all round him
uniform float heat = 0.0;
uniform float dusk = 0.0;
varying vec2 px;
float h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
vec2 tile(vec2 p) { return vec2(p.y / 16.0 + p.x / 32.0, p.y / 16.0 - p.x / 32.0) / 2.0; }
// (small torn heaps, each jumping by itself: no rows, no rings)
float jumps(vec2 p) { vec2 q = p / vec2(9.0, 5.0); float s = floor(t * 14.0); return max(0.0, n2(q + vec2(s * 3.7, s * 1.3)) - 0.52) * 2.1 * step(0.25, h1(floor(p / 2.0) + s)); }
float floor_at(vec2 w) { return smoothstep(0.55, 0.8, texture(ground, (w - box.xy) / box.zw).r); }
float off(float x, float y) { return abs(mod(x - y + 3.14159, 6.28318) - 3.14159); }
// how high the sand lies (dots)
float high(vec2 p) {
	vec2 w = tile(p), d = w - c;
	float r = length(d);
	if (mode == 0) { return 4.2 * k * jumps(p) * clamp((a.x - r + 0.25 * n2(p / 11.0)) * 4.0, 0.0, 1.0); }
	if (mode == 1) {
		float s = dot(d, way), q = dot(d, vec2(-way.y, way.x));
		return 4.2 * k * jumps(p) * clamp((a.x - abs(q) + 0.3 * n2(p / 11.0)) * 4.0, 0.0, 1.0) * clamp(s * 2.0, 0.0, 1.0) * clamp((a.y - s) * 1.0, 0.0, 1.0);
	}
	float g = atan(d.y, d.x), base = atan(way.y, way.x);
	if (mode == 2) { return 4.0 * k * jumps(p) * clamp((a.w - abs(dot(d, vec2(-way.y, way.x)))) * 3.0, 0.0, 1.0) * clamp((a.x - off(g, base) + 0.06 * n2(p / 11.0)) * r * 3.0, 0.0, 1.0) * clamp((r - 0.6) * 2.0, 0.0, 1.0) * clamp(a.y - r, 0.0, 1.0); }
	if (mode == 3) {
		// (it runs together: from all over, to where it will lie)
		vec2 u = d + (vec2(n2(w * 1.7), n2(w * 1.7 + 40.0)) - 0.5) * 3.0 * (1.0 - a.y) * (1.0 - a.y);
		u = a.w < 0.5 ? u : (a.w < 1.5 ? vec2(u.y, -u.x) : (a.w < 2.5 ? -u : vec2(-u.y, u.x)));
		vec3 q = texture(plates, u / a.x + 0.5).rgb;
		float h = a.z < 0.5 ? q.r : (a.z < 1.5 ? q.g : q.b);
		return 7.0 * k * smoothstep(0.22, 0.95, h) * (0.7 + 0.5 * n2(p / vec2(9.0, 6.0))) * smoothstep(0.0, 0.5, a.y) * clamp((9.6 + 1.2 * n2(w * 1.3) - r) * 1.6, 0.0, 1.0);
	}
	if (mode == 4) {
		// (ridges on arcs behind the front: a.x where it is now, a.y how far apart, a.z how many, a.w how far to either side)
		float rr = r + 0.16 * (n2(p / vec2(17.0, 9.0)) - 0.5), behind = a.x - rr, i = floor(behind / a.y + 0.5), at = abs(behind - i * a.y);
		if (i < 0.0 || i >= a.z || r < 0.7) { return 0.0; }
		float in_it = a.w > 3.1 ? 1.0 : clamp((a.w - off(g, base)) * r * 3.0 + 0.5 * h1(floor(p / 3.0)), 0.0, 1.0);
		for (int q = 0; q < 4; q++) { if (gaps[q] > -8.0) { in_it *= clamp((off(g, gaps[q]) - gap) * r * 2.5, 0.0, 1.0); } }
		if (broad > 0.0) { in_it *= clamp((broad - abs(dot(d, vec2(-way.y, way.x)))) * 3.0 + 0.5 * h1(floor(p / 3.0)), 0.0, 1.0); }
		return 6.5 * k * clamp(1.0 - at / 0.19, 0.0, 1.0) * in_it * (1.0 - 0.6 * i / a.z);
	}
	if (mode == 7) {
		float in_it = clamp((a.x - r) * 1.0, 0.0, 1.0) * clamp((r - 0.6) * 2.0, 0.0, 1.0);
		for (int q = 0; q < 4; q++) { if (gaps[q] > -8.0) { in_it *= clamp((off(g, gaps[q]) - gap) * r * 2.5, 0.0, 1.0); } }
		for (int q = 0; q < 6; q++) { if (lee[q].w > 0.5 && r > lee[q].y && r < lee[q].y + 2.7) { in_it *= clamp((off(g, lee[q].x) * r - lee[q].z) * 3.0, 0.0, 1.0); } }
		return 4.4 * k * jumps(p) * in_it;
	}
	if (mode == 6) {
		float s = dot(d, way), q = dot(d, vec2(-way.y, way.x)), behind = a.x - s + 0.14 * (n2(p / vec2(17.0, 9.0)) - 0.5) - 0.12 * q * q, i = floor(behind / a.y + 0.5);
		if (i < 0.0 || i >= a.z || s < 0.5) { return 0.0; }
		return 7.0 * k * clamp(1.0 - abs(behind - i * a.y) / 0.2, 0.0, 1.0) * clamp((a.w - abs(q)) * 3.0 + 0.5 * h1(floor(p / 3.0)), 0.0, 1.0) * (1.0 - 0.6 * i / a.z);
	}
	return 0.0;
}
float drawn(vec2 d) {
	vec2 u = a.w < 0.5 ? d : (a.w < 1.5 ? vec2(d.y, -d.x) : (a.w < 2.5 ? -d : vec2(-d.y, d.x)));
	vec3 q = texture(plates, u / a.x + 0.5).rgb;
	return a.z < 0.5 ? q.r : (a.z < 1.5 ? q.g : q.b);
}
// how far within the ground that will be struck, tiles (less than 0: outside)
float within(vec2 w) {
	vec2 d = w - c;
	float r = length(d);
	if (shape == 0) { return a.x - r; }
	if (shape == 1) { float s = dot(d, way); return min(a.x - abs(dot(d, vec2(-way.y, way.x))), min(s - a.z, a.y - s)); }
	float g = atan(d.y, d.x);
	if (shape == 2) { return min(min((a.x - off(g, atan(way.y, way.x))) * r + 0.2, a.w - abs(dot(d, vec2(-way.y, way.x)))), min(r - a.z, a.y - r)); }
	if (shape == 3) {
		float h = drawn(d), hx = drawn(d + vec2(0.12, 0.0)) - h, hy = drawn(d + vec2(0.0, 0.12)) - h;
		return min((0.2 - h) / max(0.25, length(vec2(hx, hy)) / 0.12), 9.2 - r);
	}
	float e = min(r - max(0.9, a.z), a.y - r);
	for (int q = 0; q < 4; q++) { if (gaps[q] > -8.0) { e = min(e, (off(g, gaps[q]) - gap) * r); } }
	for (int q = 0; q < 6; q++) { if (lee[q].w > 0.5) { float o = off(g, lee[q].x); if (o < 1.5) { e = min(e, -min(lee[q].z - sin(o) * r, min(r * cos(o) - lee[q].y, lee[q].y + 2.6 - r))); } } }
	return e;
}
// (how much of a kept path is here: toward a voice that is gone, or behind a stone)
float paths(vec2 w) {
	vec2 d = w - c;
	float r = length(d), g = atan(d.y, d.x), e = 0.0;
	if (r < 0.9 || r > a.y) { return 0.0; }
	for (int q = 0; q < 4; q++) { if (gaps[q] > -8.0) { e = max(e, clamp((gap - off(g, gaps[q])) * r * 2.5, 0.0, 1.0)); } }
	return e * clamp((a.y - r) * 0.5, 0.0, 1.0);
}
// how much the sand jumps at a dot of the picture, 0 to 1
// (the bell is there in half a second: under it the sand is up at once)
float full() { return shape == 0 ? pow(clamp(heat, 0.0, 1.0), 0.45) : heat; }
float leaps_at(vec2 p) {
	vec2 w = tile(p), d = w - c;
	if (floor_at(w) < 0.3) { return 0.0; }
	float e = within(w), torn = 0.55 * (n2(p / vec2(11.0, 6.0)) - 0.5) + 0.25 * (n2(p / vec2(4.0, 3.0) + 9.0) - 0.5);
	float wider = shape == 1 || shape == 2 ? 0.2 : (shape == 0 ? 0.12 : 0.0), j = smoothstep(-0.16 - wider, 0.34 - wider, e + torn * (shape == 0 ? 1.7 : 1.0));
	float s = dot(d, way);
	if (shape == 0) {
		// (rings of it come in from outside, as a drum's skin hums under a bell, and are thickest under it)
		float r = length(d) / a.x, ring = pow(0.5 + 0.5 * cos(6.28318 * (r * 1.7 + t * 2.0)), 2.0);
		return max(j * (0.75 + 0.25 * ring), ring * 0.5 * smoothstep(1.9, 1.2, r + torn * 0.5) * smoothstep(1.0, 0.45, heat) * smoothstep(0.0, 0.2, heat));
	}
	if (j <= 0.0) { return 0.0; }
	j *= 0.72 + 0.28 * clamp(e, 0.0, 1.0);
	// (it runs ahead of the blow, from him to where it ends)
	if (shape == 1 || shape == 2) { return j * smoothstep(0.0, 1.1, a.y * smoothstep(0.0, 0.28, heat) + 1.0 - s + 0.8 * torn); }
	return j * (0.7 + 0.3 * n2(w * 1.3 + t * 0.6));
}
// THE SKIN OF IT BOILS: little rings run out of a hundred places, as on a drum strewn with sand, and run into one another
float boils(vec2 p) {
	float sum = 0.0;
	vec2 g = p / vec2(30.0, 15.0), at = floor(g);
	for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
		vec2 cell = at + vec2(float(x), float(y));
		float r1 = h1(cell + 3.1), r2 = h1(cell + 8.7), r3 = h1(cell + 15.3), u = fract(t * (0.9 + 0.7 * r3) + r1);
		vec2 d = (g - cell - vec2(0.2 + 0.6 * r1, 0.2 + 0.6 * r2)) * vec2(30.0, 30.0);
		float r = length(d) + 2.0 * (n2(p / vec2(5.0, 3.0)) - 0.5);
		sum += sin(r * 0.95 - t * (11.0 + 5.0 * r2)) * smoothstep(24.0, 9.0, r) * (1.0 - u) * smoothstep(0.0, 0.12, u);
	}
	return clamp(0.5 + 0.62 * sum, 0.0, 1.0);
}
float skin(vec2 p, float j) {
	if (j <= 0.0) { return 0.0; }
	float low = (shape == 0 ? 6.5 : 5.2) * (0.35 + 0.65 * full()) * j * boils(p);
	vec2 d = tile(p) - c;
	float s = dot(d, way), q = dot(d, vec2(-way.y, way.x));
	if (shape == 2) { return 0.4 * low + 5.0 * j * clamp(1.0 - abs(fract(s * 1.15 - t * 2.4 + 0.10 * q * q + 0.35 * n2(p / vec2(19.0, 10.0))) - 0.5) / 0.2, 0.0, 1.0) * step(0.22, n2(p / vec2(15.0, 7.0) + 50.0)); }
	// (the ridge before the singer: it shakes, and is less and less)
	if (shape == 1) { return 0.7 * low + 11.0 * (1.0 - 0.65 * heat) * clamp(1.0 - abs(s - 1.0 - 0.05 * sin(t * 60.0 + q * 5.0)) / (0.3 + 0.3 * heat), 0.0, 1.0) * clamp((a.x - abs(q)) * 3.0, 0.0, 1.0) * (0.6 + 0.6 * n2(p / vec2(8.0, 5.0))); }
	return low;
}
void vertex() { px = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 p = floor(px) + 0.5;
	float on = floor_at(tile(p));
	on = on < 0.3 ? 0.0 : on;
	if (mode == 9) {
		// (his light on the ground within the chord's wall, in steps, torn at its edge; not where a voice is gone)
		vec2 d = tile(p) - c;
		float r = length(d), g = atan(d.y, d.x), u = clamp((a.x - r + 0.7 * (n2(p / vec2(23.0, 12.0)) - 0.5)) * 1.1, 0.0, 1.0);
		for (int q = 0; q < 4; q++) { if (gaps[q] > -8.0) { u *= clamp((off(g, gaps[q]) - gap) * r * 1.6, 0.0, 1.0); } }
		float lit = floor(u * (0.62 + 0.38 * clamp(1.0 - r / 9.0, 0.0, 1.0)) * k * 5.0 + 0.35 * h1(floor(p / 2.0))) / 5.0 * on;
		if (lit < 0.05) { discard; }
		COLOR = vec4(1.0, 0.50, 0.45, lit * 0.62);
	} else if (mode == 8) {
		// (while he fights the rock round his ground stands a tone deeper: he and what glows are read before it)
		vec2 far = (tile(p) - c) / a.x;
		float deep = (1.0 - on) * k * clamp((1.0 - dot(far, far)) * 2.0, 0.0, 1.0);
		if (deep < 0.02) { discard; }
		COLOR = vec4(0.13, 0.04, 0.16, deep * 0.4);
	} else if (on < 0.05 || k <= 0.0) { discard; }
	else if (mode == 10) {
		float last = clamp((heat - 0.75) * 5.0, 0.0, 1.0), warm = smoothstep(0.06, 0.5, heat);
		vec2 wp = tile(p), run = way.x == 0.0 && way.y == 0.0 ? vec2(0.0) : normalize(vec2((way.x - way.y) * 32.0, (way.x + way.y) * 16.0));
		// (what the shout and the crumbling ridge carry along)
		vec2 slip = shape == 2 ? run * t * 150.0 : (shape == 1 ? run * t * 90.0 : vec2(0.0));
		// how it jumps here, and under what stands up to a knee lower down
		float j0 = leaps_at(p), j1 = leaps_at(p + vec2(0.0, 11.0)), j2 = leaps_at(p + vec2(0.0, 22.0));
		vec4 seen = vec4(0.0);
		float grow = 0.35 + 0.65 * full();
		if (j0 > 0.02) {
			// the bare rock, where the sand has left it: torn, more and more of it
			float bare = smoothstep(0.62 - 0.34 * full(), 0.8 - 0.3 * full(), 0.55 * n2(p / vec2(13.0, 7.0)) + 0.45 * n2(p / vec2(5.0, 3.0) + 30.0)) * min(1.0, j0 * 1.4);
			seen = vec4(0.24, 0.10, 0.17, 0.46 * bare * smoothstep(0.0, 0.35, heat));
			if (shape == 0) {
				// (the bell's own shade, its lip and its crown)
				vec2 d = wp - c;
				float r = length(d) / a.x, lip = 0.8 * smoothstep(0.0, 0.7, heat) + 0.05 * sin(atan(d.y, d.x) * 3.0 + 1.0) + 0.16 * (n2(p / vec2(9.0, 5.0)) - 0.5);
				float shade = smoothstep(lip + 0.05, lip - 0.12, r) * 0.66;
				seen = vec4(mix(seen.rgb, vec3(0.10, 0.04, 0.16), shade), max(seen.a, shade));
			}
		} else if (shape == 4) {
			// (the path that is left: smooth pale sand)
			float path = paths(wp) * smoothstep(0.05, 0.5, heat);
			if (path > 0.05) { seen = vec4(sand[5], 0.42 * path * (0.8 + 0.2 * n2(p / vec2(30.0, 14.0)))); }
		}
		// the skin of it, boiling: light on the side of each ripple that is turned to the sun, dark behind it
		float h = skin(p, j0), l = skin(p - vec2(2.0, 0.0), j0), u = skin(p - vec2(0.0, 2.0), j0), v = smoothstep(0.02, 0.5, j0 - 0.3 * h1(floor(p / 2.0)) * (1.0 - j0)) * (0.45 + 0.55 * clamp(h / 1.4, 0.0, 1.0));
		if (v > 0.1) {
			int q = int(clamp(floor(3.7 + (h - l) * 0.85 + (h - u) * 1.05 + 0.5 * (h1(p) - 0.5)), mix(4.0, 1.0, smoothstep(0.3, 0.75, j0)), 6.0));
			vec3 lit = mix(vec3(1.0, 0.45, 0.62), vec3(1.0, 0.84, 0.45), last);
			// (only the crests take a little of his light)
			vec3 g = q > 5 ? mix(sand[q], lit, warm * (0.55 + 0.3 * last)) : sand[q];
			seen = vec4(mix(seen.rgb, g, v), max(seen.a, 0.25 + 0.65 * v));
		}
		// and the grains over it: one dot or two, up in a short arc and back, each by itself, its own shade under it on the sand; the nearer before the farther
		for (int k_ = 0; k_ < 10; k_++) {
			vec2 at_ = vec2(p.x, p.y + float(k_) * 3.0) - slip;
			vec2 cell = floor(at_ / vec2(4.0, 3.0));
			float r1 = h1(cell), r2 = h1(cell + 17.3), r3 = h1(cell + 41.9), jj = k_ < 4 ? mix(j0, j1, float(k_) / 4.0) : mix(j1, j2, float(k_ - 4) / 5.0);
			if (r1 > jj * (0.18 + (shape == 0 ? 0.9 : 0.85) * full())) { continue; }
			float ph = fract(t * (1.5 + 1.3 * r2) + r3), arc = 4.0 * ph * (1.0 - ph), up = (6.0 + (shape == 0 ? 32.0 : 27.0) * grow * r2 * jj) * arc;
			vec2 foot = (cell + vec2(0.25 + 0.5 * r3, 0.5)) * vec2(4.0, 3.0) + slip;
			foot.x += (h1(cell + 5.5) - 0.5) * 3.0 * (ph - 0.5);
			// (its shade)
			if (k_ == 0 && up > 3.0 && abs(p.x - foot.x - 1.5) <= 1.0 && abs(p.y - foot.y - 0.5) <= 0.6) { seen = vec4(seen.rgb * 0.62, max(seen.a, 0.55)); }
			vec2 off_ = abs(p - foot + vec2(0.0, up));
			float big = r3 > 0.55 ? 1.05 : 0.55;
			if (off_.x <= big && off_.y <= big + abs(1.0 - 2.0 * ph) * 0.7) {
				// (sand; and at the top of its arc it catches pink, gold at the last)
				float hot = warm * smoothstep(0.3, 0.65, arc) * smoothstep(2.5, 6.0, up);
				vec3 lit = mix(vec3(1.0, 0.36, 0.60), vec3(1.0, 0.86, 0.42), last);
				seen = vec4(mix(sand[r2 > 0.45 ? 6 : 5], lit, hot), 1.0);
			}
		}
		if (seen.a < 0.03) { discard; }
		COLOR = vec4(seen.rgb, seen.a * k * min(1.0, on * 1.4));
	}
	else if (mode == 5) {
		vec2 s = vec2(p.x - (c.x - c.y) * 32.0, (p.y - (c.x + c.y) * 16.0) / 0.5);
		float r = length(s) + 1.0, u = (r - 40.0) / a.x;
		// (it runs in: the whole of it wound on toward him)
		float g = atan(s.y, s.x) - 0.75 * log(r / 330.0) , f = 0.62 * n2(vec2(g * 15.0 / 6.28318 * 6.28318, r / 62.0 + t * 3.4)) + 0.38 * n2(vec2(g * 34.0, r / 30.0 + t * 6.0));
		f = min(2.6 * (f - 0.52) - 0.3 * u, min(u * 6.0, (1.0 - u) * 4.0)) * on;
		if (f < 0.1 || g < -3.14159 && f < 0.0) { discard; }
		COLOR = vec4(sand[f > 0.45 ? 6 : (f > 0.25 ? 5 : 4)], (f > 0.25 ? 0.9 : 0.6) * k);
	} else {
		float h = high(p) * on, l = high(p - vec2(2.0, 0.0)) * on, u = high(p - vec2(0.0, 2.0)) * on;
		float g = (h - l) * 0.75 + (h - u) * 0.9, v = clamp(h / 1.6, 0.0, 1.0);
		int q = int(clamp(floor(4.3 + g * 1.05 + 0.5 * (h1(p) - 0.5)), 0.0, 6.0));
		// (its shade to the lower right, on the bare ground)
		float shady = max(0.0, max(high(p - vec2(5.0, 2.0)) - 2.6, 0.0)) * (1.0 - v);
		if (v < 0.1 && shady < 0.3) { discard; }
		COLOR = v >= 0.1 ? vec4(sand[q], 0.35 + 0.6 * v) : vec4(sand[0] * 0.6, clamp(shady * 0.16, 0.0, 0.45));
	}
}
"""
const VEIL := """
shader_type canvas_item;
render_mode blend_mul;
uniform float k = 0.0;
uniform vec3 him;     // where he stands, and how far his light goes (dots)
uniform vec2 hero;
uniform vec4 lit[6];  // what burns: where, how far, how much
uniform vec3 night : source_color = vec3(0.64, 0.56, 0.72);
varying vec2 px;
float h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
float lamp(vec2 p, vec2 at, float r) {
	vec2 d = (p - at) / r;
	float on = length(vec2(d.x, d.y / 0.55)), up = length(vec2(d.x * 1.7, (d.y + 0.32) / 0.75));
	float n = min(on, d.y < 0.0 ? up : on) + 0.12 * (h1(floor(p / vec2(5.0, 2.0))) - 0.5) + 0.16 * (n2(p / vec2(19.0, 8.0)) - 0.5);
	return clamp(floor((1.05 - n) * 6.0), 0.0, 6.0) / 6.0;
}
void vertex() { px = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 p = floor(px / 2.0) * 2.0 + 1.0;
	vec3 l = vec3(0.47, 0.40, 0.57) + lamp(p, him.xy, him.z) * vec3(0.62, 0.50, 0.40) + lamp(p, hero, 92.0) * vec3(0.30, 0.46, 0.46);
	for (int i = 0; i < 6; i++) { if (lit[i].w > 0.0) { l += lamp(p, lit[i].xy, lit[i].z) * lit[i].w * vec3(0.55, 0.40, 0.33); } }
	COLOR = vec4(mix(vec3(1.0), min(l, vec3(1.0)), k), 1.0);
}
"""

static var _tex: Texture2D = null
## (FLOOR 8 PAINTED ANEW, places_anew.gd, at sunset: its walls are deep already, and his stones are of its rock)
static var _rock: Texture2D = null
var at_dusk := false
static var _data := {}
static var _plates: Image = null
static var _shader: Shader = null

var P                        # perils.gd
var m = null                 # him
var rules = null             # cantor_fight.gd
var mid := Vector2.ZERO
## (the middle of the pattern that lies there, and of the next: he sings it where the hero is, so that no corner of the gorge is out of it)
var _eye: Node = null
var heart := Vector2.ZERO
## (how much deeper the rock round him stands, 0 to 1)
var deeper := 0.0
var _heart := Vector2.ZERO
var wide := 1.0
var _wide := 1.0
## (how large his gorge's round floor is, to the one the drawings are made for)
var fits := 1.0
var clock := 0.0
var things: Array = []
var plate := -1
var plate_t := 0.0
var plate_for := 1.4
var plate_wait := 0.0
var plate_k := 1.0
var sun := 0.0
var sunk := false
var over := false
var places: Array = []        # the singers' places
var _quads := {}
var _asked := {}
var _ground: ImageTexture = null
var _box := Vector4.ZERO
var _open := PackedByteArray()
var _n := 0
## (how long all this takes a frame, microseconds: the most, all of it, how many frames: for a check)
static var took := [0, 0, 0]
var _veil: Node2D = null
var _pool: Array = []
var _show: Array = []
var _grains: Node2D
var _dots: Array = []
var _lights: Array = []


static func of(who) -> Node2D:
	var Q = who.mgr.perils
	var n = Q.get_node_or_null("CantorSand")
	if n == null:
		n = load("res://scripts/act1/cantor_fight_fx.gd").new()
		n.name = "CantorSand"
		n.P = Q
		Q.add_child(n)
		Q.list.append({"kind": "a1", "a1": "cantorf:all", "x": who.world.x, "y": who.world.y, "fx": 0.0, "fy": 1.0, "t": 0.0, "hit": 0.0, "dur": 1e9, "dmg": 0.0, "done": 0, "a": 0.0, "b": 0.0, "c": 0.0, "d": 0.0, "hand": 1})
	return n


static func _load() -> void:
	if _tex == null:
		_tex = load(SHEET)
		_data = JSON.parse_string(FileAccess.get_file_as_string("res://assets/act1/cantor_sand.json"))
		_plates = (load(PLATES) as Texture2D).get_image()
		if _plates.is_compressed():
			_plates.decompress()
		_shader = Shader.new()
		_shader.code = GROUND


## As his fight begins: the ground he sings on, its middle, where its rock is.
func begin(who, by) -> void:
	if m != null and is_instance_valid(m) and not m.dead:
		return
	if m != null:
		# (what was left of the one before is swept up)
		things = []
		over = false
		sunk = false
	_load()
	m = who
	rules = by
	const PLACES := "res://scripts/places_anew.gd"
	at_dusk = ResourceLoader.exists(PLACES) and load(PLACES).ON.has(8)
	if at_dusk and _rock == null:
		_rock = load(DUSK)
	_under(rules.UNDER)
	mid = m.world
	var area = P.map.area("boss") if P.map.has_method("area") else null
	if area is Dictionary and area.has("blob"):
		mid = Vector2(float(area["blob"]["x"]), float(area["blob"]["y"]))
	heart = mid
	_heart = mid
	# (four dots a tile: where one may stand)
	var n := 24
	var im := Image.create(n * 4, n * 4, false, Image.FORMAT_L8)
	var o := (mid - Vector2(n, n) / 2.0).floor()
	for y in n * 4:
		for x in n * 4:
			im.set_pixel(x, y, Color.WHITE if P.map.fits(o.x + (x + 0.5) / 4.0, o.y + (y + 0.5) / 4.0, 0.02, true) else Color.BLACK)
	_ground = ImageTexture.create_from_image(im)
	_n = n * 4
	fits = _floor_round() / float(_data.get("floor", 7.1))
	_open.resize(_n * _n)
	for i in _n * _n:
		_open[i] = 1 if im.get_pixel(i % _n, i / _n).r > 0.5 else 0
	_box = Vector4(o.x, o.y, n, n)
	# (another of him after the one before, a fight fought again: one of each still)
	if _eye == null:
		_eye = Eye.new()
		_eye.f = self
		add_child(_eye)
	if _grains != null:
		_grains.free()
	_grains = Grains.new()
	_grains.f = self
	add_child(_grains)


## How far round its middle his floor is open to all sides, or nearly: nine places of ten.
func _floor_round() -> float:
	for q in range(36, 16, -1):
		var on := 0
		for i in 48:
			var p := mid + Vector2.from_angle(TAU * i / 48.0) * q * 0.25
			on += 1 if P.map.fits(p.x, p.y, 0.02, true) else 0
		if on >= 42:
			return q * 0.25
	return 5.0


## (out of its own map of the ground: asked hundreds of times a frame)
func bare_rock(p: Vector2) -> bool:
	var x := int((p.x - _box.x) * 4.0)
	var y := int((p.y - _box.y) * 4.0)
	return x >= 0 and y >= 0 and x < _n and y < _n and _open[y * _n + x] == 1


# --- what strikes where (as the rules strike, and as the check that plays him reads it) ---

## (`k`: which of the three, and turned how many quarters: k + 3 * quarters)
## (as far round its middle as the sand answers him, tiles; the shader's `within` has it too)
const SINGS := 9.2

func lies(p: Vector2, k: int, c := heart, w := wide) -> float:
	# (no farther than his pattern is drawn: the ground beyond is not his)
	if p.distance_to(c) > SINGS:
		return 1.0
	var s: float = float(_data["span"]) * w
	var u := (p - c).rotated(-PI / 2.0 * floorf(k / 3.0)) / s + Vector2(0.5, 0.5)
	var n := _plates.get_width()
	var x := int(u.x * n)
	var y := int(u.y * n)
	if x < 0 or y < 0 or x >= n or y >= n:
		return 1.0
	return _plates.get_pixel(x, y)[k % 3]


func on_bare(p: Vector2, margin := 0.2) -> bool:
	return plate >= 0 and lies(p, plate) < 0.2 + margin


## The drawing for one who is going to `h`: not `last` again; of the two others the one in which he is farther from a ridge. Where he stands he may not stay.
## (each lies with its middle in the middle of his gorge and is as large as its round floor, neither moved nor turned: a closed drawing, no pieces of one cut off by a wall)
func pattern_for(h: Vector2, last: int, _w := 1.0) -> int:
	_wide = fits
	_heart = mid
	var best := -1
	var far := -1.0
	for k in 3:
		if k == last % 3 and last >= 0:
			continue
		var d := randf() * 0.12
		for r in [0.0, 0.25, 0.5, 0.75, 1.0, 1.3, 1.6, 2.0]:
			var clear := true
			for i in 8:
				if lies(h + Vector2.from_angle(TAU * i / 8.0) * r, k, _heart, _wide) > 0.2:
					clear = false
			if not clear:
				break
			d += 0.25
		if d > far:
			far = d
			best = k
	return best


func near(p: Vector2, c: Vector2, r: float) -> bool:
	return p.distance_to(c) <= r + 0.3


func in_cone(p: Vector2, at: Vector2, f: Vector2, half: float, far: float) -> bool:
	var d := p - at
	return d.length() < far and absf(angle_difference(d.angle(), f.angle())) < half + 0.3 / maxf(0.5, d.length()) and absf(d.cross(f)) < float(rules.BROAD) + 0.35


func in_lane(p: Vector2, o: Vector2, way: Vector2, half: float) -> bool:
	var d := p - o
	return d.dot(way) > 0.0 and absf(d.cross(way)) < half + 0.35


## Whether a stone he shouted down stands between `o` and `p`, and `p` close behind it.
func sheltered(o: Vector2, p: Vector2) -> bool:
	var d := p - o
	var n := d.length()
	if n < 0.5:
		return false
	for s in rules.stones:
		var q: Vector2 = s["at"] - o
		var along := q.dot(d / n)
		if along > 0.3 and along < n + 0.1 and n - along < 2.6 and absf(q.cross(d / n)) < 0.75:
			return true
	return false


func in_gap(o: Vector2, p: Vector2, gone: int, margin := 0.0) -> bool:
	for i in places.size():
		if (gone >> i) & 1 and absf(angle_difference((p - o).angle(), (places[i] - o).angle())) < float(rules.ALL["gap"]) + 0.06 - margin:
			return true
	return false


func in_chord(p: Vector2, o: Vector2, gone: int) -> bool:
	return not in_gap(o, p, gone, 0.1) and not sheltered(o, p)


## How far it is from `o` along `f` to the canyon's own wall (not the drop, that gives nothing back); INF none within `far`.
func wall_from(o: Vector2, f: Vector2, far: float) -> float:
	var r := 0.5
	while r < far:
		var p := o + f * r
		if not P.map.fits(p.x, p.y, 0.05, true):
			for q in 5:
				var w := o + f * (r + 0.3 * q)
				if P.map.tile(floori(w.x), floori(w.y)) == FloorMap.WALL:
					return r
			return INF
		r += 0.15
	return INF


# --- what the rules ask for ---

## The sand hops at `at`, now: told every frame it does.
func hops(at: Vector2, r: float, k: float, hot := 0.0) -> void:
	_sign("hop", 0, at, 2.0 * r + 0.3, Vector4(r + 0.15, 0, 0, 0), hot)
	if hot > 0.0:
		return
	_ask("hop", HOPS, at, r + 0.2, {"a": Vector4(r + 0.1, 0, 0, 0), "k": k})
	_jump(k, 26, func(i): return at + Vector2.from_angle(TAU * _h(i, 1.0)) * r * sqrt(_h(i, 2.0)))


func lane(o: Vector2, way: Vector2, half: float, k: float, hot := 0.0) -> void:
	var far := _runs(o, way, 16.0)
	_sign("lane", 1, o, far + half, Vector4(half + 0.1, far + 0.3, 0.2, 0), hot, {"way": way})
	if hot > 0.0:
		return
	_ask("lane", LANE, o, far + half, {"way": way, "a": Vector4(half, far, 0, 0), "k": k})
	_jump(k, 60, func(i): return o + way * (0.6 + (far - 0.6) * _h(i, 1.0)) + way.orthogonal() * half * (2.0 * _h(i, 2.0) - 1.0))


func breath(at: Vector2, f: Vector2, half: float, k: float, hot := 0.0) -> void:
	_sign("cone", 2, at, 10.7, Vector4(half, _reach(at, f), 0.3, float(rules.BROAD) + 0.2), hot, {"way": f})
	if hot > 0.0:
		return
	_ask("cone", CONE, at, 8.4, {"way": f, "a": Vector4(half, 8.0, 0, float(rules.BROAD)), "k": k})
	_jump(k, 54, func(i):
		var p := at + f.rotated(half * (2.0 * _h(i, 1.0) - 1.0)) * (0.8 + 7.0 * sqrt(_h(i, 2.0)))
		return p if absf((p - at).cross(f)) < float(rules.BROAD) else Vector2.INF)


## (how far his shout strikes, from where he stands)
func _reach(at: Vector2, f: Vector2) -> float:
	return minf(wall_from(at + f * 0.7, f, 9.5), 9.5) + 1.05


func _sign(key: String, shape: int, at: Vector2, r: float, a: Vector4, hot: float, more := {}) -> void:
	if hot <= 0.0:
		return
	var u := {"shape": shape, "a": a, "heat": clampf(hot, 0.0, 1.0), "k": 1.0, "dusk": sun}
	u.merge(more)
	marked[key] = [at, u]
	if mute:
		return
	_ask("sign_" + key, SIGN, at, r + 0.3, u)
	# (where a blow lands on a ridge the ridge jumps too: over it, not under it; what the ridges keep still, the stones that sing and the chord, stays under them)
	if shape <= 2 and _quads.has("plate"):
		var n: Node = _quads["sign_" + key]
		var top: int = _quads["plate"].get_index()
		if n.get_index() < top:
			move_child(n, top)


## (what is marked just now, for a check; and whether `p` lies in it, as the shader reckons it)
var marked := {}
## (a check wants the room without them)
var mute := false
func in_mark(p: Vector2, q: Array) -> bool:
	var u: Dictionary = q[1]
	var a: Vector4 = u["a"]
	var d: Vector2 = p - q[0]
	var r := d.length()
	var g := d.angle()
	match int(u["shape"]):
		0:
			return r < a.x
		1:
			var s := d.dot(u["way"])
			return absf(d.cross(u["way"])) < a.x and s > a.z and s < a.y
		2:
			return (a.x - absf(angle_difference(g, (u["way"] as Vector2).angle()))) * r + 0.2 > 0.0 and absf(d.cross(u["way"])) < a.w and r > a.z and r < a.y
		3:
			return lies(p, int(a.z) + 3 * int(a.w), q[0], a.x / float(_data["span"])) < 0.2
	if r < maxf(0.9, a.z) or r > a.y:
		return false
	for i in 4:
		if u["gaps"][i] > -8.0 and absf(angle_difference(g, u["gaps"][i])) < float(u["gap"]):
			return false
	for l: Vector4 in u["lee"]:
		var o := absf(angle_difference(g, l.x))
		if l.w > 0.5 and o < 1.5 and sin(o) * r < l.z and r * cos(o) > l.y and r * cos(o) < l.y + 2.6:
			return false
	return true


## The chord's: all round him, from `r` outward, but toward a voice that is gone and behind a stone.
func all_sign(o: Vector2, gone: int, r: float, hot: float) -> void:
	var gaps := Vector4(-9, -9, -9, -9)
	for i in places.size():
		if (gone >> i) & 1:
			gaps[i] = (places[i] - o).angle()
	var lee := PackedVector4Array()
	for s in rules.stones:
		var d: Vector2 = s["at"] - o
		lee.append(Vector4(d.angle(), d.length(), 0.75, 1.0))
	while lee.size() < 6:
		lee.append(Vector4.ZERO)
	_sign("all", 4, o, 13.0, Vector4(0, float(rules.ALL["r"]), r, 0), hot, {"gaps": gaps, "gap": float(rules.ALL["gap"]) + 0.1, "lee": lee})


## (grains in the air over it, each going up and down by itself)
func _jump(k: float, n: int, where: Callable) -> void:
	for i in n:
		var ph := fposmod(clock * (2.6 + 1.6 * _h(i, 3.0)) + _h(i, 4.0), 1.0)
		var turn := floorf(clock * (2.6 + 1.6 * _h(i, 3.0)) + _h(i, 4.0))
		if _h(i, 5.0) > k:
			continue
		var at: Vector2 = where.call(i + 100.0 * fposmod(turn, 7.0))
		if at != Vector2.INF and bare_rock(at):
			_dots.append([at, (6.0 + 22.0 * _h(i, 6.0)) * 4.0 * ph * (1.0 - ph), SAND[[5, 6, 6, 1][i % 4]], 2.0 if i % 3 else 3.0])


static func _h(a: float, b := 0.0) -> float:
	return fposmod(sin(a * 127.1 + b * 311.7) * 43758.5453, 1.0)


func _runs(o: Vector2, way: Vector2, far: float) -> float:
	var s := 1.4
	while s < far and bare_rock(o + way * s):
		s += 0.3
	return s


## The bell on the rock: the rock's crust leaps round it, the sand runs out in rings.
func bell(at: Vector2, _from: Vector2, r: float) -> void:
	# (a ring of it springs up a hand high, all round: the bell itself stays to be seen in the midst)
	for i in 14:
		var a := TAU * i / 14.0 + 0.2
		burst(at + Vector2.from_angle(a) * r * (0.86 + 0.1 * (i % 2)), 0.02 * (i % 3), 0.24 if sin(a + PI / 4.0) > -0.2 else 0.42, Vector2.from_angle(a))
	things.append({"kind": "rings", "at": at, "t": 0.0, "dur": 1.5, "r": r})
	_chips(at, 9, 2.4)
	_lights.append([at, 120.0, 0.8, 0.0, 0.4])


func answer(at: Vector2, secs: float) -> void:
	# (out of the canyon's own wall, wherever it is nearest that way up the picture)
	var best := Vector2.INF
	for i in 12:
		var f := Vector2.from_angle(-PI * 0.75 + (i - 5.5) * 0.24)
		var d := wall_from(at, f, 12.0)
		if d < INF and (best == Vector2.INF or d < best.distance_to(at)):
			best = at + f * d
	if best != Vector2.INF:
		things.append({"kind": "answer", "at": best, "to": at, "t": 0.0, "dur": secs + 0.5, "secs": secs})


func echo(at: Vector2, r: float) -> void:
	burst(at, 0.0, 1.25)
	for i in 4:
		burst(at + Vector2.from_angle(TAU * i / 4.0 + 0.7) * r * 0.65, 0.02, 0.75, Vector2.from_angle(TAU * i / 4.0 + 0.7))
	_chips(at, 7, 1.8)
	_lights.append([at, 110.0, 0.7, 0.0, 0.4])


## (`way`: which way it is thrown, over the ground: the sheet leans so; none said, a little to one side)
func burst(at: Vector2, wait := 0.0, k := 1.0, way := Vector2.ZERO) -> void:
	if not bare_rock(at):
		return
	var sx := (way.x - way.y) / maxf(0.01, way.length()) if way != Vector2.ZERO else 0.0
	var turned := sx < 0.0 if absf(sx) > 0.05 else randi() % 2 == 0
	var across := 0 if absf(sx) < 0.4 else (1 if absf(sx) < 1.0 else 2)
	things.append({"kind": "burst", "at": at, "t": -wait, "dur": 0.78, "v": across * 10 + _kind(), "k": k, "flip": turned})


## (three kinds of them, never the same twice running)
var _last_kind := 0

func _kind() -> int:
	_last_kind = (_last_kind + 1 + randi() % 2) % 3
	return _last_kind


func _chips(at: Vector2, n: int, far: float) -> void:
	for i in n:
		var f := Vector2.from_angle(randf() * TAU)
		things.append({"kind": "chip", "at": at, "t": 0.0, "dur": 0.55 + 0.2 * randf(), "v": f * far * randf_range(0.5, 1.0) / 0.6, "up": randf_range(110.0, 230.0), "i": randi() % 6})


func song(k: int, wait: float, secs: float) -> void:
	things = things.filter(func(q): return q["kind"] != "field")
	plate = k
	heart = _heart
	wide = _wide
	plate_t = -wait
	plate_for = secs - wait
	plate_wait = wait
	plate_k = 1.0
	# (each bare field, as the ridges run together: it hops, and it bursts)
	for q in _data["cells"][k % 3]:
		var at := heart + wide * Vector2(q[0], q[1]).rotated(PI / 2.0 * floorf(k / 3.0))
		if bare_rock(at) and lies(at, k) < 0.2:
			things.append({"kind": "field", "at": at, "r": float(q[2]) * wide, "t": 0.0, "wait": wait, "dur": secs, "seed": randf()})


func shout(who, from: Vector2, f: Vector2, dmg: float, n: int, lured := false) -> void:
	var gives := wall_from(from, f, 9.5)
	things.append({"kind": "voice", "at": from, "f": f, "t": 0.0, "dur": 3.4, "wall": gives, "strong": gives < INF and (lured or gives <= float(rules.NEAR)), "dmg": dmg, "n": n, "ends": {}, "struck": 0, "r": 0.4, "back": -1.0})
	var _w = who


func draws(at: Vector2, k: float) -> void:
	_ask("drawn", DRAWN, at, 11.0, {"a": Vector4(420.0, 0, 0, 0), "k": k})


func chord(_who, at: Vector2, gone: int, dmg: float, n: int) -> void:
	plate_k = minf(plate_k, 0.99)
	things.append({"kind": "chord", "at": at, "t": 0.0, "dur": 2.4, "gone": gone, "dmg": dmg, "n": n, "ends": {}, "struck": 0, "r": 0.6})


func rolls(_who, i: int, o: Vector2, way: Vector2, dmg: float, n: int) -> void:
	things.append({"kind": "roll", "at": o, "f": way, "t": 0.0, "dur": 2.8, "dmg": dmg, "n": n, "struck": 0, "r": 0.6, "far": _runs(o, way, 16.0), "i": i, "ends": {}})


func coughs(at: Vector2) -> void:
	for i in 2:
		burst(at + Vector2(randf_range(-0.3, 0.3), randf_range(-0.3, 0.3)), 0.1 * i, 0.42)


## Before the chord: the sand hops over all his ground, but not where it will not strike.
func all_hops(o: Vector2, gone: int, k: float) -> void:
	var gaps := Vector4(-9, -9, -9, -9)
	for i in places.size():
		if (gone >> i) & 1:
			gaps[i] = (places[i] - o).angle()
	var lee := PackedVector4Array()
	for s in rules.stones:
		var d: Vector2 = s["at"] - o
		lee.append(Vector4(d.angle(), d.length(), 0.75, 1.0))
	while lee.size() < 6:
		lee.append(Vector4.ZERO)
	if marked.has("all"):
		return
	_ask("all", ALL, o, 10.6, {"a": Vector4(10.5, 0, 0, 0), "k": k, "gaps": gaps, "gap": float(rules.ALL["gap"]), "lee": lee})
	_jump(k, 90, func(i):
		var p := o + Vector2.from_angle(TAU * _h(i, 1.0)) * (1.0 + 8.5 * sqrt(_h(i, 2.0)))
		return p if in_chord(p, o, gone) else Vector2.INF)


func sings(i: int) -> void:
	if i < rules.singers.size() and is_instance_valid(rules.singers[i]) and rules.singers[i].h2 is Object and "sings" in rules.singers[i].h2:
		rules.singers[i].h2.sings = 2.0


func sun_goes() -> void:
	sunk = true


func ends() -> void:
	over = true
	sunk = false


## WHAT IS LEFT OF HIM, `at`: the splinters of his pipes and scraps of his robe come down all round and stay; the bell lies at `bell`, tolls once more after `tolls` seconds, and
## rings of sand run out from it and lie.
func remains(at: Vector2, bell_at: Vector2, breaks: float, tolls: float) -> void:
	var n := 0
	for i in 44:
		var to := at + Vector2.from_angle(TAU * _h(i, 21.0)) * (0.5 + 2.5 * sqrt(_h(i, 22.0)))
		if n >= 24 or not bare_rock(to) or to.distance_to(bell_at) < 0.55:
			continue
		var rag := n % 3 == 2
		things.append({"kind": "left", "at": at, "to": to, "t": -breaks, "dur": 1e9, "pic": "rag" if rag else "splinter", "i": n / 3 if rag else n, "up": 40.0 + 70.0 * _h(i, 23.0), "secs": 0.5 + 0.5 * _h(i, 24.0), "flip": _h(i, 25.0) > 0.5})
		n += 1
	things.append({"kind": "last", "at": bell_at, "t": -tolls, "dur": 1e9})


## FOUR SINGERS under the canyon's wall, the deepest at its left end as one sees it: each on a stone.
func choir_rises(who, hero, life: float) -> Array:
	var Am = load("res://scripts/amalgam.gd")
	var Rules = load("res://scripts/act1/cantor_fight.gd")
	var out: Array = []
	var def: Dictionary = load("res://scripts/boss_shapes.gd").CHANTER_DEF.duplicate()
	def["name"] = "Singer"
	for i in 4:
		# (the way up the picture is (-1, -1) on the ground)
		var f := Vector2.from_angle(-PI * 0.75 + [-1.25, -0.45, 0.4, 1.2][i])
		var s := 2.0
		while s < 10.0 and P.map.fits(mid.x + f.x * s, mid.y + f.y * s, 0.4):
			s += 0.2
		var at := mid + f * maxf(2.0, s - 0.9)
		var to: Vector2 = who.world - at
		var o = Am.new_monster(who.mgr, who.get_script(), def, at, to.normalized(), who.pack_id, maxf(1.0, roundf(life)), 0)
		o.h2 = Rules.Singer.new()
		o.art = who.mgr.figure_of("cantor_singer%d" % i)
		o.set_meta("choir", who)
		o.set_meta("with_him", true)
		Am.put(who.mgr, o)
		o.wake_up()
		out.append(o)
		places.append(at)
		burst(at, 0.05 * i, 1.0)
	var _h2 = hero
	return out


# --- run (the game's own clock) ---

func run(dt: float) -> bool:
	var t0 := Time.get_ticks_usec()
	var stays := _run(dt)
	var us := Time.get_ticks_usec() - t0
	took[0] = maxi(took[0], us)
	took[1] += us
	took[2] += 1
	return stays


func _run(dt: float) -> bool:
	clock += dt
	_show.clear()
	# (grains asked for and never drawn, the game's pictures standing still: no heap of them)
	if _dots.size() > 4000:
		_dots = []
	if m == null:
		return true
	if not is_instance_valid(m) or m.dead:
		over = true
		sunk = false
	deeper = move_toward(deeper, 0.0 if over or m == null else 1.0, dt / 1.6)
	if deeper > 0.0 and m != null and not at_dusk:
		_ask("wall", WALL, mid, 15.0, {"a": Vector4(14.0, 0, 0, 0), "k": deeper * (1.0 - 0.65 * sun)})
	sun = move_toward(sun, 1.0 if sunk else 0.0, dt / (3.0 if sunk else 2.6))
	if plate >= 0:
		plate_t += dt
		if over or plate_k < 1.0:
			plate_k -= dt / 1.2
		if plate_k <= 0.0:
			plate = -1
		else:
			_ask("plate", PLATE, heart, 10.6, {"a": Vector4(float(_data["span"]) * wide, clampf(plate_t / plate_for, 0.0, 1.0), plate % 3, plate / 3), "k": minf(1.0, plate_k)})
			if plate_t < plate_for and not over:
				_sign("sand", 3, heart, 14.0, Vector4(float(_data["span"]) * wide, 0, plate % 3, plate / 3), maxf(0.02, (plate_t + plate_wait) / (plate_for + plate_wait)))
	var keep: Array = []
	for q in things.duplicate():
		q["t"] += dt
		if q["t"] < q["dur"]:
			_one(q, dt)
			keep.append(q)
		elif things.has(q):
			pass
	things = things.filter(func(q): return q["t"] < q["dur"])
	for s in rules.stones:
		_show.append(["stone", s["k"], s["at"], maxf(0.0, s["up"]), false, 1.0, 1.0])
		if s["up"] > 0.0:
			s["fall"] += 900.0 * dt
			s["up"] -= s["fall"] * dt
			if s["up"] <= 0.0:
				burst(s["at"], 0.0, 0.7)
	for i in places.size():
		_show.append(["perch", i, places[i] - Vector2(0.03, 0.03), 0.0, false, 1.0, 1.0])
	_lights = _lights.filter(func(l): l[3] += dt; return l[3] < l[4])
	_stand()
	_lay()
	return not (over and sun <= 0.0 and things.is_empty() and plate < 0 and clock > 1.0)


func _strike(q: Dictionary, name: String, k: float, from: Vector2, bit: int, push := 0.8) -> void:
	if int(q["struck"]) & bit or over or not is_instance_valid(m) or m.dead:
		return
	q["struck"] = int(q["struck"]) | bit
	if rules.strikes(m, P.hero, name, k, int(q["n"])):
		A1.knock(P.hero, from, push)


func _one(q: Dictionary, dt: float) -> void:
	var h: Vector2 = P.hero.world
	var t: float = q["t"]
	var at: Vector2 = q["at"]
	match str(q["kind"]):
		"burst":
			if t >= 0.0:
				_show.append(["burst%02d" % q["v"], mini(13, int(t * 18.0)), at, 0.0, q["flip"], q["k"], 1.0])
		"hangs":
			# (up at once, half a second it stands and thins, and down)
			var j := 3 + int(t * 6.0) if t < 0.55 else 6 + int((t - 0.55) * 18.0)
			_show.append(["burst%02d" % q["v"], mini(13, j), at, 5.0 * minf(1.0, t * 3.0), q["flip"], q["k"], 1.0])
		"chip":
			var up: float = float(q["up"]) * t - 330.0 * t * t
			if up > -2.0:
				_show.append(["bit", q["i"], at + q["v"] * t, maxf(0.0, up), false, 1.0, 1.0])
		"left":
			if t >= 0.0:
				var u: float = minf(1.0, t / float(q["secs"]))
				_show.append([q["pic"], q["i"], at.lerp(q["to"], u), 4.0 * u * (1.0 - u) * float(q["up"]) + 60.0 * (1.0 - u) * (1.0 - u), (int(t * 12.0) % 2 == 0) != q["flip"] if u < 1.0 else q["flip"], 1.0, 1.0])
		"last":
			if t >= 0.0:
				# (out quickly, then slower, and there they lie)
				var r := 0.7 + 4.4 * (1.0 - exp(-t * 1.5))
				_ask("last", ARCS, at, r + 0.6, {"a": Vector4(r, 0.62, minf(8.0, floorf((r - 0.5) / 0.62)), 4.0), "k": 0.62 + 0.38 * exp(-t * 0.8)})
		"rings":
			_ask("rings", ARCS, at, 3.4, {"a": Vector4(minf(2.7, 0.9 + t * 6.0), 0.36, 5.0, 4.0), "k": clampf((1.5 - t) * 1.4, 0.0, 1.0)})
		"answer":
			var d: Vector2 = q["to"] - at
			var r := d.length() * minf(1.0, t / float(q["secs"]))
			_ask("answer", ARCS, at, d.length() + 1.0, {"way": d.normalized(), "a": Vector4(r, 0.42, 6.0, 0.36), "k": clampf((float(q["dur"]) - t) * 2.0, 0.0, 1.0)})
		"field":
			var u: float = t - float(q["wait"])
			if u >= 0.0 and u < plate_for:
				var r: float = q["r"]
				_jump(clampf(u / 0.5, 0.0, 1.0) * 0.9, 5 + int(r * 5.0), func(i): return at + Vector2.from_angle(TAU * _h(i, 1.0 + float(q["seed"]))) * r * sqrt(_h(i, 2.0)))
			if t + dt >= float(q["dur"]):
				burst(at, 0.14 * randf(), clampf(0.42 + float(q["r"]) * 0.55, 0.5, 1.05), at - m.world if is_instance_valid(m) else Vector2.ZERO)
				if _h(float(q["seed"]), 3.0) > 0.6:
					_chips(at, 2, 1.0)
		"voice":
			_voice(q, dt, h)
		"chord":
			_chord(q, dt, h)
		"roll":
			_roll(q, dt, h)


## THE FRONT, a piece of it at `p`, running the way `f`: leaning as it runs on the screen.
func _front(p: Vector2, f: Vector2, i: int, k := 1.0, crest := false) -> void:
	var sx := f.x - f.y
	var lean := 0 if sx < -0.45 else (2 if sx > 0.45 else 1)
	_show.append([("crest%d%d" if crest else "front%d%d") % [lean, i % 2], int(clock * 14.0 + i * 2.0) % 5, p, 0.0, false, k * (0.86 + 0.28 * _h(i, 9.0)), 1.0])


## THE CHORD'S WALL, a piece of it at `p`, running the way `f` (cantor_plumes.py wall): as high on the near side of him as on the far one.
func _wall(p: Vector2, f: Vector2, i: int, k := 1.0) -> void:
	var sx := f.x - f.y
	var lean := 0 if sx < -0.45 else (2 if sx > 0.45 else 1)
	_show.append(["wall%d%d" % [lean, int(_h(i, 41.0) * 2.999)], int(clock * 13.0 + i * 2.0) % 5, p, 0.0, false, k * (0.9 + 0.2 * _h(i, 9.0)), 1.0])


## What a wall of sand leaves at the rock: it hangs in the air there half a second, and sinks.
func hangs(at: Vector2, way: Vector2, k: float) -> void:
	var sx := (way.x - way.y) / maxf(0.01, way.length())
	things.append({"kind": "hangs", "at": at, "t": 0.0, "dur": 0.95, "v": (0 if absf(sx) < 0.4 else (1 if absf(sx) < 1.0 else 2)) * 10 + _kind(), "k": k, "flip": sx < 0.0})


## HIS SHOUT: out to the wall; what it breaks; back again.
func _voice(q: Dictionary, dt: float, h: Vector2) -> void:
	var V: Dictionary = rules.VOICE
	var at: Vector2 = q["at"]
	var f: Vector2 = q["f"]
	var wall: float = q["wall"]
	var out: float = minf(wall, 9.5)
	var was: float = q["r"]
	var base := f.angle()
	if float(q["back"]) < 0.0:
		q["r"] = was + float(V["speed"]) * dt
		var r: float = q["r"]
		var half: float = V["half"]
		_sign("voice", 2, at - f * 0.7, 10.7, Vector4(half, minf(wall, 9.5) + 1.05, r + 0.7, float(rules.BROAD) + 0.2), 1.0, {"way": f})
		var n := maxi(3, ceili(r * half * 2.0 / 0.4))
		for i in n + 1:
			var g := half * (2.0 * i / n - 1.0)
			var p := at + f.rotated(g) * r
			var slot := roundi(g * 20.0)
			if q["ends"].has(slot) or absf((p - at).cross(f)) > float(rules.BROAD):
				continue
			if not bare_rock(p):
				q["ends"][slot] = r
				continue
			# (as high as he is, two strides from his mouth)
			_front(p, f.rotated(g), i, clampf(0.5 + r * 0.2, 0.5, 1.0), true)
		# (from where he stands, not from his mouth: one close against him is struck too)
		var d := h - (at - f * 0.7)
		var l := d.length() - 0.7
		if absf(angle_difference(d.angle(), base)) <= half + 0.2 / maxf(0.5, d.length()) and absf(d.cross(f)) <= float(rules.BROAD) + 0.2 and (l >= was - 0.35 or was < 0.5) and l <= r + 0.35:
			_strike(q, "bellow", q["dmg"], at, 1)
		_ask("voice", ARCS, at, r + 0.6, {"way": f, "a": Vector4(r - 0.4, 0.62, 9.0, half), "k": 1.0, "broad": float(rules.BROAD)})
		# (heard rising from a little before the wall gives it back; from a wall that is near, so that it ends as it strikes him)
		if wall < INF and r >= out - 1.0 and not q.has("rises") and rules.own("shout_back"):
			q["rises"] = true
			var till := (out - r + wall + 0.4) / float(V["speed"]) + 0.08
			rules.heard(m, "shout_back", 1.0, clampf(float(rules.RISES) - till, 0.0, 0.6) if q["strong"] else 0.0)
		if r >= out:
			q["back"] = 0.0
			q["left"] = r
			if wall < INF:
				_broken(at, f, wall)
				if not rules.own("shout_back"):
					rules.heard(m, "shout_back")
			else:
				q["dur"] = float(q["t"]) + 0.9
		return
	q["back"] = float(q["back"]) + dt
	var u: float = q["back"]
	# (the ridges it left on its way out sink)
	_ask("voice", ARCS, at, out + 0.6, {"way": f, "broad": float(rules.BROAD), "a": Vector4(out - 0.4, 0.62, 9.0, float(V["half"])), "k": clampf(1.0 - u * 1.3, 0.0, 1.0)})
	if wall == INF or u < 0.08:
		return
	# BACK: from the wall, as strong as it is near
	var o := at + f * wall
	var r2: float = (u - 0.08) * float(V["speed"])
	var r1 := maxf(0.0, r2 - float(V["speed"]) * dt)
	var strong: bool = q["strong"]
	var most := wall + 1.6 if strong else 4.6
	var k := clampf((most - r2) / 0.8, 0.0, 1.0)
	if q.get("spent", false) or r2 > most:
		q["dur"] = minf(float(q["dur"]), float(q["t"]) + 0.5)
		return
	var half2: float = V["back_half"]
	var n2 := maxi(3, ceili(r2 * half2 * 2.0 / 0.4))
	for i in n2 + 1:
		var p := o - f.rotated(half2 * (2.0 * i / n2 - 1.0)) * r2
		if bare_rock(p):
			_front(p, -f, i, (0.72 if strong else 0.55) * maxf(0.4, k), true)
	_ask("back", ARCS, o, r2 + 0.6, {"way": -f, "a": Vector4(r2 - 0.4, 0.6, 8.0, half2), "k": k})
	var d2 := h - o
	if absf(angle_difference(d2.angle(), base + PI)) <= half2 and d2.length() >= r1 - 0.35 and d2.length() <= r2 + 0.3:
		_strike(q, "bellow", float(q["dmg"]) * float(V["back_dmg"]), o, 2, 0.5)
	if strong and is_instance_valid(m) and not m.dead and absf(angle_difference((m.world - o).angle(), base + PI)) <= half2 and m.world.distance_to(o) <= r2 + 0.3:
		q["spent"] = true
		for i in 4:
			burst(m.world + Vector2.from_angle(i * 1.6) * 0.7, 0.03 * i, 0.8, Vector2.from_angle(i * 1.6))
		rules.thrown_down(m, P.hero, o, float(rules.SWOLLEN) if wall > float(rules.NEAR) else float(rules.OWN_FACE))


## The wall gives: dust, pieces, and two blocks that stay.
func _broken(at: Vector2, f: Vector2, wall: float) -> void:
	P.hero.kick(5.0)
	rules.heard(m, "wall")
	var foot := at + f * (wall - 0.5)
	for i in 6:
		burst(foot + f.orthogonal() * (i - 2.5) * 0.55, 0.03 * i, 1.0 + 0.25 * (i % 2), -f)
	_chips(foot, 14, 2.6)
	_lights.append([foot, 130.0, 0.6, 0.0, 0.5])
	var made := 0
	for q in [Vector2(-1.7, -0.9), Vector2(-1.2, 1.0), Vector2(-2.4, 0.3), Vector2(-1.9, 1.7), Vector2(-2.0, -1.8), Vector2(-1.5, 2.7), Vector2(-1.6, -2.8), Vector2(-1.8, 3.7)]:
		var p: Vector2 = foot + f * (q.x + 0.6) + f.orthogonal() * q.y
		if made >= 2 or not P.map.fits(p.x, p.y, 0.5):
			continue
		if rules.stones.any(func(s): return s["at"].distance_to(p) < 1.3) or P.hero.world.distance_to(p) < 1.6 or m.world.distance_to(p) < 1.2:
			continue
		if rules.stones.size() >= rules.STONES:
			var gone = rules.stones.pop_front()
			burst(gone["at"], 0.0, 0.8)
		rules.stones.append({"at": p, "k": randi() % 4, "up": 60.0 + 30.0 * made, "fall": 0.0})
		made += 1


## THE CHORD: out over all his ground, but not where a voice is gone, nor behind a stone.
func _chord(q: Dictionary, dt: float, h: Vector2) -> void:
	var A: Dictionary = rules.ALL
	var at: Vector2 = q["at"]
	var was: float = q["r"]
	var r: float = was + float(A["speed"]) * dt
	q["r"] = r
	var gone: int = q["gone"]
	if r < float(A["r"]):
		all_sign(at, gone, r, 1.0)
	var gaps := Vector4(-9, -9, -9, -9)
	for i in places.size():
		if (gone >> i) & 1:
			gaps[i] = (places[i] - at).angle()
	var k := clampf((float(A["r"]) - r) / 2.0, 0.0, 1.0)
	_ask("chord", ARCS, at, minf(r, float(A["r"])) + 0.6, {"a": Vector4(minf(r, float(A["r"])) - 0.4, 0.66, 12.0, 4.0), "k": clampf((float(q["dur"]) - float(q["t"])) * 1.2, 0.0, 1.0), "gaps": gaps, "gap": float(A["gap"])})
	_ask("within", WITHIN, at, minf(r, float(A["r"])) + 0.6, {"a": Vector4(minf(r, float(A["r"])), 0, 0, 0), "k": clampf((float(q["dur"]) - float(q["t"])) * 1.6, 0.0, 1.0), "gaps": gaps, "gap": float(A["gap"])})
	if r > float(A["r"]):
		return
	# (close enough that it is whole to its last step: a slit in it would look like a way through)
	var n := maxi(12, ceili(r * TAU / 0.5))
	for i in n:
		var g := TAU * i / n
		var slot := roundi(g * 14.0)
		if q["ends"].has(slot):
			continue
		var p := at + Vector2.from_angle(g) * r
		if in_gap(at, p, gone):
			continue
		if not bare_rock(p):
			if r > 1.5:
				q["ends"][slot] = r
				# (at the rock it breaks up along it, and hangs there a while)
				if slot % 2 == 0:
					hangs(at + Vector2.from_angle(g) * (r - 0.5), Vector2.from_angle(g), 0.9 + 0.25 * _h(slot, 31.0))
			continue
		if sheltered(at, p):
			continue
		# (its ends stand back from the way through by as much as they are broad, and are lower, torn)
		var ends := in_gap(at, p, gone, -minf(0.3, 0.75 / maxf(1.0, r)))
		if ends and in_gap(at, p, gone, -minf(0.22, 0.4 / maxf(1.0, r))):
			continue
		_wall(p, Vector2.from_angle(g), i, clampf(0.55 + r * 0.2, 0.6, 1.0) * maxf(0.82, k) * (0.66 if ends else 1.0))
	_lights.append([at, 90.0 + r * 40.0, 0.7 * k, 0.0, 0.001])
	var d := h.distance_to(at)
	if d >= was - 0.4 and d <= r + 0.35 and in_chord_true(h, at, gone):
		_strike(q, "chord", q["dmg"], at, 1, 1.2)


func in_chord_true(p: Vector2, o: Vector2, gone: int) -> bool:
	return not in_gap(o, p, gone, -0.04) and not sheltered(o, p)


## ONE VOICE'S RIDGE, rolling.
func _roll(q: Dictionary, dt: float, h: Vector2) -> void:
	var L: Dictionary = rules.LEADS
	var o: Vector2 = q["at"]
	var f: Vector2 = q["f"]
	var was: float = q["r"]
	var far: float = q["far"]
	var r: float = minf(far, was + float(L["speed"]) * dt)
	q["r"] = r
	var half: float = L["half"]
	var done: bool = r >= far
	if done and not q.has("end"):
		q["end"] = q["t"]
		for i in 5:
			burst(o + f * (far - 0.4) + f.orthogonal() * (i - 2) * 0.7, 0.03 * i, 0.9, -f)
	var k := 1.0 if not done else clampf(1.0 - (float(q["t"]) - float(q["end"])) * 1.6, 0.0, 1.0)
	if done and k <= 0.0:
		q["dur"] = q["t"]
	_ask("roll", ROWS, o + f * r * 0.5, r * 0.5 + half + 0.4, {"c": o, "way": f, "a": Vector4(r - 0.3, 0.7, 7.0, half), "k": k})
	if done:
		return
	_sign("roll", 1, o, far + half, Vector4(half + 0.1, far + 0.3, r, 0), 1.0, {"way": f})
	for i in 9:
		var s := (i - 4) / 4.0
		var p := o + f * (r - 0.12 * s * s * half * half) + f.orthogonal() * s * half
		if bare_rock(p):
			_front(p, f, i, 1.0 if absf(s) < 0.8 else 0.7)
	var d := h - o
	if absf(d.cross(f)) <= half + 0.1 and d.dot(f) >= was - 0.35 and d.dot(f) <= r + 0.35:
		_strike(q, "point", q["dmg"], h - f, 1)


# --- drawn ---

func _ask(key: String, mode: int, at: Vector2, r: float, u: Dictionary) -> void:
	var n = _quads.get(key)
	if n == null:
		n = Quad.new()
		var M := ShaderMaterial.new()
		M.shader = _shader
		M.set_shader_parameter("mode", mode)
		M.set_shader_parameter("ground", _ground)
		M.set_shader_parameter("plates", load(PLATES))
		M.set_shader_parameter("box", _box)
		M.set_shader_parameter("sand", PackedColorArray(SAND))
		n.material = M
		_quads[key] = n
		add_child(n)
		move_child(n, 0)
	n.size = Rect2(Iso.to_screen(at.x, at.y) - Vector2(r * 45.3, r * 22.7), Vector2(r * 90.6, r * 45.4))
	n.material.set_shader_parameter("c", u.get("c", at))
	n.material.set_shader_parameter("t", fposmod(clock, 60.0))
	for q in u:
		if q != "c":
			n.material.set_shader_parameter(q, u[q])
	_asked[key] = true


class Quad extends Node2D:
	var size := Rect2():
		set(v):
			if v != size:
				size = v
				queue_redraw()

	func _draw() -> void:
		draw_rect(size, Color.WHITE)


class Grains extends Node2D:
	var f

	func _draw() -> void:
		for q in f._dots:
			var s := Iso.to_screen(q[0].x, q[0].y).round()
			draw_rect(Rect2(s.x, s.y, q[3] + 1.0, 1.0), Color(0.2, 0.1, 0.16, 0.5))
			draw_rect(Rect2(s.x, s.y - roundf(q[1]) - q[3], q[3], q[3]), q[2])
		f._dots = []


## THE PICTURE A LITTLE HIGHER while he fights, so that his pipes never leave it: as far up as his crown asks, no further than keeps the hero clear of the buttons.
## (after the hero has set his camera, each frame: hero.gd _process)
class Eye extends Node:
	const TOP := 46.0
	const FOOT := 104.0
	const LEAN := 110.0
	var f
	var lean := 0.0

	func _init() -> void:
		process_priority = 100

	func _process(dt: float) -> void:
		var m = f.m
		var hero = f.P.hero
		var cam: Camera2D = hero._cam if hero != null else null
		if cam == null:
			return
		var to := 0.0
		if m != null and is_instance_valid(m) and not m.dead and m.get("cine") == null and hero.alive and hero.world.distance_to(m.world) < 12.0:
			var H: float = f.get_viewport().get_visible_rect().size.y / cam.zoom.y
			var c: float = cam.global_position.y + cam.offset.y
			var high: float = 192.0 + (m.h2.lift(m) if m.h2 != null else 0.0) + (62.0 if m.h2 != null and m.h2.act != null and str(m.h2.acts()[m.h2.act["i"]]["id"]) == "cantor:chord" else 0.0)
			var short: float = m.position.y - high - (c - H / 2.0 + TOP / cam.zoom.y)
			var room: float = c + H / 2.0 - FOOT / cam.zoom.y - hero.position.y
			to = clampf(short, -minf(LEAN, maxf(0.0, room)), 0.0)
		lean += (to - lean) * (1.0 - exp(-dt * 3.2))
		if absf(lean) > 0.5:
			cam.offset.y += roundf(lean)


func _lay() -> void:
	for key in _quads:
		_quads[key].visible = _asked.has(key)
	_asked = {}
	_grains.queue_redraw()
	if sun > 0.0 and _veil == null:
		_veil = Quad.new()
		_veil.z_index = 39
		# (its code before it is put on: a material keeps the kind of shader it was given)
		var S := Shader.new()
		S.code = VEIL
		_veil.material = ShaderMaterial.new()
		_veil.material.shader = S
		add_child(_veil)
	if _veil != null:
		_veil.visible = sun > 0.0
		var M: ShaderMaterial = _veil.material
		var T := get_viewport().get_canvas_transform().affine_inverse()
		var box := T * Rect2(Vector2.ZERO, get_viewport().get_visible_rect().size)
		_veil.size = box.grow(60.0)
		M.set_shader_parameter("k", sun * DARK * (0.74 if at_dusk else 1.0))
		if is_instance_valid(m):
			var s := Iso.to_screen(m.world.x, m.world.y)
			var alight := 1.0
			if m.h2 != null and m.h2.act != null:
				alight = {"cantor:chord": 1.5, "cantor:empty": 0.75, "cantor:down": 0.75, "cantor:sand": 1.2, "cantor:bellow": 1.2}.get(str(m.h2.acts()[m.h2.act["i"]]["id"]), 1.0)
			_glow_to = lerpf(_glow_to, alight, 0.12)
			M.set_shader_parameter("him", Vector3(s.x, s.y, (0.0 if m.dead else 235.0) * _glow_to + 1.0))
		M.set_shader_parameter("hero", Iso.to_screen(P.hero.world.x, P.hero.world.y))
		var lit := PackedVector4Array()
		for i in rules.singers.size():
			var o = rules.singers[i]
			if is_instance_valid(o) and not o.dead:
				var s := Iso.to_screen(o.world.x, o.world.y)
				lit.append(Vector4(s.x, s.y, 80.0, 0.7))
		for l in _lights:
			if lit.size() < 6:
				var s := Iso.to_screen(l[0].x, l[0].y)
				lit.append(Vector4(s.x, s.y, l[1], l[2] * (1.0 - l[3] / maxf(l[4], 0.01)) if l[4] > 0.01 else l[2]))
		while lit.size() < 6:
			lit.append(Vector4(0, 0, 1, 0))
		M.set_shader_parameter("lit", lit)

var _glow_to := 1.0


## (how low the hero and the rest lie while he is fought: sfx.gd `mix`)
func _under(table: Dictionary) -> void:
	if P != null and is_instance_valid(P) and P.sfx != null and is_instance_valid(P.sfx):
		P.sfx.mix = table


## (what stands is not under it but among what stands on the floor: it goes with it)
func _exit_tree() -> void:
	_under({})
	for s in _pool:
		if is_instance_valid(s):
			s.queue_free()
	_pool = []


## What stands, in the painter's order: [its picture, which, where, up, turned over, how large, how much of it].
func _stand() -> void:
	if P.stands == null:
		return
	while _pool.size() < _show.size():
		var s := Sprite2D.new()
		s.centered = false
		s.texture = _tex
		s.region_enabled = true
		P.stands.add_child(s)
		_pool.append(s)
	for i in _pool.size():
		var s: Sprite2D = _pool[i]
		if i >= _show.size():
			s.visible = false
			continue
		var q: Array = _show[i]
		s.texture = _rock if at_dusk and q[0] in ["stone", "perch", "bit"] else _tex
		var L: Array = _data["pics"][q[0]]
		var r: Array = L[int(q[1]) % L.size()]
		var at := Iso.to_screen(q[2].x, q[2].y).round()
		var k: float = q[5]
		s.visible = true
		s.region_rect = Rect2(r[0], r[1], r[2], r[3])
		s.flip_h = q[4]
		s.scale = Vector2(k, k)
		s.position = at
		s.offset = Vector2(-(float(r[2]) - float(r[4])) if q[4] else -float(r[4]), -float(r[5]) - float(q[3]) / k)
		s.modulate.a = q[6]


## The bell's sheet through the air (cantor_anew.gd `shows`, on him): from its own path, thickest where the bell is now.
class Sweep extends Node2D:
	var of

	func _process(_dt: float) -> void:
		queue_redraw()

	func _draw() -> void:
		var m = of
		if m == null or not is_instance_valid(m) or m.h2 == null or m.h2.act == null or m.dead or str(m.h2.acts()[m.h2.act["i"]]["id"]) != "cantor:toll":
			return
		# (as far as his picture is: never before the bell)
		var T: float = floorf(float(m.h2.act["t"]) * 30.0 + 0.01) / 30.0
		if T < 0.62 or T > 1.08:
			return
		var hand: int = m.h2.act["hand"]
		var here := Iso.to_screen(m.world.x, m.world.y)
		var up: float = 2.0 * m.h2.lift(m)
		var pt := func(i: int, o: int) -> Vector2:
			var q: Array = PATH[i]
			var w := A1.beside(m.world, m.face, hand, q[1 + o], q[2 + o])
			return Iso.to_screen(w.x, w.y) - here - Vector2(0, float(q[3 + o]) + up)
		for i in PATH.size() - 1:
			var age: float = T - PATH[i + 1][0]
			if age < 0.0 or age > 0.17:
				continue
			var a0: Vector2 = pt.call(i, 0)
			var a1: Vector2 = pt.call(i + 1, 0)
			var b0: Vector2 = pt.call(i, 3)
			var b1: Vector2 = pt.call(i + 1, 3)
			var u := 1.0 - age / 0.17
			for s in 15:
				# (streaks along its way, torn: the nearer the bell the closer)
				var e := (s + 0.5) / 15.0
				if _hh(s, 3.0) > u * 1.15 + 0.1 - 0.5 * absf(e - 0.35) or _hh(s + floorf(i / 2.0) * 3.0, 5.0) > 0.25 + 0.6 * u:
					continue
				var w := 0.012 + 0.03 * u * _hh(s, 7.0)
				var col: Color = SAND[clampi(4 + int(3.0 * u * (1.0 - absf(e - 0.25))), 4, 6)]
				draw_primitive(PackedVector2Array([b0.lerp(a0, 1.12 - e - w), b1.lerp(a1, 1.12 - e - w), b1.lerp(a1, 1.12 - e + w), b0.lerp(a0, 1.12 - e + w)]), PackedColorArray([Color(col, 0.35 + 0.45 * u), Color(col, 0.35 + 0.45 * u), Color(col, 0.35 + 0.45 * u), Color(col, 0.35 + 0.45 * u)]), PackedVector2Array())

	static func _hh(a: float, b: float) -> float:
		return fposmod(sin(a * 127.1 + b * 311.7) * 43758.5453, 1.0)


# --- the mark that runs it (act1/marks.gd OWN "cantorf") ---

static func step(Q, _p: Dictionary, dt: float) -> bool:
	var n = Q.get_node_or_null("CantorSand")
	if n == null or n.is_queued_for_deletion():
		return false
	if n.run(dt):
		return true
	n.clear()
	return false


static func gone(Q, _p: Dictionary) -> void:
	var n = Q.get_node_or_null("CantorSand")
	if n != null:
		n.clear()


func clear() -> void:
	for s in _pool:
		if is_instance_valid(s):
			s.free()
	_pool = []
	_dots = []
	things = []
	_under({})
	name = "CantorSandGone"
	queue_free()


static func stands(_Q, _p: Dictionary) -> void:
	pass


static func draw(_Q, _p: Dictionary) -> void:
	pass


static func air(_Q, _c: CanvasItem, _p: Dictionary) -> void:
	pass


static func spots(_Q, _p: Dictionary) -> void:
	pass
