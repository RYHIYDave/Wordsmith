shader_type canvas_item;
render_mode unshaded;
// THE MAGE'S NOVA, out of the floor where the butt of her staff struck it: a round wall of light runs out over the floor to the edge of what it strikes, highest as it leaves, its crest torn and toppling
// outward; behind it the floor is swept in streams, and the crack she made in it glows; two lower ones pulse after it (`pulse` 1, 2). Dot by dot from numbers, five tones or nothing.
// `part` 0: the near half of the walls and what stands up, among the figures, before her; 2: the far half of the walls, behind her; 1: what lies on the floor, under them.
uniform vec2 size = vec2(560.0, 360.0);
uniform vec2 foot = vec2(280.0, 220.0);
// (seconds since she struck; how far it reaches, tiles)
uniform float t = 0.1;
uniform float reach = 3.0;
uniform float seed = 0.0;
uniform int part = 0;
// (1: a wave of her Orb: one low wall, no crack, nothing straight up)
uniform int small = 0;
uniform vec4 tones[5] : source_color;
uniform float over = 1.0;

float hash(vec2 p) { p = fract(p * vec2(127.13, 311.71)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
// (noise round a ring, that meets itself)
float round_(float an, float many, float s) { return noise(vec2(cos(an), sin(an)) * many + s); }
vec2 on_floor(vec2 s) { return vec2(s.x / 64.0 + s.y / 32.0, s.y / 32.0 - s.x / 64.0); }

void fragment() {
	vec2 p = floor(UV * size) + 0.5 - foot;
	float tone = -1.0, clear = 1.0;
	if (part == 1) {
		vec2 f = on_floor(p);
		float r = length(f), an = atan(f.y, f.x), run = reach * (1.0 - pow(1.0 - clamp(t / 0.24, 0.0, 1.0), 2.2));
		if (r > reach + 0.1) { discard; }
		// (cracks out from where she struck: seven, each its own length, turning sharply)
		float cell = floor((an + seed) / 0.898), mid = (cell + 0.5) * 0.898 - seed, far = (0.9 + 1.5 * hash(vec2(cell, seed))) * min(1.0, t / 0.08);
		float off = (an - mid) * r - (noise(vec2(r * 3.4, cell + seed)) - 0.5) * 0.5 * smoothstep(0.0, 0.5, r), wide = 0.055 * (1.0 - r / max(far, 0.01)) * (1.0 - smoothstep(0.5, 1.15, t));
		if (small == 0 && r < far && abs(off) < wide + 0.018) {
			float hot = 1.0 - t / 0.6;
			tone = hot > 0.7 ? 4.0 : (hot > 0.4 ? 3.0 : (hot > 0.1 ? 2.0 : 1.0));
			clear = 1.0 - smoothstep(0.7, 1.15, t);
		} else if (r < run) {
			// (swept: streams running out after the wall; its light under all of it in two clean steps)
			float s = noise(vec2(an * 9.0 + seed, r * 2.4 - t * 15.0)), old = smoothstep(0.12, 0.5, t);
			if (s > 0.66 + 0.3 * old && r > 0.3) { tone = s > 0.84 ? 3.0 : 2.0; }
			else if (t < 0.34) { tone = 2.0; clear = (r > run - 0.9 ? 0.26 : 0.12) * (1.0 - t / 0.34); }
		}
	} else {
		for (int w = 0; w < (small == 1 ? 1 : 3); w++) {
			if (tone > -0.5) { break; }
			float at = t - float(w) * 0.17, less = w == 0 ? 1.0 : (w == 1 ? 0.6 : 0.42), life = w == 0 ? 0.42 : 0.34;
			if (at < 0.0 || at > life) { continue; }
			float k = at / life, R = reach * (w == 0 ? 1.0 : 0.86) * (1.0 - pow(1.0 - clamp(k * 1.25, 0.0, 1.0), 2.2));
			for (int q = 35; q >= 0; q--) {
				float z = float(q) * 2.0 + 0.5;
				if ((p.y + z < 0.0) != (part == 2)) { continue; }
				vec2 f = on_floor(p + vec2(0.0, z));
				float r = length(f), an = atan(f.y, f.x);
				float lip = round_(an, 2.6, seed + float(w) * 7.0 + t * 2.0) * 0.75 + round_(an, 7.0, seed - t * 5.0) * 0.5;
				float tall = (72.0 * (1.0 - 0.8 * k) + 4.0) * (0.34 + 0.74 * lip) * less * (small == 1 ? 0.30 : 0.82) * (w == 0 ? 1.0 : smoothstep(0.0, 0.12, k));
				if (z > tall) { continue; }
				float up = z / tall, thick = (small == 1 ? 0.55 : 1.0) * (0.20 + 0.26 * (1.0 - k)) * (1.0 - 0.6 * up);
				float d = R + up * up * 0.16 - r;
				if (d > 0.0 && d < thick) {
					float s = noise(vec2(an * 12.0 + seed, z * 0.1 - t * 10.0));
					tone = up > 0.90 ? 4.0 : (up > 0.70 ? (s > 0.64 ? 4.0 : 3.0) : (up > 0.36 ? (s > 0.6 ? 3.0 : 2.0) : (s > 0.56 ? 2.0 : 1.0)));
					if (s < 0.32) { tone = max(0.0, tone - 1.0); }
					// (it tears into flakes as it goes)
					if (k > 0.62 && round_(an, 9.0, seed + z * 0.05) < (k - 0.62) * 2.3) { tone = -1.0; continue; }
					break;
				}
			}
		}
		// (light straight up out of the floor round the staff, in the first moment)
		if (tone < -0.5 && t < 0.2 && small == 0 && part == 0) {
			float tall = 96.0 * (1.0 - pow(1.0 - t / 0.2, 2.0)), wide = (9.0 + 5.0 * noise(vec2(p.y * 0.12 + t * 30.0, seed))) * (1.0 - t / 0.2);
			if (p.y < 2.0 && p.y > -tall && abs(p.x) < wide * (1.0 + p.y / (tall * 1.3))) { tone = abs(p.x) < wide * 0.4 ? 4.0 : 3.0; }
		}
		// (splinters of light thrown up and out)
		for (int i = 0; i < (part == 2 ? 0 : (small == 1 ? 5 : 16)); i++) {
			float n = float(i) + seed * 11.0, a = hash(vec2(n, 1.0)) * 6.2832, v = 0.5 + 0.6 * hash(vec2(n, 2.0)), life = t / (0.3 + 0.25 * hash(vec2(n, 3.0)));
			if (life > 1.0) { continue; }
			vec2 g = vec2(cos(a), sin(a)) * reach * v * (1.0 - pow(1.0 - life, 2.0));
			vec2 e = p - (vec2((g.x - g.y) * 32.0, (g.x + g.y) * 16.0) - vec2(0.0, 150.0 * v * life * (1.0 - life)));
			float w = 2.6 * (1.0 - life) + 0.5;
			if (abs(e.x) < w * 0.6 && abs(e.y) < w * 1.5) { tone = life < 0.5 ? 4.0 : 3.0; }
		}
	}
	if (tone < -0.5) { discard; }
	COLOR = vec4(tones[int(tone + 0.5)].rgb, clear * over);
}
