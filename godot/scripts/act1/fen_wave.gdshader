// THE WATER THAT COMES BACK (floor 10; act1/fen_wave.gd): one swell, bent here from a plain net of points: a heavy dark back, a steep face drawn up in long
// strokes, a torn crest that leans over and falls. VERTEX: how far across (-1 to 1) and how far along it (0 the back's foot, 1 the face's foot, 2 to 3 the crest).
// The approved picture's inks in hard steps, by the light from the upper left. White is only where the crest breaks, in dots and clots, never a line.
// IT BREAKS ROUND HIS STONE: beside it it runs on ahead, whole and high; over it it is lower, torn, and piles up against its far edge first.
shader_type canvas_item;
render_mode unshaded;
uniform vec2 mid;
uniform float front = 0.0;    // where the foot of its face is over the stone, lengths toward us from the stone's middle
uniform float high = 150.0;   // how high its crest is over what it runs on
uniform float base = -24.0;   // how high that is
uniform float curl = 1.0;     // how far its crest leans over
uniform float seed = 0.0;
uniform float t = 0.0;
varying vec2 p;               // across in lengths, along it
varying float h;
varying float beside;
varying float tall;
const float K = 1.202;
const float C30 = 0.8660254;
const vec3 DUSK[9] = vec3[](vec3(0.071, 0.063, 0.145), vec3(0.094, 0.082, 0.184), vec3(0.114, 0.102, 0.216), vec3(0.145, 0.129, 0.259), vec3(0.180, 0.165, 0.306), vec3(0.227, 0.208, 0.361), vec3(0.282, 0.263, 0.420), vec3(0.353, 0.329, 0.494), vec3(0.447, 0.420, 0.580));
const vec3 WEED[6] = vec3[](vec3(0.106, 0.110, 0.216), vec3(0.145, 0.157, 0.275), vec3(0.188, 0.216, 0.333), vec3(0.243, 0.290, 0.384), vec3(0.318, 0.388, 0.443), vec3(0.420, 0.502, 0.510));   // (the evening through it)
const vec3 FOAM[4] = vec3[](vec3(0.333, 0.400, 0.439), vec3(0.533, 0.604, 0.557), vec3(0.745, 0.776, 0.675), vec3(0.922, 0.918, 0.827));
float hh(vec2 q) { q = fract(q * vec2(0.1031, 0.1130)); q += dot(q, q.yx + 33.33); return fract((q.x + q.y) * q.x * 7.13); }
float vn(float x, float s) { float i = floor(x), f = x - i; f = f * f * (3.0 - 2.0 * f); return mix(hh(vec2(i, s)), hh(vec2(i + 1.0, s)), f); }
float vn2(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1.0, 0.0)), f.x), mix(hh(i + vec2(0.0, 1.0)), hh(i + vec2(1.0, 1.0)), f.x), f.y); }
/** How far it has broken on the stone, 0 to 1. */
float struck() { return smoothstep(-225.0, -90.0, front); }
/** Its two shoulders, that run on beside the stone. */
float shoulder(float x) { float q = (abs(x) - 455.0) / 150.0; return exp(-q * q); }
/** Its height across, times `high`: one great hump that comes at the stone; struck, it is torn low over it and stands up on both sides of it. */
float crest(float x) {
	float hump = 0.32 + 0.86 * exp(-pow(abs(x) / 540.0, 2.8));
	float split = 0.30 + 0.40 * (1.0 - smoothstep(250.0, 380.0, abs(x))) + 0.98 * shoulder(x);
	return mix(hump, split, struck()) * (0.90 + 0.24 * (vn(x * 0.0062 + seed, 3.0) - 0.4) + 0.13 * (vn(x * 0.019 + t * 0.6, 4.0) - 0.5)) + 0.05 * (vn(x * 0.05 - t * 1.6, 7.0) - 0.5) + 0.035 * (vn(x * 0.16 + t * 4.0, 8.0) - 0.5);
}
void vertex() {
	float x = VERTEX.x * 900.0, s = VERTEX.y;
	beside = smoothstep(318.0, 400.0, abs(x));
	h = high * crest(x);
	tall = high;
	float on = struck();
	float z = front + 30.0 * (vn(x * 0.0061 + seed, 5.0) - 0.5) + 20.0 * (vn(x * 0.03 + seed + t * 0.4, 6.0) - 0.5) - 210.0 * (x / 900.0) * (x / 900.0) * (1.0 - 0.4 * on) + on * 150.0 * shoulder(x);
	float over = curl * (0.20 * h + 8.0) * (0.4 + 1.1 * vn(x * 0.014 + seed, 6.0));
	float b = mix(base, -24.0, beside);
	vec3 q;
	if (s <= 1.0) {
		if (s < 0.55) { float u = s / 0.55; q = vec3(x, b + h * (u * u * (3.0 - 2.0 * u)) * 0.98, z - 290.0 + 250.0 * u); }
		else { float u = (s - 0.55) / 0.45; q = vec3(x, b + h * pow(1.0 - u, 1.35), z - 40.0 - 20.0 * curl * sin(u * 3.1416) + 40.0 * u * u); }
	} else if (s >= 4.0) {
		// (the spray over it, blown back)
		float u = s - 4.0;
		q = vec3(x, b + h * 0.98 - 6.0 + 58.0 * u, z - 40.0 - 26.0 * u);
	} else {
		float u = s - 2.0;
		q = u < 0.4 ? vec3(x, b + h * (0.97 + 0.05 * sin(u / 0.4 * 3.1416)), z - 58.0 + (18.0 + over) * u / 0.4)
			: vec3(x, b + h * (0.97 - 0.50 * pow((u - 0.4) / 0.6, 1.7)), z - 40.0 + over + 10.0 * (u - 0.4));
	}
	p = vec2(x, s);
	VERTEX = mid + vec2(q.x, q.z * 0.5 - q.y * C30) * K - MODEL_MATRIX[3].xy;
}
void fragment() {
	float x = floor(p.x / 2.0) * 2.0, s = p.y;
	// (which way this part of it looks: to the light, on the upper left, or away)
	float lean = clamp((crest(x + 9.0) - crest(x - 9.0)) * tall / 18.0, -1.0, 1.0);
	float torn = max(vn(x * 0.013 + seed * 2.0 + t * 0.15, 16.0), struck() * (0.62 - 0.30 * smoothstep(300.0, 360.0, abs(x))));
	vec3 c;
	if (s <= 0.55) {
		// ITS BACK: heavy, dark, long strokes along it, lighter shoulders where it looks to the evening
		float u = s / 0.55, n = vn2(vec2(x * 0.016 + seed, u * 26.0 - t * 1.5)), m = vn2(vec2(x * 0.05 - t, u * 60.0));
		float v = 2.2 + 3.4 * lean + 3.2 * (n - 0.5) + 2.2 * (m - 0.5) + 1.1 * smoothstep(0.70, 0.95, u);
		c = DUSK[clamp(int(v), 0, 7)];
		if (n > 0.80 && u < 0.85) c = vec3(0.125, 0.235, 0.235);
		// (foam it has left behind, in clots)
		if (u > 0.80 && torn > 0.45 && vn2(vec2(x * 0.09, u * 40.0 - t * 2.0)) > 1.42 - 0.75 * u && hh(vec2(floor(x / 4.0), floor(u * 60.0))) > 0.4) c = FOAM[1];
	} else if (s <= 1.0) {
		// ITS FACE: hollow and heavy: long strokes sweep up it and lean the way it runs; a little light comes through under the crest; black at its foot
		float u = (s - 0.55) / 0.45, bend = u + 0.10 * sin(x * 0.011 + seed) + 0.05 * sin(x * 0.034 + 2.0);
		float n = vn2(vec2(x * 0.011 + seed + 1.3 * u, bend * 8.0 + t * 2.6)), m = vn2(vec2(x * 0.034 + 3.0 * u, bend * 21.0 + t * 5.5)), up = vn2(vec2((x + 60.0 * u * u) * 0.16, u * 2.4 + t * 2.4));
		float v = 6.6 - 6.4 * u + 1.7 * lean + 3.8 * (n - 0.5) + 2.6 * (m - 0.5) + 0.9 * (up - 0.5);
		c = DUSK[clamp(int(v), 0, 7)];
		if (u < 0.10 + 0.34 * n && m > 0.30) c = WEED[clamp(int(4.6 - u * 8.0 + 2.4 * (m - 0.5)), 1, 5)];
		// (a few threads of foam drawn up in it; at its foot hardly a clot)
		if (up > 0.80 && m > 0.50 && u > 0.08 && u < 0.62) c = DUSK[7];
		float cl = vn2(vec2(x * 0.09, u * 26.0 - t * 5.0)), e = hh(vec2(floor(x / 2.0), floor(u * 70.0 - t * 16.0)));
		if (u > 0.95 - 0.10 * vn(x * 0.024 + t * 1.7, 11.0) && cl * 0.8 + e * 0.35 > 0.84) c = FOAM[int(1.6 * e)];
	} else if (s >= 4.0) {
		float u = s - 4.0, breaks = smoothstep(0.34, 0.62, torn);
		float puff = vn2(vec2(x * 0.05 + t * 1.2, u * 3.0 - t * 2.0)), e = 1.0 - vn2(vec2(x * 0.22 + t * 3.0, u * 14.0 - t * 6.0));
		if (e * 0.62 + 0.50 * (1.0 - puff) + 0.55 * u + 0.45 * (1.0 - breaks) > 0.42) discard;
		c = FOAM[clamp(int(3.6 * (1.0 - u) * puff + 0.8), 0, 3)];
	} else {
		// ITS CREST: it leans over, dark water with a thin light rim, till it breaks: there it is all clots and rags with dark holes in them, falling down its face
		float u = s - 2.0, breaks = 0.35 + 0.65 * smoothstep(0.22, 0.60, torn);
		float rag = 0.30 + 0.06 * vn(x * 0.03 + seed, 14.0) + breaks * (0.62 * pow(vn(x * 0.075 + seed + t * 0.4, 15.0), 1.5) + 0.26 * vn(x * 0.21 - t * 1.6, 18.0) * vn(x * 0.02, 13.0));
		float clot = vn2(vec2(x * 0.085 + seed, u * 4.2 - t * 2.6)), fine = vn2(vec2(x * 0.21, u * 26.0 - t * 5.0)), e = hh(vec2(floor(x / 2.0), floor(u * 50.0 - t * 7.0)));
		if (u > rag && (breaks < 0.3 || u > rag + 0.30 || fine < 0.80)) discard;
		float low = smoothstep(0.0, 0.5, u);
		float white = breaks * (1.0 - 0.50 * low) + 0.10;
		if (clot * 0.78 + fine * 0.22 < white * 0.66 || u > rag) c = FOAM[clamp(int(0.2 + 2.6 * (1.0 - clot) + 0.9 * fine + 1.5 * lean - 0.9 * low), 0, 3)];
		else { float v = 4.6 + 2.4 * lean - 3.6 * low + 3.0 * (clot - 0.5); c = u < 0.035 ? DUSK[8] : clot > 0.62 ? DUSK[clamp(int(v), 1, 7)] : WEED[clamp(int(v * 0.8), 1, 4)]; }
	}
	COLOR = vec4(c, 1.0);
}
