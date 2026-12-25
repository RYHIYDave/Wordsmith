// WHAT WAS IN HIS EYE, wherever it is seen (eye_feast_room.gdshader the flood, eye_feast_shin.gdshader what stands in it, eye_feast_gush.gdshader the gush): painted as the
// water is that he lifts (fen_water.gd): it has a height, fine lines follow its flow and bend with it, light on the crests, deep brown in the hollows. Goo, slow.
// `p` a place on it, across and toward us; `e` how far in from its edge; `fall` where the gush strikes it, and how hard: rings run out from there.
uniform sampler2D grain : filter_linear, repeat_enable;
uniform sampler2D strokes : filter_nearest, repeat_enable;
const vec3 AMBER[9] = vec3[](vec3(0.125, 0.047, 0.063), vec3(0.204, 0.078, 0.063), vec3(0.298, 0.133, 0.059), vec3(0.420, 0.212, 0.059), vec3(0.545, 0.314, 0.067), vec3(0.671, 0.431, 0.098), vec3(0.796, 0.561, 0.169), vec3(0.890, 0.671, 0.310), vec3(0.975, 0.855, 0.565));
float gn(vec2 p) { return texture(grain, (floor(p) + smoothstep(0.0, 1.0, fract(p)) + 0.5) / 64.0).r; }
float slow(vec2 p) { return 0.62 * gn(p) + 0.38 * gn(p * 2.03 + 11.0); }
/** Its height at a place, and which way it leans to the light. */
vec2 swells(vec2 p, vec3 fall, float t) {
	vec2 v = p * vec2(0.021, 0.040) + vec2(t * 0.10, -t * 0.07);
	float h = slow(v), hx = slow(v + vec2(0.22, 0.0)), hy = slow(v + vec2(0.0, 0.22));
	float d = length(p - fall.xy), wave = fall.z * exp(-d * 0.0085);
	float a = d * 0.17 - t * 8.0 + 2.0 * h;
	return vec2(h + 0.10 * wave * sin(a), 2.3 * (hx - h) + 1.5 * (hy - h) + 0.75 * wave * cos(a));
}
vec3 amber(vec2 p, float e, float t, vec3 fall, out float o) {
	vec2 w = swells(p, fall, t);
	vec3 T = texture(strokes, (floor(vec2(p.x * 2.0 + t * 9.0 + 20.0 * w.x, p.y + 13.0 * w.x)) + 0.5) / vec2(1024.0, 512.0)).rgb;
	// (the lines only break the light, they are not drawn round the swells: closed rings of them are the grain of wood)
	float up = smoothstep(-0.02, 0.62, w.y), line = T.r * 2.0 - 1.0;
	o = 0.62 * line + 1.5 * w.y;
	float k = 0.36 + 0.13 * line + 0.24 * w.y + up * (0.24 + 0.34 * line) + 0.10 * (T.b - 0.5) - 0.13 * smoothstep(40.0, -230.0, p.y) + 0.12 * (1.0 - smoothstep(3.0, 26.0, e));
	vec3 c = AMBER[clamp(int(k * 9.0), 0, 8)];
	// (bits of the white and of skin drift in it)
	vec2 q = p + vec2(-t * 5.0, 3.0 * sin(t + p.x * 0.02)), cell = floor(q / vec2(34.0, 30.0));
	float id = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453), id2 = fract(id * 57.3);
	if (id > 0.80 && e > 9.0) {
		vec2 b = q - (cell + 0.3 + 0.4 * vec2(id2, fract(id2 * 31.7))) * vec2(34.0, 30.0);
		b = vec2(b.x * cos(id * 40.0 + t * 0.3) + b.y * 0.5 * sin(id * 40.0 + t * 0.3), b.y * 0.5 * cos(id * 40.0) - b.x * sin(id * 40.0) * 0.6);
		float r = length(b * vec2(1.35, 1.6)) + 1.6 * (gn(b * 0.9 + id * 60.0) - 0.5);
		if (r < 1.5 + 2.3 * id2) c = id2 > 0.45 ? (b.y < -0.2 ? vec3(0.890, 0.812, 0.667) : vec3(0.690, 0.561, 0.424)) : (b.y < -0.2 ? vec3(0.557, 0.255, 0.267) : vec3(0.337, 0.133, 0.196));
	}
	return c;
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
