shader_type canvas_item;
render_mode unshaded;
// WHAT FLIES FROM THE MAGE'S STAFF. Drawn dot by dot from numbers, so that it lies right whichever way it goes and in whatever colours her words give it.
// `kind`: 0, 1, 2 HER WAVE: a wall of light stood on a bent line on the floor, as wide as what it strikes (`wide` tiles to either side), its crest torn and toppling forward, the floor swept in streams behind it.
//           It leans the way the staff went: 0 its left end leads, 1 its right end, 2 (once right round) the highest, a second crest riding behind the first.
//         3 THE BALL: a comet, its head white hot at the height of her chest, a tail of torn tongues; 4 THE SPEAR: the same drawn out to a lance.
// ITS LIGHT lies on the floor under it, in two clean steps (`part` 1).
// No soft edge anywhere: every dot is one of five tones or nothing.
uniform vec2 size = vec2(400.0, 320.0);
// (where in the picture the floor under its head is)
uniform vec2 foot = vec2(200.0, 200.0);
// (the way it flies, on the floor, in tiles: one long)
uniform vec2 way = vec2(1.0, 0.0);
uniform float t = 0.0;
uniform float wide = 1.0;
// (0 just let go to 1 whole; 1 whole to 0 spent)
uniform float born = 1.0;
uniform float left = 1.0;
uniform float seed = 0.0;
uniform int kind = 2;
// (how far its head is before the bow wave, tiles; how high it flies, dots; how long its tail is, tiles)
uniform float lead = 0.0;
uniform float high = 30.0;
uniform float tail = 3.1;
// (0 the comet; 1 only its light on the floor: that lies under who stands, and is a picture of its own)
uniform int part = 0;
uniform vec4 tones[5] : source_color;
uniform float over = 1.0;

float hash(vec2 p) { p = fract(p * vec2(127.13, 311.71)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
vec2 seen(vec2 w) { return vec2((w.x - w.y) * 32.0, (w.x + w.y) * 16.0); }
vec2 on_floor(vec2 s) { return vec2(s.x / 64.0 + s.y / 32.0, s.y / 32.0 - s.x / 64.0); }

void fragment() {
	vec2 p = floor(UV * size) + 0.5 - foot;
	vec2 side = vec2(-way.y, way.x);
	float tone = -1.0;
	float clear = 1.0;
	float big = kind == 2 ? 1.0 : 0.0;
	float R = (kind == 4 ? 7.0 : 13.0) * (0.55 + 0.45 * born) * (0.6 + 0.4 * left);
	float long = max(0.3, tail) * (0.35 + 0.65 * left);
	if (part == 1) {
		// ITS LIGHT ON THE FLOOR, in two clean steps, long the way it flies
		vec2 q = on_floor(p) - way * lead * 0.6;
		float u = dot(q, way) + 0.3, v = dot(q, side);
		float pool = length(vec2(u * (u < 0.0 ? 0.6 : 1.0), v)) / (1.15 + 0.25 * big) + (noise(vec2(atan(v, u) * 2.0, seed)) - 0.5) * 0.1;
		if (pool > 1.0) { discard; }
		COLOR = vec4(tones[2].rgb, (pool < 0.58 ? 0.22 : 0.10) * left * born * over);
	} else {
	if (kind < 3) {
	// HER WAVE, looked through from the eye down: the highest that is hit is the nearest
	float W = wide * (0.45 + 0.55 * born), lean = kind == 0 ? -0.30 : (kind == 1 ? 0.30 : 0.0);
	for (int w = 0; w < (kind == 2 ? 2 : 1); w++) {
		if (tone > -0.5) { break; }
		float behind = float(w) * 0.62, less = w == 0 ? 1.0 : 0.66;
		for (int k = 23; k >= 0; k--) {
			float z = float(k) * 2.0 + 0.5;
			vec2 f = on_floor(p + vec2(0.0, z));
			float a = dot(f, way) + behind, b = dot(f, side) / W;
			if (abs(b) > 1.0) { continue; }
			// (bent like the sweep it came from; the end that leads is the lower one)
			float front = 0.34 - b * b * 0.80 + lean * b, mid = 1.0 - pow(abs(b - lean * 0.35), 1.7);
			if (mid <= 0.0) { continue; }
			float lip = noise(vec2(b * 5.0 + seed + float(w) * 3.0, t * 8.0)) * 0.7 + noise(vec2(b * 14.0 - t * 7.0, seed)) * 0.5;
			float tall = (5.0 + (24.0 + 13.0 * big) * mid) * (0.58 + 0.5 * lip) * left * less * (0.4 + 0.6 * born);
			if (z > tall) { continue; }
			float up = z / tall, thick = (0.13 + 0.17 * mid) * (1.0 - 0.45 * up);
			// (it topples: the crest stands out ahead of its foot)
			float d = front + up * up * 0.26 * mid - a;
			if (d > 0.0 && d < thick) {
				// (streaks run up it)
				float run = noise(vec2(b * 19.0 + seed, z * 0.11 - t * 9.0));
				tone = up > 0.88 ? 4.0 : (up > 0.66 ? (run > 0.62 ? 4.0 : 3.0) : (up > 0.34 ? (run > 0.6 ? 3.0 : 2.0) : (run > 0.58 ? 2.0 : 1.0)));
				// (its face is streaked through, never one sheet)
				if (run < 0.3 && up < 0.8) { tone = max(0.0, tone - 1.0); }
				clear = 1.0;
				break;
			}
			// (behind the wall the floor is swept: thin torn streams running back)
			if (k == 0 && d >= thick && d < min((1.5 + 0.8 * big) * mid + 0.2, max(0.0, tail - 0.75))) {
				float run = noise(vec2(b * 13.0 + seed * 3.0, a * 2.2 + t * 11.0));
				if (run > 0.56 + 0.26 * d) { tone = run > 0.78 ? 3.0 : (d > 0.8 ? 1.0 : 2.0); clear = 1.0; }
			}
		}
	}
	// (spray thrown up off the crest)
	for (int k = 0; k < 10; k++) {
		float n = float(k) + seed * 7.0, rate = 2.2 + hash(vec2(n, 1.0)), life = fract(t * rate + hash(vec2(n, 2.0))), cyc = floor(t * rate + hash(vec2(n, 2.0)));
		float b = (hash(vec2(n, cyc + 3.0)) - 0.5) * 1.5;
		vec2 e = abs(p - (seen(way * (0.45 - b * b * 0.8 + lean * b - life * 0.9) + side * b * W) - vec2(0.0, (20.0 + 12.0 * big) * (1.0 - b * b) + 26.0 * life - 44.0 * life * life)));
		float w = life < 0.5 ? 1.6 : 0.9;
		if (e.x < w && e.y < w && born > 0.6) { tone = life < 0.4 ? 4.0 : 3.0; clear = left; }
	}
	} else {
	// THE COMET: one flame, blunt before, torn behind; `s` along it (0 the middle of its head), `c` across
	vec2 head = vec2(0.0, -high) + seen(way) * (0.10 + lead);
	vec2 back = seen(-way * long) + vec2(0.0, 9.0);
	float L = max(length(back), 1.0);
	vec2 ax = back / L, ac = vec2(-ax.y, ax.x);
	vec2 r = p - head;
	float s = dot(r, ax), c = dot(r, ac);
	float flat_on = L / (long * 45.0 + 9.0);
	// (its nose: the spear's a lance's)
	float nose = R * (kind == 4 ? 3.2 : 1.1) * mix(0.75, 1.0, clamp(flat_on, 0.0, 1.0));
	float k0 = s > 0.0 ? s / (L + R) : 0.0;
	if (s > -nose * 1.15 && k0 < 1.0) {
		// (the ball's tail snakes; the spear's hardly stirs)
		float bent = kind == 3 ? sin(k0 * 7.5 - t * 21.0 + seed) * 13.0 * smoothstep(0.05, 0.6, k0) * clamp(long / 2.3, 0.15, 1.0) : sin(k0 * 5.0 - t * 13.0 + seed) * 3.0 * k0;
		float cc = c + bent;
		float shape = s < 0.0 ? R * sqrt(max(0.0, 1.0 - (s * s) / (nose * nose))) : R * (1.0 + 0.55 * smoothstep(0.0, 0.28, k0) * (1.0 - k0)) * pow(1.0 - k0, 0.62);
		float body = abs(cc) / max(shape, 0.4);
		// (tongues: long along it, thin across; they tear loose toward its end)
		float t1 = noise(vec2(s * 0.055 - t * 13.0, cc * 0.24 + seed)), t2 = noise(vec2(s * 0.13 - t * 21.0, cc * 0.5 - seed * 2.0));
		float torn = t1 * 0.68 + t2 * 0.32;
		float wild = 0.16 + 0.95 * smoothstep(0.0, 0.8, k0);
		float heat = 1.0 - body - (0.62 - torn) * wild * 1.5 + 0.10;
		if (heat > 0.0) {
			// (hottest in its nose; the streaks in it are as hot as they are bright)
			float hot = heat * 1.15 + (1.0 - k0) * 0.62 + (t2 - 0.5) * 0.55 - (s > 0.0 ? 0.34 + 0.5 * k0 : 0.18);
			tone = hot > 0.92 ? 4.0 : (hot > 0.62 ? 3.0 : (hot > 0.34 ? 2.0 : (hot > 0.12 ? 1.0 : 0.0)));
			clear = 1.0;
		}
	}
	// SPARKS that fall out of it and are left behind
	for (int k = 0; k < 9; k++) {
		float n = float(k) + seed * 7.0, life = fract(t * (1.5 + hash(vec2(n, 1.0))) + hash(vec2(n, 2.0)));
		float cyc = floor(t * (1.5 + hash(vec2(n, 1.0))) + hash(vec2(n, 2.0)));
		vec2 at = head + ax * life * (L * 1.25) * (0.6 + 0.6 * hash(vec2(n, cyc))) + ac * (hash(vec2(n, cyc + 3.0)) - 0.5) * R * 3.4 + vec2(0.0, life * life * high * 1.1);
		vec2 e = abs(p - at);
		float w = life < 0.55 ? 1.6 : 0.9;
		if (e.x < w && e.y < w && born > 0.6) { tone = life < 0.35 ? 4.0 : (life < 0.7 ? 3.0 : 2.0); clear = left; }
	}
	}
	if (tone < -0.5) { discard; }
	vec4 col = tones[int(tone + 0.5)];
	COLOR = vec4(col.rgb, clear * over);
	}
}
