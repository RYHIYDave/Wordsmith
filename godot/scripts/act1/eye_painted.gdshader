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
/** The streams on him at a dot `o` of his picture's own space: how hard it runs there, and its ink in `c`. */
float stream(vec2 q, vec2 o, inout vec3 c) {
	for (int k = 0; k < 2; k++) {
		float wide = k == 0 ? 11.0 : 24.0;
		float x = o.x + 2.0 * sin(o.y * 0.017 + float(k) * 2.0 + floor(o.x / 90.0));
		float id = floor(x / wide), a = h(vec2(id, 7.0 + float(k)));
		if (a > 0.44 * run + 0.05 || h(vec2(floor(o.x / 70.0), 4.0)) > 0.35 + 0.5 * run) continue;
		float at_ = fract(x / wide) * wide - 2.0 - (wide - 8.0) * h(vec2(id, 9.0));
		// (it falls faster than he rises, in lengths with gaps between them that grow as it thins)
		float y = o.y - t * (430.0 + 190.0 * a) + 300.0 * h(vec2(id, 11.0)), len = 120.0 + 120.0 * h(vec2(id, 12.0));
		float f = fract(y / len), on = 0.30 + 0.62 * run;
		if (f > on) continue;
		float w = (k == 0 ? 1.2 : 2.6) * (0.5 + 0.7 * run) * (1.0 - 0.75 * pow(1.0 - f / on, 5.0)) * (0.8 + 0.4 * sin(y * 0.21));
		if (at_ < 0.0 || at_ > w + 1.0) continue;
		if (o.y < -430.0 + 330.0 * h(vec2(id, 13.0)) && h(vec2(id, 14.0)) < 0.7) continue;
		bool head = f > on - 4.0 / len;
		c = head ? vec3(0.871, 0.878, 0.769) : at_ < 1.0 ? vec3(0.533, 0.604, 0.557) : at_ > w ? vec3(0.180, 0.196, 0.310) : vec3(0.333, 0.400, 0.439);
		return 1.0;
	}
	return 0.0;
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
		wet = g > 0.75 && dot(N, normalize(w + vec3(0.0, 0.0, 1.0))) > 0.9915 ? 1.0 : 0.0;
	}
	// (log2(1 + 9 g) / 6.3 at .16, .48 and .70, as the approved picture steps)
	int zone = g > 2.25 ? 3 : g > 0.79 ? 2 : g > 0.112 ? 1 : 0, lift = zone;
	if (row == white || row == white + 1) { zone = 0; lift = 0; wet = 0.0; }
	vec3 c = tone_of(ink + row, zone, min(8, tone + lift));
	// (wet light: a few single dots of the stuff's own lightest tone, no patch of another colour)
	if (wet > 0.45 && !lined && h(q + 3.0) > 0.72) c = tone_of(ink + row, zone, 8);
	if (lined) c = c * 0.28 + vec3(0.055, 0.031, 0.110) * 0.72;
	if (n == 253) c = vec3(0.039, 0.024, 0.078);
	if (n == 254) c = g > 0.79 ? vec3(1.0, 0.94, 0.78) : vec3(0.667, 0.667, 0.745);
	// WATER RUNS OFF HIM, DOWN: narrow streams, each from a ledge of its own (hide, gum, a tooth), torn as they fall; dark hide between them; white where they break
	if (run > 0.0 && flip < 0.5 && n != 255 && bare < 0.5) {
		vec3 S = vec3(0.0);
		float s = stream(q, vec2(corner.x, corner.y) + q, S);
		if (s > 0.0) c = mix(S, S * vec3(1.35, 1.12, 0.72) + vec3(0.10, 0.06, 0.0), smoothstep(0.15, 1.4, g));
		// (and at the water, foam, torn, where they strike it)
		float hf = 3.0 + 9.0 * run * h(vec2(floor(p.x / 6.0), floor(t * 7.0)));
		if (over < hf && h(vec2(floor(q.x / 3.0), floor(q.y / 2.0) + floor(t * 11.0))) > 0.50) c = over < hf * 0.5 ? vec3(0.871, 0.878, 0.769) : vec3(0.533, 0.604, 0.557);
	}
	float a = alpha;
	c = mix(c, c * vec3(1.16, 0.74, 0.80), inside);
	if (flip > 0.5) {
		if (n == 255) discard;
		c = c * 0.46 + vec3(0.125, 0.112, 0.225) * 0.54;
	} else if (n == 255) { c = vec3(1.0, 0.31, 0.541); a *= 0.47; }
	else {
		if (bare < 0.5 && over < 7.0) c *= 0.72;
		c = mix(c, vec3(1.0, 0.72, 0.5), hurt * step(0.5, float(tone >= 3)) * 0.5);
	}
	COLOR = vec4(c, a);
	}
}
