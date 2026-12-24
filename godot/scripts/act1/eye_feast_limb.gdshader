// THE DROWNED EYE'S ARMS AND HIS TONGUE (floor 10, eye_feast_draw.gd): the painter's own flat pieces (src/art/eye_bog.ts `arm`, laid out straight and baked
// into assets/eye_feast/limb.bin), bent dot by dot along 33 joints. Each piece keeps its one tone by the painter's light; its lit edge a line of light, its
// other edges dark; cut off at the water. VERTEX: how far along it, how far down its under side; UV: how far across, how near its piece's middle; COLOR: the
// piece's way out (down, across, along) and its stuff and tone.
shader_type canvas_item;
render_mode unshaded;
uniform vec4 J[33];
uniform vec3 D[33];
uniform sampler2D ramps : filter_nearest;
uniform vec2 mid = vec2(0.0);
uniform float sea = -24.0;
uniform float hurt = 0.0;
uniform float hurt_at = 1.0;
uniform float gold = 1.0;
uniform float wet = 0.0;
// (1: himself upside down in the water, act1/fen_water.gd)
uniform float flip = 0.0;
uniform float clock = 0.0;
varying float shown;
const float K = 1.202;
const float C30 = 0.8660254;
const vec3 SUN = vec3(-0.6212, 0.6613, 0.4208);
const vec3 CAM = vec3(0.0, 0.5, 0.8660254);
varying flat int tone;
varying flat int stuff;
varying flat float away;
varying float near;
varying vec3 at;
varying vec2 lay;
varying float along;
varying vec3 way;

// (NOTHING THROUGH AN EDGE: what of him lies lower than the stone's top is hidden where the stone is before it; not where it is bitten away)
uniform float edges = 0.0;
uniform int bitten = 0;
uniform vec4 bites[4];
uniform vec4 isle = vec4(0.0);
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

/** Whether the stone is under a place. */
bool on_stone(vec2 p) {
	if (abs(p.x) > 319.0 || abs(p.y) > 206.0) return false;
	vec2 q = p / 37.6470588 + vec2(8.5, 5.5);
	for (int i = 0; i < min(bitten, 4); i++) if (out_of(bites[i], q) < 0.0) return false;
	return !(isle.z > 0.0 && out_of(isle, q) > 0.0);
}

void vertex() {
	float u = clamp(VERTEX.x, 0.0, 1.0) * 32.0;
	int i = min(31, int(u));
	float f = u - float(i);
	vec4 c = mix(J[i], J[i + 1], f);
	vec3 w = normalize(J[i + 1].xyz - J[i].xyz);
	if (i < 31 && f > 0.5) w = normalize(mix(w, normalize(J[i + 2].xyz - J[i + 1].xyz), f - 0.5));
	vec3 d = mix(D[i], D[i + 1], f);
	d = normalize(d - w * dot(d, w));
	vec3 x = cross(w, d);
	// (past its ends it goes on straight)
	vec3 p = c.xyz + c.w * (VERTEX.y * d + UV.x * x);
	way = VERTEX.y * d + UV.x * x;
	// (what hangs from him hangs, however he holds the arm)
	p.y -= wet * c.w * 0.75 * pow(max(0.0, length(way) - 1.2), 1.4);
	// (what lies on the stone is pressed flat by it, never into it)
	// (and beside its wall it is pressed flat by that: drawn in toward its own middle till it is out of the stone)
	if (edges > 0.5 && p.y < 0.0 && on_stone(p.xz)) {
		if (c.y > 0.0) p.y = 0.0;
		else for (int k = 0; k < 8 && on_stone(p.xz); k++) p.xz = c.xz + (p.xz - c.xz) * (k < 7 ? 0.7 : 0.0);
	}
	vec3 n0 = COLOR.rgb * 2.0 - 1.0;
	vec3 n = normalize(n0.x * d + n0.y * x + n0.z * w);
	int code = int(COLOR.a * 255.0 + 0.5);
	stuff = code / 6;
	float lit = dot(n, SUN);
	int t = lit > 0.9 ? 5 : lit > 0.7 ? 4 : lit > 0.44 ? 3 : lit > 0.12 ? 2 : 1;
	// (where it turns under itself it lies in its own shade)
	if (n.y < -0.35) t -= 1;
	tone = clamp(t + code % 6 - 3, 0, 6);
	near = UV.y;
	along = VERTEX.x;
	lay = vec2(UV.x * 7.0, VERTEX.x * 90.0);
	at = p;
	// (all three corners of a piece speak with one voice: the last)
	away = dot(n, CAM);
	if (flip > 0.5) p.y = 2.0 * sea - p.y;
	VERTEX = mid + vec2(p.x, p.z * 0.5 - p.y * C30) * K - MODEL_MATRIX[3].xy;
	if (flip > 0.5) VERTEX.x += sin(VERTEX.y * 0.21 + clock * 1.9) * min(9.0, 2.0 + (sea - p.y) * 0.05);
	shown = VERTEX.y;
}

float h(vec2 p) {
	return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void fragment() {
	float over = at.y - sea - 2.2 * (h(vec2(floor(at.x / 5.0), 3.0)) - 0.4);
	if (over < 0.0 || away < 0.02) discard;
	if (edges > 0.5 && flip < 0.5 && behind(at)) discard;
	if (flip > 0.5) {
		float r = floor(over * C30 * K / 4.0);
		if (h(vec2(r, floor(clock * 2.0 + r * 0.31))) > 1.1 - over / 190.0) discard;
		COLOR = vec4(tone < 3 ? vec3(0.008, 0.016, 0.022) : tone < 5 ? vec3(0.050, 0.075, 0.085) : vec3(0.105, 0.135, 0.140), 1.0);
	} else {
	int t = tone;
	vec2 g = vec2(dFdx(near), dFdy(near));
	float l = length(g);
	if (l > 0.0001 && near < 0.98) {
		float off = near / l;
		// (its edge toward the light, up and to the left, is lit; the others go dark)
		float to = dot(-g / l, normalize(vec2(-0.7, -0.75)));
		if (off < 1.25) t = to > 0.35 ? (t >= 3 ? min(6, t + 1) : t) : max(0, t - 2);
	}
	if (h(floor(vec2(lay.x * 2.0, lay.y * 0.25)) + float(stuff)) > 0.72 && h(floor(lay * vec2(2.0, 1.1))) > 0.45) t = max(0, t - 1);
	vec3 c = texelFetch(ramps, ivec2(t, stuff), 0).rgb;
	// (he comes out of the water: along the side to the light a wet edge, broken where bark stands off it; and glints down his back)
	if (wet > 0.0 && stuff != 2) {
		vec3 r = normalize(way);
		float rim = dot(r, CAM);
		float bit = h(floor(vec2(along * 130.0, 1.0)));
		if (rim < 0.12 + 0.12 * bit && dot(r, SUN) > 0.05 && bit > 0.3) c = rim < 0.06 + 0.05 * bit ? vec3(0.62, 0.72, 0.69) : vec3(0.35, 0.44, 0.43);
		else if (dot(r, normalize(SUN + CAM)) > 0.972 && t >= 2 && h(floor(vec2(along * 75.0, lay.x))) > 0.6) c = vec3(0.52, 0.61, 0.58);
	}
	if (over < 2.4 && h(floor(at.xz / vec2(7.0, 9.0))) > 0.25) c = mix(c, h(floor(at.xz / vec2(7.0, 9.0))) > 0.8 ? vec3(1.0, 0.88, 0.48) : vec3(0.81, 0.55, 0.13), gold);
	else if (over < 14.0) c = c * 0.75 + vec3(0.15, 0.09, 0.02) * gold;
	COLOR = vec4(mix(c, vec3(1.0, 0.72, 0.5), hurt * (t >= 2 ? 0.75 : 0.3) * step(abs(along - hurt_at) + 0.02 * h(floor(lay * 0.7)), 0.085)), 1.0);
	}
}
