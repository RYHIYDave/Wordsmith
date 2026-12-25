// WHAT WAS IN HIS EYE, wherever it is seen (eye_feast_room.gdshader the flood, eye_feast_shin.gdshader what stands in it, eye_feast_gush.gdshader the gush): deep and
// smooth, thick as honey; long slow lights on it. `p` a place on it, across and toward us; `e` how far in from its edge, in the same lengths.
uniform sampler2D grain : filter_linear, repeat_enable;
const vec3 AMBER[9] = vec3[](vec3(0.196, 0.055, 0.098), vec3(0.282, 0.082, 0.098), vec3(0.376, 0.118, 0.090), vec3(0.471, 0.161, 0.082), vec3(0.573, 0.216, 0.078), vec3(0.690, 0.298, 0.082), vec3(0.824, 0.420, 0.110), vec3(0.961, 0.655, 0.255), vec3(1.0, 0.890, 0.612));
float gn(vec2 p) { return texture(grain, (floor(p) + smoothstep(0.0, 1.0, fract(p)) + 0.5) / 64.0).r; }
float slow(vec2 p) { return 0.62 * gn(p) + 0.38 * gn(p * 2.03 + 11.0); }
vec3 amber(vec2 p, float e, float t) {
	vec2 w = p + vec2(16.0 * (slow(p * vec2(0.010, 0.022) + t * 0.05) - 0.5), 20.0 * (slow(p * vec2(0.008, 0.017) + 7.0 - t * 0.04) - 0.5));
	float body = slow(vec2(w.x * 0.0060 + t * 0.03, w.y * 0.026));
	// (at its edge it is thin, and the light comes through)
	float k = 3.1 + 2.2 * smoothstep(0.30, 0.74, body) + 1.6 * (1.0 - smoothstep(4.0, 46.0, e));
	// (long lights that lie across it and go slowly)
	float a = abs(slow(vec2(w.x * 0.0085 - t * 0.045, w.y * 0.050 + 3.0)) - 0.50), on = smoothstep(0.42, 0.66, slow(vec2(w.x * 0.011 + 5.0, w.y * 0.02 - t * 0.05)));
	k += on * (a < 0.012 ? 2.6 : a < 0.030 ? 1.2 : 0.0);
	if (e < 1.1) k = 1.0;
	else if (e < 3.4) k = 7.6;
	else if (e < 5.0) k = 6.0;
	return AMBER[clamp(int(k), 0, 8)];
}
/** How far a place lies within the flood: it runs out from where it fell, and stands within his walls, level: one line round it. */
float flood(vec2 p, vec4 spilt, float t) {
	vec2 d = p - spilt.xy;
	vec2 n = d / max(1.0, length(d));
	float r = spilt.z * (0.80 + 0.22 * gn(n * 1.7 + 9.0) + 0.14 * gn(n * 4.3 + 23.0)) - length(d);
	vec2 q = p / vec2(338.0 + 1.1 * spilt.w, 236.0 + 1.1 * spilt.w);
	// (his walls are folds: it goes into them and round them)
	vec2 g = q / max(0.01, length(q));
	float wall = 1.0 - length(q) + 0.17 * (gn(g * 1.9 + 20.0) - 0.5) + 0.075 * (gn(g * 5.7 + 31.0) - 0.5) + 0.03 * (gn(g * 15.0 + 7.0) - 0.5);
	return min(r, wall * 240.0);
}
