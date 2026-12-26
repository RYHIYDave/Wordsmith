// THE SLUICES' WATER in the Rat King's fight (act2/ratking_water.gd tells it where and when). One river out of a gate: a front that has a body, a film behind it that the
// paving is seen through, and what it leaves. All of it in places of the floor (UV: tiles), a dot at a time.
// WHAT MAKES IT WATER: strokes lie ALONG its way, and along the front's own body; dark, with one thin broken line of light on the lip; its sides wander; no foam, no white.
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D ground : filter_nearest;     // the hall's floor by eighths of a tile: how much of the lamps' light lies there; what is a pool
uniform vec2 size = vec2(1.0);
uniform float lit = 0.0;                        // 1: `ground` is there
uniform float x0 = 104.0;                       // the wall with the gates
uniform vec4 mid[2];                            // each river's middle, at four places of its way (KNOT tiles apart)
uniform vec4 wide[2];                           // and half its width there
uniform vec4 tell[2];                           // its clock since it broke out; how far it runs; its own number; is it there
uniform vec3 stands[8];                         // what stands in its way: where, how thick
uniform float pace = 15.0;
uniform float runs = 3.0;
uniform float ahead = 1.5;                      // so long before it the threads run
varying flat vec2 say;                          // 0 all of it, lying on the floor; 1 the front alone, between `say.y` and one tile further across
const float KNOT = 7.333;
const float UP = 1.2247;                        // (a tile's height, seen from here, is so many tiles of the floor)
float h1(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
float knots(vec4 k, float u) {
	float q = clamp(u / KNOT, 0.0, 2.9999), i = floor(q), f = q - i;
	float a = i < 1.0 ? k.x * 2.0 - k.y : i < 2.0 ? k.x : k.y, b = i < 1.0 ? k.x : i < 2.0 ? k.y : k.z, c = i < 1.0 ? k.y : i < 2.0 ? k.z : k.w, d = i < 1.0 ? k.z : i < 2.0 ? k.w : k.w * 2.0 - k.z;
	return 0.5 * (2.0 * b + (c - a) * f + (2.0 * a - 5.0 * b + 4.0 * c - d) * f * f + (3.0 * b - a - 3.0 * c + d) * f * f * f);
}
int ground_at(vec2 w) { return int(texture(ground, w * 8.0 / size).r * 255.0 + 0.5); }
float warm_at(vec2 w) { return lit > 0.5 ? float(ground_at(w) % 64) / 63.0 : 0.3; }
bool pool_at(vec2 w) { return lit > 0.5 && (ground_at(w) % 128) >= 64; }
// (how the stream goes round what stands in it: round each a stream line's own bend. x: across it; y: how near the nearest is, by its own thickness; z: how much in its lee)
vec3 bent(vec2 w, float v) {
	float near = 9.0, lee = 0.0;
	for (int i = 0; i < 8; i++) {
		float r = stands[i].z;
		if (r <= 0.0) continue;
		vec2 d = w - stands[i].xy;
		float q = length(d);
		v -= d.y * min(1.0, r * r / max(q * q, 0.01)) * (1.0 - smoothstep(r * 2.5, r * 5.0, q)) * (d.x > 0.0 ? mix(1.0, 0.25, smoothstep(0.0, r * 3.0, d.x)) : 1.0);
		near = min(near, (q - r) / max(0.35, r));
		if (d.x > 0.0) lee = max(lee, (1.0 - d.x / (r * 2.6 + 0.8)) * (1.0 - smoothstep(0.45, 0.95, abs(d.y) / r)));
	}
	return vec3(v, near, lee);
}
// (how far in from its sides, tiles: they wander, no straight piece longer than a tile)
float inside(float v, float half_w, float u, float n, float t) {
	float up = v < 0.0 ? 0.0 : 31.0;
	return half_w - abs(v) + 0.75 * (vn(vec2(u * 0.62 + 7.0, n + up)) - 0.55) + 0.34 * (vn(vec2(u * 1.9 - t * 0.5, n + up + 3.0)) - 0.5) + 0.14 * (vn(vec2(u * 5.5 - t * 1.4, n + up + 5.0)) - 0.5);
}
float front_at(float v, float half_w, float t, float n) {
	float a = v / max(half_w, 0.3);
	// (one tongue leads, a little aside of the middle; shorter ones after it; torn between them)
	float lead = (h1(vec2(n, 77.0)) - 0.5) * 0.7, b = a - lead;
	return pace * t + 0.55 - 2.3 * b * b - 1.5 * a * a * a * a + 1.9 * (vn(vec2(v * 0.95 + n, n + t * 1.3)) - 0.5) + 0.8 * (abs(vn(vec2(v * 2.3 + n, t * 2.6)) - 0.5) - 0.2) + 0.34 * (vn(vec2(v * 6.0 + n, t * 5.0)) - 0.5);
}
// THE FRONT'S BODY: how high it stands `s` tiles behind its edge
float body(float s, float hi) { return s < 0.0 ? 0.0 : hi * (s < 0.26 ? sqrt(s / 0.26) : exp(-(s - 0.26) * 1.55)); }
float high_at(float v, float half_w, float t, float n) {
	float a = min(1.0, abs(v) / max(half_w, 0.3));
	return (0.24 + 0.62 * pow(1.0 - a * a, 0.6)) * (0.72 + 0.62 * vn(vec2(v * 1.15 + n * 3.0, t * 2.2))) * smoothstep(0.0, 0.12, t);
}
const vec3 INK[6] = { vec3(0.031, 0.094, 0.106), vec3(0.055, 0.169, 0.173), vec3(0.082, 0.243, 0.227), vec3(0.122, 0.337, 0.290), vec3(0.200, 0.459, 0.365), vec3(0.373, 0.639, 0.475) };
// (what lies: the hall's own pool's greens, two tones up; the front's body a tone deeper than they)
const vec3 LIE[5] = { vec3(0.078, 0.224, 0.220), vec3(0.106, 0.302, 0.267), vec3(0.149, 0.376, 0.314), vec3(0.200, 0.459, 0.365), vec3(0.373, 0.639, 0.475) };
const vec3 LIP = vec3(0.722, 0.745, 0.478);
const vec3 GOLD = vec3(0.878, 0.584, 0.243);
vec4 over(vec4 a, vec4 b) { float k = b.a + a.a * (1.0 - b.a); return k <= 0.0 ? vec4(0.0) : vec4((b.rgb * b.a + a.rgb * a.a * (1.0 - b.a)) / k, k); }

vec4 river(int k, vec2 w, bool stand) {
	float t = tell[k].x, end = tell[k].y, n = tell[k].z, off = t - runs;
	vec4 out_ = vec4(0.0);
	// --- THE FRONT, from its lip down to the floor: whichever of it the eye meets first ---
	if (t > 0.0 && pace * t < end + 2.0) {
		float fu = w.x - x0;
		if (fu > pace * t - 4.5 && fu < pace * t + 1.6) for (int i = 27; i >= 1; i--) {
			float z = float(i) * 0.04;
			vec2 p = w + z * UP;
			float u = p.x - x0;
			if (u < 0.05 || u > end) continue;
			float c = knots(mid[k], u), hw = knots(wide[k], u), v = bent(p, p.y - c).x;
			if (abs(v) > hw + 0.4) continue;
			float side = inside(v, hw, u, n, t);
			if (side < 0.0) continue;
			// (it runs down to nothing at its two ends)
			float hi = high_at(v, hw, t, n) * smoothstep(-0.05, 0.75, side), F = front_at(v, hw, t, n);
			// (it leans over what it runs into: the higher, the further ahead)
			float r = z / max(hi, 0.05), s = F - u + 0.34 * smoothstep(0.35, 1.0, r);
			if (body(s, hi) < z) continue;
			if (stand && (z < 0.10 || v < say.y || v >= say.y + 1.0)) return vec4(0.0);
			// strokes along its own body, bent as it is
			float o = vn(vec2(v * 1.1 + n + 2.0 * vn(vec2(v * 0.7, z * 3.0)), z * 26.0 - t * 5.0)) * 0.62 + vn(vec2(v * 2.7 + n, z * 11.0 + s * 3.0)) * 0.48;
			float back = smoothstep(0.30, 0.9, s);
			float tone = mix(mix(0.2, 2.7, smoothstep(0.15, 0.95, r)), 1.5, back) + 2.6 * (o - 0.55);
			vec3 col = INK[int(clamp(floor(tone + 0.5), 0.0, 4.0))];
			// (THE LINE OF LIP on its lip: a dot or two, broken; the lamps' gold where they shine on it)
			float lip = abs(s - 0.27);
			float gap = vn(vec2(v * 1.35 + n * 5.0, floor(t * 7.0) * 0.23)) + 0.35 * vn(vec2(v * 5.5 + n, 9.0));
			if (z > hi - 0.055 && lip < 0.15 && gap > 0.70) col = warm_at(p) > 0.3 && gap > 0.8 ? GOLD : LIP;
			else if (z > hi - 0.12 && lip < 0.26 && gap > 0.55) col = INK[4];
			return vec4(col, mix(0.97, 0.86, back));
		}
	}
	if (stand) return vec4(0.0);
	float u = w.x - x0;
	if (u < 0.0 || u > end || pool_at(w)) return vec4(0.0);
	float c = knots(mid[k], u), hw = knots(wide[k], u);
	vec3 b = bent(w, w.y - c);
	float v = b.x, e = inside(v, hw, u, n, t);
	// --- THREADS that run ahead of it over the stones, thin, each its own way ---
	if (t > -ahead && t < 0.8) {
		for (int i = 0; i < 4; i++) {
			float I = float(i), own = h1(vec2(I, n + 40.0)), far = (t + ahead - 0.22 * I * own) * mix(5.0, 9.5, own);
			float way = hw * (I - 1.5) / 2.0 + 0.55 * (vn(vec2(u * 0.30 + I * 7.0, n + I)) - 0.5) + 0.20 * floor(2.99 * vn(vec2(floor(u * 0.8 + own * 3.0), n + I * 3.0)));
			float th = mix(0.060, 0.026, clamp(u / max(far, 0.1), 0.0, 1.0)), d = abs(v - way);
			if (u > far || u > end || d > th * 1.8) continue;
			// (in broken pieces that run, along the joints; here and there it steps aside to the next)
			float piece = vn(vec2(u * 0.85 - t * 6.0, I * 5.0 + n));
			if (piece < 0.34) continue;
			bool run = piece > 0.50;
			out_ = d < th * 0.75 && run ? vec4(warm_at(w) > 0.35 && vn(vec2(u * 2.6 - t * 9.0, I)) > 0.68 ? GOLD : INK[5], 0.95) : over(out_, vec4(INK[1], 0.55));
		}
	}
	if (t <= 0.0) return out_;
	float F = front_at(v, hw, t, n), s = F - u;
	if (s < 0.0) return out_;
	// --- IT RUNS OFF: no more comes; what is there parts into threads, thinner and thinner, last by its end ---
	float gone = off - u * 0.045, thick = 1.0 - smoothstep(-0.2, 1.7, gone);
	float strand = vn(vec2(u * 0.09 + n, v * 2.3 + n)) * 0.58 + vn(vec2(u * 0.17 + n, v * 6.5)) * 0.42;
	bool water = e > 0.0 && (thick >= 1.0 || strand < thick * 1.15 - 0.10);
	if (b.y < 0.0) return out_;
	// (behind what stands in it the stones lie nearly bare for a way)
	if (b.z > 0.0 && strand > 0.62 - 0.62 * b.z) water = false;
	if (!water) {
		if (off <= 0.0 && b.z <= 0.0) return out_;
		// THE STONES STAY WET, and dry from its sides in: one dark shape that draws together; and in it a puddle or two
		float dry = clamp((gone - 0.9) / 4.6, 0.0, 1.0), row = floor(w.y / 0.46);
		// (stone by stone: each dries by itself, and the joints longest)
		vec2 st = vec2(floor(w.x / 0.92 + 0.5 * mod(row, 2.0)), row), in_ = vec2(fract(w.x / 0.92 + 0.5 * mod(row, 2.0)), fract(w.y / 0.46));
		float own = h1(st + n), rim = e - dry * (hw + 0.5) - 0.9 * (own - 0.35) - 0.25 * dry;
		if (in_.x < 0.05 || in_.y < 0.10) rim += 0.35;
		vec4 wet = rim > 0.0 && dry < 1.0 ? vec4(0.030, 0.043, 0.082, 0.23 - 0.09 * dry) : vec4(0.0);
		for (int i = 0; i < 2; i++) {
			float I = float(i), cu = end * (0.26 + 0.42 * I + 0.12 * h1(vec2(I, n))), left = 1.0 - smoothstep(1.2, 5.6, gone + 0.05 * cu);
			// (two or three hollows of the paving that ran together, no one shape; as it dries they part)
			vec2 q = vec2(u - cu, (v - hw * 0.35 * (h1(vec2(n, I)) - 0.5)) * 1.25);
			float R = 0.62 + 0.25 * h1(vec2(I + 4.0, n)), l = -9.0;
			for (int j = 0; j < 4; j++) {
				float J = float(j), b0 = h1(vec2(J + 11.0 * I, n + 5.0)), b1 = h1(vec2(J + 11.0 * I + 3.0, n + 9.0));
				vec2 c0 = vec2((J - 1.5) * 0.62 + 0.3 * b0, (b1 - 0.5) * 1.3);
				l = max(l, (R * mix(0.55, 1.05, b0) * sqrt(max(left, 0.0)) - length(q - c0)));
			}
			l += 0.34 * (vn(vec2(u * 1.7 + n, v * 1.9)) - 0.5) + 0.16 * (vn(vec2(u * 5.0, v * 5.0 + n)) - 0.5);
			if (gone < 0.6 || l < 0.0 || left < 0.02) continue;
			float o = vn(vec2(u * 0.7, v * 9.0 + n));
			// (the pool's green; one light stroke, level, as light lies on what is still)
			float line = abs((u - cu) + (v - 0.0) + 0.55 * R), run = abs((u - cu) - v + 0.3);
			wet = l > 0.07 && line < 0.055 && run < 0.75 * R ? vec4(LIE[4], 0.92) : l < 0.07 ? vec4(LIE[0], 0.80) : vec4(LIE[o > 0.60 ? 1 : 0], 0.74);
		}
		return over(out_, wet);
	}
	// --- THE FILM: deep and dark at the front, thinner behind it; its strokes long, and they run with it, round what stands there ---
	float along = u - t * 7.5;
	float o = vn(vec2(along * 0.42 + n, v * 8.5)) * 0.56 + vn(vec2(along * 0.17 + 9.0, v * 3.1 + n)) * 0.50;
	float age = smoothstep(0.0, 9.0, s), warm = warm_at(w);
	// (lighter towards the middle of the stream)
	float deep = o + 0.11 * smoothstep(0.15, 0.95, e / max(hw, 0.3)) - 0.03;
	int tone = deep > 0.76 ? 4 : deep > 0.64 ? 3 : deep > 0.47 ? 2 : deep > 0.33 ? 1 : 0;
	float a = mix(0.90, 0.64, age) * mix(0.72, 1.0, thick) + (tone >= 3 ? 0.10 : 0.0);
	vec3 col = LIE[tone];
	// (the lamps' gold, broken on it: short strokes, only where a lamp's light lies)
	if (warm > 0.24 && o > 0.735 && vn(vec2(along * 0.9 + 3.0, v * 13.0)) > 0.64 - 0.25 * warm) { col = warm > 0.4 && o > 0.79 ? vec3(1.0, 0.80, 0.44) : GOLD; a = 0.95; }
	// (its side: thin, a dark edge, a dash of light now and then)
	if (e < 0.10) { col = LIE[0]; a = 0.85; if (vn(vec2(along * 0.8, n + (v < 0.0 ? 0.0 : 5.0))) > 0.62) { col = LIE[4]; a = 0.95; } }
	else if (e < 0.30) a -= 0.16;
	// (heaped a little before what stands in it, and two thin lines that go off behind)
	if (b.y < 0.34) { float ring = b.y + 0.12 * (vn(vec2(v * 4.0, t * 4.0)) - 0.5); col = ring < 0.10 ? INK[0] : ring < 0.19 && vn(vec2(v * 2.6 + t, n)) > 0.45 ? LIP * 0.8 : INK[2]; a = 0.94; }
	// (at the gate it is deep still)
	if (u < 1.4) a = max(a, 0.95 - 0.2 * u);
	return over(out_, vec4(col, min(a, 1.0)));
}
void vertex() { say = COLOR.rg * vec2(1.0, 8.0) - vec2(0.0, 4.0); }
void fragment() {
	vec2 s = floor(vec2((UV.x - UV.y) * 32.0, (UV.x + UV.y) * 16.0)) + 0.5;
	vec2 w = vec2(s.x / 32.0 + s.y / 16.0, s.y / 16.0 - s.x / 32.0) * 0.5;
	bool stand = say.x > 0.5;
	vec4 c = vec4(0.0);
	for (int k = 0; k < 2; k++) if (tell[k].w > 0.5) c = over(c, river(k, w, stand));
	COLOR = c;
}
