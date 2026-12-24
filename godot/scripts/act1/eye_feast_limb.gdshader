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
	VERTEX = mid + vec2(p.x, p.z * 0.5 - p.y * C30) * K - MODEL_MATRIX[3].xy;
}

float h(vec2 p) {
	return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void fragment() {
	float over = at.y - sea - 2.2 * (h(vec2(floor(at.x / 5.0), 3.0)) - 0.4);
	if (over < 0.0 || away < 0.02) discard;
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
		if (rim < 0.12 + 0.12 * bit && dot(r, SUN) > 0.05 && bit > 0.3) c = rim < 0.06 + 0.05 * bit ? vec3(0.70, 0.74, 0.86) : vec3(0.40, 0.42, 0.60);
		else if (dot(r, normalize(SUN + CAM)) > 0.972 && t >= 2 && h(floor(vec2(along * 75.0, lay.x))) > 0.6) c = vec3(0.60, 0.63, 0.78);
	}
	if (over < 2.4 && h(floor(at.xz / vec2(7.0, 9.0))) > 0.25) c = mix(c, h(floor(at.xz / vec2(7.0, 9.0))) > 0.8 ? vec3(1.0, 0.88, 0.48) : vec3(0.81, 0.55, 0.13), gold);
	else if (over < 14.0) c = c * 0.75 + vec3(0.15, 0.09, 0.02) * gold;
	COLOR = vec4(mix(c, vec3(1.0, 0.72, 0.5), hurt * (t >= 2 ? 0.75 : 0.3) * step(abs(along - hurt_at) + 0.02 * h(floor(lay * 0.7)), 0.085)), 1.0);
}
