shader_type canvas_item;
render_mode unshaded;
// THE MAGE'S BEAM, from the crystal of her staff to where it is stopped: more than the staff can carry. A white heart that beats, torn flames of it along both sides racing outward, two threads wound round it;
// a ragged crown where it leaves the crystal, and where it ends it breaks and splashes back. Dot by dot from numbers, five tones or nothing.
uniform vec2 size = vec2(600.0, 320.0);
// (in the picture: where it leaves her, where it ends)
uniform vec2 from = vec2(40.0, 160.0);
uniform vec2 to = vec2(560.0, 160.0);
uniform float t = 0.0;
// (half as broad as it strikes, dots; 0 just begun to 1 whole, and back as it dies)
uniform float half_ = 11.0;
uniform float on = 1.0;
uniform float seed = 0.0;
uniform int jag = 0;
uniform vec4 tones[5] : source_color;
uniform float over = 1.0;

float hash(vec2 p) { p = fract(p * vec2(127.13, 311.71)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
void fragment() {
	vec2 p = floor(UV * size) + 0.5;
	vec2 d = to - from;
	float L = max(length(d), 1.0);
	vec2 ax = d / L, ac = vec2(-ax.y, ax.x), r = p - from;
	float s = dot(r, ax), c = dot(r, ac);
	float tone = -1.0;
	float beat = 0.88 + 0.12 * sin(t * 46.0) + 0.1 * (noise(vec2(t * 21.0, seed)) - 0.5);
	float W = half_ * beat * on;
	if (s > -6.0 && s < L + 4.0) {
		// (it leaves the crystal narrow and is whole a little way on; it never lies quite still)
		float open = smoothstep(-6.0, 34.0, s) * 0.72 + 0.28, sway = (noise(vec2(s * 0.02 - t * 9.0, seed)) - 0.5) * 5.0 * smoothstep(20.0, 120.0, s);
		if (jag == 1) { sway += (noise(vec2(floor(s / 14.0), floor(t * 24.0))) - 0.5) * 9.0; }
		float cc = c - sway, w = W * open;
		float torn = noise(vec2(s * 0.045 - t * 27.0, abs(cc) * 0.16 + (cc > 0.0 ? 5.0 : 0.0) + seed)) * 0.7 + noise(vec2(s * 0.13 - t * 40.0, cc * 0.4)) * 0.3;
		float e = abs(cc) / max(w, 0.5);
		float heat = 1.55 - e * (1.18 - 0.55 * torn) - 0.1;
		if (e < 0.34) { tone = 4.0; }
		else if (heat > 0.95) { tone = torn > 0.52 ? 4.0 : 3.0; }
		else if (heat > 0.66) { tone = torn > 0.5 ? 3.0 : 2.0; }
		else if (heat > 0.42) { tone = torn > 0.55 ? 2.0 : 1.0; }
		// (two threads wound round it, before it and behind it)
		for (int k = 0; k < 2; k++) {
			float a = s * 0.075 - t * 30.0 + float(k) * 3.14159, y = sin(a) * w * 1.35, before = cos(a);
			if (abs(cc - y) < 1.3 && (before > 0.0 || tone < -0.5)) { tone = before > 0.0 ? (before > 0.6 ? 4.0 : 3.0) : 1.0; }
		}
	}
	// (the crown at the crystal: torn tongues, most of them the way it goes)
	{
		float rr = length(r), an = atan(c, s), far = (13.0 + 20.0 * noise(vec2(an * 3.2 + seed, floor(t * 20.0)))) * on * (0.66 + 0.34 * cos(an));
		if (rr < far) { float h = 1.0 - rr / far; tone = max(tone, h > 0.5 ? 4.0 : (h > 0.24 ? 3.0 : 2.0)); }
	}
	// (where it ends it breaks: a burst that is another each moment, thrown back and up)
	{
		vec2 q = p - to;
		q.y *= 1.15;
		float rr = length(q), an = atan(q.y, q.x), far = (17.0 + 27.0 * noise(vec2(an * 2.9 + seed * 3.0, floor(t * 24.0)))) * on;
		if (rr < far) { float h = 1.0 - rr / far; tone = max(tone, h > 0.55 ? 4.0 : (h > 0.28 ? 3.0 : (h > 0.1 ? 2.0 : 1.0))); }
	}
	for (int i = 0; i < 16; i++) {
		float n = float(i) + seed * 7.0, rate = 2.6 + 2.0 * hash(vec2(n, 1.0)), life = fract(t * rate + hash(vec2(n, 2.0))), cyc = floor(t * rate + hash(vec2(n, 2.0)));
		vec2 at;
		if (i < 9) {
			float a = hash(vec2(n, cyc)) * 6.2832;
			at = to + vec2(cos(a), sin(a) * 0.8) * (52.0 * life) - ax * 26.0 * life + vec2(0.0, 30.0 * life * life - 22.0 * life);
		} else {
			at = from + ax * L * fract(hash(vec2(n, cyc)) + life * 0.3) + ac * (hash(vec2(n, cyc + 5.0)) < 0.5 ? -1.0 : 1.0) * (W + 22.0 * life);
		}
		vec2 e = abs(p - at);
		float w = life < 0.5 ? 1.6 : 0.8;
		if (e.x < w && e.y < w && on > 0.5) { tone = life < 0.5 ? 4.0 : 3.0; }
	}
	if (tone < -0.5) { discard; }
	COLOR = vec4(tones[int(tone + 0.5)].rgb, over);
}
