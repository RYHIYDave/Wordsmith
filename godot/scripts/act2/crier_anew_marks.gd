## WHAT THE CRIER PAINTED ANEW LAYS ON HIS SQUARE AND SENDS OVER IT (crier_anew.gd CRIER_ANEW, off): crier_marks.gd hands each of his marks here when
## it is his new figure's. Where each thing is, when, and whom it strikes are crier_marks.gd's and crier.gd's, and read from them.
##   HIS WARNINGS ARE MADE OF SOUND, as one can see it: dust on a plate that rings creeps together into ridges, and lies bare between them. A toll's mark
##   is such a figure in the dust of the stones, drawing tight and growing hot; the lane shivers in ripples all down its length; before the shout every
##   grain in the square runs to his trumpet, but for THE ONE SPOT where the air stands still.
##   THE SHOUT is a low wall of bent light and dust. THE DECREE is the city's banner: heavy cloth, thrown out down the lane, burning through.
## Each floor piece is one quad with a small shader, worked out on the game's own dots (two to a dot) in the floor's own lengths; no ring of dots, no hoop.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const GP := preload("res://scripts/act2/gp.gd")
const A1 := preload("res://scripts/act1/act1.gd")
const CR := preload("res://scripts/act2/crier.gd")
const Anew := preload("res://scripts/crier_anew.gd")
const At := preload("res://scripts/crier_anew_at.gd")

const PINK: Array[Color] = [Color("#4c0c46"), Color("#7a1058"), Color("#c0206a"), Color("#ff4f8a"), Color("#ffb070"), Color("#fff0a0"), Color("#fffbea")]
const HUSH: Array[Color] = [Color("#1a1630"), Color("#322b4c"), Color("#544a70"), Color("#8078a0"), Color("#b8b2cc"), Color("#e2deec")]
const DUST: Array[Color] = [Color("#2a2036"), Color("#5a4c5c"), Color("#8c7c80"), Color("#b8a89c"), Color("#e4d6bc")]
const STONE: Array[Color] = [Color("#191428"), Color("#3a3450"), Color("#5e5674"), Color("#8a8098"), Color("#b8aeb8")]
const WOOL: Array[Color] = [Color("#1a0a26"), Color("#481632"), Color("#6a2036"), Color("#8c323e"), Color("#e6d8b8"), Color("#ffd868")]

const FLOOR := """shader_type canvas_item;
render_mode unshaded;
uniform int mode = 0;
uniform vec2 o;        // where it is, on the screen
uniform vec2 fwd = vec2(1.0, 0.0);
uniform vec2 left = vec2(0.0, 1.0);
uniform float t = 0.0; // its own clock
uniform float k = 1.0; // how far it is come (0 to 1)
uniform float hot = 0.0;
uniform float s = -1.0; // seconds since its blow
uniform vec4 w;        // the lane: from, to, half, front; the square: far, back, left, right
uniform vec4 fr;       // the shout's fronts: wave, far, left, right (less than -900: none)
uniform vec4 past;     // how far each echo has been
uniform float seed = 0.0;
varying vec2 q0;
void vertex() { q0 = VERTEX - o; }
float h1(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.0 + p.y); }
float ns(vec2 p) {
	vec2 i = floor(p), f = p - i;
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h1(i), h1(i + vec2(1.0, 0.0)), f.x), mix(h1(i + vec2(0.0, 1.0)), h1(i + vec2(1.0, 1.0)), f.x), f.y);
}
const vec3 D0 = vec3(0.16, 0.125, 0.21), D1 = vec3(0.47, 0.41, 0.45), D2 = vec3(0.74, 0.67, 0.62), D3 = vec3(0.94, 0.88, 0.76);
const vec3 P0 = vec3(0.30, 0.05, 0.27), P1 = vec3(0.75, 0.125, 0.415), P2 = vec3(1.0, 0.31, 0.54), P3 = vec3(1.0, 0.69, 0.44), P4 = vec3(1.0, 0.94, 0.63);
// THE FIGURE A TOLL MAKES in dust: how near a point is to where it does not shake (long bowed heaps, broken: never a star, never a hoop)
float plate(vec2 q) {
	float a = seed * 2.1, x, y;
	q = mat2(vec2(cos(a), sin(a)), vec2(-sin(a), cos(a))) * q + 0.16 * (ns(q * 1.7 + seed) - 0.5);
	x = q.x * 1.96; y = q.y * 1.96;
	return 0.75 * (cos(1.5 * x) * cos(2.6 * y) - cos(2.6 * x) * cos(1.5 * y)) + 0.3 * sin(x + y);
}
float lane(vec2 q) {
	// (ripples down the lane, bowed, running out from him)
	return sin((q.x + 0.35 * q.y * q.y - t * 1.6) * 3.6 + 2.4 * ns(q * 0.9 + seed));
}
vec4 ridge(float f, float f2, float wide, vec2 px, float heat, float always) {
	float torn = h1(px * 0.5 + 7.0) * 0.5;
	float a = 1.0 - abs(f) / wide - torn * 0.55, b = 1.0 - abs(f2) / wide;
	if (a <= 0.0) { return vec4(0.0); }
	// (the side toward the light, the crest, the side away)
	vec3 c = b > a + 0.1 ? D1 : (a > 0.55 ? D3 : D2);
	if (b > a + 0.42) { c = D0; }
	if (heat > 0.0 || always > 0.5) {
		vec3 g = a > 0.5 ? mix(P2, P4, heat) : mix(P1, P3, heat * 0.8);
		if (b > a + 0.42) { g = P0; }
		if (always > 0.5 || h1(floor(px * 0.25) + 3.0) < heat * 1.6) { c = g; }
	}
	return vec4(c, 1.0);
}
// THE BANNER AS IT LIES: which of its lengths a point is on (-1: none; the odd ones are doubled over on top), how far in from that one's near fold and from
// its far one, and how far across it (-1 to 1). Each length lies a little askew of the last; its tail is cut like a swallow's, its rod is at the near end.
vec4 cloth(vec2 q) {
	float at_ = w.x + 0.05, e0 = 99.0, n = 0.0;
	for (int i = 0; i < 16; i++) {
		float a = h1(vec2(float(i) + 3.0, seed + 1.0)), b = h1(vec2(float(i) + 11.0, seed + 2.0)), c = h1(vec2(float(i) + 23.0, seed + 5.0));
		bool over = i % 2 == 1;
		float next = at_ + (over ? 0.5 + 0.4 * a : 1.5 + 1.3 * a);
		float bow = 0.10 * sin(q.y * 2.6 + float(i));
		float e1 = next + (over ? 0.55 : -0.55) * (c - 0.3) * q.y * 0.9 + bow - q.x;
		if (next > w.y - 1.5) { e1 = w.y - 0.1 - 0.9 * (1.0 - abs(q.y) / w.z) + 0.2 * q.y - q.x; }
		if (e1 > 0.0) {
			float mid = (b - 0.5) * (over ? 1.1 : 0.7) + (i % 4 < 2 ? 0.17 : -0.17) * (0.5 + c) *  (q.x - at_);
			float half_ = w.z * (over ? 0.78 : 0.84) + 0.06 * sin(q.x * 2.3 + seed + float(i));
			float v = (q.y - mid) / half_;
			if (abs(v) > 1.0 || q.x > w.w) { return vec4(-1.0, 0.0, 0.0, v); }
			if (i == 0 && q.x < w.x + 0.28 + 0.24 * q.y) { return vec4(-1.0, 0.0, 0.0, v); }
			return vec4(float(i), e0, e1, v);
		}
		if (next > w.y - 1.5) { break; }
		e0 = -e1; at_ = next;
	}
	return vec4(-1.0, 0.0, 0.0, 0.0);
}
void fragment() {
	vec2 px = floor(q0 / 2.0);
	vec2 c = px * 2.0 + 1.0;
	vec2 g = vec2(c.x / 32.0 + c.y / 16.0, c.y / 16.0 - c.x / 32.0) * 0.5;
	vec2 q = vec2(dot(g, fwd), dot(g, left));
	// (a step toward the light: up and to the left on the screen)
	vec2 gl = g + vec2(-0.075, -0.02);
	vec2 ql = vec2(dot(gl, fwd), dot(gl, left));
	vec4 col = vec4(0.0);
	if (mode == 0) {
		// --- a toll's mark
		float r = length(g);
		if (r > 1.72) { discard; }
		float grow = smoothstep(0.0, 0.5, k);
		if (s < 0.0) {
			col = vec4(P0, r < 1.6 ? 0.2 * grow + 0.22 * hot : 0.0);
			// (loose dust, creeping to the ridges as they draw tight)
			float wide = mix(0.6, 0.2, k) * (1.0 + 0.16 * sin(t * 70.0));
			float in_ = step(h1(floor(px * 0.5) + seed), grow * 1.3);
			vec4 d = ridge(plate(g), plate(gl), wide, px, hot * 0.45, 0.0);
			if (r < 1.5 && d.a > 0.0 && in_ > 0.5 && ns(g * 1.9 + seed * 5.0) > 0.36) { col = d; }
			// (its edge: one heaped ridge, hot from the first)
			float e = (r - 1.58) + 0.12 * (ns(g * 4.0 + seed) - 0.5), e2 = length(gl) - 1.58 + 0.12 * (ns(gl * 4.0 + seed) - 0.5);
			vec4 m = ridge(e, e2, 0.07 + 0.13 * ns(g * 3.4 + seed), px, 0.15 + 0.85 * hot, 1.0);
			if (m.a > 0.0 && atan(g.y, g.x) / 6.2832 + 0.5 < k * 2.4) { col = m; }
		} else {
			// (burst: the stones bare and dark where it was, scorched, their joints still glowing; gone in half a second)
			float f = clamp(1.0 - s / 0.5, 0.0, 1.0);
			float e = 1.62 - r - 0.35 * ns(g * 4.0 + seed);
			if (e > 0.0 && h1(px * 0.5) < f * 1.5) { col = vec4(vec3(0.07, 0.045, 0.12), 0.62 * f); }
			float j = abs(plate(g));
			if (j < 0.2 * f && s < 0.3 && r < 1.5) { col = vec4(j < 0.08 * f ? P4 : P2, 1.0); }
		}
	} else if (mode == 1) {
		// --- the lane, before the banner comes down it
		float to = mix(w.x, w.y, k);
		float side = abs(q.y) - w.z;
		if (q.x < w.x - 0.1 || q.x > to + 0.15 || side > 0.16) { discard; }
		if (side < 0.0 && q.x < to) { col = vec4(P0, 0.18 + 0.2 * hot); }
		vec4 d = ridge(lane(q), lane(ql), mix(0.8, 0.4, k) * (1.0 + 0.2 * sin(t * 66.0)), px, hot * 0.3, 0.0);
		if (d.a > 0.0 && side < -0.12 && ns(q * vec2(1.1, 2.0) + seed) > 0.42) { col = d; }
		float wob = 0.07 * (ns(vec2(q.x * 3.0, seed)) - 0.5);
		vec4 m = ridge(side + wob, abs(ql.y) - w.z + wob, 0.07 + 0.11 * ns(q * 2.7 + seed), px, 0.25 + 0.75 * hot, 1.0);
		if (m.a > 0.0) { col = m; }
		if (k > 0.98) { vec4 z = ridge(q.x - w.y + wob, ql.x - w.y + wob, 0.12, px, 0.25 + 0.75 * hot, 1.0); if (z.a > 0.0 && side < 0.05) { col = z; } }
	} else if (mode == 2) {
		// --- THE BANNER down the lane: heavy cloth fallen in a heap, doubled over itself, crooked, burning through; under it the lane it lies on, scorched
		float end = w.w;
		if (q.x > end + 0.25) { discard; }
		// (the lane itself, all of it that burns: black, its edge a torn line of embers)
		if (q.x > w.x && q.x < end && abs(q.y) < w.z) {
			float em = min(w.z - abs(q.y), min(q.x - w.x, w.y - q.x)) - 0.16 * ns(q * 2.4 + seed);
			float dies = 1.0 - smoothstep(3.9, 4.6, s);
			if (em > 0.0) { col = vec4(P0 * 0.45, 0.62 * dies); }
			if (em > 0.0 && em < 0.05 + 0.08 * ns(q * 3.0 + 5.0) && s > 0.12) { col = vec4(em < 0.045 ? P3 : P1, dies); }
		}
		// (its thickness: where the floor is bare but the cloth lies just above on the screen, its dark side)
		vec2 gu = g - vec2(5.0 / 32.0);
		vec4 c0 = cloth(q), c1 = cloth(vec2(dot(gu, fwd), dot(gu, left)));
		bool on = c0.x >= 0.0;
		if (!on && c1.x >= 0.0) { col = vec4(0.09, 0.03, 0.13, 1.0); }
		float v = c0.w;
		if (on) {
			bool over = mod(c0.x, 2.0) > 0.5;
			float n0 = c0.x * 3.7 + seed;
			// (its folds lie across it, bowed, no two alike)
			float fold = ns(vec2(q.x * 1.5 + 1.3 * v, n0 + v * 1.1)) + 0.4 * sin(q.x * 2.7 + v * (1.9 + sin(n0)) + 2.0 * ns(q));
			float fold2 = ns(vec2(ql.x * 1.5 + 1.3 * v, n0 + v * 1.1)) + 0.4 * sin(ql.x * 2.7 + v * (1.9 + sin(n0)) + 2.0 * ns(ql));
			float lit_ = fold - fold2 + (over ? 0.02 : 0.0);
			vec3 a = lit_ > 0.05 ? vec3(0.62, 0.23, 0.26) : (lit_ > -0.015 ? vec3(0.42, 0.13, 0.21) : (lit_ > -0.06 ? vec3(0.27, 0.08, 0.19) : vec3(0.15, 0.05, 0.16)));
			float b = abs(v);
			if (over) {
				// (doubled over: its lining, plain, with only the hem showing)
				a = lit_ > 0.04 ? vec3(0.56, 0.42, 0.40) : (lit_ > -0.02 ? vec3(0.40, 0.29, 0.34) : vec3(0.26, 0.18, 0.28));
				if (b > 0.93) { a *= 0.7; }
			} else {
				if (b > 0.80 && b < 0.92) { a = lit_ > -0.02 ? vec3(0.77, 0.70, 0.61) : vec3(0.42, 0.37, 0.44); }
				if (b > 0.74 && b < 0.785) { a = lit_ > 0.03 ? vec3(1.0, 0.85, 0.41) : vec3(0.54, 0.35, 0.16); }
			}
			// (the edge of a fold: a lip in the light, and the shade it throws on what lies under it)
			float e0 = c0.y, e1 = c0.z;
			if (over) { if (e0 < 0.07) { a = vec3(0.77, 0.66, 0.58); } else if (e1 < 0.07) { a = vec3(0.20, 0.12, 0.24); } }
			else if (e0 < 0.26 && c0.x > 0.5) { a = e0 < 0.12 ? vec3(0.07, 0.025, 0.11) : a * 0.5; }
			else if (e1 < 0.10) { a *= 0.45; }
			col = vec4(a, 1.0);
			// (it burns from its foot outward: holes with a white hot lip, and under them no floor)
			float since = s - 0.1 - (q.x - w.x) / 40.0;
			float n = 0.62 * ns(q * 2.1 + seed) + 0.38 * ns(q * 5.3 + seed * 2.0);
			float lvl = 0.28 + 0.34 * clamp(since / 3.8, 0.0, 1.0) + 0.02 * sin(t * 17.0 + q.x * 4.0);
			if (since > 0.0) {
				float d = lvl - n;
				if (d > 0.075) { col = vec4(0.03, 0.015, 0.06, 1.0); if (h1(floor(px * 0.5) + floor(t * 9.0)) > 0.95) { col.rgb = P1; } }
				else if (d > 0.045) { col = vec4(P1, 1.0); }
				else if (d > 0.018) { col = vec4(P2, 1.0); }
				else if (d > -0.004) { col = vec4(h1(floor(px * 0.5) + floor(t * 12.0)) > 0.5 ? P4 : P3, 1.0); }
				else if (d > -0.05) { col.rgb *= 0.45; }
			}
		}
		// (the roll itself still running out: a round of cloth, its brass rod's ends)
		if (s < 0.32 && q.x > end - 0.12 && abs(q.y) < w.z) { float z = (q.x - end + 0.12) / 0.37; col = vec4(z < 0.3 ? vec3(0.13, 0.05, 0.16) : (z < 0.7 ? vec3(0.415, 0.125, 0.21) : vec3(0.70, 0.30, 0.28)), 1.0); }
		// (THE ROD across its near end, askew: dark wood lit along its top, brass at both ends)
		if (s >= 0.0) {
			vec2 rq = vec2(q.x - (w.x + 0.28 + 0.24 * q.y), q.y);
			vec2 gr = g + vec2(5.0 / 32.0); float ru = dot(gr, fwd) - (w.x + 0.28 + 0.24 * dot(gr, left)), rl = dot(gr, left);
			bool knob = abs(rl) > w.z * 1.02;
			if (abs(rl) < w.z * 1.14 && abs(ru) < (knob ? 0.20 : 0.13)) { col = vec4(knob ? (ru < 0.03 ? vec3(1.0, 0.85, 0.41) : vec3(0.63, 0.42, 0.16)) : (ru < -0.02 ? vec3(0.60, 0.41, 0.31) : vec3(0.30, 0.17, 0.20)), 1.0); }
			else if (abs(rq.x) < 0.12 && abs(rq.y) < w.z * 1.12) { col = vec4(0.05, 0.03, 0.09, 0.9); }
		}
		float gone = clamp((s - 4.3) / 0.7, 0.0, 1.0);
		if (gone > 0.0 && ns(q * 3.1 + 9.0) * 0.7 + h1(px * 0.5) * 0.3 < gone) { discard; }
	} else if (mode == 3) {
		// --- THE SQUARE before the shout, and as it goes over
		if (q.x > w.x || q.x < -w.y || q.y > w.z || q.y < -w.w) { discard; }
		float r = length(q);
		bool still = q.x < -2.05 && abs(q.y) < 0.85;
		if (s < 0.0) {
			if (still) {
				col = vec4(0.72, 0.70, 0.80, 0.16 * k);
			} else {
				// (every grain running to him, faster and faster: long torn streaks, bare stone between)
				float a = atan(q.y, q.x) * (r > 5.0 ? 41.0 : 21.0);
				float run = r * 0.42 + t * t * 1.9;
				vec2 at_ = vec2(a + 0.8 * sin(r * 0.8), run);
				float n = 0.72 * ns(at_) + 0.28 * ns(vec2(a * 2.3 + 5.0, run * 1.9)), lit_ = n - 0.72 * ns(at_ + vec2(0.4, 0.0)) - 0.28 * ns(vec2(a * 2.3 + 5.0, run * 1.9));
				if (n > mix(0.86, 0.665, k) && r > 0.9) { col = vec4(lit_ > 0.05 ? D2 : D1, 0.8); if (h1(floor(px * 0.25)) < hot * 0.3) { col.rgb = lit_ > 0.0 ? P3 : P2; } }
				else { col = vec4(P0, 0.12 * k + 0.16 * hot); }
			}
			// (along the feet of the three walls it is heaped, and hot: that is where it will come back from)
			float e = min(w.x - q.x, min(w.z - q.y, q.y + w.w));
			float el = min(w.x - ql.x, min(w.z - ql.y, ql.y + w.w));
			float wob = 0.22 * ns(q * 2.2);
			vec4 m = ridge(e - 0.14 - wob, el - 0.14 - wob, 0.2, px, hot, 1.0);
			if (m.a > 0.0 && ns(q * 1.4 + 4.0) < k * 1.2) { col = m; }
			// (round the still air a low bank of what has settled)
			float sx = -2.05 - q.x, sy = 0.85 - abs(q.y), d = min(sx, sy), dl = min(-2.05 - ql.x, 0.85 - abs(ql.y));
			float wb = 0.09 * (ns(q * 4.0) - 0.5);
			vec4 z = ridge(d + wb, dl + wb, 0.12, px, 0.0, 0.0);
			if (z.a > 0.0 && q.x < -1.9 && w.y > 2.3) { col = vec4(mix(z.rgb, vec3(0.93, 0.92, 0.98), 0.55), k); }
		} else {
			// (where it has been: the dust gone, the stones dark, long scours in them the way it went)
			float been = 0.0;
			if (q.x > 0.0 && r < 0.6 + 20.0 * s) { been = 1.0; }
			if (past.x > 0.0 && q.x > w.x - past.x) { been = 1.0; }
			if (past.y > 0.0 && q.y > w.z - past.y && q.y > 1.3) { been = 1.0; }
			if (past.z > 0.0 && q.y < -w.w + past.z && q.y < -1.3) { been = 1.0; }
			if (been > 0.0) {
				float n = ns(vec2(atan(q.y, q.x) * 15.0, r * 0.35));
				col = vec4(0.055, 0.04, 0.12, (n > 0.62 ? 0.66 : (n > 0.4 ? 0.46 : 0.30)) * k);
			}
			// THE WALLS OF AIR: low; what stands behind them bent up in them in long shivering strips; bright only along the torn crest
			for (int i = 10; i >= 0; i--) {
				float z = float(i) * 4.0;
				vec2 g2 = g + vec2(z / 32.0);
				vec2 p2 = vec2(dot(g2, fwd), dot(g2, left));
				if (p2.x > w.x || p2.x < -w.y || p2.y > w.z || p2.y < -w.w) { continue; }
				float al = 0.0, d = 9.0, big = 1.0;
				if (fr.x > -900.0 && p2.x > 0.0) { d = length(p2) - fr.x; al = atan(p2.y, p2.x) * max(fr.x, 2.0); }
				if (fr.y > -900.0 && abs(p2.x - fr.y) < 1.2) { d = fr.y - p2.x; al = p2.y; big = 0.9; }
				if (fr.z > -900.0 && abs(p2.y - fr.z) < 1.2) { d = fr.z - p2.y; al = p2.x; big = 0.9; }
				if (fr.w > -900.0 && abs(-p2.y - fr.w) < 1.2) { d = fr.w + p2.y; al = p2.x; big = 0.9; }
				// (it does not come on in a line: here ahead, there behind)
				if (d < 9.0) { d += 0.55 * (ns(vec2(al * 0.75 + 50.0, s * 1.5)) - 0.5) + 0.22 * (ns(vec2(al * 2.3 + 60.0, s * 3.0)) - 0.5); }
				// (dust driven along the stones before it, in long torn tongues)
				if (i == 0 && d > 0.0 && d < 1.3) { float du = ns(vec2(al * 2.2, d * 1.6 - s * 9.0)) - 0.55 * d; if (du > 0.42) { col = vec4(du > 0.62 ? D2 : D1, 0.9); } }
				if (d > 0.02 || d < -0.21) { continue; }
				// (its top torn: broad heaps, and teeth in them)
				float tear = 0.62 * ns(vec2(al * 0.8 + 3.0, s * 4.0)) + 0.26 * ns(vec2(al * 2.6 + 8.0, s * 7.0)) + 0.22 * ns(vec2(al * 8.0, s * 12.0));
				tear = smoothstep(0.30, 0.78, tear);
				float hh = big * 62.0 * (0.10 + tear);
				if (z > hh) { continue; }
				float zz = z / hh, st = ns(vec2(al * 3.0 + 1.5 * zz, zz * 1.3 - s * 7.0));
				vec4 a_ = st > 0.62 ? vec4(0.62, 0.59, 0.72, 0.62) : (st > 0.4 ? vec4(0.44, 0.41, 0.57, 0.55) : vec4(0.20, 0.17, 0.32, 0.6));
				// (its crest a heavy lip of dust, thick and thin, pale on top and brown under it)
				float lip = (8.0 + 16.0 * ns(vec2(al * 2.1 + 20.0, zz * 1.5 - s * 5.0))) * (0.5 + 0.75 * tear);
				if (hh - z < lip) { a_ = vec4(hh - z < lip * 0.5 && tear > 0.04 ? D3 : (hh - z < lip * 0.85 ? D2 : D1), 1.0); }
				// (its foot: the ground it tears up)
				else if (z < 4.0 + 12.0 * ns(vec2(al * 1.7 + 40.0, s * 4.0))) { a_ = vec4(D1 * (st > 0.5 ? 1.0 : 0.62), 1.0); }
				col = vec4(mix(col.rgb * step(0.01, col.a), a_.rgb, col.a > 0.0 ? a_.a : 1.0), max(col.a, a_.a));
				break;
			}
		}
	} else if (mode == 4) {
		// --- a pool of the Hush: a hole in the stones, its sides going down in torn steps
		float r = length(g), a = atan(g.y, g.x);
		float R = 1.22 * k * (1.0 + 0.2 * (ns(vec2(a * 2.2 + 9.0, seed + t * 0.7)) - 0.5) + 0.16 * (ns(vec2(cos(a) * 3.0 + seed, sin(a) * 3.0 + t * 0.4)) - 0.5));
		if (r > R + 0.12) { discard; }
		// (each step sunk under the one before: the far side of it is seen, the near is not)
		float d0 = r - R, d1 = length(g - vec2(0.10)) - R * 0.80, d2 = length(g - vec2(0.18)) - R * 0.56;
		col = vec4(0.32, 0.29, 0.44, 1.0);
		if (d0 < -0.08) { col.rgb = vec3(0.20, 0.17, 0.30); }
		if (d1 < 0.06 * ns(g * 9.0 + t)) { col.rgb = vec3(0.10, 0.085, 0.19); }
		if (d2 < 0.08 * ns(g * 7.0 - t)) { col.rgb = vec3(0.035, 0.02, 0.07); }
		if (d0 > -0.05) { col = s < 0.0 ? vec4(ns(vec2(a * 5.0, t * 3.0)) > 0.45 - hot * 0.4 ? mix(P2, P4, hot) : P1, 1.0) : vec4(0.72, 0.70, 0.80, 1.0); if (d0 > 0.03 && h1(px * 0.5) > 0.5) { discard; } }
	} else if (mode == 5) {
		// --- HIS CALL going out over the stones: three heavy ripples in the dust, torn, bare between
		float r = length(g), out_ = 0.0;
		for (int i = 0; i < 3; i++) {
			float age = s - float(i) * 0.24;
			float R = 0.8 + age * 12.0;
			if (age < 0.0 || R > 16.0) { continue; }
			float fade = 1.0 - R / 16.0, a = atan(g.y, g.x);
			float wob = (0.4 + 0.5 * (1.0 - fade)) * (ns(vec2(cos(a), sin(a)) * 6.0 + float(i) * 3.0) - 0.5) + 0.2 * (ns(g * 2.6) - 0.5);
			if (ns(vec2(cos(a), sin(a)) * 9.0 + float(i) * 7.0 + floor(s * 10.0)) > 0.35 + fade * 0.55) { continue; }
			vec4 m = ridge(r - R + wob, length(gl) - R + wob, 0.30 * fade * ns(g * 1.7 + 4.0) + 0.07, px, 0.0, 0.0);
			if (m.a > 0.0) { col = m; col.a = 0.45 + 0.5 * fade; }
		}
	}
	else if (mode == 6) {
		// --- THE HUSH GOING UP out of him: one torn body of grey, rolling, its light on its left side; it thins from its foot
		float y = -c.y, up = y / w.y;
		if (up < -0.06 || up > 1.0) { discard; }
		float lean = 14.0 * sin(up * 3.0 + t * 1.3) * up;
		vec2 u = vec2((c.x - lean) / 26.0, y / 30.0 - t * 2.1);
		float n = 0.6 * ns(u + seed) + 0.28 * ns(u * 2.1 + 3.0) + 0.12 * ns(u * 4.7);
		float nl = 0.6 * ns(u + seed + vec2(-0.22, 0.16)) + 0.28 * ns(u * 2.1 + 3.0 + vec2(-0.4, 0.3)) + 0.12 * ns(u * 4.7);
		float wide = w.x * (0.12 + 1.23 * sqrt(max(up, 0.0)));
		float body = 1.0 - abs(c.x - lean) / wide;
		float top_ = smoothstep(0.0, 0.25, k - up), foot = smoothstep(hot - 0.05, hot + 0.35, up + 0.02);
		float d = body * 0.75 + n * 0.95 - 0.62 - (1.0 - top_) * 0.9 - (1.0 - foot) * 1.0 - 0.35 * up * up;
		if (d <= 0.0) { discard; }
		float l = nl - n;
		col = vec4(l < -0.05 ? vec3(0.81, 0.79, 0.87) : (l < 0.015 ? vec3(0.58, 0.55, 0.68) : (l < 0.08 ? vec3(0.38, 0.35, 0.50) : vec3(0.22, 0.19, 0.33))), d > 0.10 ? 0.96 : 0.6);
	}
	if (col.a <= 0.0) { discard; }
	COLOR = col;
}
"""
static var _sh: Shader = null
## The last of his breath in, seconds into the shout's move: from here to the blow nothing stirs, he, nor a grain in the square (crier_anew_moves.ts SH.still).
const STILL := 27.0 / 30.0


static func mine(p: Dictionary) -> bool:
	return Anew.CRIER_ANEW and p.get("src") != null and is_instance_valid(p["src"]) and p["src"].art != null and str(p["src"].art.name).begins_with(Anew.DRAWN) or p.has("cr_new")


static func _h(i: int, j: int, k: int) -> float:
	return GP.hash(i, j, k)


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / maxf(1e-6, b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


static func _quad(c: CanvasItem, a: Vector2, b: Vector2, d: Vector2, e: Vector2, col: Color) -> void:
	var k := PackedColorArray([col, col, col])
	c.draw_primitive(PackedVector2Array([a, b, d]), k, PackedVector2Array())
	c.draw_primitive(PackedVector2Array([a, d, e]), k, PackedVector2Array())


## A floor point `z` dots up, on the screen.
static func _s(q: Vector2, z := 0.0) -> Vector2:
	var v := Iso.to_screen(q.x, q.y)
	return Vector2(roundf(v.x), roundf(v.y - z))


## The quad of a floor piece, kept with its mark (`n`: which of it) and gone with it. `pts`: its corners, floor points.
static func _sheet(P, p: Dictionary, n: String, mode: int, pts: Array, raw := false) -> ShaderMaterial:
	var key := "cn_" + n
	var s = p.get(key)
	if s == null or not is_instance_valid(s):
		if _sh == null:
			_sh = Shader.new()
			_sh.code = FLOOR
		s = Polygon2D.new()
		s.material = ShaderMaterial.new()
		s.material.shader = _sh
		s.material.set_shader_parameter("mode", mode)
		s.material.set_shader_parameter("seed", fposmod(float(p["x"]) * 1.37 + float(p["y"]) * 0.73, 6.0))
		P.add_child(s)
		p[key] = s
		var pool: Array = p.get("fx_pool", [])
		pool.append(s)
		p["fx_pool"] = pool
	var out := PackedVector2Array()
	for q in pts:
		out.append(q if raw else Iso.to_screen(q.x, q.y))
	s.polygon = out
	s.visible = true
	return s.material


static func _hide(p: Dictionary, n: String) -> void:
	var s = p.get("cn_" + n)
	if s != null and is_instance_valid(s):
		s.visible = false


static func _round(at: Vector2, r: float) -> Array:
	return [at + Vector2(-r, -r), at + Vector2(r, -r), at + Vector2(r, r), at + Vector2(-r, r)]


# --- what is thrown up ---

## Setts jumping out of the floor round `m` and falling back: `s` seconds on.
static func _setts(c: CanvasItem, m: Vector2, s: float, n: int, far: float, high: float, seed: int, over := 0.42) -> void:
	if s < 0.0 or s >= over:
		return
	var u := s / over
	for i in n:
		var a := i * 2.39996 + seed
		var r := far * sqrt((i + 0.5) / n)
		var z := high * (0.4 + 0.6 * _h(i, seed, 32)) * 4.0 * u * (1.0 - u)
		var q := m + Vector2.from_angle(a) * (r + 0.25 * u)
		var L := 0.10 + 0.07 * _h(i, seed, 33)
		var W := 0.07 + 0.04 * _h(i, seed, 34)
		var x := Vector2.from_angle(a + u * 2.0 * (_h(i, seed, 35) - 0.5)) * L
		var y := x.orthogonal().normalized() * W
		var tip := 5.0 * sin(u * 9.0 + i)
		var A := [_s(q - x - y, z + tip), _s(q + x - y, z - tip), _s(q + x + y, z - tip), _s(q - x + y, z + tip)]
		# (the hole it left, its side, its top)
		_quad(c, _s(q - x - y), _s(q + x - y), _s(q + x + y), _s(q - x + y), STONE[0])
		var dn := Vector2(0, 6)
		_quad(c, A[3], A[2], A[2] + dn, A[3] + dn, STONE[1])
		_quad(c, A[1], A[2], A[2] + dn, A[1] + dn, STONE[0])
		_quad(c, A[0], A[1], A[2], A[3], STONE[4 if i % 3 == 0 else 3])


## Dust thrown up in torn clods from a circle round `m`, high in the middle of its run, gone in a third of a second.
static func _clods(c: CanvasItem, m: Vector2, s: float, n: int, far: float, high: float, seed: int, over := 0.34) -> void:
	if s < 0.0 or s >= over:
		return
	var u := s / over
	for i in n:
		var a := i * TAU / n + 0.5 * _h(i, seed, 51)
		var r := far * (0.25 + 0.85 * (1.0 - pow(1.0 - u, 2.2)) * (0.6 + 0.5 * _h(i, seed, 52)))
		var z := high * _h(i, seed, 53) * 4.0 * u * (1.0 - u * 0.8)
		var p := _s(m + Vector2.from_angle(a) * r, z)
		var b := (3.0 + 7.0 * _h(i, seed, 54)) * (1.0 - 0.6 * u)
		var w := Vector2.from_angle(a * 2.0 + u * 3.0) * b
		var v := Vector2(-w.y, w.x) * 0.6
		var col: Color = DUST[2 + int(_h(i, seed, 55) * 2.99)] if i % 5 != 0 or s > 0.12 else PINK[4]
		_quad(c, p - w, p - v * 0.7, p + w * 0.8, p + v, Color(col, clampf((1.0 - u) * 2.2, 0.0, 1.0)))


## THE STONES A WALL OF AIR LIFTS as it goes over them: whole setts flung up out of the floor in its edge, tumbling, and down behind it.
static func _heave(c: CanvasItem, p: Dictionary, s: float) -> void:
	if s < 0.0:
		return
	var W := {"far": float(p["a"]), "back": float(p["b"]), "left": float(p["c"]), "right": float(p["d"])}
	var T := CR.echo_times(W)
	var o := Vector2(p["x"], p["y"])
	var f := Vector2(p["fx"], p["fy"])
	var hand := int(p["hand"])
	var B: float = CR.WALLS["back"]
	for i in 380:
		var a := _h(i, 1, 131)
		var b := _h(i, 2, 131)
		var q := Vector2.ZERO
		var on := 0.0
		match i % 5:
			0, 1:
				q = Vector2.from_angle((a - 0.5) * PI) * (1.6 + 13.0 * b)
				on = (q.length() - float(CR.WALLS["from"])) / float(CR.WALLS["out"])
			2:
				q = Vector2(W["far"] * a, lerpf(-W["right"], W["left"], b))
				on = float(T["far"][0]) + (W["far"] - q.x) / B
			3:
				q = Vector2(lerpf(-W["back"], W["far"], b), lerpf(float(CR.WALLS["side"]), W["left"], a))
				on = float(T["left"][0]) + (W["left"] - q.y) / B
			4:
				q = Vector2(lerpf(-W["back"], W["far"], b), -lerpf(float(CR.WALLS["side"]), W["right"], a))
				on = float(T["right"][0]) + (W["right"] + q.y) / B
		var u := (s - on) / 0.34
		if u <= 0.0 or u >= 1.0 or q.x > W["far"] or q.y > W["left"] or q.y < -W["right"]:
			continue
		var z := (16.0 + 34.0 * _h(i, 3, 131)) * 4.0 * u * (1.0 - u)
		var m := _s(A1.beside(o, f, hand, q.x, q.y))
		var r := 4.5 + 8.0 * pow(_h(i, 4, 131), 2.0)
		var w := u * 5.0 * (_h(i, 5, 131) - 0.5) + i
		var x := Vector2(cos(w), sin(w) * 0.6) * r
		var y := Vector2(-sin(w), cos(w) * 0.6) * r * 0.7
		var at := m - Vector2(0, z)
		var dn := Vector2(0, 5)
		_quad(c, m - x * 0.8, m - y * 0.8, m + x * 0.8, m + y * 0.8, Color(STONE[0], 0.8))
		_quad(c, at - x - y + dn, at + x - y + dn, at + x + y + dn, at - x + y + dn, STONE[1])
		_quad(c, at - x - y, at + x - y, at + x + y, at - x + y, STONE[4 if i % 3 == 0 else 3])


# --- on the floor, under the figures ---

static func draw(P, p: Dictionary) -> void:
	var t: float = p["t"]
	var at := Vector2(p["x"], p["y"])
	match str(p["a1"]):
		"crier:toll":
			var b: float = p["hit"]
			var m := _sheet(P, p, "a", 0, _round(at, 1.8))
			m.set_shader_parameter("o", Iso.to_screen(at.x, at.y))
			m.set_shader_parameter("t", t)
			m.set_shader_parameter("k", clampf(t / (b * 0.75), 0.0, 1.0))
			m.set_shader_parameter("hot", _e(b * 0.45, b * 0.95, t))
			m.set_shader_parameter("s", t - b)
			var s := t - b
			_setts(P, at, s, 15, 1.35, 46.0, int(at.x * 7.0) + int(at.y * 3.0))
		"crier:shout9":
			_shout(P, p, t)
		"crier:decree":
			_decree(P, p, t)
		"crier:call9":
			_call(P, p, t)


static func _frame(m: ShaderMaterial, p: Dictionary, hand: int) -> void:
	var o := Vector2(p["x"], p["y"])
	m.set_shader_parameter("o", Iso.to_screen(o.x, o.y))
	m.set_shader_parameter("fwd", Vector2(p["fx"], p["fy"]))
	m.set_shader_parameter("left", A1.beside(Vector2.ZERO, Vector2(p["fx"], p["fy"]), hand, 0.0, 1.0))


static func _corners(p: Dictionary, hand: int, f0: float, f1: float, l0: float, l1: float) -> Array:
	var o := Vector2(p["x"], p["y"])
	var f := Vector2(p["fx"], p["fy"])
	return [A1.beside(o, f, hand, f0, l0), A1.beside(o, f, hand, f1, l0), A1.beside(o, f, hand, f1, l1), A1.beside(o, f, hand, f0, l1)]


static func _shout(P, p: Dictionary, t: float) -> void:
	var W := {"far": float(p["a"]), "back": float(p["b"]), "left": float(p["c"]), "right": float(p["d"])}
	var hand := int(p["hand"])
	var s := t - CR.SHOUT_HIT
	var T := CR.echo_times(W)
	var done := maxf(float(T["far"][1]), maxf(float(T["left"][1]), float(T["right"][1])))
	var from := float(CR.SHOUT_HOLD[0]) - 0.2
	if t < from:
		return
	var m := _sheet(P, p, "sq", 3, _corners(p, hand, -W["back"], W["far"], -W["right"], W["left"]))
	_frame(m, p, hand)
	m.set_shader_parameter("w", Vector4(W["far"], W["back"], W["left"], W["right"]))
	m.set_shader_parameter("t", (minf(t, STILL) if s < 0.0 else t) - from)
	m.set_shader_parameter("s", s)
	m.set_shader_parameter("hot", _e(CR.SHOUT_HIT - 0.55, CR.SHOUT_HIT - 0.05, t))
	if s < 0.0:
		m.set_shader_parameter("k", _e(from, from + 0.6, t))
		return
	m.set_shader_parameter("k", 1.0 if s < done else maxf(0.0, 1.0 - (s - done) / float(CR.WALLS["dark"])))
	var B: float = CR.WALLS["back"]
	m.set_shader_parameter("past", Vector4(clampf((s - float(T["far"][0])) * B, 0.0, W["far"] + float(CR.WALLS["behind"])), clampf((s - float(T["left"][0])) * B, 0.0, W["left"]), clampf((s - float(T["right"][0])) * B, 0.0, W["right"]), 0.0))
	# (THE WALLS OF AIR: where each is now)
	var F := CR.fronts_at(s, W)
	var no := -999.0
	m.set_shader_parameter("fr", Vector4(F["wave"] if F["wave"] != null else no, F["far"] if F["far"] != null else no, F["left"] if F["left"] != null else no, F["right"] if F["right"] != null else no))


static func _decree(P, p: Dictionary, t: float) -> void:
	var D: Dictionary = CR.DECREE
	var s := t - CR.PROCLAIM_HIT
	var to: float = p["d"]
	var half: float = D["half"]
	if s < float(D["lands"]):
		var h0: float = CR.PROCLAIM_HOLD[0]
		if t < h0 - 0.25:
			return
		var m := _sheet(P, p, "lane", 1, _corners(p, 1, float(D["from"]) - 0.2, to + 0.2, -half - 0.2, half + 0.2))
		_frame(m, p, 1)
		m.set_shader_parameter("w", Vector4(D["from"], to, half, 0.0))
		m.set_shader_parameter("t", t)
		m.set_shader_parameter("k", _e(h0 - 0.25, h0 + 0.2, t))
		m.set_shader_parameter("hot", _e(CR.PROCLAIM_HIT - 0.45, CR.PROCLAIM_HIT - 0.04, t))
		return
	_hide(p, "lane")
	if s >= float(D["gone"]):
		_hide(p, "cloth")
		return
	var front = CR.decree_front(s, to)
	var m := _sheet(P, p, "cloth", 2, _corners(p, 1, float(D["from"]) - 0.2, minf(to, float(front)) + 0.6, -half - 0.6, half + 0.6))
	_frame(m, p, 1)
	m.set_shader_parameter("w", Vector4(D["from"], to, half, float(front)))
	m.set_shader_parameter("t", t)
	m.set_shader_parameter("s", s)
	# (dust thrown out from under both its edges as it lands, all down the lane)
	var o := Vector2(p["x"], p["y"])
	var f := Vector2(p["fx"], p["fy"])
	if s < 0.55:
		for i in 26:
			var d := float(D["from"]) + (to - float(D["from"])) * (i + 0.5) / 26.0
			var u := (s - float(D["lands"]) - (d - 1.3) / 13.0 * 0.2) / 0.28
			if u <= 0.0 or u >= 1.0:
				continue
			for sd in [-1.0, 1.0]:
				var q := A1.beside(o, f, 1, d + 0.4 * _h(i, 1, 71), sd * (half + 0.5 * u))
				var S := _s(q, 20.0 * _h(i, 2, 71) * 4.0 * u * (1.0 - u))
				var r := (5.0 + 8.0 * _h(i, 3, 71)) * (1.0 - 0.5 * u)
				_quad(P, S + Vector2(-r, 1), S + Vector2(-r * 0.2, -r * 0.6), S + Vector2(r, -1), S + Vector2(r * 0.2, r * 0.45), Color(DUST[2 + i % 3], 1.0 - u * u))
	# (tongues of its fire standing up along it, low, torn)
	if s > 0.15 and s < float(D["gone"]):
		var fr := int(s * 12.0)
		var die_ := 1.0 - _e(float(D["out"]) - 0.4, float(D["gone"]) - 0.2, s)
		for i in 22:
			var d := lerpf(float(D["from"]) + 0.2, to - 0.2, _h(i, 4, 72))
			if s < 0.1 + (d - 1.3) / 40.0 + 0.15 or _h(i, fr / 2, 73) < 0.3:
				continue
			var q := A1.beside(o, f, 1, d, (_h(i, 5, 72) - 0.5) * 2.0 * half * 0.8)
			var S := _s(q)
			var h := (9.0 + 13.0 * _h(i, fr, 74)) * die_
			var x := (_h(i, fr, 75) - 0.5) * 8.0
			_quad(P, S + Vector2(-4, 1), S + Vector2(x * 0.4 - 2.5, -h * 0.55), S + Vector2(x, -h), S + Vector2(4, 0), PINK[2])
			_quad(P, S + Vector2(-2, 1), S + Vector2(x * 0.3 - 1.5, -h * 0.4), S + Vector2(x * 0.7, -h * 0.72), S + Vector2(2.5, 0), PINK[4])


static func _call(P, p: Dictionary, t: float) -> void:
	var C: Dictionary = CR.CALL
	var s := t - CR.CROWD_HIT
	var pools: Array = p.get("pools", [])
	for i in pools.size():
		var c: Vector2 = pools[i]
		var grow := _e(float(CR.CROWD_HOLD[0]) + i * 0.04, float(CR.CROWD_HOLD[0]) + 0.65 + i * 0.04, t)
		var last := CR.comes_out(i, int(C["each"]) - 1) + float(C["out"])
		var sink := 1.0 if s < last else 1.0 - (s - last) / float(C["sink"])
		if grow <= 0.01 or sink <= 0.01:
			_hide(p, "p%d" % i)
			continue
		var m := _sheet(P, p, "p%d" % i, 4, _round(c, 1.7))
		m.set_shader_parameter("o", Iso.to_screen(c.x, c.y))
		m.set_shader_parameter("seed", 1.0 + i * 1.7)
		m.set_shader_parameter("t", t)
		m.set_shader_parameter("k", grow * sqrt(sink))
		m.set_shader_parameter("hot", _e(CR.CROWD_HIT - 0.4, CR.CROWD_HIT, t))
		m.set_shader_parameter("s", s)
		# (rags of it standing up out of the hole)
		for j in 7:
			var u := fposmod(t * 0.9 + _h(j, i, 81), 1.0)
			var q := c + Vector2.from_angle(_h(j, i, 82) * TAU) * 0.8 * grow * sink * sqrt(_h(j, i, 83))
			_rag(P, _s(q, 2.0 + 30.0 * u), 5.0 + 8.0 * sin(u * PI), t + j, 2 - int(u * 2.0), sink)
	if s < 0.0:
		return
	if s < 1.35:
		var m := _sheet(P, p, "rip", 5, _round(Vector2(p["x"], p["y"]), minf(16.0, 1.6 + s * 12.0)))
		m.set_shader_parameter("o", Iso.to_screen(float(p["x"]), float(p["y"])))
		m.set_shader_parameter("s", s)
	else:
		_hide(p, "rip")


## A torn rag of silence: two leaves, one behind the other.
static func _rag(c: CanvasItem, at: Vector2, r: float, seed: float, tone: int, a := 1.0) -> void:
	var w := sin(seed * 2.3) * 0.5
	var x := Vector2(cos(w), sin(w)) * r
	var y := Vector2(-x.y, x.x) * 0.55
	_quad(c, at - x, at - y * 0.9 - x * 0.2, at + x * 0.45 - y * 0.3, at + y * 0.5, Color(HUSH[clampi(tone, 0, 5)], a))
	_quad(c, at + x * 0.3 - y * 0.4, at + x * 1.15 - y * 1.2, at + x * 0.8 + y * 0.2, at + x * 0.1 + y * 0.45, Color(HUSH[clampi(tone + 1, 0, 5)], a))


# --- over what stands ---

static func _him(src, hand: int, v: Vector3) -> Vector2:
	var q := A1.beside(src.world, src.face, hand, v.x, v.y)
	var s := Iso.to_screen(q.x, q.y)
	return Vector2(s.x, s.y - v.z)


static func _pic(L: Array[Vector3], t: float, fps := 30.0) -> Vector3:
	return L[clampi(floori(t * fps + 1e-6), 0, L.size() - 1)]


static func air(_P, c: CanvasItem, p: Dictionary) -> void:
	var src = p.get("src")
	if src == null or not is_instance_valid(src):
		return
	var t: float = p["t"]
	match str(p["a1"]):
		"crier:toll":
			_clods(c, Vector2(p["x"], p["y"]), t - float(p["hit"]), 22, 1.6, 40.0, int(float(p["x"]) * 11.0))
		"crier:shout9":
			# (drawn by his own eight sides: his left is his left)
			_breath(c, src, At.SHOUT_RIM, At.SHOUT_TO, t, float(CR.SHOUT_HOLD[0]) - 0.35, STILL)
			_blast(c, src, At.SHOUT_RIM, At.SHOUT_TO, t, CR.SHOUT_HIT, 74.0 / 30.0, 1.0)
			_heave(c, p, t - CR.SHOUT_HIT)
		"crier:call9":
			_breath(c, src, At.CROWD_RIM, At.CROWD_TO, t, float(CR.CROWD_HOLD[0]) - 0.15, CR.CROWD_HIT - 0.06)
			_blast(c, src, At.CROWD_RIM, At.CROWD_TO, t, CR.CROWD_HIT, 76.0 / 30.0, 0.8)
		"crier:decree":
			_flung(c, p, t - CR.PROCLAIM_HIT)
		"crier:pours":
			_pours(c, p, t)


## THE BREATH: the air of the square running into his trumpet: grit in long torn wisps, curling in from all round before it, quicker as they near it.
static func _breath(c: CanvasItem, src, rims: Array[Vector3], tos: Array[Vector3], t: float, from: float, to: float) -> void:
	if t < from or t > to or src.dead:
		return
	var rim := _him(src, 1, _pic(rims, t))
	var way := (_him(src, 1, _pic(tos, t)) - rim).normalized()
	var k := _e(from, from + 0.7, t)
	for i in 30:
		if _h(i, 1, 91) > 0.25 + k:
			continue
		var life := 0.62 - 0.22 * k + 0.25 * _h(i, 2, 91)
		var u := fposmod(t / life + _h(i, 3, 91), 1.0)
		var r0 := 70.0 + 130.0 * _h(i, 4, 91)
		var a0 := (_h(i, 5, 91) - 0.5) * 2.7
		var curl := 1.1 if i % 2 else -1.1
		var pts: Array = []
		for j in 5:
			var v := clampf(u - j * 0.035, 0.0, 1.0)
			var rr := r0 * (1.0 - v * v)
			var d := way.rotated(a0 * (1.0 - v * v * 0.8) + curl * (1.0 - rr / r0) * 0.6)
			pts.append(rim + Vector2(d.x, d.y * 0.72) * rr)
		var al := minf(1.0, u * 4.0)
		var col: Color = DUST[2 + i % 3] if i % 4 != 0 else HUSH[4]
		for j in 4:
			var o: Vector2 = (pts[j] - pts[j + 1]).orthogonal().normalized()
			var w0 := (3.6 - j * 0.8) * (1.0 if i % 3 else 1.6)
			var w1 := (3.6 - (j + 1) * 0.8) * (1.0 if i % 3 else 1.6)
			if _h(i * 5 + j, 6, 91) > 0.18:
				_quad(c, pts[j] - o * w0 * 0.5, pts[j] + o * w0 * 0.5, pts[j + 1] + o * w1 * 0.5, pts[j + 1] - o * w1 * 0.5, Color(col, al * (1.0 - j * 0.17)))


## THE SHOUT leaving the brass: sheets of bent air, torn, each broader than the one before it, flung out of the bell the way it points; and what of the
## furnace goes with them for the first breath of it.
static func _blast(c: CanvasItem, src, rims: Array[Vector3], tos: Array[Vector3], t: float, hit: float, stop: float, big: float) -> void:
	var s := t - hit
	if s < -0.034 or t > stop + 0.2 or src.dead:
		return
	var rim := _him(src, 1, _pic(rims, t))
	var to := _him(src, 1, _pic(tos, t)) - rim
	var long := clampf(to.length() / 40.0, 0.45, 1.6)
	var way := to.normalized()
	var o := way.orthogonal()
	var fr := int(t * 24.0)
	for i in 6:
		var u := fposmod(s * 3.4 + i / 6.0, 1.0)
		var born := s - u / 3.4
		if born < -0.05 or t - u / 3.4 > stop:
			continue
		var d := (6.0 + 105.0 * u) * big * long
		var wide := (17.0 + 34.0 * u) * big
		var th := (14.0 - 8.0 * u) * long
		var id := i * 7 + int((s - u / 3.4) * 40.0)
		# (a sheet of it in two torn leaves, each thick in its middle and nothing at its ends)
		for j in 2:
			if _h(id, j, 95) < 0.22:
				continue
			var a0 := lerpf(-1.0, 0.05, 0.15 * _h(id, j, 96)) if j == 0 else 0.12 * _h(id, j, 96)
			var a1 := -0.05 if j == 0 else lerpf(1.0, 0.6, _h(id, j, 97))
			var am := lerpf(a0, a1, 0.35 + 0.3 * _h(id, j, 98))
			var A := rim + way * (d - 15.0 * a0 * a0 * long) + o * a0 * wide
			var B := rim + way * (d - 15.0 * a1 * a1 * long) + o * a1 * wide
			var K := rim + way * (d + 3.0 - 15.0 * am * am * long) + o * am * wide
			var al := (1.0 - u) * 0.8
			_quad(c, A, K, B, K - way * th * 1.5, Color(HUSH[2 if u > 0.55 else 3], al * 0.6))
			_quad(c, A, K, B, K - way * th * 0.45, Color(HUSH[5 if u < 0.5 else 4], al))
	# (grit driven out through them)
	for i in 14:
		var u := fposmod(s * 4.2 + _h(i, 1, 99), 1.0)
		if s - u / 4.2 < -0.05 or t - u / 4.2 > stop:
			continue
		var a := (_h(i, 2, 99) - 0.5) * 0.9
		var d := way.rotated(a)
		var q := rim + d * (150.0 * u * big * long)
		var l := d * (9.0 + 9.0 * _h(i, 3, 99))
		_quad(c, q, q - l * 0.5 + d.orthogonal() * 2.0, q - l, q - l * 0.5 - d.orthogonal() * 2.0, Color(DUST[3 + i % 2], 1.0 - u))
	if s < 0.14:
		# (the furnace's own breath: three torn tongues out of the brass, gone in four frames)
		for i in 5:
			var d := way.rotated((i - 2) * 0.3 + 0.2 * (_h(i, fr, 101) - 0.5))
			var L := (34.0 + 30.0 * _h(i, fr, 102)) * big * long * (1.0 - s / 0.2)
			var v := d.orthogonal() * (7.0 - absf(i - 2.0) * 1.5)
			var r := rim + o * (i - 2) * 6.0
			_quad(c, r - v, r + d * L * 0.5 - v * 0.8, r + d * L, r + v, PINK[2])
			_quad(c, r - v * 0.5, r + d * L * 0.35 - v * 0.4, r + d * L * 0.7, r + v * 0.5, PINK[5])


## THE BANNER ON ITS ROD in the air, from his hand to the lane's near end, turning over once.
static func _flung(c: CanvasItem, p: Dictionary, s: float) -> void:
	var D: Dictionary = CR.DECREE
	if s < 0.0 or s >= float(D["lands"]):
		return
	var u := s / float(D["lands"])
	var o := Vector2(p["x"], p["y"])
	var f := Vector2(p["fx"], p["fy"])
	var half := lerpf(0.4, float(D["half"]) * 0.9, u * u)
	var d := lerpf(1.75, float(D["from"]) + 0.15, u)
	var z := 26.0 * (1.0 - u * u)
	var a := _s(A1.beside(o, f, 1, d + 0.25 * (1.0 - u), half), z)
	var b := _s(A1.beside(o, f, 1, d, -half), z + 9.0 * (1.0 - u))
	var up := Vector2(0, -5)
	_quad(c, a - up * 0.9, b - up * 0.9, b, a, WOOL[0])
	_quad(c, a, b, b + up * 0.6, a + up * 0.6, WOOL[2])
	_quad(c, a + up * 0.6, b + up * 0.6, b + up, a + up, WOOL[3])
	for q in [[a, 1.0], [b, -1.0]]:
		var e: Vector2 = q[0] + (a - b).normalized() * float(q[1]) * 7.0
		_quad(c, e + Vector2(-4, -4), e + Vector2(4, -4), e + Vector2(4, 4), e + Vector2(-4, 4), WOOL[5])
	# (its loose end streaming behind it)
	var g := _s(A1.beside(o, f, 1, d - 0.5, half * 0.6), z + 9.0)
	var h := _s(A1.beside(o, f, 1, d - 0.4, -half * 0.7), z + 13.0)
	_quad(c, a + up * 0.5, b + up * 0.5, h, g, WOOL[1])
	_quad(c, g, h, h + Vector2(0, 4), g + Vector2(0, 4), WOOL[4])


## HIS DEATH: THE HUSH POURS OUT OF HIM. All the silence he ever breathed in goes up out of his mouth and out of the fallen brass, in rags, broad and slow,
## thinning as it climbs; the last of it a single thread.
static func _pours(c: CanvasItem, p: Dictionary, t: float) -> void:
	var src = p["src"]
	# (out of his mouth all the while; out of the brass once it is down)
	for e in [["m", _him(src, 1, _pic(At.DIE_MOUTH, t, 20.0)), 0.0, 40.0, 190.0, 2.0], ["b", _him(src, 1, _pic(At.DIE_RIM, t, 20.0)), 0.95, 26.0, 110.0, 2.2]]:
		var u: float = t - float(e[2])
		if u <= 0.0 or t >= 3.5:
			_hide(p, e[0])
			continue
		# (from over his lips, so that his face is seen under it)
		var o: Vector2 = e[1] - Vector2(0, 16.0 if e[0] == "m" else 0.0)
		var W: float = e[3]
		var H: float = e[4]
		var m := _sheet(c, p, e[0], 6, [o + Vector2(-W * 1.6, 12), o + Vector2(W * 1.6, 12), o + Vector2(W * 1.6, -H), o + Vector2(-W * 1.6, -H)], true)
		m.set_shader_parameter("o", o)
		m.set_shader_parameter("w", Vector4(W, H, 0, 0))
		m.set_shader_parameter("t", t)
		m.set_shader_parameter("k", 1.25 * _e(-0.2, 1.0, u))
		# (it lets go from its foot: `hot` how far up it is gone)
		m.set_shader_parameter("hot", -0.4 + 1.5 * _e(float(e[5]), 3.5, t))
