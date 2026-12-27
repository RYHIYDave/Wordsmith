shader_type canvas_item;
render_mode unshaded;
// WHAT FLIES FROM THE MAGE'S STAFF: a comet. Drawn dot by dot from numbers, so that it lies right whichever way it goes and in whatever colours her words give it.
//   - THE HEAD, white hot, at the height of her chest; its TAIL of torn tongues behind it;
//   - THE BOW WAVE it pushes before it over the floor, as wide as what it strikes (`wide` tiles to either side): a wall of light, high in the middle, low at its ends;
//   - ITS LIGHT on the floor under it, in two clean steps (`part` 1).
// `kind`: 0 the crack (its tail snakes like a whip), 1 the whirl (its tail bent like the swing it came from), 2 the lunge (the greatest: a lance's head, the longest tail).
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
	float R = (kind == 2 ? 13.0 : 10.5) * (0.55 + 0.45 * born) * (0.6 + 0.4 * left);
	float long = max(0.3, tail) * (0.35 + 0.65 * left);
	if (part == 1) {
		// ITS LIGHT ON THE FLOOR, in two clean steps, long the way it flies
		vec2 q = on_floor(p) - way * lead * 0.6;
		float u = dot(q, way) + 0.3, v = dot(q, side);
		float pool = length(vec2(u * (u < 0.0 ? 0.6 : 1.0), v)) / (1.15 + 0.25 * big) + (noise(vec2(atan(v, u) * 2.0, seed)) - 0.5) * 0.1;
		if (pool > 1.0) { discard; }
		COLOR = vec4(tones[2].rgb, (pool < 0.58 ? 0.22 : 0.10) * left * born * over);
	} else {
	// THE BOW WAVE: a wall stood on a bent line on the floor, looked through from the eye down: the highest that is hit is the nearest
	float W = wide * (0.5 + 0.5 * born);
	for (int k = 13; k >= 0; k--) {
		float z = float(k) * 2.0 + 0.5;
		vec2 f = on_floor(p + vec2(0.0, z));
		float a = dot(f, way), b = dot(f, side) / W;
		if (abs(b) > 1.0) { continue; }
		float front = 0.34 - b * b * 0.95;
		float mid = 1.0 - pow(abs(b), 1.6);
		// (it leans forward as it stands up, and its lip is torn)
		float lip = noise(vec2(b * 6.0 + seed, t * 9.0)) * 0.7 + noise(vec2(b * 15.0 - t * 7.0, seed)) * 0.5;
		float tall = (4.0 + (17.0 + 5.0 * big) * mid) * (0.62 + 0.5 * lip) * left;
		float thick = 0.10 + 0.13 * mid;
		float d = front + z * 0.004 - a;
		if (z < tall && d > 0.0 && d < thick) {
			float up = z / tall;
			tone = up > 0.82 ? 4.0 : (up > 0.55 ? 3.0 : (up > 0.26 ? 2.0 : 1.0));
			clear = 1.0;
			break;
		}
		// (behind the wall the floor is swept: thin torn streams running back)
		if (k == 0 && d >= thick && d < 1.5 * mid + 0.2) {
			float run = noise(vec2(b * 13.0 + seed * 3.0, a * 2.2 + t * 11.0));
			if (run > 0.60 + 0.3 * d) { tone = run > 0.8 ? 3.0 : 2.0; clear = 1.0; }
		}
	}
	// THE COMET: one flame, blunt before, torn behind; `s` along it (0 the middle of its head), `c` across
	vec2 head = vec2(0.0, -high) + seen(way) * (0.10 + lead);
	vec2 back = seen(-way * long) + vec2(0.0, 9.0);
	float L = max(length(back), 1.0);
	vec2 ax = back / L, ac = vec2(-ax.y, ax.x);
	vec2 r = p - head;
	float s = dot(r, ax), c = dot(r, ac);
	float flat_on = L / (long * 45.0 + 9.0);
	// (its nose: a lance's in the lunge)
	float nose = R * (kind == 2 ? 1.75 : 1.25) * mix(0.75, 1.0, clamp(flat_on, 0.0, 1.0));
	float k0 = s > 0.0 ? s / (L + R) : 0.0;
	if (s > -nose * 1.15 && k0 < 1.0) {
		// (the whirl's bent like the swing it came from; the crack's snakes like the whip; the lunge's hardly stirs)
		float bent = kind == 1 ? k0 * k0 * 34.0 * clamp(long / 2.3, 0.3, 1.0) : (kind == 0 ? sin(k0 * 7.5 - t * 21.0 + seed) * 15.0 * smoothstep(0.05, 0.6, k0) * clamp(long / 2.3, 0.15, 1.0) : sin(k0 * 5.0 - t * 13.0 + seed) * 5.0 * k0);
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
	if (tone < -0.5) { discard; }
	vec4 col = tones[int(tone + 0.5)];
	COLOR = vec4(col.rgb, clear * over);
	}
}
