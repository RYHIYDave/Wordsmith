shader_type canvas_item;
render_mode unshaded;
// WATER HE THROWS (act1/eye_feast_draw.gd `_gushes`): a sheet of it laid out along its way, UV.x from its head (0) to its tail (1), UV.y across; what is drawn in it goes along with the water
// itself. COLOR: r how old it is there, g what it is (0 out of his throat, 1 thrown up beside him), b how much of his light is in it, a its number. The swamp's own colours, in hard steps;
// where it is thin it is light, for the evening and his gold come through it; the older the more it is torn, and at last it is drops.
const vec3 DUSK[7] = vec3[](vec3(0.114, 0.102, 0.216), vec3(0.165, 0.149, 0.286), vec3(0.227, 0.208, 0.361), vec3(0.302, 0.282, 0.443), vec3(0.420, 0.396, 0.557), vec3(0.588, 0.565, 0.710), vec3(0.808, 0.796, 0.890));
const vec3 GOLD[7] = vec3[](vec3(0.243, 0.165, 0.176), vec3(0.400, 0.282, 0.173), vec3(0.549, 0.384, 0.188), vec3(0.698, 0.494, 0.212), vec3(0.871, 0.647, 0.259), vec3(0.988, 0.816, 0.408), vec3(1.000, 0.945, 0.737));
varying vec4 it;

void vertex() {
	it = COLOR;
}

float h(vec2 p) {
	return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float n(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y);
}

void fragment() {
	float e = UV.x, s = UV.y * 2.0 - 1.0, u = it.r, no = floor(it.a * 40.0 + 0.5) * 3.7, m = 0.0, l = 0.0;
	if (it.g < 0.5) {
		// (drawn out along its way: strands, and strands in the strands)
		float a = 0.46 * n(vec2(s * 5.0 + no, e * 2.6 + no)) + 0.32 * n(vec2(s * 15.0 + no * 2.0, e * 4.5)) + 0.22 * n(vec2(s * 38.0 + no, e * 11.0 + 4.0));
		// (as it shoots up it is one swirling body, as the water it comes out of; falling it is drawn out into strands)
		float w_ = s + 0.35 * (n(vec2(e * 9.0 + no, s * 1.5)) - 0.5);
		float b = 0.52 * n(vec2(w_ * 2.6 + no, e * 9.0 + no)) + 0.31 * n(vec2(w_ * 6.0 + no * 2.0, e * 21.0)) + 0.17 * n(vec2(w_ * 13.0 + no, e * 44.0 + 4.0));
		a = mix(b, a, smoothstep(0.30, 0.62, u));
		float low = it.g * 2.2;          // (how near it is to where it breaks out of the water: there it is torn into it)
		float body = (1.0 - pow(abs(s), 2.6)) * smoothstep(0.0, 0.16, e) * smoothstep(1.0, 0.58, e);
		m = body * (1.05 - 0.46 * u) + (a - 0.5) * (0.80 + 1.7 * u) - 0.55 * smoothstep(0.45, 1.0, abs(s)) * n(vec2(s * 5.0 + no, e * 27.0 - no)) * smoothstep(0.6, 0.2, u) - 0.16 - 0.36 * u * u - low * (0.25 + 1.6 * n(vec2(s * 9.0 + no, e * 30.0)));
		float thin = 1.0 - smoothstep(0.0, 0.30, m);
		l = 0.06 + 0.42 * thin * thin + 1.25 * (a - 0.47) + 0.12 * smoothstep(0.1, -0.9, s);
	} else {
		// (thrown up: spray, thin fingers of it far apart, each as high as it will, falling into drops from their ends; light, for the evening comes through it)
		float high = 1.0 - e, x = s * 17.0 + 1.6 * n(vec2(high * 2.0, no)) + no, f = 0.45 * n(vec2(s * 4.0 + no, 1.0)) + 0.55 * n(vec2(x, 5.0));
		float a = 0.55 * n(vec2(x * 1.9, high * 5.0 - u * 2.0 + no)) + 0.45 * n(vec2(x * 4.1, high * 13.0 - no));
		m = (-0.16 + 1.42 * f) * (1.0 - 0.75 * s * s) * (1.0 - 0.25 * u) - high * 0.74 + (a - 0.5) * (0.35 + 1.6 * high + 1.1 * u) - 0.36 * u * u;
		m -= (0.35 + 0.9 * n(vec2(s * 23.0 + no, 3.0))) * smoothstep(0.74, 1.0, e);
		l = 0.34 + 0.34 * high + 1.1 * (a - 0.5) + 0.20 * (1.0 - smoothstep(0.0, 0.12, m));
	}
	if (m < 0.0) discard;
	int k = clamp(int(floor(l * 7.0)), 0, 5);
	if (m < 0.026 && l > 0.16) k = 6;
	float g = it.b * (it.g < 0.5 ? 0.42 + 1.05 * l + 0.40 * smoothstep(0.35, 0.0, u) + 0.35 * (1.0 - smoothstep(0.0, 0.3, m)) : 0.24 + 0.9 * l);
	if (it.g < 0.5) k = clamp(k + int(it.b * 1.7 * smoothstep(0.30, 0.02, u) + 0.9 * n(vec2(s * 21.0 + no, e * 40.0)) * smoothstep(0.0, 0.3, it.b)), 0, 6);
	COLOR = vec4(g > 0.62 ? GOLD[min(6, k + 1)] : g > 0.40 ? mix(DUSK[k], GOLD[k], 0.62) : g > 0.22 ? mix(DUSK[k], GOLD[k], 0.28) : DUSK[k], 1.0);
}
