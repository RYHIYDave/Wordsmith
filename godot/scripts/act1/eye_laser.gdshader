// HIS PINK LASER (floor 10, eye_feast_draw.gd `_ray`; the owner, 25 December 2026: "A big laser that follows you"). Painted dot by dot in hard steps, seven tones from wine to white: a white
// heart, two strands wound round it, an edge that licks like fire, swells that run down it from his eye to the stone; a star where it leaves him, a crown of fire where it strikes.
// `load`: before it, his light drawn into his eye, and the thin line that shows where it will begin.
shader_type canvas_item;
render_mode unshaded;
uniform vec2 from;             // his eye and where it strikes, dots of this sheet
uniform vec2 to;
uniform float wide = 40.0;     // half how wide, dots
uniform float on = 0.0;        // 0: no beam; 1: all of it
uniform float load = 0.0;
uniform float t = 0.0;
varying vec2 at;
const vec3 HOT[8] = vec3[](vec3(0.231, 0.043, 0.239), vec3(0.400, 0.059, 0.353), vec3(0.624, 0.086, 0.463), vec3(0.871, 0.153, 0.588), vec3(1.000, 0.329, 0.698), vec3(1.000, 0.604, 0.827), vec3(1.000, 0.835, 0.933), vec3(1.000, 0.980, 0.992));
float h(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
float n2(vec2 p) {
	vec2 i = floor(p), f = p - i;
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y);
}
void vertex() { at = VERTEX; }
void fragment() {
	vec2 p = floor(at) + 0.5, d = to - from, q = p - from;
	float L = max(1.0, length(d));
	d /= L;
	float a = dot(q, d), v = dot(q, vec2(-d.y, d.x)), k = -1.0, halo = 0.0;
	if (on > 0.0) {
		float W = wide * on * mix(0.78, 1.10, clamp(a / L, 0.0, 1.0));
		float run = fract(a / 150.0 - t * 5.2);
		W *= 1.0 + 0.20 * smoothstep(0.0, 0.10, run) * (1.0 - smoothstep(0.10, 0.55, run));
		if (a > -4.0 && a < L) {
			float side = v < 0.0 ? 3.0 : 11.0;
			float edge = W * (0.74 + 0.36 * n2(vec2(a / 30.0 - t * 26.0, side)) + 0.20 * n2(vec2(a / 9.0 - t * 58.0, side * 3.0)));
			float r = abs(v) / edge;
			if (r < 1.0) {
				k = r < 0.24 ? 7.0 : r < 0.40 ? 6.0 : r < 0.56 ? 5.0 : r < 0.74 ? 4.0 : r < 0.90 ? 3.0 : 2.0;
				// (two strands wound round its heart, one before it, one behind)
				float s = a / 26.0 - t * 27.0, w0 = v / W;
				if (abs(w0 - 0.66 * sin(s)) < 0.10 + 0.05 * cos(s) && cos(s) > -0.2) k = cos(s) > 0.55 ? 7.0 : 6.0;
				else if (abs(w0 - 0.66 * sin(s + 0.55)) < 0.08 && cos(s) > -0.1 && r > 0.3) k = max(1.0, k - 2.0);
				if (abs(w0 + 0.60 * sin(s * 0.83 + 1.0)) < 0.07 && r > 0.34) k = max(2.0, k - 1.0);
			} else if (r < 1.22 && n2(vec2(a / 6.0 - t * 60.0, side * 5.0)) > 0.42) k = 1.0;
			halo = max(halo, 1.0 - (abs(v) - W) / (W * 1.5));
		}
		// (where it leaves him: a star of it over the whole of his eye)
		float c = atan(q.y, q.x), m = length(q * vec2(0.92, 1.12)) / (W * (1.28 + 0.34 * n2(vec2(c * 2.6 + 9.0, t * 24.0)) + 0.42 * pow(abs(sin(c * 3.0 + t * 7.0)), 7.0)));
		if (m < 1.0) k = max(k, m < 0.42 ? 7.0 : m < 0.58 ? 6.0 : m < 0.72 ? 5.0 : m < 0.86 ? 4.0 : 2.0);
		halo = max(halo, 1.55 - m);
		// (where it strikes: flat on the stone, and up from it in tongues)
		vec2 e = (p - to) * vec2(1.0, 2.0);
		float b = atan(e.y, e.x);
		m = length(e) / (W * (1.75 + 0.60 * n2(vec2(b * 2.4 + 5.0, t * 19.0)) + 0.35 * n2(vec2(b * 7.0, t * 31.0))));
		if (m < 1.0) k = max(k, m < 0.44 ? 7.0 : m < 0.60 ? 6.0 : m < 0.74 ? 5.0 : m < 0.86 ? 4.0 : m < 0.95 ? 3.0 : 1.0);
		halo = max(halo, 1.6 - m);
		float x = (p.x - to.x) / (W * 2.0), y = to.y + 5.0 - p.y;
		if (abs(x) < 1.0 && y > 0.0) {
			float tall = W * (3.4 * n2(vec2(p.x / 13.0 + 3.0, t * 13.0)) * (0.35 + 0.65 * abs(x)) + 0.4) * sqrt(1.0 - abs(x)), z = y / max(1.0, tall);
			// (within the pool it comes up out of what burns there, ragged: no edge straight across)
			if (z < 1.0) k = max(k, min(z < 0.30 ? 6.0 : z < 0.52 ? 5.0 : z < 0.74 ? 4.0 : z < 0.90 ? 3.0 : 1.0, m < 1.0 ? k + floor(max(0.0, y - W * 0.55 * n2(vec2(p.x / 7.0, t * 17.0))) / (W * 0.16)) : 7.0));
		}
	}
	if (load > 0.0) {
		float c = atan(q.y, q.x), R = 6.0 + 27.0 * load * load, m = length(q * vec2(0.92, 1.12)) / (R * (0.82 + 0.30 * n2(vec2(c * 3.0 + 9.0, t * 20.0))));
		if (m < 1.0) k = max(k, m < 0.45 ? 7.0 : m < 0.62 ? 6.0 : m < 0.80 ? 5.0 : 3.0);
		halo = max(halo, 1.5 * load - 0.7 * m);
		// (the line: thin, in lengths that run down it, quicker and quicker; a small ring of it where it will strike)
		if (a > R && a < L && abs(v) < (load > 0.72 ? 1.6 : 1.0) && fract(a / 26.0 - t * (2.0 + 5.0 * load)) < 0.30 + 0.5 * load) k = max(k, load > 0.72 && h(vec2(floor(t * 30.0), 3.0)) > 0.4 ? 6.0 : 4.0);
		vec2 e = (p - to) * vec2(1.0, 2.0);
		float g = length(e) - mix(58.0, 26.0, load);
		if (abs(g) < 2.2 && fract(atan(e.y, e.x) / 6.2831853 * 8.0 + t * 0.9) < 0.62) k = max(k, load > 0.72 ? 5.0 : 4.0);
	}
	if (k < 0.0) {
		// (its light in the air round it, in two steps, every second dot)
		if (halo > 0.32 && mod(p.x + p.y, 2.0) < 1.0) COLOR = vec4(HOT[3], halo > 0.72 ? 0.42 : 0.22);
		else discard;
	} else COLOR = vec4(HOT[int(k)], 1.0);
}
