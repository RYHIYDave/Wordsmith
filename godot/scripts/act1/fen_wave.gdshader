// THE WATER THAT COMES BACK (floor 10; act1/fen_wave.gd): one swell, bent here from a plain net of points: its back, its hollow face, its crest that leans over and
// breaks. VERTEX: how far across (-1 to 1) and how far along it (0 the back's foot, 1 the face's foot, 2 to 3 the crest and what falls from it).
// Few flat tones: black green on its back, bottle green where the light comes through it under the crest, white only where it breaks.
shader_type canvas_item;
render_mode unshaded;
uniform vec2 mid;
uniform float front = 0.0;    // where the foot of its face is, lengths toward us from the stone's middle
uniform float high = 150.0;   // how high its crest is over what it runs on
uniform float base = -24.0;   // how high that is
uniform float curl = 1.0;     // how far its crest leans over
uniform float seed = 0.0;
uniform float t = 0.0;
varying vec2 p;               // across in lengths, along it
varying float h;
const float K = 1.202;
const float C30 = 0.8660254;
float hh(vec2 q) { q = fract(q * vec2(0.1031, 0.1130)); q += dot(q, q.yx + 33.33); return fract((q.x + q.y) * q.x * 7.13); }
float vn(float x, float s) { float i = floor(x), f = x - i; f = f * f * (3.0 - 2.0 * f); return mix(hh(vec2(i, s)), hh(vec2(i + 1.0, s)), f); }
void vertex() {
	float x = VERTEX.x * 900.0, s = VERTEX.y;
	h = high * (0.74 + 0.34 * exp(-pow(x / 420.0, 2.0)) + 0.34 * (vn(x * 0.0062 + seed, 3.0) - 0.5) + 0.12 * (vn(x * 0.022 + t * 0.6, 4.0) - 0.5));
	float z = front + 54.0 * (vn(x * 0.0048 + seed, 5.0) - 0.5) - 44.0 * pow(x / 900.0, 2.0);
	float over = curl * (0.22 * h + 10.0) * (0.7 + 0.6 * vn(x * 0.012 + seed, 6.0));
	vec3 q;
	if (s <= 1.0) {
		if (s < 0.55) { float u = s / 0.55; q = vec3(x, base + h * pow(sin(u * 1.5708), 1.7), z - 210.0 + 172.0 * u); }
		else { float u = (s - 0.55) / 0.45; q = vec3(x, base + h * pow(1.0 - u, 1.5), z - 38.0 - 16.0 * curl * sin(u * 3.1416) + 38.0 * u * u); }
	} else {
		// (the crest, thrown forward, and the torn sheet that falls from it)
		float u = s - 2.0;
		q = u < 0.4 ? vec3(x, base + h * (0.97 + 0.07 * sin(u / 0.4 * 3.1416)), z - 58.0 + (20.0 + over) * u / 0.4)
			: vec3(x, base + h * (0.97 - 0.62 * pow((u - 0.4) / 0.6, 1.6)), z - 38.0 + over + 12.0 * (u - 0.4));
	}
	p = vec2(x, s);
	VERTEX = mid + vec2(q.x, q.z * 0.5 - q.y * C30) * K - MODEL_MATRIX[3].xy;
}
void fragment() {
	vec2 q = vec2(floor(p.x / 3.0) * 3.0, p.y);
	vec3 c; float a = 1.0;
	if (q.y <= 0.55) {
		// (its back: long bands along it)
		float b = q.y * 9.0 + 0.9 * vn(q.x * 0.009, floor(q.y * 9.0)) ;
		c = fract(b) < 0.22 && hh(vec2(floor(q.x / 90.0 + b), floor(b))) > 0.45 ? vec3(0.085, 0.170, 0.180) : q.y > 0.44 ? vec3(0.045, 0.105, 0.115) : vec3(0.020, 0.050, 0.062);
	} else if (q.y <= 1.0) {
		// (its face: hollow and dark below, drawn up in long streaks; green where the light comes through it)
		float u = (q.y - 0.55) / 0.45, w = q.x / 21.0 + 1.4 * u * u + 0.8 * vn(q.x * 0.02, 9.0), id = floor(w), k = hh(vec2(id, 2.0));
		float g = u + 0.34 * (k - 0.5);
		c = g < 0.20 ? vec3(0.180, 0.400, 0.370) : g < 0.40 ? vec3(0.092, 0.250, 0.245) : g < 0.68 ? vec3(0.040, 0.125, 0.135) : vec3(0.018, 0.058, 0.070);
		if (k > 0.78 && fract(w) < 0.30 && u > 0.12) c = vec3(0.250, 0.450, 0.420) * (1.1 - u * 0.7);
		// (white where it strikes: heaped, torn above)
		float foam = 0.84 - 0.30 * vn(q.x * 0.034 + t * 1.5, 11.0) - 0.16 * vn(q.x * 0.13 - t * 3.0, 12.0);
		if (u > foam) c = u > foam + 0.09 ? vec3(0.82, 0.90, 0.87) : vec3(0.48, 0.64, 0.63);
		if (u > foam + 0.05 && hh(vec2(floor(q.x / 9.0), floor(u * 22.0 - t * 8.0))) > 0.72) c = vec3(0.30, 0.46, 0.46);
	} else {
		float u = q.y - 2.0;
		float tooth = 0.44 + 0.50 * pow(vn(q.x * 0.045 + seed, 14.0), 1.4) + 0.20 * (vn(q.x * 0.19 + t * 2.0, 15.0) - 0.4);
		if (u > tooth) discard;
		if (u > 0.5 && hh(vec2(floor(q.x / 7.0), floor(u * 18.0 - t * 9.0))) > 1.15 - u * 0.5) discard;
		float broke = vn(q.x * 0.016 + seed * 2.0, 16.0);
		c = u < 0.10 ? vec3(0.092, 0.200, 0.205) : u < 0.30 ? (broke > 0.36 ? vec3(0.48, 0.64, 0.63) : vec3(0.150, 0.310, 0.300)) : vec3(0.86, 0.93, 0.90);
		if (u > 0.36 && u > tooth - 0.12) c = vec3(0.55, 0.71, 0.69);
		if (broke < 0.30 && u > 0.2) c = u > tooth - 0.06 ? vec3(0.82, 0.90, 0.87) : vec3(0.180, 0.400, 0.370);
	}
	COLOR = vec4(c, a);
}
