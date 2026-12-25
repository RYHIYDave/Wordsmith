// THE DROWNED EYE AS THE OWNER PICKED HIM (floor 10; act1/eye_feast_draw.gd; painted by tools/eye3d): one picture of him. What is in the picture is the evening:
// which stuff a dot is and how dark it lies in the dusk (TEXTURE, a byte a dot); beside it which way it looks, how far off it lies, how open it lies to his eye
// (`lay`, for every two by two dots, three pictures under each other). THE GOLD IS LAID ON HERE, in hard steps, from where his eye is in this very frame. He is cut off at the water and by the stone.
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D lay : filter_nearest;
uniform sampler2D inks : filter_nearest;
uniform int ink = 0;           // the first of its rows
uniform int many = 126;        // how many inks it has
uniform int white = 9;         // of its rows, the white of his small eyes; after it their gold: no light changes them
uniform vec4 part;             // its place on its sheet
uniform vec2 corner;           // its corner from its place, dots
uniform vec3 at;               // its place, lengths from the stone's middle (his lift in it)
uniform vec2 depth = vec2(-9.0, 15.0);
uniform vec4 eye = vec4(0.0);  // where his light is, lengths; w how bright
uniform float sway = 0.0;
uniform float t = 0.0;
uniform float hurt = 0.0;
uniform float alpha = 1.0;
uniform float bare = 0.0;      // 1: no water, no stone before him
uniform int paler = 0;         // so many tones lighter: what he holds in his jaws, for it stands before the dark of them
uniform vec4 sunk_in = vec4(0.125, 0.112, 0.225, 0.54); // what it is mirrored in, and how much of that is seen
uniform float flip = 0.0;      // 1: itself upside down in the water, a flat picture; 2: himself, as the water sees him, from the very dot where he leaves it
uniform vec4 hill = vec4(0.0); // the water lifted (or hollowed) over him, as fen_water.gd draws it: where, how high (lengths), how far it goes (1: 212 by 176)
uniform float inside = 0.0;    // 1: in his stomach: his own red is all the light there is
uniform vec4 pool = vec4(0.0); // (where he shines up through it: nothing is mirrored there)
uniform float far_down = 250.0; // how much of what is upside down is seen at all
uniform float line = 0.0;      // (where the water is, in the world)
uniform float still = 0.0;     // 1: it always stands so in the water: it is cut off there in its picture
uniform float run = 0.0;       // how much water still runs off him, 1 to 0
uniform float runs_down = 0.0; // HIS END: he runs down like wax, in strands, under the water: 0 whole, 1 all of him gone
uniform int bitten = 0;
uniform vec4 bites[4];
uniform vec4 isle = vec4(0.0);
uniform int mine = -1;         // the edge of a hole: which of `bites` it is the edge of; in another one there is none of it
#include "res://scripts/act1/eye_stone.gdshaderinc"
#include "res://scripts/act1/eye_rose.gdshaderinc"
varying vec2 dot_;
varying vec2 world;
const float C30 = 0.8660254;
const float LEN = 44.0;
const float DOT = 1.202;
const float SEA = -24.0;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float out_of(vec4 b, vec2 p) {
	vec2 q = (p - b.xy) / b.zw;
	float f = (atan(q.y, q.x) / 6.2831853 + 0.5) * 11.0;
	return length(q) - 1.0 - 0.13 * (abs(fract(f) * 2.0 - 1.0) - 0.5);
}
bool behind(vec3 p) {
	float z = p.z - 1.7320508 * p.y;
	if (p.y >= -0.5 || abs(p.x) > 320.0 || p.z > 207.0 || z < -207.0) return false;
	vec2 q = vec2(p.x, min(z, 206.0)) / 37.6470588;
	// (its edge is broken: is there no paving over the dot, there may be the wall of what lies nearer)
	if (!sett(q)) { q.y = (p.z - 0.866 * p.y) / 37.6470588; if (!sett(q)) { q.y = p.z / 37.6470588; if (!sett(q)) return false; } }
	q += vec2(8.5, 5.5);
	for (int i = 0; i < min(bitten, 4); i++) if (out_of(bites[i], q) < 0.0) return false;
	return !(isle.z > 0.0 && out_of(isle, q) > 0.0);
}
float soft_(float x) { float i = floor(x), f = x - i; f = f * f * (3.0 - 2.0 * f); return mix(h(vec2(i, 41.0)), h(vec2(i + 1.0, 41.0)), f); }
/** HE RUNS DOWN LIKE WAX: how many dots what was at this place across him has come down: broad tongues of him first, others long after; between them narrow ones. */
float slid(float x) {
	if (runs_down <= 0.0) return 0.0;
	float X = x + corner.x + 900.0, m = runs_down, late = 0.62 * soft_(X * 0.021 + 3.0) + 0.38 * soft_(X * 0.063 + 17.0);
	float k = clamp((m - 0.42 * late) / 0.58, 0.0, 1.0);
	return floor(165.0 * pow(k, 1.6) * (0.75 + 0.5 * late) + 34.0 * m * (1.0 - m) * soft_(X * 0.13) + 0.5);
}
/** How high the water stands at a place over its own level, lengths; and its small laps against him. */
float stands_at(vec2 p) {
	float up = 0.8 * sin(floor(p.x / 3.0) * 0.33 + t * 2.3) + 0.5 * sin(floor(p.x / 3.0) * 0.81 - t * 1.7 + p.y * 0.05);
	if (abs(hill.z) < 0.1) return up;
	vec2 e = (p - hill.xy) / (vec2(212.0, 176.0) * max(0.05, hill.w));
	float d = dot(e, e);
	return up + (d >= 1.0 ? 0.0 : hill.z * (1.0 - d) * (1.0 - d));
}
/** How far over the water's own level a dot of his picture lies, lengths; -1000: nothing of him is there. */
float high_at(vec2 a) {
	float down_ = slid(a.x);
	a.y -= down_;
	if (a.x < 0.0 || a.y < 0.0 || a.x >= part.z || a.y >= part.w) return -1000.0;
	float l = floor(texelFetch(lay, ivec2(part.xy + a) / 2 + ivec2(0, textureSize(lay, 0).y / 3), 0).r * 255.0 + 0.5);
	if (l < 0.5) return -1000.0;
	return at.y - C30 * (corner.y + a.y + 0.5 - 24.98) / DOT - 0.5 * (depth.x + (l - 1.0) / 160.0 * depth.y) * LEN - down_ / (C30 * DOT);
}
/** The same, smooth from one of its blocks to the next (near the water alone it is asked). */
float high_soft(vec2 a, float l0) {
	vec2 g = (a + 0.5) * 0.5 - 0.5, i = floor(g), f = g - i;
	float s = 0.0, w = 0.0;
	int lh = textureSize(lay, 0).y / 3;
	for (int k = 0; k < 4; k++) {
		vec2 o = vec2(float(k & 1), float(k >> 1)), c = clamp(i + o, vec2(0.0), floor(part.zw * 0.5) - 1.0);
		float l = floor(texelFetch(lay, ivec2(part.xy) / 2 + ivec2(c) + ivec2(0, lh), 0).r * 255.0 + 0.5);
		if (l < 0.5 || abs(l - l0) > 9.0) continue;
		vec2 u = mix(1.0 - f, f, o);
		s += l * u.x * u.y;
		w += u.x * u.y;
	}
	float l = w > 0.01 ? s / w : l0;
	return at.y - C30 * (corner.y + a.y + 0.5 - 24.98) / DOT - 0.5 * (depth.x + (l - 1.0) / 160.0 * depth.y) * LEN;
}
/** The same, wherever it is asked. */
float high_smooth(vec2 a) {
	float down_ = slid(a.x);
	a.y -= down_;
	if (a.x < 0.0 || a.y < 0.0 || a.x >= part.z || a.y >= part.w) return -1000.0;
	float l = floor(texelFetch(lay, ivec2(part.xy + a) / 2 + ivec2(0, textureSize(lay, 0).y / 3), 0).r * 255.0 + 0.5);
	return l < 0.5 ? -1000.0 : high_soft(a, l) - down_ / (C30 * DOT);
}
/** WATER RUNS OFF HIM as he comes up out of it: narrow torn threads down his folds, each a dark bed with one thin edge of light; never straight, never in a row. 0: none; 1 its
	bed, 2 its light. */
int stream(vec2 q, vec3 L) {
	float X = q.x + corner.x + 900.0, Y = q.y + corner.y, id = floor(X / 17.0), a = h(vec2(id, 7.0));
	if (a > 0.40 * smoothstep(0.15, 0.7, run)) return 0;
	// (it goes round his folds: the way a dot looks turns it aside)
	float side = floor(L.x / 16.0) / 11.0 * 2.0 - 1.0, mid_ = (id + 0.5) * 17.0 + 3.6 * sin(Y * 0.047 + id * 2.1) + 2.2 * sin(Y * 0.117 + id * 5.0) + 2.4 * side, d = floor(X - mid_);
	if (d < 0.0 || d > 1.0) return 0;
	float one = 40.0 + 50.0 * h(vec2(id, 15.0)), f = fract((Y - t * (230.0 + 130.0 * a)) / one + h(vec2(id, 16.0)));
	// (under a fold it falls free and is not seen on him)
	if (f > 0.42 || mod(L.x, 16.0) < 5.0) return 0;
	return d < 1.0 && f > 0.10 && f < 0.32 && h(vec2(floor(Y / 5.0), id)) > 0.35 ? 2 : 1;
}
vec3 tone_of(int row, int light, int tone) { return texelFetch(inks, ivec2(light * 9 + tone, row), 0).rgb; }
void vertex() { dot_ = UV; world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 q = floor(dot_);
	float up = max(0.0, -(corner.y + q.y) + 25.0);
	q.x -= floor(sway * up * smoothstep(0.0, 260.0, up) + 0.5);
	float down = 0.0;
	bool dim = false;
	if (flip > 1.5) {
		// AS THE WATER SEES HIM: from the water under this dot the look goes up and away, at thirty degrees, till it meets him. So he and his likeness touch at the very dot where
		// he leaves the water, wherever that is
		float U0 = -(corner.y + q.y + 0.5 - 24.98) / DOT;
		vec3 w0 = vec3(at.x + (corner.x + q.x + 0.5) / DOT, SEA, at.z - 2.0 * U0 - 1.7320508 * at.y);
		if (behind(w0)) discard;
		float wob = floor(1.5 * sin(q.y * 0.44 + t * 1.3) + 1.3 * sin(q.y * 0.15 + 1.0 + t) + 0.5), m = 1.0, was = 0.0;
		bool met = false, lost = false, shade = false;
		for (int i = 0; i < 40; i++) {
			float o = high_smooth(q + vec2(wob, -floor(m)));
			float past = o - 0.4803 * m;
			// (met: the way has just gone into him; far behind him it only passes by, as behind a tooth that hangs over the water)
			if (o > -900.0) {
				if (past >= 15.0) { lost = true; shade = shade || (o < 34.0 && m < 40.0); } else if (past < 0.0) lost = false; else if (!lost) { met = true; break; }
			}
			was = m;
			m += o < -900.0 ? 4.0 : past > 0.0 ? 3.0 : clamp(-past / 0.4803, 1.0, 12.0);
			if (m > far_down) break;
		}
		// (the very dot of him it meets, so that what stands together above stands together below)
		for (int i = 0; i < 4 && met && m - was > 1.0; i++) {
			float half_ = 0.5 * (was + m), o = high_smooth(q + vec2(wob, -floor(half_)));
			if (o > -900.0 && o >= 0.4803 * half_ && o - 0.4803 * half_ < 15.0) m = half_; else was = half_;
		}
		down = met ? m * 0.5 : 6.0;
		// (right under what hangs low over it the water sees his dark under side: no picture has it, it is a shade)
		if (!met && shade) dim = true;
		if ((!met && !shade) || h(vec2(floor((q.y + corner.y) / 3.0), floor(t * 2.0 + floor(q.y / 3.0) * 0.31))) > 1.12 - down / (far_down * 0.5)) discard;
		if (!dim) q += vec2(wob, -floor(m));
	} else if (flip > 0.5) {
		down = floor(world.y - line);
		// (dim and torn, the deeper the more; far down nothing: asked first, it is most of the picture)
		if (down < 0.0 || down > far_down || h(vec2(floor(down / 3.0), floor(t * 2.0 + floor(down / 3.0) * 0.31))) > 1.16 - down / 250.0 || (pool.w > 0.1 && length((world - pool.xy) / vec2(120.0, 66.0)) < 1.0)) discard;
		q.x += floor(2.4 * sin(down * 0.44 + t * 1.3) * (0.6 + down * 0.012) + 1.7 * sin(down * 0.15 + 1.0 + t) + 0.5);
	}
	if (dim) {
		COLOR = vec4(0.082, 0.071, 0.153, alpha * 0.80);
	} else {
	float down_ = slid(q.x);
	q.y -= down_;
	if (q.x < 0.0 || q.y < 0.0 || q.x >= part.z || q.y >= part.w) discard;
	int n = int(texelFetch(TEXTURE, ivec2(part.xy + q), 0).r * 255.0 + 0.5);
	if (n == 0) discard;
	// (no light of his on it, and so high that the water cannot reach it: its ink is all there is to say)
	if (eye.w < 0.01 && run <= 0.0 && runs_down <= 0.0 && flip < 0.5 && hurt <= 0.0 && inside < 0.5 && n <= many && corner.y + q.y < -190.0 && at.y > -30.0) {
		COLOR = vec4(tone_of(ink + (n - 1) / 9, 0, (n - 1) % 9), alpha);
	} else {
	ivec2 l = ivec2(part.xy + q) / 2;
	int lh = textureSize(lay, 0).y / 3;
	vec3 L = floor(vec3(texelFetch(lay, l, 0).r, texelFetch(lay, l + ivec2(0, lh), 0).r, texelFetch(lay, l + ivec2(0, 2 * lh), 0).r) * 255.0 + 0.5);
	// (the enemy's edge lies beside him: it has its depth from the dot of him it lies along, so that the water and the stone cut it off with him)
	if (n == 255 && L.y < 0.5) {
		for (int k = 0; k < 4 && L.y < 0.5; k++) {
			ivec2 o = l + (k == 0 ? ivec2(0, 1) : k == 1 ? ivec2(1, 0) : k == 2 ? ivec2(-1, 0) : ivec2(0, -1));
			L.y = floor(texelFetch(lay, o + ivec2(0, lh), 0).r * 255.0 + 0.5);
		}
		if (L.y < 0.5) discard;
	}
	// (where the dot is)
	float X = (corner.x + q.x + 0.5) / DOT, U = -(corner.y + q.y + 0.5 - 24.98) / DOT, D = (depth.x + (L.y - 1.0) / 160.0 * depth.y) * LEN;
	vec3 p = at + vec3(X, C30 * U - 0.5 * D + SEA, -(0.5 * U + C30 * D));
	p.y -= down_ / (C30 * DOT);
	float over = p.y - SEA, edge = 0.0;
	if (mine >= 0) for (int i = 0; i < min(bitten, 4); i++) if (i != mine && out_of(bites[i], p.xz / 37.6470588 + vec2(8.5, 5.5)) < 0.0) discard;
	if (bare < 0.5) {
		// HE IS CUT OFF WHERE THE WATER IS, in this very picture: at its level, at its laps, on its hill, in its hollow
		float wl = flip < 0.5 ? stands_at(p.xz) : 0.0;
		if (over - wl < 5.0 && n != 255 && still < 0.5) over = high_soft(q, L.y) - down_ / (C30 * DOT);
		over -= wl;
		if (over < 0.0) discard;
		if (flip < 0.5) {
			if (behind(p)) discard;
			// (the thin broken line of light where it touches him: his lowest dots, one or two)
			if (over < 3.2 && n != 255) {
				float o2 = high_at(q + vec2(0.0, 2.0 + down_));
				if (o2 > -900.0 && o2 - wl < 0.45 && h(vec2(floor(p.x / 6.0 + 0.4 * sin(t * 1.1 + p.x * 0.1)), floor(t * 1.7))) > 0.20) edge = 1.0;
			}
		} else if (n == 255) discard;
	}
	if (runs_down > 0.50 && n <= 2 * many) {
		// (he wears thin: it opens in long holes, their rims dark and wet)
		vec2 g_ = vec2((q.x + corner.x) * 0.052, (q.y + corner.y) * 0.017), i_ = floor(g_), f_ = g_ - i_;
		f_ = f_ * f_ * (3.0 - 2.0 * f_);
		float hole = mix(mix(h(i_), h(i_ + vec2(1.0, 0.0)), f_.x), mix(h(i_ + vec2(0.0, 1.0)), h(i_ + 1.0), f_.x), f_.y) + 0.10 * (h(floor((q + corner) / 2.0)) - 0.5) - 1.6 * (runs_down - 0.50);
		if (hole < 0.0) discard;
		if (hole < 0.045) n = 253;
	}
	bool lined = n > many && n <= 2 * many;
	int b = n <= 2 * many ? (n - 1) % many : 0, row = b / 9, tone = b % 9;
	float g = 0.0, wet = 0.0;
	if (eye.w > 0.01) {
		vec3 N = vec3(floor(L.x / 16.0), mod(L.x, 16.0), 0.0) / 11.0 * 2.0 - 1.0;
		N.z = sqrt(max(0.0, 1.0 - N.x * N.x - N.y * N.y));
		// (across, up and toward the camera: as the normal is told)
		vec3 v = (eye.xyz - p) / LEN;
		vec3 w = vec3(v.x, v.y * C30 - v.z * 0.5, v.y * 0.5 + v.z * C30);
		float d2 = max(0.4, dot(w, w));
		w /= sqrt(d2);
		float far = clamp(sqrt(d2) / 9.0 - 0.6, 0.0, 1.0);
		float open = mix(L.z / 7.0, 0.8, far);
		g = 65.86 * max(0.0, dot(N, w)) / d2 * open * eye.w;
		// (in his stomach only what is turned to it has its gold: a cart lit all round is a cart of wire)
		if (inside > 0.5) g *= 0.26 * smoothstep(0.25, 0.75, dot(N, w));
		wet = g > 0.75 && dot(N, normalize(w + vec3(0.0, 0.0, 1.0))) > 0.9915 ? 1.0 : 0.0;
	}
	// (log2(1 + 9 g) / 6.3 at .16, .48 and .70, as the approved picture steps)
	int zone = g > 2.25 ? 3 : g > 0.79 ? 2 : g > 0.112 ? 1 : 0, lift = zone;
	if (row == white || row == white + 1) { zone = 0; lift = 0; wet = 0.0; }
	// (in his stomach no green of the evening's edge: wet wood is wet wood, gold on the side it turns to him)
	if (inside > 0.5 && zone == 1) zone = 0;
	vec3 c = tone_of(ink + row, zone, min(8, tone + lift + (tone > 0 ? paler : 0)));
	// (wet light: a few single dots of the stuff's own lightest tone, no patch of another colour)
	if (wet > 0.45 && !lined && h(q + 3.0) > 0.72) c = tone_of(ink + row, zone, 8);
	if (rose > 0.01 && zone > 0) c = rosy(c, rose * (zone == 1 ? 0.55 : zone == 2 ? 0.72 : 0.85));
	if (lined) c = c * 0.28 + vec3(0.055, 0.031, 0.110) * 0.72;
	if (n == 253) c = vec3(0.039, 0.024, 0.078);
	if (n == 254) c = g > 0.79 ? vec3(1.0, 0.94, 0.78) : vec3(0.667, 0.667, 0.745);
	// (wet all over, cold lights winking on it; the threads)
	if (run > 0.0 && flip < 0.5 && n <= 2 * many && bare < 0.5 && row < 4) {
		c *= mix(1.0, 0.84, min(1.0, run * 1.4));
		if (h(floor(q) + floor(t * 9.0) * 0.37) > 1.0 - 0.0035 * run && mod(L.x, 16.0) > 7.0) c = vec3(0.54, 0.62, 0.66);
		int k = over > 7.0 ? stream(q, L) : 0;
		if (k > 0) {
			vec3 S = k == 2 ? vec3(0.482, 0.560, 0.596) : vec3(0.078, 0.094, 0.180);
			float lit = smoothstep(0.10, 1.2, g);
			S = mix(S, k == 2 ? vec3(0.980, 0.820, 0.480) : vec3(0.290, 0.235, 0.180), lit);
			c = mix(c, S, k == 2 ? 0.80 : 0.62);
		}
	}
	float a = alpha;
	c = mix(c, c * (zone > 0 ? vec3(0.98, 0.84, 0.76) : vec3(0.92, 0.66, 0.74)), inside);
	if (flip > 0.5) {
		if (n == 255) discard;
		c = mix(c, sunk_in.rgb, flip > 1.5 ? clamp(0.40 + down * 0.006, 0.0, 0.80) : sunk_in.a);
		if (flip > 1.5 && down < 2.5) c *= 0.6;
	} else if (n == 255) { c = vec3(1.0, 0.31, 0.541); a *= 0.47; }
	else {
		// (wet to a hand's breadth over the water, in three steps; and its line)
		if (bare < 0.5 && over < 15.0) c *= over < 4.0 ? 0.56 : over < 9.0 ? 0.70 : 0.86;
		if (edge > 0.5) c = mix(c, g > 0.25 ? rosy(vec3(1.0, 0.870, 0.580), rose) : vec3(0.560, 0.545, 0.700), 0.80);
		c = mix(c, vec3(1.0, 0.72, 0.5), hurt * step(0.5, float(tone >= 4)) * 0.24);
	}
	COLOR = vec4(c, a);
	}
	}
}
