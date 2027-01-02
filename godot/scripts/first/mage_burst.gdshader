shader_type canvas_item;
render_mode unshaded;
// WHERE THE MAGE'S POWER BREAKS: a crown of torn tongues thrown open round a point in the air, most of it the way the blow went. It opens at once, tears into flakes and is gone.
// Dot by dot from numbers, five tones or nothing. `kind`: 0 on a foe, 1 at the end of a comet's way (low and wide, over the floor), 2 at her staff as she casts (a cone before it).
uniform vec2 size = vec2(240.0, 200.0);
uniform vec2 foot = vec2(120.0, 120.0);
// (the way it went, on the floor, in tiles: one long)
uniform vec2 way = vec2(1.0, 0.0);
// (0 to 1 through its life; how far it reaches, dots; how high over the floor its middle is)
uniform float k = 0.3;
uniform float reach = 46.0;
uniform float high = 24.0;
uniform float seed = 0.0;
uniform int kind = 0;
uniform vec4 tones[5] : source_color;
uniform float over = 1.0;

float hash(vec2 p) { p = fract(p * vec2(127.13, 311.71)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
void fragment() {
	vec2 p = floor(UV * size) + 0.5 - foot + vec2(0.0, high);
	vec2 w = vec2((way.x - way.y) * 32.0, (way.x + way.y) * 16.0), fw = w / max(length(w), 0.001);
	float tone = -1.0, clear = 1.0;
	// (out fast, then hanging)
	float open = 1.0 - pow(1.0 - clamp(k * 1.5, 0.0, 1.0), 3.0);
	vec2 q = p - fw * reach * (kind == 0 ? 0.42 : 0.2) * open;
	if (kind == 1) { q.y *= 1.75; }
	float r = length(q), an = atan(q.y, q.x), ahead = r > 0.01 ? dot(q / r, fw) : 0.0;
	// (each tongue its own length: eleven or so round it, no two alike)
	float cell = an * 1.75 + seed * 5.0;
	float tongue = noise(vec2(cell * 1.6, seed)) * 0.62 + noise(vec2(cell * 3.7, seed + 9.0)) * 0.38;
	float lean = kind == 2 ? smoothstep(0.25, 0.95, ahead) : 0.62 + 0.38 * ahead;
	float far = reach * open * lean * (0.32 + 1.05 * tongue);
	// (hollow from within as it goes)
	float hollow = reach * smoothstep(0.22, 1.0, k) * (0.45 + 0.75 * noise(vec2(cell * 2.3 + 4.0, seed * 3.0)));
	float torn = noise(q * 0.16 + vec2(seed * 3.0, -k * 5.0));
	if (r < far && r > hollow && torn > k * 1.15 - 0.32) {
		float hot = (1.0 - r / max(far, 1.0)) * 1.1 + 0.62 - k * 1.25 + (torn - 0.5) * 0.4;
		tone = hot > 0.95 ? 4.0 : (hot > 0.6 ? 3.0 : (hot > 0.3 ? 2.0 : (hot > 0.0 ? 1.0 : 0.0)));
	}
	// FLAKES thrown out ahead of it
	for (int i = 0; i < 12; i++) {
		float n = float(i) + seed * 13.0, a = (hash(vec2(n, 1.0)) - 0.5) * (kind == 2 ? 1.7 : 4.4), v = 0.6 + 0.95 * hash(vec2(n, 2.0));
		vec2 d = vec2(fw.x * cos(a) - fw.y * sin(a), fw.x * sin(a) + fw.y * cos(a));
		vec2 at = d * reach * v * (1.0 - pow(1.0 - k, 2.2)) * vec2(1.0, kind == 1 ? 0.6 : 0.85) + vec2(0.0, k * k * 26.0 - 8.0 * k);
		// (a sliver lying the way it flies, not a square)
		vec2 e = p - at;
		float al = abs(dot(e, d)), ac = abs(dot(e, vec2(-d.y, d.x))), big = (1.0 - k) * (2.0 + 3.6 * hash(vec2(n, 3.0)));
		if (al < big * 1.5 && ac < max(0.6, big * 0.42 * (1.0 - al / (big * 1.6)))) { tone = k < 0.4 ? 4.0 : (k < 0.72 ? 3.0 : 2.0); }
	}
	if (tone < -0.5) { discard; }
	COLOR = vec4(tones[int(tone + 0.5)].rgb, clear * over);
}
