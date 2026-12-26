## THE END BOSS'S FOUR CLOUDS PAINTED (wind_anew.gd; `--windanew=0`: ws_anew_paint.gd's own as they were): what is asked of each is ws_anew_paint.gd's: where, when, how far.
## All in the picture's own dots, two by two, three clear tones and a shade, gaps between; nothing soft.
##   THE GALE (`gale`)       driven snow in long flat ribbons with torn ends, outward along the floor, the stones seen between; heaped at the curb; round the calm a low bank (`bank`).
##   THE STEAM (`steam`)     few large billows thrown out along his two beams, each with a lit top, a middle and a shade; warm where the fire goes through, blue on the frost's side.
##   THE FUMES (`fumes`)     a heavy pool that creeps: dark green, a lighter rim, a few folds, bubbles that rise and burst. Ankle deep.
##   THE AVALANCHE (`wave`)  one breaking wave with a lip, blocks of ice in it; behind it a smooth swept field with a few long furrows (`field`).
## What has height is asked for dot by dot, from the highest that could cover a place down to the floor: so a bank has a top and a face, and stands right before what is behind it.
extends RefCounted

const B := preload("res://scripts/act3/ws_anew_base.gd")
const RIM := 8.12

const SNOWS := """
const vec3 W0 = vec3(0.972, 0.988, 1.0), W1 = vec3(0.775, 0.875, 0.965), W2 = vec3(0.505, 0.655, 0.860), W3 = vec3(0.290, 0.415, 0.665), WS = vec3(0.110, 0.150, 0.310);
vec2 tiles(vec2 a) { return vec2(a.x / 32.0 + (a.y - 384.0) / 16.0, (a.y - 384.0) / 16.0 - a.x / 32.0) * 0.5; }
vec2 dots() { return floor(at / 2.0) * 2.0 + 1.0; }
float ringed(float a, float N, float y) { float z = fract(a) * N, f = fract(z); f = f * f * (3.0 - 2.0 * f); float x0 = floor(z); return mix(h(vec2(x0 + 0.5, y + 0.5)), h(vec2(mod(x0 + 1.0, N) + 0.5, y + 0.5)), f); }
"""
const CODE := {
	"gale": """uniform vec2 him = vec2(0.0); uniform float eye = 1.8;""" + B.NOISE + SNOWS + """
// (a number by lot that costs less than `h`: it is asked for some twenty times a dot)
float dice(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
// (one ribbon of snow at `f`, tiles from him: 0 none, else which of its three tones)
int ribbon(vec2 f, float th, float on, int from_) {
	float r = length(f);
	float lean = clamp(((cos(th) - sin(th)) * 0.8 - (sin(th) + cos(th)) * 0.5) * 2.4, -1.0, 1.0);
	for (int l = from_; l >= 0; l--) {
		// (three sorts of broad ones, the further out the more of them; and between them all thin ones, faster)
		bool thin = l == 3;
		float L = float(l), N = l == 0 ? 11.0 : l == 1 ? 19.0 : l == 2 ? 29.0 : 43.0, from = l == 0 ? eye + 0.55 : l == 1 ? 3.6 : l == 2 ? 5.6 : eye + 0.9;
		if (r < from) continue;
		float a = th / 6.2831853 + 0.5 + 0.020 * r + 0.0065 * sin(r * 1.1 - TIME * 2.0 + L * 2.0) + L * 0.137;
		float z = fract(a) * N, i = floor(z);
		float off = (fract(z) - 0.5 + (dice(vec2(i + 0.5, L + 3.5)) - 0.5) * 0.4) * 6.2831853 * r / N + 0.13 * sin(r * 1.9 - TIME * 4.0 + i * 2.1);
		// (most of the floor lies between them: known here already)
		if (abs(off) > (thin ? 0.046 : 0.47)) continue;
		float h1 = dice(vec2(i + 0.5, L * 7.0 + 1.5)), long_ = 6.4 + 3.4 * h1;
		float s = (r - TIME * (thin ? 14.0 : 7.0 + 3.5 * dice(vec2(i + 0.5, L + 11.5)))) / long_ + h1 * 9.0, j = floor(s);
		float full = 0.70 + 0.22 * dice(vec2(j * 3.0 + 0.5, i + L * 5.0 + 0.5)), x = fract(s) / full;
		if (x > 1.0 || dice(vec2(i * 3.0 + 0.5, mod(j, 64.0) + L * 17.0 + 0.5)) > (thin ? 0.42 : 0.80) * on) continue;
		if (thin) { if (abs(off) < 0.045 * smoothstep(0.0, 0.3, x)) return x > 0.5 ? 1 : 2; continue; }
		float w = (0.17 + 0.22 * dice(vec2(mod(j, 64.0) + 0.5, i + L * 5.0 + 40.5))) * (0.35 + 0.65 * smoothstep(0.0, 0.45, x)) * (1.0 - 0.45 * smoothstep(0.70, 1.0, x)) * (1.0 + 0.22 * sin(r * 3.3 + h1 * 40.0));
		if (abs(off) > w) continue;
		// (its two ends torn into strands: long behind, short before)
		float comb = abs(fract(off * 3.6 + h1 * 7.0 + 0.10 * sin(r * 2.3 + h1 * 20.0)) * 2.0 - 1.0);
		if (comb > 0.34 + x * 1.5 || (x > 0.78 && comb > (1.0 - x) * 4.2 + 0.16)) continue;
		float down = off / w * lean + 0.10 * sin(r * 5.0 + h1 * 30.0);
		// (flat: white, a long pale lane or two in it, only its far edge in the shade)
		float lane = abs(fract(off * 2.6 + h1 * 5.0 + 0.16 * sin(r * 1.3 + h1 * 9.0)) * 2.0 - 1.0);
		return down > 0.80 ? 3 : down > 0.48 || lane > 0.74 ? 2 : 1;
	}
	return 0;
}
// (how high the snow lies, dots: heaped at the curb, a low bank round the calm. What of it hangs on the direction alone is worked out once for a dot, `shape`: how high and how wide
// the curb's heap is there; where the bank begins and ends there, and how high)
void shape(vec2 g, float bank, float on, out vec2 curb, out vec3 low) {
	curb = vec2(0.0); low = vec3(0.0);
	float cr = length(g);
	if (cr > 5.7) {
		float ca = atan(g.y, g.x) / 6.2831853 + 0.5, d = 0.82 * ringed(ca, 11.0, 2.0) + 0.18 * ringed(ca, 29.0, 9.0), heap = smoothstep(0.38, 0.92, d);
		curb = vec2(heap, (1.75 * heap - 0.42 * abs(sin(ca * 113.0 + cr * 0.8)) * smoothstep(0.1, 0.5, heap)) * on);
	}
	vec2 f = g - him;
	float r = length(f);
	if (r < eye + 2.0) {
		float a = atan(f.y, f.x) / 6.2831853 + 0.5, d = ringed(a + TIME * 0.012, 9.0, 5.0);
		float k = fract((a + TIME * 0.010) * 7.0 - (r - eye) * 0.55), lump = smoothstep(0.0, 0.16, k) * (1.0 - smoothstep(0.42, 0.97, k)), in_ = eye + 0.08 + 0.05 * sin(a * 82.0);
		low = vec3(in_, in_ + (0.16 + 1.05 * lump) * (0.55 + 0.6 * d), (3.0 + 13.0 * lump * (0.5 + 0.6 * d)) * bank);
	}
}
float high(vec2 g, vec2 curb, vec3 low) {
	float cr = length(g), z = 0.0, u = cr - (RIM_ - curb.y);
	if (curb.x > 0.03 && u > 0.0 && cr < RIM_) { float v = u / max(curb.y, 0.2); z = 3.0 + 19.0 * smoothstep(0.0, 0.62, v) * (1.0 - 0.45 * smoothstep(0.70, 1.0, v)) * curb.x; }
	float b = (length(g - him) - low.x) / max(low.y - low.x, 0.01);
	if (b > 0.0 && b < 1.0) z = max(z, low.z * min(1.0, min(b * 5.0, (1.0 - b) * 1.6)));
	return z;
}
vec4 shown(vec4 col, vec2 uv, vec4 d_) {
	vec2 p = dots();
	float on = col.a, bank = col.r, heap = col.g;
	if (length(tiles(p)) > RIM_ && length(tiles(p + vec2(0.0, 22.0))) > RIM_) return vec4(0.0);
	// (heaps lie at the curb and round the calm alone: between the two nothing is asked for)
	vec2 g0 = tiles(p), g1 = tiles(p + vec2(0.0, 22.0));
	bool heaps = max(length(g0), length(g1)) > 6.1 || min(length(g0 - him), length(g1 - him)) < eye + 1.4;
	vec2 curb = vec2(0.0); vec3 low = vec3(0.0);
	if (heaps) shape(tiles(p + vec2(0.0, 6.0)), bank, heap, curb, low);
	for (float z = heaps ? (max(length(g0), length(g1)) > 6.1 ? 22.0 : 14.0) : 0.0; z > 0.5; z -= 2.0) {
		vec2 g = tiles(p + vec2(0.0, z));
		if (length(g) > RIM_) continue;
		float H = high(g, curb, low);
		if (H < z) continue;
		if (H - z < 4.5) {
			// (its top: white, a long furrow of the wind here and there)
			float back = high(g + vec2(0.16), curb, low), up_ = high(g - vec2(0.16), curb, low);
			// (what falls away from the light is blue, what rises to it white; its foot a last thin blue)
			float k = back - up_;
			return vec4(k > -1.8 ? W0 : k > -6.0 ? W1 : W2, 1.0);
		}
		return vec4(z > H * 0.45 ? W1 : z > 2.5 ? W2 : W3, 1.0);
	}
	vec2 g = tiles(p);
	if (length(g) > RIM_) return vec4(0.0);
	if (heaps && high(tiles(p - vec2(0.0, 5.0)), curb, low) > 1.0) { return vec4(WS, 0.45); }
	vec2 f = g - him;
	float th = atan(f.y, f.x), r = length(f);
	if (r < eye + 0.5) return vec4(0.0);
	int k = ribbon(f, th, on, 3);
	if (k > 0) { return vec4(k == 1 ? W0 : k == 2 ? W1 : W2, 1.0); }
	// (what lies six dots further up throws its shade here; its angle by the little it is off)
	if (ribbon(f - vec2(0.1875), th + 0.1875 * (f.y - f.x) / (r * r), on, 1) > 0) { return vec4(WS, 0.40); }
	return vec4(0.0);
}
void fragment() { COLOR = shown(COLOR, UV, vec4(dFdx(UV.x), dFdy(UV.y), dFdx(at.x), dFdy(at.y))); }""",
	# (COLOR: its seed; how old it is, 0 to 1; 0 the frost's, 0.5 neither's, 1 the fire's; there)
	"billow": """uniform vec2 hero = vec2(-9999.0);""" + B.NOISE + """
// (one head of it: round, its edge in soft scallops)
float head(vec2 p, vec2 c, float r, float ph) { vec2 q = p - c; float a = atan(q.y, q.x); return r * (0.93 + 0.13 * abs(sin(a * 2.0 + ph)) + 0.05 * abs(sin(a * 4.5 - ph * 1.7))) - length(q * vec2(1.0, 1.08)); }
// (before: the great one and the one at its foot; behind: what rolls up over them)
float mass(vec2 p, float s, float age, bool front) {
	float ph = s * 20.0 + age * 1.5;
	if (front) return max(head(p, vec2(0.24, 0.24), 0.62, ph), head(p, vec2(-0.46, 0.40), 0.40, ph + 2.0));
	return max(max(head(p, vec2(-0.16 + 0.2 * s, -0.30), 0.55, ph + 4.0), head(p, vec2(0.52, -0.22), 0.36, ph + 5.0)), head(p, vec2(-0.70, 0.08), 0.32, ph + 1.0));
}
void fragment() {
	vec2 per = vec2(dFdx(UV.x) / dFdx(at.x), dFdy(UV.y) / dFdy(at.y));
	vec2 g = floor(at / 2.0) * 2.0 + 1.0;
	vec2 p = (UV + (g - at) * per - 0.5) * 2.3;
	float s = COLOR.r, age = COLOR.g, warm = COLOR.b, flip = fract(s * 7.0) > 0.5 ? 1.0 : -1.0;
	if (hero.x > -9000.0 && length((g - hero) / vec2(30.0, 44.0)) < 1.0) discard;
	p.x *= flip;
	// (its foot is drawn out in long thin rags; older, all of it is, from its under side up)
	float rags = n(vec2(p.x * 1.6 + s * 30.0, p.y * 8.0 - age * 3.0)), eaten = smoothstep(0.30, 0.85, p.y) * rags * 0.55 + smoothstep(0.40, 1.0, age) * (0.06 + 0.85 * rags * (0.55 + 0.45 * p.y));
	vec2 L = vec2(-0.40 * flip, -0.92);
	int k = -1;
	float m = mass(p, s, age, true) - eaten;
	if (m > 0.0) {
		k = mass(p + L * 0.17, s, age, true) < 0.0 ? 0 : mass(p + L * 0.52, s, age, true) < 0.0 ? 1 : 2;
		// (a roll in the great one)
		vec2 q = p - vec2(0.24, 0.30); float r = head(p, vec2(0.24, 0.32), 0.36, s * 9.0 + age * 2.0);
		if (r > 0.0 && k > 0) k = head(p + L * 0.10, vec2(0.24, 0.32), 0.36, s * 9.0 + age * 2.0) < 0.0 ? 0 : head(p + L * 0.33, vec2(0.24, 0.32), 0.36, s * 9.0 + age * 2.0) < 0.0 ? 1 : 2;
	} else if (mass(p, s, age, false) - eaten > 0.0) {
		k = mass(p + L * 0.15, s, age, false) < 0.0 ? 0 : mass(p + L * 0.44, s, age, false) < 0.0 ? 1 : 2;
		if (k < 2 && mass(p - L * 0.13, s, age, true) > 0.0) k = 2;
	}
	if (k < 0) discard;
	vec3 c = k == 0 ? vec3(0.985, 0.990, 1.0) : k == 1 ? vec3(0.835, 0.875, 0.935) : vec3(0.650, 0.710, 0.820);
	if (warm > 0.6) c = k == 0 ? vec3(1.0, 0.950, 0.820) : k == 1 ? vec3(1.0, 0.810, 0.580) : vec3(0.880, 0.580, 0.430);
	if (warm < 0.4) c = k == 0 ? vec3(0.940, 0.985, 1.0) : k == 1 ? vec3(0.720, 0.860, 0.975) : vec3(0.490, 0.665, 0.880);
	COLOR = vec4(c, 1.0);
}""",
	# (COLOR: which of five; how far it has spread; toward what it glows and how much, as the gas before it; there)
	"fumes": B.NOISE + """
const vec3 G0 = vec3(0.075, 0.135, 0.090), G1 = vec3(0.150, 0.250, 0.115), G2 = vec3(0.225, 0.350, 0.135), G3 = vec3(0.420, 0.560, 0.200), G4 = vec3(0.690, 0.820, 0.350);
float edge(float a, float s) { float t5 = sin(a * 4.0 - TIME * 0.55 + s * 2.0 + 1.3 * sin(a * 1.0 + s)); return 1.02 + 0.08 * sin(a * 2.0 + s + TIME * 0.40) + 0.10 * t5 * abs(t5) + 0.05 * sin(a * 7.0 + TIME * 0.8 + s * 3.0); }
// (slow rolls that go through it, one behind another)
float roll(vec2 q, float s) { return sin(q.x * 3.1 + s + TIME * 0.42 + 0.9 * sin(q.y * 3.0 + s)) * sin(q.y * 5.4 - TIME * 0.50 + s * 1.7 + 1.1 * sin(q.x * 2.2 + s)); }
float high(vec2 q, float g, float s, out float d) {
	d = g * edge(atan(q.y, q.x), s) - length(q);
	if (d <= 0.0) return 0.0;
	return 4.0 + 5.0 * smoothstep(0.0, 0.22, d) + 12.0 * smoothstep(-0.15, 0.95, roll(q, s)) * smoothstep(0.02, 0.36, d);
}
vec4 shown(vec4 col, vec2 uv, vec4 d_) {
	vec2 per = vec2(d_.x / d_.z, d_.y / d_.w), gr = floor(at / 2.0) * 2.0 + 1.0;
	if (length(vec2(gr.x / 32.0 + (gr.y - 384.0) / 16.0, (gr.y - 384.0) / 16.0 - gr.x / 32.0) * 0.5) > RIM_) return vec4(0.0);
	vec2 p = (uv + (gr - at) * per - 0.5) * 2.8;
	float whole = 0.5 / per.x / 1.4, g = col.g, s = floor(col.r * 8.0) * 13.7, e8 = col.b * 8.0, ang = floor(e8) * 0.7853982, warm = fract(e8) / 0.95;
	vec3 c = vec3(0.0); bool hit = false; vec2 on = p; float d = 0.0;
	for (float z = 22.0; z > -0.5; z -= 2.0) {
		vec2 q = p + vec2(0.0, z * 2.0 / whole); float dd, H = high(q, g, s, dd);
		if (dd <= 0.0 || H < z) continue;
		hit = true; on = q; d = dd;
		if (H - z >= 4.0) { c = z < 4.0 ? G0 : G1; if (H - z < 6.5) c = G2; }
		else {
			// (each roll lit on the side to the light, deep behind it)
			float up_ = roll(q, s) - roll(q + vec2(-0.09, -0.15), s);
			c = up_ > 0.42 ? mix(G2, G3, 0.55) : up_ > 0.05 ? G2 : up_ > -0.38 ? G1 : G0 * 1.25;
			float lit_ = dot(normalize(q + 0.0001), vec2(-0.55, -0.83));
			if (dd < 0.035) c = lit_ > 0.35 ? G4 : G3; else if (dd < 0.09 && lit_ > -0.3) c = G2;
		}
		break;
	}
	if (!hit) {
		float dd; if (high(p - vec2(0.0, 10.0 / whole), g, s, dd) > 0.0) { return vec4(0.04, 0.06, 0.06, 0.42 * col.a); }
		return vec4(0.0);
	}
	// (what rises in it: a round that swells, shines, and bursts into a few drops)
	for (int i = 0; i < 6; i++) {
		float n1 = h(vec2(float(i) + 0.5, s + 0.5)), t = TIME * (0.42 + 0.30 * n1) + n1 * 7.0, k = fract(t), m = floor(t);
		float a = 6.2831853 * h(vec2(mod(m, 97.0) + 0.5, float(i) * 3.0 + s + 0.5)), r = 0.70 * sqrt(h(vec2(mod(m, 89.0) + 5.5, float(i) + s + 0.5))) * g;
		vec2 b = (p - vec2(cos(a), sin(a)) * r) * vec2(whole, whole * 0.5) + vec2(0.0, 9.0);
		float big = (5.0 + 6.0 * h(vec2(float(i) + 3.5, s + 2.5))) * smoothstep(0.0, 0.62, k);
		if (k < 0.80) {
			float l = length(b * vec2(1.0, 1.15));
			if (l < big) c = l > big - 2.2 ? (b.y < 0.0 ? G4 : G0) : (length(b + big * 0.34) < 2.4 ? vec3(0.93, 0.98, 0.66) : b.y + b.x < 0.0 ? G3 : G2);
		} else {
			float v = (k - 0.80) / 0.20;
			for (int j = 0; j < 5; j++) { float a2 = float(j) * 1.2566 + n1 * 6.0; vec2 o = vec2(cos(a2) * (big + 9.0 * v), sin(a2) * (big + 6.0 * v) * 0.6 - 16.0 * v * (1.0 - v)); if (max(abs(b.x - o.x), abs(b.y - o.y)) < 2.2) c = G4; }
			if (v < 0.4 && abs(length(b * vec2(1.0, 1.8)) - big) < 1.6) c = G4;
		}
	}
	// (the side toward the one that has just gone up)
	float lit = warm * smoothstep(-0.7, 0.9, dot(on, vec2(cos(ang), sin(ang) * 2.0)) + 0.18 * sin(on.y * 9.0 + s) + 0.12 * sin(on.x * 7.0)), bright = dot(c, vec3(0.3, 0.6, 0.1));
	// (first what is light on it takes the fire's colour, its body only close by)
	if (lit > (bright > 0.40 ? 0.12 : bright > 0.29 ? 0.45 : 0.72)) c = bright > 0.6 ? vec3(1.0, 0.86, 0.42) : bright > 0.40 ? vec3(0.95, 0.55, 0.16) : bright > 0.29 ? vec3(0.46, 0.33, 0.10) : c * vec3(1.9, 1.0, 0.8);
	return vec4(c, col.a);
}
void fragment() { COLOR = shown(COLOR, UV, vec4(dFdx(UV.x), dFdy(UV.y), dFdx(at.x), dFdy(at.y))); }""",
	# (`ends`: how far its front has come, its tail, where the strip that is spared begins, how high its head stands, 0 to 1)
	"field": """uniform vec2 way = vec2(1.0, 0.0); uniform vec2 side = vec2(0.0, 1.0); uniform vec4 ends = vec4(0.0); uniform vec2 him = vec2(99.0);""" + B.NOISE + SNOWS + """
float high(vec2 g) {
	if (length(g) > RIM_) return 0.0;
	float u = dot(g, way), v = dot(g, side), tail = ends.y + 0.40 * sin(v * 1.9) + 0.22 * sin(v * 4.7 + 1.0);
	if (v > ends.z + 0.06 * sin(u * 3.0) || u > ends.x - 0.4 || u < tail) return 0.0;
	vec2 e = g - him; float a = dot(e, way), b = dot(e, side), w = 1.10 * (1.0 - clamp(a / 4.0, 0.0, 1.0)), near = a < 0.0 ? length(vec2(a, b)) / 1.10 : abs(b) / max(w, 0.01);
	if (near < 1.0) return 0.0;
	float half_ = sqrt(max(0.0, 64.0 - v * v)), z = 5.0 * smoothstep(0.0, 0.4, u - tail);
	z += 9.0 * smoothstep(ends.z - 0.70, ends.z - 0.20, v);
	z += 12.0 * smoothstep(1.5, 4.0, half_) * smoothstep(1.5, 0.1, u + half_) * step(ends.y, -7.0) * smoothstep(0.2, 2.2, ends.x - u);
	return z * smoothstep(0.3, 1.8, ends.x - u) + 7.0 * (1.0 - smoothstep(1.05, 1.55, near)) + 7.0 * smoothstep(half_ - 1.3, half_ - 0.2, u) * smoothstep(0.4, 2.0, ends.x - u) * smoothstep(1.5, 4.0, half_);
}
vec4 shown(vec4 col, vec2 uv, vec4 d_) {
	vec2 p = dots();
	// (out in the middle of it, it lies flat)
	vec2 m_ = tiles(p + vec2(0.0, 10.0)); float mu = dot(m_, way), mv = dot(m_, side), mh = sqrt(max(0.0, 64.0 - mv * mv));
	bool flat_ = mv < ends.z - 1.3 && mu > -mh + 2.2 && mu < mh - 2.0 && length(m_ - him) > 2.6 && mu > ends.y + 1.6 && mu < ends.x - 1.0;
	for (float z = flat_ ? 4.0 : 24.0; z > 0.5; z -= 2.0) {
		vec2 g = tiles(p + vec2(0.0, z)); float H = high(g);
		if (H < z) continue;
		if (H - z >= 5.5) { return vec4(z > H * 0.5 ? W1 : W2, 1.0); }
		// (its top: a swept field, broad and calm; few long furrows in it, each a lit lip and its shade; under all of it the whole goes by)
		float u = dot(g, way), v = dot(g, side), w = v + 0.14 * sin(u * 0.55 - TIME * 2.2 + v), s = u - TIME * 9.0;
		float wide = sin(w * 1.3 + 1.0) + 0.6 * sin(w * 0.75 + s * 0.30);
		vec3 c = wide > 0.72 ? W1 : W0;
		float k = floor(w / 1.5), h1 = h(vec2(k + 20.5, 4.5)), x = (fract(w / 1.5) - 0.28 - 0.44 * h1) * 1.5, q = s / 10.0 + h1 * 7.0;
		if (h(vec2(k + 20.5, mod(floor(q), 61.0) + 0.5)) > 0.28) {
			float f = fract(q), open = 0.070 * smoothstep(0.0, 0.25, f) * (1.0 - smoothstep(0.70, 1.0, f)) * (side.x + side.y > 0.0 ? 1.0 : -1.0), y = open < 0.0 ? -x : x, o = abs(open);
			if (y > 0.0 && y < o) c = W2; else if (y > 0.0 && y < o * 2.4) c = W1; else if (y <= 0.0 && y > -o * 0.9) c = vec3(1.0);
		}
		float k2 = floor(w * 5.0), q2 = (u - TIME * 14.0) / 2.6 + h(vec2(k2 + 60.5, 2.5)) * 9.0;
		if (h(vec2(k2 + 60.5, mod(floor(q2), 53.0) + 0.5)) > 0.86 && abs(fract(w * 5.0) - 0.5) < 0.22 && fract(q2) < 0.55) c = W2;
		return vec4(c, 1.0);
	}
	if (length(tiles(p)) < RIM_ && high(tiles(p - vec2(0.0, 6.0))) > 1.0) { return vec4(WS, 0.45); }
	return vec4(0.0);
}
void fragment() { COLOR = shown(COLOR, UV, vec4(dFdx(UV.x), dFdy(UV.y), dFdx(at.x), dFdy(at.y))); }""",
	# (one piece of the wave, from side to side: COLOR.r which of sixteen; each stands at its own depth among the figures)
	"wave": """uniform vec2 way = vec2(1.0, 0.0); uniform vec2 side = vec2(0.0, 1.0); uniform vec4 ends = vec4(0.0); uniform vec2 him = vec2(99.0); uniform vec2 lane = vec2(-7.7, 1.0);""" + B.NOISE + SNOWS + """
float crest(float v) { return ends.w * (86.0 + 17.0 * sin(v * 1.6 + TIME * 2.4) + 9.0 * sin(v * 3.9 - TIME * 3.6) + 4.0 * sin(v * 9.0 + TIME * 5.0)); }
vec4 shown(vec4 col, vec2 uv, vec4 d_) {
	vec2 p = dots();
	float i = floor(col.r * 16.0), v0 = lane.x + i * lane.y, v1 = v0 + lane.y, tall = 116.0 * ends.w + 4.0;
	for (float z = tall; z > -0.5; z -= 4.0) {
		vec2 g = tiles(p + vec2(0.0, z)); float u = dot(g, way), v = dot(g, side);
		if (v < v0 || v >= v1 || v > ends.z || length(g) > RIM_ + 0.25) continue;
		float half_ = sqrt(max(0.0, 64.0 - v * v)), f = max(ends.x, -half_ + 0.30);
		// (once it is on its way, nothing of it stays behind at the rim it came over)
		if ((ends.x > -7.6 && f > ends.x + 0.02) || f > half_ + 0.3 || f > 7.4 || length(g - him) < 1.35) continue;
		float x = f + 0.16 * sin(v * 2.3 + TIME * 3.0) + 0.08 * sin(v * 7.0 - TIME * 6.0) - u, C = crest(v) * min(1.0, (ends.z - v) * 1.6 + 0.25) * (0.05 + 0.95 * smoothstep(-7.75, -5.6, v));
		if (x < 0.0 || x > 2.8) continue;
		float H = x < 0.62 ? mix(14.0 * ends.w, C, smoothstep(0.12, 0.58, x)) : 5.0 + (C - 5.0) * (1.0 - smoothstep(0.80, 2.9, x));
		if (H < z) continue;
		float k = z / max(C, 1.0); vec3 c;
		if (x < 0.68) {
			// (its face, hollow: the lip hangs over in tongues, blue-black under it, the snow drawn up in long streaks, foam at its foot)
			float bow = v + 0.35 * k * k, lip = 0.66 + 0.09 * sin(bow * 2.3 + TIME * 1.6) + 0.09 * abs(sin(bow * 5.3 + 1.7 * sin(bow * 1.1) - TIME * 2.0)) + 0.04 * sin(bow * 13.0 - TIME * 5.0), run = sin(bow * 9.0 + 2.4 * sin(bow * 1.7 + TIME * 1.4) - TIME * 1.2);
			c = k > lip ? W0 : k > lip - 0.06 ? W1 : k > lip - 0.30 ? W3 : W2;
			if (k <= lip - 0.06 && run > 0.50 + 1.1 * (lip - k)) c = k > lip - 0.30 ? W2 : W1;
			float foam = 0.10 + 0.13 * abs(sin(v * 3.7 + 1.9 * sin(v * 1.3) - TIME * 5.0)) + 0.07 * abs(sin(v * 9.0 + TIME * 7.0));
			if (k < foam) c = k > foam - 0.09 ? W0 : k > 0.05 ? W1 : W2;
			// (blocks of ice, thrown over and over in it: broken squares, each side in a light of its own)
			float bi = floor(v / 1.45), h1 = h(vec2(bi + 30.5, 7.5)), h2 = h(vec2(bi + 30.5, 19.5)), turn = TIME * (1.2 + h1) + h2 * 6.0;
			vec2 q = vec2((v - (bi + 0.35 + 0.3 * h1) * 1.45) * 45.0, z - C * (0.40 + 0.16 * sin(turn * 0.9)));
			q = vec2(q.x * cos(turn) - q.y * sin(turn), q.x * sin(turn) + q.y * cos(turn)) / ((13.0 + 9.0 * h2) * ends.w);
			float edge_ = max(max(abs(q.x), abs(q.y) * 1.25), (abs(q.x) + abs(q.y)) * 0.76);
			if (h1 > 0.25 && edge_ < 1.0) c = edge_ > 0.86 ? vec3(0.17, 0.26, 0.50) : q.x + q.y * 0.6 > 0.35 ? vec3(0.86, 0.94, 1.0) : q.y > q.x * 0.5 - 0.1 ? vec3(0.60, 0.76, 0.96) : vec3(0.34, 0.50, 0.80);
		} else {
			float r = x + 0.10 * sin(v * 5.0 + TIME * 3.0);
			c = C < 58.0 * ends.w || r < 1.15 ? W0 : r < 1.55 ? W1 : r < 1.95 ? W2 : r < 2.4 ? W1 : W0;
		}
		return vec4(c, 1.0);
	}
	return vec4(0.0);
}
void fragment() { COLOR = shown(COLOR, UV, vec4(dFdx(UV.x), dFdy(UV.y), dFdx(at.x), dFdy(at.y))); }""",
}

static var _mats := {}


static func mat(name: String) -> ShaderMaterial:
	if not _mats.has(name):
		var base := name.trim_prefix("air-").trim_suffix("_f")
		var m := ShaderMaterial.new()
		var plain := "air-" + base
		if name != plain:
			m.shader = mat(plain).shader
		else:
			m.shader = Shader.new()
			m.shader.code = "shader_type canvas_item;\n" + (CODE[base] as String).replace("RIM_", "%.2f" % RIM)
		_mats[name] = m
	return _mats[name]


## The gale (`on`) and what lies round it; before it blows (`on` 0) the bank round the calm alone, as high as `bank` says.
static func gale(S, mid: Vector2, w: Vector2, R: float, E: float, on: float, bank := 1.0) -> void:
	var s = S.patch("air-gale", mid + Vector2(0, -8), Vector2(R * 46.0, R * 23.0 + 12.0), Color(bank, on, 1, maxf(0.02, on)))
	if s != null:
		s.material.set_shader_parameter("him", w - Vector2(12, 12))
		s.material.set_shader_parameter("eye", E + 0.05)


static func _billow(S, o: Vector2, r: float, seed: float, age: float, warm: float, dy: float) -> void:
	var hero = S.P.hero
	var before: bool = hero != null and is_instance_valid(hero) and dy > (B.at(hero.world) as Vector2).y
	var s = S.patch("air-billow" + ("_f" if before else ""), o, Vector2(r, r * 0.92), Color(fposmod(seed, 1.0), age, 0.5 + 0.5 * warm, 1.0), 0, dy)
	if s != null and before:
		s.material.set_shader_parameter("hero", (B.at(hero.world) as Vector2) + Vector2(0, -26))


## THE STEAM: `ways`: where his two beams stand now, [canvas way, "fire" or "frost", how strong]; `a` how much of it is there.
static func steam(S, o: Vector2, ways: Array, t: float, a: float, ck: float) -> void:
	S.dim(o + Vector2(0, 6), 128.0, 0.4 * a)
	# (what hangs round him: four, broad and low, their heads at his sides, never before his face)
	for i in 4:
		var g := PI * (1.04 + 0.307 * i) + 0.12 * sin(ck * 0.7 + i * 2.0)
		var e := Vector2(cos(g) * 104.0, sin(g) * 34.0)
		var warm := 0.0
		for v in ways:
			if e.normalized().dot(v[0]) > 0.62:
				warm = 1.0 if v[1] == "fire" else -1.0
		_billow(S, o + e * (0.5 + 0.5 * a) + Vector2(0, -34.0 - 9.0 * sin(ck * 0.9 + i * 1.7)), (84.0 + 20.0 * B.hh(i, 3.0)) * (0.35 + 0.65 * a), 0.13 + i * 0.19, 0.55 * (1.0 - a) + 0.16 + 0.10 * sin(ck * 0.8 + i), warm, o.y + e.y - 6.0)
	# (what each beam throws out: along it, over and over, growing as it goes and torn at its end)
	for q in ways.size():
		var v: Array = ways[q]
		var u0: Vector2 = v[0]
		for i in 3:
			var c := ck * 0.62 + i / 3.0 + q * 0.17
			var u := fposmod(c, 1.0)
			var n := floorf(c) * 3.0 + i + q * 31.0
			var aside := Vector2(-u0.y, u0.x) * (B.hh(n, 5.0) - 0.5) * 74.0
			var out := 40.0 + 190.0 * (1.0 - pow(1.0 - u, 1.7))
			var foot := o + Vector2(u0.x, u0.y) * out + aside * (0.4 + 0.6 * u) * Vector2(1.0, 0.5)
			var r := (46.0 + 46.0 * u + 12.0 * B.hh(n, 6.0)) * (0.35 + 0.65 * a) * (0.35 + 0.65 * float(v[2]))
			_billow(S, foot + Vector2(0, -r * 0.55 - 34.0 * u * u), r, B.hh(n, 7.0), maxf(u, 1.0 - a), 1.0 if v[1] == "fire" else -1.0, foot.y)
	# (and what goes up off them all, behind his shade)
	for i in 2:
		var c := ck * 0.34 + i / 2.0
		var u := fposmod(c, 1.0)
		var n := floorf(c) * 2.0 + i
		var x := (B.hh(n, 8.0) - 0.5) * 150.0
		_billow(S, o + Vector2(x + 26.0 * u, -70.0 - 74.0 * u), (58.0 + 26.0 * u) * a, B.hh(n, 9.0), 0.25 + 0.75 * u, 0.0, o.y - 30.0)


static func fumes(S, kind: int, o: Vector2, whole: float, g: float, warm: float, way: Vector2) -> void:
	var turn := fposmod(floorf(fposmod(way.angle() / TAU, 1.0) * 8.0 + 0.5), 8.0)
	S.patch("air-fumes", o, Vector2(1.4, 0.7) * whole, Color((kind + 0.5) / 8.0, g, (turn + 0.02 + 0.93 * clampf(warm, 0.0, 1.0)) / 8.0, 1.0))


## THE AVALANCHE: its field, and its wave in pieces from side to side, each at its own depth. `up`: how high its head stands (0 to 1); before it comes over the rim it stands there.
static func avalanche(S, C: Vector2, f: Vector2, side: Vector2, R: float, front: float, tail: float, edge: float, him: Vector2, up: float, ck: float) -> void:
	var ends := Vector4(front, tail, edge, up)
	if front > -R + 0.05 and tail < R:
		var s = S.patch("air-field", B.at(C) + Vector2(0, -10), Vector2(R * 46.0, R * 23.0 + 14.0), Color.WHITE)
		if s != null:
			_tell(s.material, f, side, ends, him)
	if front > R - 0.6 or up <= 0.02:
		return
	var n := 12
	var low := -R * 0.97
	var each := (edge - low) / n
	var m := mat("air-wave")
	_tell(m, f, side, ends, him)
	m.set_shader_parameter("lane", Vector2(low, each))
	for i in n:
		var v := low + (i + 0.5) * each
		var half := sqrt(maxf(0.0, 64.0 - v * v))
		var at := maxf(front, -half + 0.30)
		if at > half + 0.3:
			continue
		var box := Rect2(B.at(C + side * v + f * at), Vector2.ZERO)
		for q in [v - each * 0.55, v + each * 0.55]:
			for u in [at - 3.0, at + 0.35]:
				box = box.expand(B.at(C + side * q + f * u))
		box.position.y -= 120.0 * up
		box.size.y += 120.0 * up + 2.0
		S.patch("air-wave", box.get_center(), box.size * 0.5, Color((i + 0.5) / 16.0, 1, 1, 1), 0, (B.at(C + side * v + f * (at - 0.4)) as Vector2).y)



static func _tell(m: ShaderMaterial, f: Vector2, side: Vector2, ends: Vector4, him: Vector2) -> void:
	m.set_shader_parameter("way", f)
	m.set_shader_parameter("side", side)
	m.set_shader_parameter("ends", ends)
	m.set_shader_parameter("him", him)
