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
uniform vec2 hole = vec2(0.0); // he comes up through the stone: only in it is he seen under the stone's face
uniform float bare = 0.0;      // 1: no water, no stone before him
uniform vec4 sunk_in = vec4(0.125, 0.112, 0.225, 0.54); // what it is mirrored in, and how much of that is seen
uniform float flip = 0.0;      // 1: himself upside down in the water
uniform float inside = 0.0;    // 1: in his stomach: his own red is all the light there is
uniform vec4 pool = vec4(0.0); // (where he shines up through it: nothing is mirrored there)
uniform float far_down = 250.0; // how much of what is upside down is seen at all
uniform float line = 0.0;      // (where the water is, in the world)
uniform float still = 0.0;     // 1: it always stands so in the water: it is cut off there in its picture
uniform float run = 0.0;       // how much water still runs off him, 1 to 0
uniform int bitten = 0;
uniform vec4 bites[4];
uniform vec4 isle = vec4(0.0);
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
	vec2 q = vec2(p.x, min(z, 206.0)) / 37.6470588 + vec2(8.5, 5.5);
	for (int i = 0; i < min(bitten, 4); i++) if (out_of(bites[i], q) < 0.0) return false;
	return !(isle.z > 0.0 && out_of(isle, q) > 0.0);
}
/** WATER RUNS OFF HIM: from a dot of his hide it is asked back up the way it came, over his folds as they lie (`lay`: which way a dot looks), to where it left the top of him,
	his gums or his teeth: that is which stream it is. Dark as the water itself, a dot or two wide, three at most; every fold it crosses breaks it. 0: none; 1 its body, 2 its light. */
int stream(sampler2D pic, vec2 q, out float s) {
	vec2 p = q;
	s = 0.0;
	bool lip = false;
	float first = 0.0, fold = 0.0;
	for (int i = 0; i < 24; i++) {
		// (from ledge to ledge, the same for all of a stream's dots)
		float down_ = i == 0 ? mod(q.y, 11.0) + 0.5 : 11.0;
		vec2 up = p - vec2(0.0, down_);
		if (up.y < 0.0 || up.x < 1.0 || up.x >= part.z - 1.0) break;
		int n = int(texelFetch(pic, ivec2(part.xy + up), 0).r * 255.0 + 0.5);
		if (n == 0 || n == 255) break;
		int r = n <= 2 * many ? ((n - 1) % many) / 9 : 0;
		if (r == 9 || r == 10) { if (s < 40.0) return 0; break; }
		if (r >= 2 && r <= 7) { lip = s > 0.0; if (s <= 0.0) return 0; break; }
		float a = texelFetch(lay, ivec2(part.xy + up) / 2, 0).r * 255.0 + 0.5, a2 = texelFetch(lay, ivec2(part.xy + up + vec2(5.0, -4.0)) / 2, 0).r * 255.0 + 0.5;
		float lean_ = (a < 1.0 ? 0.0 : floor(a / 16.0) / 11.0 * 2.0 - 1.0) + (a2 < 1.0 ? 0.0 : floor(a2 / 16.0) / 11.0 * 2.0 - 1.0);
		if (i == 0) first = lean_; else if (i == 1) fold = abs(lean_ - first);
		p = vec2(up.x - clamp(lean_ * 4.0, -5.4, 5.4) * down_ / 11.0, up.y);
		s += down_;
	}
	float wide = lip ? 9.0 : 14.0, x = (p.x + corner.x + 600.0) / wide, id = floor(x), a = h(vec2(id, lip ? 3.0 : 7.0));
	if (a > (lip ? 0.80 : 0.62) * (0.25 + 0.75 * smoothstep(0.0, 0.5, run))) return 0;
	if (s < (1.0 - smoothstep(0.0, 0.62, run)) * (190.0 + 330.0 * h(vec2(id, 14.0)))) return 0;
	// (over a fold it falls free and is not seen; between, it comes in lengths, that run)
	if (fold > 0.55 + 0.6 * h(vec2(id, 21.0))) return 0;
	float y = s - t * (260.0 + 120.0 * a), one = 60.0 + 90.0 * h(vec2(id, 15.0)), f = fract(y / one + h(vec2(id, 16.0)));
	if (f > 0.62 + 0.28 * run) return 0;
	float w = h(vec2(id, 9.0)) > 0.70 ? 3.0 : h(vec2(id, 9.0)) > 0.12 ? 2.0 : 1.0;
	float d = floor((fract(x) - 0.25 - 0.5 * h(vec2(id, 13.0))) * wide);
	if (d < 0.0 || d >= w) return 0;
	return d < 1.0 && (w > 1.0 || f > 0.30) && h(vec2(floor(s / 19.0), id)) > 0.16 ? 2 : 1;
}
vec3 tone_of(int row, int light, int tone) { return texelFetch(inks, ivec2(light * 9 + tone, row), 0).rgb; }
void vertex() { dot_ = UV; world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 q = floor(dot_);
	float up = max(0.0, -(corner.y + q.y) + 25.0);
	q.x -= floor(sway * up * smoothstep(0.0, 260.0, up) + 0.5);
	float down = 0.0;
	if (flip > 0.5) {
		down = floor(world.y - line);
		// (dim and torn, the deeper the more; far down nothing: asked first, it is most of the picture)
		if (down < 0.0 || down > far_down || h(vec2(floor(down / 3.0), floor(t * 2.0 + floor(down / 3.0) * 0.31))) > 1.16 - down / 250.0 || (pool.w > 0.1 && length((world - pool.xy) / vec2(120.0, 66.0)) < 1.0)) discard;
		q.x += floor(2.4 * sin(down * 0.44 + t * 1.3) * (0.6 + down * 0.012) + 1.7 * sin(down * 0.15 + 1.0 + t) + 0.5);
	}
	if (q.x < 0.0 || q.y < 0.0 || q.x >= part.z || q.y >= part.w) discard;
	int n = int(texelFetch(TEXTURE, ivec2(part.xy + q), 0).r * 255.0 + 0.5);
	if (n == 0) discard;
	// (no light of his on it, and so high that the water cannot reach it: its ink is all there is to say)
	if (eye.w < 0.01 && run <= 0.0 && flip < 0.5 && hurt <= 0.0 && inside < 0.5 && n <= many && (still > 0.5 || (corner.y + q.y < -190.0 && at.y > -30.0))) {
		COLOR = vec4(tone_of(ink + (n - 1) / 9, 0, (n - 1) % 9), alpha);
	} else {
	ivec2 l = ivec2(part.xy + q) / 2;
	int lh = textureSize(lay, 0).y / 3;
	vec3 L = floor(vec3(texelFetch(lay, l, 0).r, texelFetch(lay, l + ivec2(0, lh), 0).r, texelFetch(lay, l + ivec2(0, 2 * lh), 0).r) * 255.0 + 0.5);
	// (where the dot is)
	float X = (corner.x + q.x + 0.5) / DOT, U = -(corner.y + q.y + 0.5 - 24.98) / DOT, D = (depth.x + (L.y - 1.0) / 160.0 * depth.y) * LEN;
	vec3 p = at + vec3(X, C30 * U - 0.5 * D + SEA, -(0.5 * U + C30 * D));
	float over = p.y - SEA;
	if (n == 255 && L.y == 0.0) over = 9.0;
	else if (bare < 0.5) {
		if (over < 1.2 * (h(vec2(floor(p.x / 5.0), 3.0)) - 0.4)) discard;
		if (flip < 0.5) {
			if (behind(p)) discard;
			if (hole.x > 0.0 && p.y < 0.0 && length(p.xz - at.xz - vec2(0.0)) > 1.0 && length((p.xz - at.xz) / hole) > 1.0) discard;
		}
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
	vec3 c = tone_of(ink + row, zone, min(8, tone + lift));
	// (wet light: a few single dots of the stuff's own lightest tone, no patch of another colour)
	if (wet > 0.45 && !lined && h(q + 3.0) > 0.72) c = tone_of(ink + row, zone, 8);
	if (lined) c = c * 0.28 + vec3(0.055, 0.031, 0.110) * 0.72;
	if (n == 253) c = vec3(0.039, 0.024, 0.078);
	if (n == 254) c = g > 0.79 ? vec3(1.0, 0.94, 0.78) : vec3(0.667, 0.667, 0.745);
	// (dark, seen through, one thin edge of it light; gold where his eye reaches)
	if (run > 0.0 && flip < 0.5 && n <= 2 * many && bare < 0.5 && row < 2) {
		float s;
		int k = stream(TEXTURE, q, s);
		if (k > 0) {
			vec3 S = k == 2 ? vec3(0.482, 0.588, 0.588) : vec3(0.078, 0.114, 0.204);
			float lit = smoothstep(0.10, 1.2, g);
			S = mix(S, k == 2 ? vec3(0.980, 0.820, 0.480) : vec3(0.290, 0.235, 0.180), lit);
			c = mix(c, S, k == 2 ? 0.88 : 0.70);
		}
	}
	float a = alpha;
	c = mix(c, c * (zone > 0 ? vec3(0.98, 0.84, 0.76) : vec3(0.92, 0.66, 0.74)), inside);
	if (flip > 0.5) {
		if (n == 255) discard;
		c = mix(c, sunk_in.rgb, sunk_in.a);
	} else if (n == 255) { c = vec3(1.0, 0.31, 0.541); a *= 0.47; }
	else {
		if (bare < 0.5 && over < 7.0) c *= 0.72;
		c = mix(c, vec3(1.0, 0.72, 0.5), hurt * step(0.5, float(tone >= 4)) * 0.24);
	}
	COLOR = vec4(c, a);
	}
}
