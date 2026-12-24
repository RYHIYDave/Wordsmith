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
uniform float line = 0.0;      // (where the water is, in the world)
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
vec3 tone_of(int row, int light, int tone) { return texelFetch(inks, ivec2(light * 9 + tone, row), 0).rgb; }
void vertex() { dot_ = UV; world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 q = floor(dot_);
	float up = max(0.0, -(corner.y + q.y) + 25.0);
	q.x -= floor(sway * up * smoothstep(0.0, 260.0, up) + 0.5);
	float down = 0.0;
	if (flip > 0.5) {
		down = floor(world.y - line);
		if (down < 0.0 || (pool.w > 0.1 && length((world - pool.xy) / vec2(120.0, 66.0)) < 1.0)) discard;
		q.x += floor(2.4 * sin(down * 0.44 + t * 1.3) * (0.6 + down * 0.012) + 1.7 * sin(down * 0.15 + 1.0 + t) + 0.5);
	}
	if (q.x < 0.0 || q.y < 0.0 || q.x >= part.z || q.y >= part.w) discard;
	int n = int(texelFetch(TEXTURE, ivec2(part.xy + q), 0).r * 255.0 + 0.5);
	if (n == 0) discard;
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
	vec3 N = vec3(floor(L.x / 16.0), mod(L.x, 16.0), 0.0) / 11.0 * 2.0 - 1.0;
	N.z = sqrt(max(0.0, 1.0 - N.x * N.x - N.y * N.y));
	float g = 0.0, wet = 0.0;
	if (eye.w > 0.01) {
		// (across, up and toward the camera: as the normal is told)
		vec3 v = (eye.xyz - p) / LEN;
		vec3 w = vec3(v.x, v.y * C30 - v.z * 0.5, v.y * 0.5 + v.z * C30);
		float d2 = max(0.4, dot(w, w));
		w /= sqrt(d2);
		float far = clamp(sqrt(d2) / 9.0 - 0.6, 0.0, 1.0);
		float open = mix(L.z / 7.0, 0.8, far);
		g = log2(1.0 + 9.0 * 65.86 * max(0.0, dot(N, w)) / d2 * open * eye.w) / 6.3;
		wet = pow(max(0.0, dot(N, normalize(w + vec3(0.0, 0.0, 1.0)))), 60.0) * g;
	}
	int zone = g > 0.70 ? 3 : g > 0.48 ? 2 : g > 0.16 ? 1 : 0;
	int lift = g > 0.70 ? 3 : g > 0.48 ? 2 : g > 0.16 ? 1 : 0;
	if (row == white || row == white + 1) { zone = 0; lift = 0; wet = 0.0; }
	vec3 c = tone_of(ink + row, zone, min(8, tone + lift));
	if (wet > 0.45 && !lined) c = vec3(1.0, 0.91, 0.70);
	if (lined) c = c * 0.28 + vec3(0.055, 0.031, 0.110) * 0.72;
	if (n == 253) c = vec3(0.039, 0.024, 0.078);
	if (n == 254) c = g > 0.48 ? vec3(1.0, 0.94, 0.78) : vec3(0.667, 0.667, 0.745);
	float a = alpha;
	c = mix(c, c * vec3(1.16, 0.74, 0.80), inside);
	if (flip > 0.5) {
		if (n == 255 || h(vec2(floor(down / 3.0), floor(t * 2.0 + floor(down / 3.0) * 0.31))) > 1.16 - down / 330.0) discard;
		c = c * 0.46 + vec3(0.125, 0.112, 0.225) * 0.54;
	} else if (n == 255) { c = vec3(1.0, 0.31, 0.541); a *= 0.47; }
	else {
		if (bare < 0.5 && over < 7.0) c *= 0.72;
		c = mix(c, vec3(1.0, 0.72, 0.5), hurt * step(0.5, float(tone >= 3)) * 0.5);
	}
	COLOR = vec4(c, a);
}
