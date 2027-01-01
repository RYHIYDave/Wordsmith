shader_type canvas_item;
render_mode unshaded;
// THE MAGE'S ORB as it hangs: what she held between her fingers, grown: a ball of raw light, white at heart, wound round with bright threads that turn each their own way, before it and behind it. It swells as
// its next wave gathers and lets go. Dot by dot from numbers, five tones or nothing.
uniform vec2 size = vec2(80.0, 80.0);
uniform vec2 foot = vec2(40.0, 40.0);
uniform float t = 0.0;
// (how large, dots; 0 to 1 how near its next wave; 1 whole to 0 gone)
uniform float R = 15.0;
uniform float gather = 0.0;
uniform float seed = 0.0;
uniform vec4 tones[5] : source_color;
uniform float over = 1.0;

float hash(vec2 p) { p = fract(p * vec2(127.13, 311.71)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
void fragment() {
	vec2 p = floor(UV * size) + 0.5 - foot;
	float tone = -1.0, r = length(p), rr = R * (1.0 + 0.16 * gather * gather + 0.03 * sin(t * 17.0));
	float core = rr * (0.56 + 0.16 * gather);
	bool inside = r < rr;
	float z = inside ? sqrt(rr * rr - r * r) : 0.0;
	float front = -1.0, back = -1.0;
	if (inside) {
		for (int k = 0; k < 5; k++) {
			float n = float(k) + seed, a = t * (k % 2 == 0 ? 2.7 : -3.4) + n * 1.9, b = 0.5 + n * 1.31 + t * 0.9;
			vec3 up = vec3(cos(a) * sin(b), cos(b), sin(a) * sin(b));
			// (a thread runs out thin and begins again: a gap goes round with it)
			vec3 F = vec3(p, z) / rr, B = vec3(p, -z) / rr;
			float w = 1.25 / rr;
			if (abs(dot(F, up)) < w * (1.0 + 0.6 * sin(atan(F.y, F.x) + t * 6.0 + n))) { front = max(front, z > rr * 0.5 ? 4.0 : 3.0); }
			if (abs(dot(B, up)) < w) { back = 1.0; }
		}
	}
	if (r < core) { tone = r < core * (0.62 + 0.2 * gather) ? 4.0 : 3.0; }
	else if (inside) { tone = back > 0.0 ? back : (r > rr - 1.4 ? 2.0 : -1.0); }
	if (front > 0.0 && !(r < core * 0.62)) { tone = front; }
	// (loose ends of thread flung off it)
	for (int i = 0; i < 6; i++) {
		float n = float(i) + seed * 3.0, rate = 1.4 + hash(vec2(n, 1.0)), life = fract(t * rate + hash(vec2(n, 2.0))), cyc = floor(t * rate + hash(vec2(n, 2.0))), a = hash(vec2(n, cyc)) * 6.2832 + life * 1.6;
		vec2 e = abs(p - vec2(cos(a), sin(a)) * rr * (1.0 + 0.75 * life));
		float w = life < 0.5 ? 1.5 : 0.8;
		if (e.x < w && e.y < w) { tone = life < 0.5 ? 3.0 : 2.0; }
	}
	if (tone < -0.5) { discard; }
	COLOR = vec4(tones[int(tone + 0.5)].rgb, over);
}
